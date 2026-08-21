import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { INITIAL_QUIZZES, INITIAL_SUBMISSIONS } from './src/constants';
import { Quiz, QuizSubmission, Question } from './src/types';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '20mb' }));

// In-Memory Database for Quizzes and Submissions
let quizzes: Quiz[] = [];
let submissions: QuizSubmission[] = [];

// Helper: Lazy Gemini Client
let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });
    }
  }
  return aiClient;
}

// Fallback Deterministic Regex Parser
function fallbackRegexParse(rawText: string): Question[] {
  const lines = rawText.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
  const result: Question[] = [];
  let currentQ: Partial<Question> | null = null;
  let options: string[] = [];
  let detectedAns = 0;

  const pushCurrent = () => {
    if (currentQ && currentQ.text) {
      const opts = options.length >= 2 ? options : ['هەڵبژاردەی ١', 'هەڵبژاردەی ٢', 'هەڵبژاردەی ٣', 'هەڵبژاردەی ٤'];
      result.push({
        id: `q_${Date.now()}_${result.length + 1}`,
        text: currentQ.text,
        type: opts.length === 2 && opts[0].includes('ڕاست') ? 'true_false' : 'multiple_choice',
        options: opts,
        correctOptionIndex: Math.min(Math.max(0, detectedAns), opts.length - 1),
        points: currentQ.points || 1,
        explanation: currentQ.explanation || ''
      });
    }
    currentQ = null;
    options = [];
    detectedAns = 0;
  };

  for (const line of lines) {
    const qMatch = line.match(/^(?:پرسیار\s*[\d]+|q[\d]+|[\d]+[\.\-\)\:])\s*(.+)/i);
    const optMatch = line.match(/^(?:([a-dA-D\u0627\u0628\u062c\u062f\u0647ـ۱-۹\d])[\)\.\-\:]|\*([a-dA-D])[\)\.\:]|•|\-)\s*(.+)/i);
    const ansMatch = line.match(/^(?:وەڵام|وەڵامی ڕاست|answer|ans)\s*[\:\=\-]?\s*(.+)/i);

    if (ansMatch) {
      const a = ansMatch[1].trim().toLowerCase();
      if (a.startsWith('a') || a.startsWith('1') || a.startsWith('١') || a.includes('ڕاست')) detectedAns = 0;
      else if (a.startsWith('b') || a.startsWith('2') || a.startsWith('٢') || a.includes('هەڵە')) detectedAns = 1;
      else if (a.startsWith('c') || a.startsWith('3') || a.startsWith('٣')) detectedAns = 2;
      else if (a.startsWith('d') || a.startsWith('4') || a.startsWith('٤')) detectedAns = 3;
    } else if (qMatch) {
      pushCurrent();
      currentQ = { text: qMatch[1].trim(), points: 1 };
    } else if (optMatch && currentQ) {
      const optText = (optMatch[3] || optMatch[0]).trim();
      if (optText.includes('✓') || optText.includes('(ڕاست)') || optText.includes('(correct)')) {
        detectedAns = options.length;
      }
      options.push(optText.replace(/✓|\(ڕاست\)|\(correct\)/gi, '').trim());
    } else if (currentQ) {
      if (options.length === 0) currentQ.text += ' ' + line;
      else options.push(line);
    } else {
      pushCurrent();
      currentQ = { text: line, points: 1 };
    }
  }
  pushCurrent();
  return result;
}

// ----------------------------------------------------
// API ROUTES
// ----------------------------------------------------

// 1. Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// 2. Auth Login / Profile
app.post('/api/auth/login', (req, res) => {
  const { email, name } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required' });

  const user = {
    id: 'usr_' + Buffer.from(email).toString('hex').slice(0, 10),
    email: email.trim().toLowerCase(),
    name: name?.trim() || email.split('@')[0] || 'مامۆستا / بەڕێوەبەر',
    role: 'teacher',
    createdAt: new Date().toISOString()
  };

  res.json({ success: true, user });
});

// 3. Get All Quizzes (Filtered by creator email/id or co-admin email if provided)
app.get('/api/quizzes', (req, res) => {
  const email = ((req.query.email as string) || (req.headers['x-user-email'] as string) || '').toLowerCase().trim();
  const userId = ((req.query.userId as string) || (req.headers['x-user-id'] as string) || '').trim();

  if (email || userId) {
    const userQuizzes = quizzes.filter(q => {
      const isOwner = (email && q.creatorEmail && q.creatorEmail.toLowerCase().trim() === email) ||
                      (userId && q.creatorId && q.creatorId === userId);
      const isCoAdmin = email && Array.isArray(q.coAdmins) && q.coAdmins.some((a: string) => a && a.toLowerCase().trim() === email);
      return isOwner || isCoAdmin;
    });
    return res.json(userQuizzes);
  }

  res.json(quizzes);
});

// 3.1 Sync Quizzes and Submissions from Client
app.post('/api/sync', (req, res) => {
  const { quizzes: clientQuizzes, submissions: clientSubmissions } = req.body;
  if (Array.isArray(clientQuizzes)) {
    const existingIds = new Set(quizzes.map(q => q.id));
    for (const cq of clientQuizzes) {
      if (existingIds.has(cq.id)) {
        const idx = quizzes.findIndex(q => q.id === cq.id);
        if (idx !== -1) quizzes[idx] = cq;
      } else {
        quizzes.push(cq);
      }
    }
  }
  if (Array.isArray(clientSubmissions)) {
    const existingSubIds = new Set(submissions.map(s => s.id));
    for (const cs of clientSubmissions) {
      if (!existingSubIds.has(cs.id)) {
        submissions.push(cs);
      }
    }
  }
  res.json({ success: true, totalQuizzes: quizzes.length, totalSubmissions: submissions.length });
});

// 4. Get Single Quiz (For Creator)
app.get('/api/quiz/:id', (req, res) => {
  const quiz = quizzes.find(q => q.id === req.params.id);
  if (!quiz) return res.status(404).json({ error: 'کویزەکە نەدۆزرایەوە' });
  res.json(quiz);
});

// 5. Get Public Quiz (For Students - Sanitized, answers stripped)
app.get('/api/quiz/public/:id', (req, res) => {
  const quiz = quizzes.find(q => q.id === req.params.id);
  if (!quiz) return res.status(404).json({ error: 'تاقیکردنەوەکە نەدۆزرایەوە' });

  // Sanitize questions so correct answers are not exposed in the client network inspector
  const sanitizedQuestions = quiz.questions.map(q => ({
    id: q.id,
    text: q.text,
    type: q.type,
    options: quiz.settings.shuffleOptions 
      ? [...q.options].sort(() => Math.random() - 0.5)
      : q.options,
    points: q.points,
    image: q.image
  }));

  const randomizedQuestions = quiz.settings.shuffleQuestions
    ? [...sanitizedQuestions].sort(() => Math.random() - 0.5)
    : sanitizedQuestions;

  res.json({
    id: quiz.id,
    title: quiz.title,
    description: quiz.description,
    category: quiz.category,
    isClosed: quiz.isClosed,
    totalPoints: quiz.totalPoints,
    settings: quiz.settings,
    questions: randomizedQuestions,
    createdAt: quiz.createdAt
  });
});

// 6. Create New Quiz
app.post('/api/quizzes', (req, res) => {
  const { title, description, category, questions: rawQuestions, settings, creatorEmail, creatorId, creatorName, coAdmins } = req.body;

  if (!title || !rawQuestions || !Array.isArray(rawQuestions)) {
    return res.status(400).json({ error: 'ناونیشان و پرسیارەکان پێویستن' });
  }

  const processedQuestions: Question[] = rawQuestions.map((q: any, index: number) => ({
    id: q.id || `q_${Date.now()}_${index + 1}`,
    text: q.text || `پرسیاری ${index + 1}`,
    type: q.type || 'multiple_choice',
    options: Array.isArray(q.options) && q.options.length > 0 ? q.options : ['هەڵبژاردەی ١', 'هەڵبژاردەی ٢'],
    correctOptionIndex: typeof q.correctOptionIndex === 'number' ? q.correctOptionIndex : 0,
    points: Number(q.points) || 1,
    explanation: q.explanation || ''
  }));

  const totalPoints = processedQuestions.reduce((sum, q) => sum + (q.points || 1), 0);

  const cleanCoAdmins = Array.isArray(coAdmins) 
    ? Array.from(new Set(coAdmins.map((a: string) => String(a).trim().toLowerCase()).filter(Boolean)))
    : [];

  const newQuiz: Quiz = {
    id: 'quiz_' + Date.now(),
    creatorId: creatorId || 'usr_teacher_1',
    creatorEmail: (creatorEmail || 'teacher@kurdquiz.com').toLowerCase().trim(),
    creatorName: creatorName?.trim(),
    coAdmins: cleanCoAdmins,
    title: title.trim(),
    description: description?.trim() || '',
    category: category?.trim() || 'گشتی',
    isClosed: false,
    questions: processedQuestions,
    totalPoints,
    settings: {
      timeLimitMinutes: settings?.timeLimitMinutes ?? 15,
      passingScorePercent: settings?.passingScorePercent ?? 50,
      shuffleQuestions: Boolean(settings?.shuffleQuestions),
      shuffleOptions: Boolean(settings?.shuffleOptions),
      showResultImmediately: settings?.showResultImmediately ?? true,
      showCorrectAnswersAfterSubmission: settings?.showCorrectAnswersAfterSubmission ?? true,
      antiCheatEnabled: Boolean(settings?.antiCheatEnabled),
      requirePhone: Boolean(settings?.requirePhone),
      requireGroup: Boolean(settings?.requireGroup),
      customButtons: settings?.customButtons || [],
      customCompletionMessage: settings?.customCompletionMessage || 'دەستخۆش! تاقیکردنەوەکەت بە سەرکەوتوویی تەواو کرد.',
      allowMultipleAttempts: settings?.allowMultipleAttempts ?? true
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  quizzes.unshift(newQuiz);
  res.json({ success: true, quiz: newQuiz });
});

// 7. Update Quiz
app.put('/api/quiz/:id', (req, res) => {
  const { id } = req.params;
  const index = quizzes.findIndex(q => q.id === id);
  if (index === -1) return res.status(404).json({ error: 'کویزەکە نەدۆزرایەوە' });

  const { title, description, category, isClosed, questions: rawQuestions, settings, coAdmins, creatorName } = req.body;

  const current = quizzes[index];
  let processedQuestions = current.questions;

  if (Array.isArray(rawQuestions)) {
    processedQuestions = rawQuestions.map((q: any, i: number) => ({
      id: q.id || `q_${Date.now()}_${i + 1}`,
      text: q.text || `پرسیاری ${i + 1}`,
      type: q.type || 'multiple_choice',
      options: q.options || ['هەڵبژاردەی ١', 'هەڵبژاردەی ٢'],
      correctOptionIndex: typeof q.correctOptionIndex === 'number' ? q.correctOptionIndex : 0,
      points: Number(q.points) || 1,
      explanation: q.explanation || ''
    }));
  }

  const totalPoints = processedQuestions.reduce((sum, q) => sum + (q.points || 1), 0);

  const cleanCoAdmins = coAdmins !== undefined && Array.isArray(coAdmins)
    ? Array.from(new Set(coAdmins.map((a: string) => String(a).trim().toLowerCase()).filter(Boolean)))
    : current.coAdmins || [];

  quizzes[index] = {
    ...current,
    title: title !== undefined ? title : current.title,
    description: description !== undefined ? description : current.description,
    category: category !== undefined ? category : current.category,
    isClosed: isClosed !== undefined ? isClosed : current.isClosed,
    creatorName: creatorName !== undefined ? creatorName : current.creatorName,
    coAdmins: cleanCoAdmins,
    questions: processedQuestions,
    totalPoints,
    settings: {
      ...current.settings,
      ...(settings || {})
    },
    updatedAt: new Date().toISOString()
  };

  res.json({ success: true, quiz: quizzes[index] });
});

// 7.1 Manage Quiz Co-Admins (Add/Remove Admin by Email)
app.post('/api/quiz/:id/coadmins', (req, res) => {
  const { id } = req.params;
  const index = quizzes.findIndex(q => q.id === id);
  if (index === -1) return res.status(404).json({ error: 'کویزەکە نەدۆزرایەوە' });

  const { email, action, coAdmins } = req.body;
  const current = quizzes[index];
  let currentList = current.coAdmins || [];

  if (Array.isArray(coAdmins)) {
    currentList = Array.from(new Set(coAdmins.map((a: string) => String(a).trim().toLowerCase()).filter(Boolean)));
  } else if (email) {
    const cleanEmail = email.trim().toLowerCase();
    if (action === 'remove') {
      currentList = currentList.filter(a => a.toLowerCase() !== cleanEmail);
    } else {
      if (!currentList.some(a => a.toLowerCase() === cleanEmail)) {
        currentList.push(cleanEmail);
      }
    }
  }

  quizzes[index] = {
    ...current,
    coAdmins: currentList,
    updatedAt: new Date().toISOString()
  };

  res.json({ success: true, coAdmins: quizzes[index].coAdmins, quiz: quizzes[index] });
});

// 8. Toggle Quiz Status (Open/Close Link)
app.post('/api/quiz/:id/toggle-status', (req, res) => {
  const quiz = quizzes.find(q => q.id === req.params.id);
  if (!quiz) return res.status(404).json({ error: 'کویزەکە نەدۆزرایەوە' });

  quiz.isClosed = !quiz.isClosed;
  quiz.updatedAt = new Date().toISOString();
  res.json({ success: true, isClosed: quiz.isClosed });
});

// 9. Delete Quiz
app.delete('/api/quiz/:id', (req, res) => {
  const { id } = req.params;
  quizzes = quizzes.filter(q => q.id !== id);
  submissions = submissions.filter(s => s.quizId !== id);
  res.json({ success: true });
});

// 10. Student Submit Quiz & Calculate Marks Server-Side
app.post('/api/quiz/:id/submit', (req, res) => {
  const quiz = quizzes.find(q => q.id === req.params.id);
  if (!quiz) return res.status(404).json({ error: 'کویزەکە نەدۆزرایەوە' });

  if (quiz.isClosed) {
    return res.status(403).json({ error: 'ئەم تاقیکردنەوەیە لەلایەن مامۆستاوە داخراوە و قەپات کراوە.' });
  }

  const { participantName, participantPhone, participantGroup, answers, timeSpentSeconds, tabSwitchCount } = req.body;
  if (!participantName || !participantName.trim()) {
    return res.status(400).json({ error: 'تکایە ناوی تەواوی خۆت بنووسە' });
  }

  let totalScore = 0;
  let totalPossible = 0;
  const questionReviews: any[] = [];

  quiz.questions.forEach(q => {
    const studentAnswerIndex = answers ? answers[q.id] : undefined;
    const isCorrect = studentAnswerIndex !== undefined && studentAnswerIndex === q.correctOptionIndex;
    const awardedPoints = isCorrect ? (q.points || 1) : 0;

    totalScore += awardedPoints;
    totalPossible += (q.points || 1);

    questionReviews.push({
      questionId: q.id,
      questionText: q.text,
      options: q.options,
      studentAnswer: studentAnswerIndex,
      correctAnswer: q.correctOptionIndex,
      isCorrect,
      awardedPoints,
      maxPoints: q.points || 1,
      explanation: q.explanation
    });
  });

  const percentage = totalPossible > 0 ? Math.round((totalScore / totalPossible) * 100) : 0;
  const isPassed = percentage >= (quiz.settings.passingScorePercent || 50);

  const newSubmission: QuizSubmission = {
    id: 'sub_' + Date.now(),
    quizId: quiz.id,
    quizTitle: quiz.title,
    participantName: participantName.trim(),
    participantPhone: participantPhone?.trim(),
    participantGroup: participantGroup?.trim(),
    answers: answers || {},
    score: totalScore,
    totalPossiblePoints: totalPossible,
    percentage,
    isPassed,
    timeSpentSeconds: Number(timeSpentSeconds) || 0,
    tabSwitchCount: Number(tabSwitchCount) || 0,
    submittedAt: new Date().toISOString()
  };

  submissions.unshift(newSubmission);

  res.json({
    success: true,
    submission: newSubmission,
    score: totalScore,
    totalPossiblePoints: totalPossible,
    percentage,
    isPassed,
    questionReviews: quiz.settings.showCorrectAnswersAfterSubmission ? questionReviews : undefined,
    customButtons: quiz.settings.customButtons?.filter(b => b.isActive) || [],
    customCompletionMessage: quiz.settings.customCompletionMessage
  });
});

// 11. Get Submissions for Quiz
app.get('/api/quiz/:id/submissions', (req, res) => {
  const quizSubs = submissions.filter(s => s.quizId === req.params.id);
  res.json(quizSubs);
});

// 12. Delete Single Submission
app.delete('/api/quiz/:id/submissions/:subId', (req, res) => {
  const { subId } = req.params;
  submissions = submissions.filter(s => s.id !== subId);
  res.json({ success: true });
});

// 13. Clear All Submissions for Quiz
app.delete('/api/quiz/:id/submissions', (req, res) => {
  submissions = submissions.filter(s => s.quizId !== req.params.id);
  res.json({ success: true });
});

// 14. Bulk Questions AI & Smart Parser (Paste 1 to 50+ Questions)
app.post('/api/quiz/parse-bulk-questions', async (req, res) => {
  const { rawText } = req.body;
  if (!rawText || !rawText.trim()) {
    return res.status(400).json({ error: 'تێکستی پرسیارەکان بەتاڵە' });
  }

  const ai = getGenAI();
  if (!ai) {
    // Graceful regex parsing
    const parsed = fallbackRegexParse(rawText);
    return res.json({ success: true, questions: parsed, count: parsed.length, method: 'regex' });
  }

  try {
    const prompt = `You are a professional educational Quiz Parser.
Parse the following raw text containing multiple questions (which could be up to 50 questions) in Kurdish Sorani / Arabic / English into a structured array of quiz questions.
Identify the question text, options (A, B, C, D), correct option index (0 for first option, 1 for second, 2 for third, 3 for fourth), points (default 1), and any explanation.

RAW TEXT:
${rawText}

Return ONLY valid JSON matching this schema:
[
  {
    "text": "دەقی پرسیار",
    "type": "multiple_choice",
    "options": ["هەڵبژاردەی ١", "هەڵبژاردەی ٢", "هەڵبژاردەی ٣", "هەڵبژاردەی ٤"],
    "correctOptionIndex": 0,
    "points": 1,
    "explanation": "شیکردنەوەی وەڵامەکە ئەگەر هەبێت"
  }
]`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const parsedJson = JSON.parse(response.text || '[]');
    if (Array.isArray(parsedJson) && parsedJson.length > 0) {
      const formattedQuestions: Question[] = parsedJson.map((q: any, i: number) => ({
        id: `q_ai_${Date.now()}_${i + 1}`,
        text: q.text || `پرسیاری ${i + 1}`,
        type: q.type === 'true_false' ? 'true_false' : 'multiple_choice',
        options: Array.isArray(q.options) && q.options.length >= 2 ? q.options : ['ڕاستە', 'هەڵەیە'],
        correctOptionIndex: typeof q.correctOptionIndex === 'number' ? q.correctOptionIndex : 0,
        points: Number(q.points) || 1,
        explanation: q.explanation || ''
      }));

      return res.json({
        success: true,
        questions: formattedQuestions,
        count: formattedQuestions.length,
        method: 'ai_gemini'
      });
    }

    // Fallback if AI JSON was empty
    const fallback = fallbackRegexParse(rawText);
    res.json({ success: true, questions: fallback, count: fallback.length, method: 'fallback_regex' });
  } catch (err) {
    console.error('AI Bulk Parser Error:', err);
    const fallback = fallbackRegexParse(rawText);
    res.json({ success: true, questions: fallback, count: fallback.length, method: 'fallback_regex' });
  }
});

// 15. AI Quiz Generator by Topic
app.post('/api/ai/generate-quiz', async (req, res) => {
  const { topic, questionCount, difficulty } = req.body;
  const count = Math.min(Math.max(Number(questionCount) || 5, 1), 50);

  const ai = getGenAI();
  if (!ai) {
    return res.status(503).json({ error: 'سیستەمی ژیری دەستکرد لە ئێستادا بەردەست نییە' });
  }

  try {
    const prompt = `دروستکردنی کویزێکی پێشکەوتوو بە زمانی کوردی سۆرانی.
بابەت: "${topic || 'زانیاری گشتی'}"
ژمارەی پرسیارەکان: ${count}
ئاستی قورسی: ${difficulty || 'مامناوەند'}

تکایە ${count} پرسیاری هەمەچەشن و ستاندارد دروست بکە بە ٤ هەڵبژاردەی ڕوون و وەڵامی دروست و شیکردنەوە.

Return valid JSON as an array of objects:
[
  {
    "text": "دەقی پرسیار بە کوردی",
    "type": "multiple_choice",
    "options": ["A", "B", "C", "D"],
    "correctOptionIndex": 0,
    "points": 1,
    "explanation": "شیکردنەوەی وەڵامی ڕاست"
  }
]`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const parsed = JSON.parse(response.text || '[]');
    const formattedQuestions: Question[] = parsed.map((q: any, i: number) => ({
      id: `q_gen_${Date.now()}_${i + 1}`,
      text: q.text,
      type: 'multiple_choice',
      options: q.options,
      correctOptionIndex: q.correctOptionIndex ?? 0,
      points: q.points || 1,
      explanation: q.explanation || ''
    }));

    res.json({ success: true, questions: formattedQuestions });
  } catch (err) {
    console.error('AI Generate Quiz Error:', err);
    res.status(500).json({ error: 'نەتوانرا پرسیارەکان بە AI دروست بکرێن' });
  }
});

// SERVE VITE DEVELOPMENT / PRODUCTION
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[QuizMaster Kurd] Server running on port ${PORT}`);
  });
}

startServer();
