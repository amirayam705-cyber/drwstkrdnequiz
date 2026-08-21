import React, { useState, useEffect } from 'react';
import { Quiz, Question, CustomButton, QuizSubmission, Language, ThemeMode } from '../types';
import { TRANSLATIONS } from '../constants';
import { 
  Clock, AlertTriangle, CheckCircle2, XCircle, ArrowLeft, ArrowRight,
  Send, User as UserIcon, Phone, BookOpen, Lock, Sparkles, ExternalLink,
  RotateCcw, ShieldAlert, Award, FileText, LogOut, CheckCheck
} from 'lucide-react';

interface ParticipantExamViewProps {
  quiz: Quiz;
  onExit: () => void;
  onSubmissionCreated?: (sub: QuizSubmission) => void;
  lang?: Language;
  theme?: ThemeMode;
}

export const ParticipantExamView: React.FC<ParticipantExamViewProps> = ({
  quiz,
  onExit,
  onSubmissionCreated,
  lang = 'ku',
  theme = 'light'
}) => {
  const t = TRANSLATIONS[lang];
  const isDark = theme === 'dark';
  const isRtl = lang !== 'en';

  // Phase: 'register' | 'testing' | 'submitted' | 'exited'
  const [phase, setPhase] = useState<'register' | 'testing' | 'submitted' | 'exited'>('register');

  // Student Info
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [group, setGroup] = useState('');

  // Exam Progress
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [tabSwitches, setTabSwitches] = useState(0);
  const [showTabWarning, setShowTabWarning] = useState(false);

  // Timer State
  const timeLimitSeconds = (quiz.settings.timeLimitMinutes || 0) * 60;
  const [timeLeft, setTimeLeft] = useState(timeLimitSeconds);
  const [startTime, setStartTime] = useState<number>(0);
  const [timeSpentSeconds, setTimeSpentSeconds] = useState(0);

  // Submission Results State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resultData, setResultData] = useState<{
    score: number;
    totalPossible: number;
    percentage: number;
    isPassed: boolean;
    questionReviews?: any[];
    customButtons?: CustomButton[];
    customCompletionMessage?: string;
  } | null>(null);

  const [registerError, setRegisterError] = useState('');

  // Check if Quiz is closed by teacher
  if (quiz.isClosed) {
    return (
      <div className={`max-w-xl mx-auto py-16 px-4 text-center space-y-6 animate-fadeIn`} dir={isRtl ? 'rtl' : 'ltr'}>
        <div className={`w-20 h-20 rounded-3xl flex items-center justify-center mx-auto border ${
          isDark ? 'bg-rose-950/40 border-rose-800/80 text-rose-400' : 'bg-rose-100 border-rose-300 text-rose-600'
        }`}>
          <Lock className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h2 className={`text-2xl font-black ${isDark ? 'text-white' : 'text-stone-950'}`}>
            {lang === 'en' ? 'Exam is Closed 🔒' : lang === 'ar' ? 'الاختبار مغلق حالياً 🔒' : 'تاقیکردنەوەکە ڕاگیراوە (قەپاتکراوە) 🔒'}
          </h2>
          <p className={`text-xs sm:text-sm leading-relaxed max-w-md mx-auto ${isDark ? 'text-stone-400' : 'text-stone-600'}`}>
            {lang === 'en' ? 'This exam has been closed by the creator. Please check back later.' : lang === 'ar' ? 'تم إغلاق هذا الرابط من قبل المشرف على الاختبار.' : 'ئەم بەستەرە لەلایەن مامۆستا یان خاوەنی تاقیکردنەوەکە داخراوە چونکە کاتی تاقیکردنەوە تەواو بووە.'}
          </p>
        </div>
        <button
          onClick={onExit}
          className={`px-6 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-2 ${
            isDark ? 'bg-stone-800 hover:bg-stone-700 text-stone-200' : 'bg-stone-200 hover:bg-stone-300 text-stone-900'
          }`}
        >
          <LogOut className="w-4 h-4 text-rose-400" />
          <span>{lang === 'en' ? 'Exit Exam' : lang === 'ar' ? 'الخروج من الاختبار' : 'دەرچوون لە تاقیکردنەوە'}</span>
        </button>
      </div>
    );
  }

  // Timer Effect
  useEffect(() => {
    if (phase !== 'testing' || timeLimitSeconds === 0) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [phase, timeLimitSeconds]);

  // Anti-Cheat Tab Switch Monitoring
  useEffect(() => {
    if (phase !== 'testing' || !quiz.settings.antiCheatEnabled) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitches(prev => prev + 1);
        setShowTabWarning(true);
        setTimeout(() => setShowTabWarning(false), 4000);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [phase, quiz.settings.antiCheatEnabled]);

  // Start Exam
  const handleStartExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setRegisterError(lang === 'en' ? 'Please enter your full name' : lang === 'ar' ? 'يرجى إدخال اسمك الكامل' : 'تکایە ناوی تەواوی خۆت بنووسە');
      return;
    }
    setRegisterError('');
    setStartTime(Date.now());
    setPhase('testing');
  };

  // Select Answer for Current Question
  const handleSelectOption = (questionId: string, optionIndex: number) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: optionIndex
    }));
  };

  // Submit Exam
  const handleSubmitExam = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    const elapsed = Math.round((Date.now() - startTime) / 1000);
    setTimeSpentSeconds(elapsed);

    try {
      const res = await fetch(`/api/quiz/${quiz.id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          participantName: name.trim(),
          participantPhone: phone.trim(),
          participantGroup: group.trim(),
          answers,
          timeSpentSeconds: elapsed,
          tabSwitchCount: tabSwitches
        })
      });

      const data = await res.json();
      if (data.success && data.submission) {
        setResultData({
          score: data.score,
          totalPossible: data.totalPossiblePoints,
          percentage: data.percentage,
          isPassed: data.isPassed,
          questionReviews: data.questionReviews,
          customButtons: data.customButtons || quiz.settings.customButtons?.filter(b => b.isActive) || [],
          customCompletionMessage: data.customCompletionMessage || quiz.settings.customCompletionMessage
        });
        saveLocalSubmission(data.submission);
        setPhase('submitted');
      } else {
        localGradeExam(elapsed);
      }
    } catch {
      localGradeExam(elapsed);
    } finally {
      setIsSubmitting(false);
    }
  };

  const saveLocalSubmission = (sub: QuizSubmission) => {
    try {
      const saved = localStorage.getItem('kurd_submissions');
      const list = saved ? JSON.parse(saved) : [];
      const updated = [sub, ...list.filter((s: any) => s.id !== sub.id)];
      localStorage.setItem('kurd_submissions', JSON.stringify(updated));
      onSubmissionCreated?.(sub);
    } catch (e) {}
  };

  const handleAutoSubmit = () => {
    handleSubmitExam();
  };

  const localGradeExam = (elapsed: number) => {
    let score = 0;
    let totalPossible = 0;
    const reviews: any[] = [];

    quiz.questions.forEach(q => {
      const selected = answers[q.id];
      const isCorrect = selected !== undefined && selected === q.correctOptionIndex;
      const points = isCorrect ? (q.points || 1) : 0;
      score += points;
      totalPossible += (q.points || 1);

      reviews.push({
        questionId: q.id,
        questionText: q.text,
        options: q.options,
        studentAnswer: selected,
        correctAnswer: q.correctOptionIndex,
        isCorrect,
        awardedPoints: points,
        maxPoints: q.points || 1,
        explanation: q.explanation
      });
    });

    const percentage = totalPossible > 0 ? Math.round((score / totalPossible) * 100) : 0;
    const isPassed = percentage >= (quiz.settings.passingScorePercent || 50);

    const sub: QuizSubmission = {
      id: 'sub_' + Date.now(),
      quizId: quiz.id,
      quizTitle: quiz.title,
      participantName: name.trim() || 'خوێندکار',
      participantPhone: phone.trim(),
      participantGroup: group.trim(),
      answers,
      score,
      totalPossiblePoints: totalPossible,
      percentage,
      isPassed,
      timeSpentSeconds: elapsed,
      tabSwitchCount: tabSwitches,
      submittedAt: new Date().toISOString()
    };

    saveLocalSubmission(sub);

    setResultData({
      score,
      totalPossible,
      percentage,
      isPassed,
      questionReviews: quiz.settings.showCorrectAnswersAfterSubmission ? reviews : undefined,
      customButtons: quiz.settings.customButtons?.filter(b => b.isActive) || [],
      customCompletionMessage: quiz.settings.customCompletionMessage
    });
    setPhase('submitted');
  };

  const currentQ = quiz.questions[currentQuestionIndex];
  const answeredCount = Object.keys(answers).length;
  const progressPercent = Math.round((answeredCount / quiz.questions.length) * 100);

  // Format Time Remaining (MM:SS)
  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-16 animate-fadeIn" dir={isRtl ? 'rtl' : 'ltr'}>
      
      {/* ---------------- PHASE 1: REGISTRATION / STUDENT NAME INPUT ---------------- */}
      {phase === 'register' && (
        <div className={`border rounded-3xl p-6 sm:p-10 shadow-2xl space-y-6 transition-all ${
          isDark ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200 shadow-lg'
        }`}>
          
          {/* Header */}
          <div className="text-center space-y-2">
            <span className={`text-[11px] font-bold px-3 py-1 rounded-full border ${
              isDark ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-emerald-100 text-emerald-800 border-emerald-300'
            }`}>
              {quiz.category || (lang === 'en' ? 'General' : 'گشتی')}
            </span>
            <h1 className={`text-2xl sm:text-3xl font-black tracking-tight ${isDark ? 'text-white' : 'text-stone-950'}`}>
              {quiz.title}
            </h1>
            <p className={`text-xs sm:text-sm max-w-xl mx-auto leading-relaxed ${isDark ? 'text-stone-300' : 'text-stone-600'}`}>
              {quiz.description || (lang === 'en' ? 'Please enter your information to begin the exam.' : lang === 'ar' ? 'يرجى إدخال معلوماتك للبدء في الاختبار.' : 'تکایە ناوی خۆت بنووسە بۆ دەستپێکردنی تاقیکردنەوە.')}
            </p>
          </div>

          {/* Exam Details Grid */}
          <div className={`grid grid-cols-3 gap-3 p-4 rounded-2xl border text-center ${
            isDark ? 'bg-stone-950 border-stone-800' : 'bg-stone-50 border-stone-200'
          }`}>
            <div>
              <span className={`text-[10px] font-bold block ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>{t.questionsCount}</span>
              <span className={`text-base font-black ${isDark ? 'text-white' : 'text-stone-900'}`}>{quiz.questions.length}</span>
            </div>
            <div>
              <span className={`text-[10px] font-bold block ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>{t.timeLimit}</span>
              <span className="text-base font-black text-emerald-500">
                {quiz.settings.timeLimitMinutes > 0 ? `${quiz.settings.timeLimitMinutes} ${lang === 'en' ? 'min' : 'خولەک'}` : (lang === 'en' ? 'No limit' : 'بێ کات')}
              </span>
            </div>
            <div>
              <span className={`text-[10px] font-bold block ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>{t.passRate}</span>
              <span className={`text-base font-black ${isDark ? 'text-white' : 'text-stone-900'}`}>{quiz.settings.passingScorePercent}%</span>
            </div>
          </div>

          {registerError && (
            <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold">
              ⚠️ {registerError}
            </div>
          )}

          {/* Registration Form */}
          <form onSubmit={handleStartExam} className="space-y-4">
            
            {/* Full Name (Mandatory) */}
            <div className="space-y-1.5">
              <label className={`text-xs font-bold ${isDark ? 'text-stone-300' : 'text-stone-700'}`}>
                {lang === 'ku' ? 'ناوی چواری بەشداربوو / خوێندکار (پێویستە):' : lang === 'ar' ? 'الاسم الكامل للطالب (مطلوب):' : 'Full Name (Required):'}
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={lang === 'ku' ? 'نموونە: محمد عبدالله عبدالرحمن' : lang === 'ar' ? 'مثال: محمد عبدالله عبدالرحمن' : 'e.g. Muhammad Abdullah'}
                  className={`w-full ${isRtl ? 'pl-10 pr-4' : 'pr-10 pl-4'} py-3.5 rounded-2xl border text-sm font-bold outline-none transition-all ${
                    isDark 
                      ? 'bg-stone-950 border-stone-800 focus:border-emerald-500 text-white' 
                      : 'bg-stone-50 border-stone-300 focus:border-emerald-600 text-stone-900'
                  }`}
                />
                <UserIcon className={`w-4 h-4 absolute ${isRtl ? 'left-4' : 'right-4'} top-4 ${isDark ? 'text-stone-500' : 'text-stone-400'}`} />
              </div>
            </div>

            {/* Group or Class */}
            {quiz.settings.requireGroup && (
              <div className="space-y-1.5">
                <label className={`text-xs font-bold ${isDark ? 'text-stone-300' : 'text-stone-700'}`}>
                  {lang === 'ku' ? 'پۆل یان ناوی گرووپ:' : lang === 'ar' ? 'الفصل أو الشعبة:' : 'Class or Group Name:'}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={group}
                    onChange={(e) => setGroup(e.target.value)}
                    placeholder={lang === 'ku' ? 'نموونە: پۆلی دوانزەی زانستی A' : lang === 'ar' ? 'مثال: الصف الثاني عشر أ' : 'e.g. Grade 12 - Section A'}
                    className={`w-full ${isRtl ? 'pl-10 pr-4' : 'pr-10 pl-4'} py-3 rounded-2xl border text-xs outline-none transition-all ${
                      isDark 
                        ? 'bg-stone-950 border-stone-800 focus:border-emerald-500 text-white' 
                        : 'bg-stone-50 border-stone-300 focus:border-emerald-600 text-stone-900'
                    }`}
                  />
                  <BookOpen className={`w-4 h-4 absolute ${isRtl ? 'left-4' : 'right-4'} top-3.5 ${isDark ? 'text-stone-500' : 'text-stone-400'}`} />
                </div>
              </div>
            )}

            {/* Phone Number (Optional) */}
            {quiz.settings.requirePhone && (
              <div className="space-y-1.5">
                <label className={`text-xs font-bold ${isDark ? 'text-stone-300' : 'text-stone-700'}`}>
                  {lang === 'ku' ? 'ژمارەی مۆبایل:' : lang === 'ar' ? 'رقم الهاتف:' : 'Phone Number:'}
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0770xxxxxxx"
                    className={`w-full ${isRtl ? 'pl-10 pr-4' : 'pr-10 pl-4'} py-3 rounded-2xl border text-xs outline-none font-mono dir-ltr transition-all ${
                      isDark 
                        ? 'bg-stone-950 border-stone-800 focus:border-emerald-500 text-white' 
                        : 'bg-stone-50 border-stone-300 focus:border-emerald-600 text-stone-900'
                    }`}
                  />
                  <Phone className={`w-4 h-4 absolute ${isRtl ? 'left-4' : 'right-4'} top-3.5 ${isDark ? 'text-stone-500' : 'text-stone-400'}`} />
                </div>
              </div>
            )}

            {quiz.settings.antiCheatEnabled && (
              <div className={`p-3 rounded-2xl border text-xs flex items-center gap-2 ${
                isDark ? 'bg-amber-950/30 border-amber-800/40 text-amber-300' : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}>
                <ShieldAlert className="w-4 h-4 shrink-0 text-amber-500" />
                <span>
                  {lang === 'ku' ? 'ئاگاداری: چوونە دەرەوە لە تابی تاقیکردنەوە تۆمار دەکرێت بۆ مامۆستا!' : lang === 'ar' ? 'تنبيه: مغادرة نافذة الاختبار يتم تسجيلها للمشرف!' : 'Notice: Leaving the exam tab is recorded for the administrator!'}
                </span>
              </div>
            )}

            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-sm shadow-xl shadow-emerald-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
              >
                <span>{lang === 'ku' ? 'دەستپێکردنی تاقیکردنەوە 🚀' : lang === 'ar' ? 'بدء الاختبار الآن 🚀' : 'Start Exam Now 🚀'}</span>
              </button>
            </div>

          </form>

        </div>
      )}

      {/* ---------------- PHASE 2: ACTIVE EXAM IN PROGRESS ---------------- */}
      {phase === 'testing' && currentQ && (
        <div className="space-y-5">
          
          {/* Anti-Cheat Alert Pop */}
          {showTabWarning && (
            <div className="p-3 rounded-2xl bg-rose-600 text-white font-bold text-xs flex items-center justify-between shadow-lg animate-bounce">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                <span>
                  {lang === 'ku' ? `ئاگاداری: تۆ لە تابی تاقیکردنەوە چوویتە دەرەوە! (${tabSwitches} جار)` : lang === 'ar' ? `تحذير: لقد غادرت صفحة الاختبار! (${tabSwitches} مرة)` : `Warning: You left the exam tab! (${tabSwitches} times)`}
                </span>
              </div>
            </div>
          )}

          {/* Exam Header (Progress & Countdown Timer) */}
          <div className={`border rounded-3xl p-4 sm:p-5 flex items-center justify-between shadow-lg transition-all ${
            isDark ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200'
          }`}>
            <div>
              <span className={`text-[11px] font-bold block ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
                {lang === 'ku' ? 'بەشداربوو:' : lang === 'ar' ? 'المشارك:' : 'Participant:'} <span className={isDark ? 'text-white' : 'text-stone-950'}>{name}</span>
              </span>
              <div className="text-xs font-black text-emerald-500">
                {lang === 'ku' ? `پرسیاری ${currentQuestionIndex + 1} لە ${quiz.questions.length}` : lang === 'ar' ? `السؤال ${currentQuestionIndex + 1} من ${quiz.questions.length}` : `Question ${currentQuestionIndex + 1} of ${quiz.questions.length}`}
              </div>
            </div>

            {/* Countdown Clock */}
            {timeLimitSeconds > 0 && (
              <div className={`flex items-center gap-2 px-3.5 py-1.5 rounded-2xl font-mono text-sm font-black border transition-all ${
                timeLeft < 120 
                  ? 'bg-rose-500/20 border-rose-500 text-rose-500 animate-pulse' 
                  : isDark ? 'bg-stone-950 border-stone-800 text-emerald-400' : 'bg-stone-100 border-stone-300 text-emerald-700'
              }`}>
                <Clock className="w-4 h-4" />
                <span>{formatTimer(timeLeft)}</span>
              </div>
            )}
          </div>

          {/* Progress Bar */}
          <div className={`w-full h-2 rounded-full overflow-hidden border ${isDark ? 'bg-stone-900 border-stone-800' : 'bg-stone-200 border-stone-300'}`}>
            <div
              className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Question Card */}
          <div className={`border rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl transition-all ${
            isDark ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200'
          }`}>
            
            <div className="flex items-center justify-between">
              <span className={`text-xs font-bold px-3 py-1 rounded-xl border ${
                isDark ? 'bg-stone-950 border-stone-800 text-stone-400' : 'bg-stone-100 border-stone-200 text-stone-600'
              }`}>
                {t.points}: {currentQ.points || 1}
              </span>
              <span className={`text-xs font-bold ${isDark ? 'text-stone-500' : 'text-stone-400'}`}>
                {lang === 'ku' ? `وەڵامدراوە: ${answeredCount} لە ${quiz.questions.length}` : lang === 'ar' ? `تمت الإجابة: ${answeredCount} من ${quiz.questions.length}` : `Answered: ${answeredCount} of ${quiz.questions.length}`}
              </span>
            </div>

            {/* Question Text */}
            <h2 className={`text-lg sm:text-xl font-black leading-relaxed ${isDark ? 'text-white' : 'text-stone-950'}`}>
              {currentQ.text}
            </h2>

            {/* Options List */}
            <div className="space-y-2.5 sm:space-y-3 pt-2">
              {currentQ.options.map((opt, optIdx) => {
                const isSelected = answers[currentQ.id] === optIdx;
                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => handleSelectOption(currentQ.id, optIdx)}
                    className={`w-full p-3.5 sm:p-4 min-h-[52px] rounded-2xl border transition-all flex items-center justify-between group cursor-pointer active:scale-[0.98] text-right ${
                      isSelected
                        ? 'bg-emerald-500/15 border-emerald-500 text-emerald-600 font-bold shadow-md shadow-emerald-500/10'
                        : isDark 
                          ? 'bg-stone-950 border-stone-800 hover:border-stone-700 text-stone-300' 
                          : 'bg-stone-50 border-stone-200 hover:border-stone-400 text-stone-800'
                    }`}
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0 pr-1">
                      <div className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center text-xs font-black transition-all ${
                        isSelected 
                          ? 'bg-emerald-500 text-stone-950' 
                          : isDark ? 'bg-stone-800 text-stone-400' : 'bg-stone-200 text-stone-600'
                      }`}>
                        {String.fromCharCode(65 + optIdx)}
                      </div>
                      <span className="text-xs sm:text-sm font-medium leading-relaxed break-words">{opt}</span>
                    </div>

                    <div className={`w-5 h-5 shrink-0 rounded-full border-2 flex items-center justify-center transition-all ${
                      isSelected ? 'border-emerald-500 bg-emerald-500' : 'border-stone-400'
                    }`}>
                      {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                    </div>
                  </button>
                );
              })}
            </div>

          </div>

          {/* Navigation & Submit Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
            <button
              type="button"
              disabled={currentQuestionIndex === 0}
              onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
              className={`py-3 px-5 rounded-2xl border text-xs font-bold disabled:opacity-30 transition-all flex items-center justify-center gap-2 cursor-pointer ${
                isDark ? 'bg-stone-900 hover:bg-stone-800 text-stone-300 border-stone-800' : 'bg-white hover:bg-stone-100 text-stone-700 border-stone-300'
              }`}
            >
              <ArrowRight className={`w-4 h-4 ${isRtl ? '' : 'rotate-180'}`} />
              <span>{lang === 'ku' ? 'پرسیاری پێشوو' : lang === 'ar' ? 'السابق' : 'Previous'}</span>
            </button>

            {currentQuestionIndex < quiz.questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
                className="py-3.5 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                <span>{lang === 'ku' ? 'پرسیاری دواتر' : lang === 'ar' ? 'التالي' : 'Next'}</span>
                <ArrowLeft className={`w-4 h-4 ${isRtl ? '' : 'rotate-180'}`} />
              </button>
            ) : (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSubmitExam}
                className="w-full sm:w-auto py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-stone-950 font-black text-xs sm:text-sm shadow-xl shadow-emerald-500/30 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 text-center"
              >
                <Send className="w-4 h-4 shrink-0" />
                <span className="truncate">{lang === 'ku' ? 'ناردنی تاقیکردنەوە و وەرگرتنی نمرە ✅' : lang === 'ar' ? 'إرسال الإجابات وعرض النتيجة ✅' : 'Submit Exam & View Results ✅'}</span>
              </button>
            )}
          </div>

        </div>
      )}

      {/* ---------------- PHASE 3: SUBMITTED & RESULTS SCORECARD ---------------- */}
      {phase === 'submitted' && resultData && (
        <div className="space-y-6 animate-fadeIn">
          
          {/* Main Scorecard Banner */}
          <div className={`border rounded-3xl p-6 sm:p-10 shadow-2xl space-y-6 text-center transition-all ${
            isDark ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200'
          }`}>
            
            {/* Status Icon */}
            <div className={`w-20 h-20 rounded-3xl flex items-center justify-center mx-auto border ${
              resultData.isPassed 
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500' 
                : 'bg-rose-500/10 border-rose-500/30 text-rose-500'
            }`}>
              {resultData.isPassed ? <Award className="w-10 h-10" /> : <XCircle className="w-10 h-10" />}
            </div>

            {/* Header */}
            <div className="space-y-1">
              <span className={`text-xs font-black px-3.5 py-1 rounded-full ${
                resultData.isPassed ? 'bg-emerald-500 text-stone-950' : 'bg-rose-500 text-white'
              }`}>
                {resultData.isPassed ? (lang === 'en' ? 'Passed 🌟' : 'دەرچووە 🌟') : (lang === 'en' ? 'Failed' : 'کەوتووە')}
              </span>
              <h2 className={`text-2xl sm:text-3xl font-black pt-2 ${isDark ? 'text-white' : 'text-stone-950'}`}>
                {name}
              </h2>
              <p className={`text-xs max-w-md mx-auto ${isDark ? 'text-stone-300' : 'text-stone-600'}`}>
                {resultData.customCompletionMessage || (lang === 'en' ? 'Congratulations! Your answers have been recorded successfully.' : lang === 'ar' ? 'تم تسجيل إجاباتك بنجاح.' : 'دەستخۆشیتان لێدەکەین! ئەنجامەکانت بە سەرکەوتوویی تۆمارکرا.')}
              </p>
            </div>

            {/* Big Marks Display */}
            <div className={`grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto p-4 rounded-2xl border ${
              isDark ? 'bg-stone-950 border-stone-800' : 'bg-stone-50 border-stone-200'
            }`}>
              <div>
                <span className={`text-[10px] font-bold block ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>{lang === 'en' ? 'Your Score' : 'نمرەی تۆ'}</span>
                <span className="text-2xl font-black text-emerald-500">{resultData.score} / {resultData.totalPossible}</span>
              </div>
              <div>
                <span className={`text-[10px] font-bold block ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>{lang === 'en' ? 'Percentage' : 'ڕێژە'}</span>
                <span className={`text-2xl font-black ${isDark ? 'text-white' : 'text-stone-950'}`}>{resultData.percentage}%</span>
              </div>
              <div>
                <span className={`text-[10px] font-bold block ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>{lang === 'en' ? 'Time Spent' : 'ماوەی خایەندراو'}</span>
                <span className={`text-sm font-bold pt-1 block ${isDark ? 'text-stone-300' : 'text-stone-700'}`}>
                  {Math.floor(timeSpentSeconds / 60)} {lang === 'en' ? 'min' : 'خولەک'}
                </span>
              </div>
              <div>
                <span className={`text-[10px] font-bold block ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>{lang === 'en' ? 'Tab Switches' : 'دەرچوون لە تاب'}</span>
                <span className={`text-sm font-bold pt-1 block ${isDark ? 'text-stone-300' : 'text-stone-700'}`}>{tabSwitches}</span>
              </div>
            </div>

            {/* Custom Owner Buttons (Telegram, Channel, Website) */}
            {resultData.customButtons && resultData.customButtons.length > 0 && (
              <div className={`space-y-3 pt-4 border-t ${isDark ? 'border-stone-800' : 'border-stone-200'}`}>
                <span className={`text-xs font-bold block ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
                  {lang === 'ku' ? 'لینک و چەناڵی فەرمیی خاوەنی تاقیکردنەوە:' : lang === 'ar' ? 'روابط المشرف على الاختبار:' : 'Official Links & Channels:'}
                </span>
                <div className="flex flex-wrap justify-center gap-3">
                  {resultData.customButtons.map(btn => (
                    <a
                      key={btn.id}
                      href={btn.url}
                      target="_blank"
                      rel="noreferrer"
                      className="px-6 py-3 rounded-2xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-black text-xs shadow-lg shadow-sky-600/20 transition-all flex items-center gap-2"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>{btn.label}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Question Breakdown / Reviews if enabled */}
          {resultData.questionReviews && resultData.questionReviews.length > 0 && (
            <div className={`border rounded-3xl p-6 sm:p-8 space-y-5 shadow-xl transition-all ${
              isDark ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200'
            }`}>
              <h3 className={`text-base font-black flex items-center gap-2 ${isDark ? 'text-white' : 'text-stone-950'}`}>
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                <span>{lang === 'ku' ? 'پێداچوونەوە بە پرسیار و وەڵامەکان' : lang === 'ar' ? 'مراجعة الأسئلة والإجابات' : 'Review Questions & Answers'}</span>
              </h3>

              <div className="space-y-4">
                {resultData.questionReviews.map((rev, rIdx) => (
                  <div
                    key={rev.questionId || rIdx}
                    className={`p-5 rounded-2xl border space-y-3 ${
                      rev.isCorrect 
                        ? isDark ? 'bg-emerald-950/20 border-emerald-900/40' : 'bg-emerald-50 border-emerald-200' 
                        : isDark ? 'bg-rose-950/20 border-rose-900/40' : 'bg-rose-50 border-rose-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-bold ${isDark ? 'text-white' : 'text-stone-900'}`}>
                        {rIdx + 1}. {rev.questionText}
                      </span>
                      <span className={`text-xs font-black px-2.5 py-0.5 rounded-lg ${
                        rev.isCorrect ? 'bg-emerald-500 text-stone-950' : 'bg-rose-500 text-white'
                      }`}>
                        {rev.awardedPoints} / {rev.maxPoints} {t.points}
                      </span>
                    </div>

                    {/* Options list */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                      {rev.options.map((opt: string, oIdx: number) => {
                        const isStudent = rev.studentAnswer === oIdx;
                        const isRight = rev.correctAnswer === oIdx;

                        return (
                          <div
                            key={oIdx}
                            className={`p-2.5 rounded-xl border flex items-center justify-between ${
                              isRight
                                ? isDark ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold' : 'bg-emerald-100 border-emerald-300 text-emerald-900 font-bold'
                                : isStudent && !isRight
                                ? isDark ? 'bg-rose-500/20 border-rose-500 text-rose-300 line-through' : 'bg-rose-100 border-rose-300 text-rose-800 line-through'
                                : isDark ? 'bg-stone-950 border-stone-800 text-stone-400' : 'bg-white border-stone-200 text-stone-600'
                            }`}
                          >
                            <span>{opt}</span>
                            {isRight && <span className="text-[10px] bg-emerald-500 text-stone-950 px-1.5 py-0.5 rounded font-bold">✓</span>}
                          </div>
                        );
                      })}
                    </div>

                    {rev.explanation && (
                      <p className={`text-[11px] p-2.5 rounded-xl border ${
                        isDark ? 'bg-stone-950 border-stone-800 text-stone-400' : 'bg-stone-100 border-stone-200 text-stone-600'
                      }`}>
                        💡 {rev.explanation}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Exit */}
          <div className="text-center pt-4">
            <button
              onClick={() => {
                try { window.close(); } catch(e) {}
                setPhase('exited');
              }}
              className="px-8 py-3.5 rounded-2xl bg-stone-900 hover:bg-stone-800 text-white font-black text-xs shadow-xl transition-all inline-flex items-center gap-2 cursor-pointer border border-stone-800 hover:scale-105 active:scale-95"
            >
              <LogOut className="w-4 h-4 text-rose-400" />
              <span>{lang === 'en' ? 'Exit Website / Close' : lang === 'ar' ? 'الخروج من الموقع' : 'دەرچوون لە ماڵپەڕ'}</span>
            </button>
          </div>

        </div>
      )}

      {/* ---------------- PHASE 4: EXITED SCREEN ---------------- */}
      {phase === 'exited' && (
        <div className="max-w-md mx-auto py-16 px-4 text-center space-y-6 animate-fadeIn" dir={isRtl ? 'rtl' : 'ltr'}>
          <div className="w-20 h-20 rounded-3xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 flex items-center justify-center mx-auto shadow-lg">
            <CheckCheck className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <h2 className={`text-2xl font-black ${isDark ? 'text-white' : 'text-stone-950'}`}>
              {lang === 'en' ? 'Exam Session Ended' : lang === 'ar' ? 'تم إنهاء الجلسة بنجاح' : 'تاقیکردنەوەکەت بە سەرکەوتوویی تەواو بوو'}
            </h2>
            <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? 'text-stone-400' : 'text-stone-600'}`}>
              {lang === 'en' 
                ? 'Thank you for your participation. Your responses have been saved and you may now close this browser window.'
                : lang === 'ar' 
                ? 'شكراً لمشاركتك. تم حفظ إجاباتك بنجاح ويمكنك الآن إغلاق هذه الصفحة بأمان.'
                : 'سوپاس بۆ بەشداریکردنتان لە تاقیکردنەوەکە. وەڵامەکانت بە سەرکەوتوویی تۆمارکران، پەڕەی تاقیکردنەوەکە داخرا و دەتوانیت ئەم تابلۆیە دابخەیت.'}
            </p>
          </div>
          <button
            onClick={() => {
              try { window.close(); } catch(e) {}
              onExit();
            }}
            className="px-8 py-3 rounded-2xl bg-stone-800 hover:bg-stone-700 text-white font-bold text-xs shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-rose-400" />
            <span>{lang === 'en' ? 'Close Window' : lang === 'ar' ? 'إغلاق الصفحة' : 'داخستنی پەڕە'}</span>
          </button>
        </div>
      )}

    </div>
  );
};
