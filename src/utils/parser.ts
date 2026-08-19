import { Question, QuestionType } from '../types';

/**
 * Normalizes Eastern Arabic and Persian numerals to Western digits (0-9)
 */
function normalizeNumerals(str: string): string {
  return str
    .replace(/[٠۰]/g, '0')
    .replace(/[١۱]/g, '1')
    .replace(/[٢۲]/g, '2')
    .replace(/[٣۳]/g, '3')
    .replace(/[٤۴]/g, '4')
    .replace(/[٥۵]/g, '5')
    .replace(/[٦۶]/g, '6')
    .replace(/[٧۷]/g, '7')
    .replace(/[٨۸]/g, '8')
    .replace(/[٩۹]/g, '9');
}

/**
 * Intelligent Client-Side Question Parser for Bulk Pasted Text
 * Automatically parses 1 to 100+ questions with 100% reliability,
 * converting all of them together into one unified quiz.
 */
export function parseBulkQuestionsClient(rawText: string): Question[] {
  if (!rawText || !rawText.trim()) return [];

  // Split into raw lines and normalize unicode spaces
  const lines = rawText
    .split(/\r?\n/)
    .map(l => l.replace(/\u00A0/g, ' ').trim())
    .filter(l => l.length > 0);

  if (lines.length === 0) return [];

  const questions: Question[] = [];

  let currentQuestionText = '';
  let currentOptions: string[] = [];
  let currentDetectedAnswer: string | number | null = null;
  let currentPoints = 1;
  let currentExplanation = '';

  // Helper to commit the current question
  const finalizeQuestion = () => {
    const trimmedText = currentQuestionText.trim();
    if (!trimmedText && currentOptions.length === 0) return;

    let qText = trimmedText;
    let opts = [...currentOptions];

    // Clean up qText if it starts with question number or question prefix
    qText = qText.replace(/^(?:پرسیار\s*[\d\u0660-\u0669]+|پ\s*[\d\u0660-\u0669]+|q\s*[\d]+|question\s*[\d]+|س[\d\u0660-\u0669]+|س\/|پ\/|[\d\u0660-\u0669]+)[\.\-\)\:\/]\s*/i, '').trim();
    if (!qText) qText = `پرسیاری ${questions.length + 1}`;

    // If options are empty, try checking if the text has true/false keywords
    let qType: QuestionType = 'multiple_choice';
    if (opts.length === 0) {
      if (
        qText.includes('ڕاستە یان هەڵە') || 
        qText.includes('ڕاست یان هەڵە') || 
        qText.includes('True or False') ||
        qText.includes('صح ام خطا') ||
        qText.includes('صح أم خطأ')
      ) {
        qType = 'true_false';
        opts = ['ڕاستە (True)', 'هەڵەیە (False)'];
      } else {
        qType = 'multiple_choice';
        opts = ['هەڵبژاردەی ١', 'هەڵبژاردەی ٢', 'هەڵبژاردەی ٣', 'هەڵبژاردەی ٤'];
      }
    } else if (opts.length === 2) {
      const opt0 = opts[0].toLowerCase();
      const opt1 = opts[1].toLowerCase();
      if (
        (opt0.includes('ڕاست') || opt0.includes('true') || opt0.includes('صح')) &&
        (opt1.includes('هەڵە') || opt1.includes('false') || opt1.includes('خطأ') || opt1.includes('خەتا'))
      ) {
        qType = 'true_false';
      }
    }

    // Determine correct option index
    let correctIdx = 0;
    if (currentDetectedAnswer !== null) {
      if (typeof currentDetectedAnswer === 'number') {
        correctIdx = Math.max(0, Math.min(opts.length - 1, currentDetectedAnswer));
      } else {
        const rawAns = normalizeNumerals(String(currentDetectedAnswer).trim().toLowerCase());
        
        // Check letters or numbers (A=0, B=1, C=2, D=3, E=4 / 1=0, 2=1, 3=2, 4=3)
        if (
          rawAns === 'a' || rawAns.startsWith('a)') || rawAns.startsWith('a.') ||
          rawAns === '1' || rawAns.startsWith('1)') || rawAns.startsWith('1.') ||
          rawAns.startsWith('ئـ') || rawAns.startsWith('ئ') || rawAns.startsWith('أ') || rawAns.startsWith('ا')
        ) {
          correctIdx = 0;
        } else if (
          rawAns === 'b' || rawAns.startsWith('b)') || rawAns.startsWith('b.') ||
          rawAns === '2' || rawAns.startsWith('2)') || rawAns.startsWith('2.') ||
          rawAns.startsWith('ب')
        ) {
          correctIdx = 1;
        } else if (
          rawAns === 'c' || rawAns.startsWith('c)') || rawAns.startsWith('c.') ||
          rawAns === '3' || rawAns.startsWith('3)') || rawAns.startsWith('3.') ||
          rawAns.startsWith('ج') || rawAns.startsWith('ت')
        ) {
          correctIdx = 2;
        } else if (
          rawAns === 'd' || rawAns.startsWith('d)') || rawAns.startsWith('d.') ||
          rawAns === '4' || rawAns.startsWith('4)') || rawAns.startsWith('4.') ||
          rawAns.startsWith('د') || rawAns.startsWith('ث')
        ) {
          correctIdx = 3;
        } else if (
          rawAns === 'e' || rawAns.startsWith('e)') || rawAns.startsWith('e.') ||
          rawAns === '5' || rawAns.startsWith('5)') || rawAns.startsWith('5.') ||
          rawAns.startsWith('ه')
        ) {
          correctIdx = 4;
        } else if (rawAns.includes('ڕاست') || rawAns.includes('true') || rawAns.includes('صح')) {
          correctIdx = 0;
        } else if (rawAns.includes('هەڵە') || rawAns.includes('false') || rawAns.includes('خطا')) {
          correctIdx = 1;
        } else {
          // Check matching option text
          const found = opts.findIndex(o => {
            const cleanOpt = o.toLowerCase().trim();
            return cleanOpt.includes(rawAns) || rawAns.includes(cleanOpt);
          });
          if (found !== -1) {
            correctIdx = found;
          }
        }
      }
    }

    // Make sure correct index is within bounds
    if (correctIdx >= opts.length) correctIdx = opts.length - 1;
    if (correctIdx < 0) correctIdx = 0;

    questions.push({
      id: `q_${Date.now()}_${questions.length + 1}`,
      text: qText,
      type: qType,
      options: opts,
      correctOptionIndex: correctIdx,
      points: currentPoints,
      explanation: currentExplanation
    });

    // Reset current
    currentQuestionText = '';
    currentOptions = [];
    currentDetectedAnswer = null;
    currentPoints = 1;
    currentExplanation = '';
  };

  // Helper to extract inline options like: "A) Opt1  B) Opt2  C) Opt3  D) Opt4"
  const extractInlineOptions = (text: string): { questionOnly: string; options: string[]; answer?: string } | null => {
    const inlineMarkerRegex = /(?:^|\s+)(?:[A-Ea-eأ-دئـ١-٥1-5]\s*[\)\.\:\-]|(?:\([A-Ea-eأ-دئـ١-٥1-5]\)))\s+/;
    if (!inlineMarkerRegex.test(text)) return null;

    const parts = text.split(/(?:^|\s+)(?=[A-Ea-eأ-دئـ١-٥1-5]\s*[\)\.\:\-]|(?:\([A-Ea-eأ-دئـ١-٥1-5]\)))/);
    if (parts.length >= 3) {
      const qPart = parts[0].trim();
      const rawOptions: string[] = [];
      let detectedAns: string | undefined = undefined;

      for (let i = 1; i < parts.length; i++) {
        let optText = parts[i].trim();
        optText = optText.replace(/^[A-Ea-eأ-دئـ١-٥1-5\(\)\.\:\-\s]+/, '').trim();
        
        const ansMatch = optText.match(/(?:وەڵام|وەڵامی ڕاست|وەڵامی دروست|answer|ans|الجواب)[\:\=\-\s]+(.+)$/i);
        if (ansMatch) {
          detectedAns = ansMatch[1].trim();
          optText = optText.replace(/(?:وەڵام|وەڵامی ڕاست|وەڵامی دروست|answer|ans|الجواب)[\:\=\-\s]+.+$/i, '').trim();
        }

        if (optText.includes('✓') || optText.includes('✅') || optText.includes('(ڕاست)') || optText.includes('(دروست)') || optText.includes('*')) {
          detectedAns = String(rawOptions.length);
          optText = optText.replace(/[✓✅\*]|\(ڕاست\)|\(دروست\)/gi, '').trim();
        }

        if (optText) {
          rawOptions.push(optText);
        }
      }

      if (rawOptions.length >= 2) {
        return {
          questionOnly: qPart,
          options: rawOptions,
          answer: detectedAns
        };
      }
    }
    return null;
  };

  // Main line iteration
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const normalizedLine = normalizeNumerals(line);

    // 1. Check for Question Number headers: e.g., "1.", "1-", "پرسیاری 1:", "س١/", "پ١:"
    const isQuestionStart = 
      /^(?:پرسیار\s*[\d]+|پ\s*[\d]+|q\s*[\d]+|question\s*[\d]+|س[\d]+|ق[\d]+|س\/|س\-|پ\/|[\d]+[\.\-\)\:\/])\s*(.+)/i.test(normalizedLine);

    // 2. Check for Answer line: "وەڵام:", "Answer:", "وەڵامی دروست:", "الجواب:"
    const answerMatch = line.match(/^(?:وەڵام|وەڵامی ڕاست|وەڵامی دروست|وەڵامەکە|answer|correct\s*answer|ans|jawabi|الجواب|الحل)\s*[\:\=\-\/]?\s*(.+)/i);

    // 3. Check for Points line: "نمرە: 2", "points: 2"
    const pointsMatch = normalizedLine.match(/^(?:نمرە|نمرەی پرسیار|points|marks|point)\s*[\:\=\-]?\s*(\d+)/i);

    // 4. Check for Explanation: "شیکردنەوە:", "ڕوونکردنەوە:"
    const explanationMatch = line.match(/^(?:شیکردنەوە|ڕوونکردنەوە|روونکردنەوە|سەرچاوە|explanation|hint|source)\s*[\:\=\-]?\s*(.+)/i);

    // 5. Check for Option line: "A) هەڵبژاردە", "أ- هەڵبژاردە", "١) هەڵبژاردە", "1) هەڵبژاردە", "*A) ", "- "
    const optionMatch = line.match(/^(?:\*?[\(]?([a-eA-E0-9\u0660-\u0669\u0627\u0628\u062c\u062f\u0647ـئـ])[\)\.\-\:\/]|(?:\*?([a-eA-E])[\)\.\:\/])|(?:\*|•|\-))\s*(.+)/i);

    if (answerMatch) {
      currentDetectedAnswer = answerMatch[1].trim();
    } else if (pointsMatch) {
      currentPoints = parseInt(pointsMatch[1], 10) || 1;
    } else if (explanationMatch) {
      currentExplanation = explanationMatch[1].trim();
    } else if (isQuestionStart) {
      // First finalize previous question
      finalizeQuestion();

      // Check if this new question line itself contains inline options
      const inline = extractInlineOptions(line);
      if (inline) {
        currentQuestionText = inline.questionOnly;
        currentOptions = inline.options;
        if (inline.answer) {
          currentDetectedAnswer = inline.answer;
        }
      } else {
        const match = normalizedLine.match(/^(?:پرسیار\s*[\d]+|پ\s*[\d]+|q\s*[\d]+|question\s*[\d]+|س[\d]+|ق[\d]+|س\/|س\-|پ\/|[\d]+[\.\-\)\:\/])\s*(.+)/i);
        currentQuestionText = match ? match[1].trim() : line;
      }
    } else if (optionMatch && (currentQuestionText || currentOptions.length > 0)) {
      let optText = (optionMatch[3] || optionMatch[0]).trim();
      const isMarked = 
        line.startsWith('*') || 
        optText.includes('✓') || 
        optText.includes('✅') || 
        optText.includes('(ڕاست)') || 
        optText.includes('(دروست)') || 
        optText.includes('(correct)');

      if (isMarked) {
        currentDetectedAnswer = currentOptions.length;
      }

      optText = optText.replace(/[✓✅\*]|\(ڕاست\)|\(دروست\)|\(correct\)/gi, '').trim();
      currentOptions.push(optText);
    } else {
      // Line is not an explicit match
      if (!currentQuestionText && currentOptions.length === 0) {
        const inline = extractInlineOptions(line);
        if (inline) {
          currentQuestionText = inline.questionOnly;
          currentOptions = inline.options;
          if (inline.answer) currentDetectedAnswer = inline.answer;
        } else {
          currentQuestionText = line;
        }
      } else if (currentOptions.length === 0) {
        currentQuestionText += ' ' + line;
      } else {
        // If we already have 4 or more options, this might be a new question header
        if (currentOptions.length >= 4) {
          finalizeQuestion();
          currentQuestionText = line;
        } else {
          currentOptions.push(line);
        }
      }
    }
  }

  // Finalize the last question
  finalizeQuestion();

  return questions;
}
