import React, { useState } from 'react';
import { Quiz, Question, CustomButton, QuestionType, Language, ThemeMode } from '../types';
import { TRANSLATIONS } from '../constants';
import { 
  Save, Plus, Trash2, Copy, ListPlus, Clock, Settings,
  CheckCircle2, AlertCircle, HelpCircle, ArrowRight, ExternalLink,
  Lock, Unlock, ShieldAlert, Link as LinkIcon, MessageSquare, Layers,
  FileText, Check, ChevronDown, Users, UserPlus, Mail, ShieldCheck
} from 'lucide-react';

interface QuizEditorViewProps {
  quizToEdit: Quiz | null;
  onSaveQuiz: (quiz: Partial<Quiz>) => void;
  onCancel: () => void;
  onOpenBulkPaste: () => void;
  lang?: Language;
  theme?: ThemeMode;
}

export const QuizEditorView: React.FC<QuizEditorViewProps> = ({
  quizToEdit,
  onSaveQuiz,
  onCancel,
  onOpenBulkPaste,
  lang = 'ku',
  theme = 'light'
}) => {
  const t = TRANSLATIONS[lang];
  const isDark = theme === 'dark';
  const isRtl = lang !== 'en';

  // Form State
  const [title, setTitle] = useState(quizToEdit?.title || (lang === 'en' ? 'New Quiz' : lang === 'ar' ? 'اختبار جديد' : 'تاقیکردنەوەی نوێ'));
  const [description, setDescription] = useState(quizToEdit?.description || '');
  const [category, setCategory] = useState(quizToEdit?.category || (lang === 'en' ? 'General Knowledge' : lang === 'ar' ? 'معلومات عامة' : 'زانیاری گشتی'));
  const [isClosed, setIsClosed] = useState(quizToEdit?.isClosed ?? false);

  // Settings State
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(quizToEdit?.settings?.timeLimitMinutes ?? 15);
  const [passingScorePercent, setPassingScorePercent] = useState(quizToEdit?.settings?.passingScorePercent ?? 50);
  const [shuffleQuestions, setShuffleQuestions] = useState(quizToEdit?.settings?.shuffleQuestions ?? false);
  const [shuffleOptions, setShuffleOptions] = useState(quizToEdit?.settings?.shuffleOptions ?? false);
  const [showResultImmediately, setShowResultImmediately] = useState(quizToEdit?.settings?.showResultImmediately ?? true);
  const [showCorrectAnswersAfterSubmission, setShowCorrectAnswersAfterSubmission] = useState(quizToEdit?.settings?.showCorrectAnswersAfterSubmission ?? true);
  const [antiCheatEnabled, setAntiCheatEnabled] = useState(quizToEdit?.settings?.antiCheatEnabled ?? true);
  const [requirePhone, setRequirePhone] = useState(quizToEdit?.settings?.requirePhone ?? false);
  const [requireGroup, setRequireGroup] = useState(quizToEdit?.settings?.requireGroup ?? true);
  const [customCompletionMessage, setCustomCompletionMessage] = useState(
    quizToEdit?.settings?.customCompletionMessage || (lang === 'en' ? 'Well done! Your answers have been recorded.' : lang === 'ar' ? 'أحسنت! تم تسجيل إجاباتك بنجاح.' : 'دەستخۆشیتان لێدەکەین! نمرەکەت بە سەرکەوتوویی تۆمارکرا.')
  );

  // Custom Action Buttons
  const [customButtons, setCustomButtons] = useState<CustomButton[]>(
    quizToEdit?.settings?.customButtons || []
  );

  // Co-Admins State
  const [coAdmins, setCoAdmins] = useState<string[]>(quizToEdit?.coAdmins || []);
  const [newAdminInput, setNewAdminInput] = useState('');
  const [adminAddError, setAdminAddError] = useState('');


  // Questions State
  const [questions, setQuestions] = useState<Question[]>(
    quizToEdit?.questions || [
      {
        id: 'q_' + Date.now() + '_1',
        text: lang === 'en' ? 'Write your first question here...' : lang === 'ar' ? 'اكتب السؤال الأول هنا...' : 'پرسیاری یەکەم لێرە بنووسە...',
        type: 'multiple_choice',
        options: lang === 'en' ? ['Option A', 'Option B', 'Option C', 'Option D'] : ['هەڵبژاردەی ١', 'هەڵبژاردەی ٢', 'هەڵبژاردەی ٣', 'هەڵبژاردەی ٤'],
        correctOptionIndex: 0,
        points: 2,
        explanation: ''
      }
    ]
  );

  const [activeSubTab, setActiveSubTab] = useState<'questions' | 'settings'>('questions');
  const [errorMessage, setErrorMessage] = useState('');

  // Add Question
  const handleAddQuestion = (type: QuestionType = 'multiple_choice') => {
    const newQ: Question = {
      id: 'q_' + Date.now() + '_' + (questions.length + 1),
      text: `${lang === 'en' ? 'Question' : 'پرسیاری'} ${questions.length + 1}`,
      type,
      options: type === 'true_false' 
        ? (lang === 'en' ? ['True', 'False'] : ['ڕاستە (True)', 'هەڵەیە (False)']) 
        : (lang === 'en' ? ['Option 1', 'Option 2', 'Option 3', 'Option 4'] : ['هەڵبژاردەی ١', 'هەڵبژاردەی ٢', 'هەڵبژاردەی ٣', 'هەڵبژاردەی ٤']),
      correctOptionIndex: 0,
      points: 1,
      explanation: ''
    };
    setQuestions(prev => [...prev, newQ]);
  };

  // Duplicate Question
  const handleDuplicateQuestion = (index: number) => {
    const target = questions[index];
    const duplicated: Question = {
      ...target,
      id: 'q_' + Date.now() + '_' + (questions.length + 1),
      text: `${target.text} (${lang === 'en' ? 'Copy' : 'کۆپی'})`
    };
    setQuestions(prev => [...prev.slice(0, index + 1), duplicated, ...prev.slice(index + 1)]);
  };

  // Remove Question
  const handleRemoveQuestion = (index: number) => {
    if (questions.length <= 1) {
      setErrorMessage(lang === 'en' ? 'A quiz must contain at least 1 question' : 'کویز دەبێت لانیکەم ١ پرسیاری تێدابێت');
      return;
    }
    setQuestions(prev => prev.filter((_, i) => i !== index));
  };

  // Update Question Content
  const handleUpdateQuestionText = (index: number, text: string) => {
    setQuestions(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], text };
      return copy;
    });
  };

  const handleUpdatePoints = (index: number, points: number) => {
    setQuestions(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], points: Math.max(1, points) };
      return copy;
    });
  };

  const handleUpdateExplanation = (index: number, explanation: string) => {
    setQuestions(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], explanation };
      return copy;
    });
  };

  const handleUpdateOption = (qIndex: number, optIndex: number, text: string) => {
    setQuestions(prev => {
      const copy = [...prev];
      const newOpts = [...copy[qIndex].options];
      newOpts[optIndex] = text;
      copy[qIndex] = { ...copy[qIndex], options: newOpts };
      return copy;
    });
  };

  const handleAddOption = (qIndex: number) => {
    setQuestions(prev => {
      const copy = [...prev];
      if (copy[qIndex].options.length >= 6) return prev;
      copy[qIndex] = {
        ...copy[qIndex],
        options: [...copy[qIndex].options, `${lang === 'en' ? 'Option' : 'هەڵبژاردەی'} ${copy[qIndex].options.length + 1}`]
      };
      return copy;
    });
  };

  const handleRemoveOption = (qIndex: number, optIndex: number) => {
    setQuestions(prev => {
      const copy = [...prev];
      if (copy[qIndex].options.length <= 2) return prev;
      const newOpts = copy[qIndex].options.filter((_, i) => i !== optIndex);
      let newCorrect = copy[qIndex].correctOptionIndex;
      if (newCorrect >= newOpts.length) newCorrect = newOpts.length - 1;
      copy[qIndex] = {
        ...copy[qIndex],
        options: newOpts,
        correctOptionIndex: newCorrect
      };
      return copy;
    });
  };

  const handleSetCorrectOption = (qIndex: number, optIndex: number) => {
    setQuestions(prev => {
      const copy = [...prev];
      copy[qIndex] = { ...copy[qIndex], correctOptionIndex: optIndex };
      return copy;
    });
  };

  // Add Custom Button
  const handleAddCustomButton = () => {
    const newBtn: CustomButton = {
      id: 'btn_' + Date.now(),
      label: lang === 'en' ? 'Channel Link 📢' : lang === 'ar' ? 'رابط القناة 📢' : 'چەناڵی تیلیگرام 📢',
      url: 'https://t.me/',
      color: 'sky',
      icon: 'telegram',
      isActive: true
    };
    setCustomButtons(prev => [...prev, newBtn]);
  };

  const handleRemoveCustomButton = (id: string) => {
    setCustomButtons(prev => prev.filter(b => b.id !== id));
  };

  // Calculate Total Points
  const totalCalculatedPoints = questions.reduce((acc, curr) => acc + (curr.points || 1), 0);

  // Submit and Save
  const handleSave = () => {
    if (!title.trim()) {
      setErrorMessage(lang === 'en' ? 'Please enter a quiz title' : 'تکایە ناونیشانی تاقیکردنەوە بنووسە');
      return;
    }

    if (questions.length === 0) {
      setErrorMessage(lang === 'en' ? 'Add at least 1 question' : 'لانیکەم پێویستە ١ پرسیار بوونی هەبێت');
      return;
    }

    const quizPayload: Partial<Quiz> = {
      id: quizToEdit?.id,
      title: title.trim(),
      description: description.trim(),
      category: category.trim() || (lang === 'en' ? 'General' : 'گشتی'),
      isClosed,
      coAdmins,
      questions,
      totalPoints: totalCalculatedPoints,
      settings: {
        timeLimitMinutes: Number(timeLimitMinutes),
        passingScorePercent: Number(passingScorePercent),
        shuffleQuestions,
        shuffleOptions,
        showResultImmediately,
        showCorrectAnswersAfterSubmission,
        antiCheatEnabled,
        requirePhone,
        requireGroup,
        customButtons,
        customCompletionMessage
      }
    };

    onSaveQuiz(quizPayload);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-16 animate-fadeIn" dir={isRtl ? 'rtl' : 'ltr'}>
      
      {/* Top Header Card with Title and Actions */}
      <div className={`border rounded-3xl p-6 sm:p-8 shadow-xl space-y-6 transition-all ${
        isDark ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200'
      }`}>
        
        {/* Breadcrumb & Navigation */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className={isDark ? 'text-stone-400' : 'text-stone-500'}>{t.appName}</span>
            <span className="text-stone-400">/</span>
            <span className="text-emerald-500">
              {quizToEdit ? t.editQuiz : t.manualCreate}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <button
              onClick={onOpenBulkPaste}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 border border-emerald-500/30 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <ListPlus className="w-4 h-4" />
              <span>{t.bulkPaste}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsClosed(prev => !prev)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                isClosed
                  ? 'bg-rose-500/10 text-rose-500 border-rose-500/30'
                  : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
              }`}
            >
              {isClosed ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
              <span>{isClosed ? t.statusClosed : t.statusActive}</span>
            </button>
          </div>
        </div>

        {/* Title Input */}
        <div className="space-y-4">
          <div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={lang === 'en' ? 'Enter Quiz Title...' : lang === 'ar' ? 'عنوان الاختبار...' : 'ناونیشانی تاقیکردنەوە لێرە بنووسە...'}
              className={`w-full text-xl sm:text-2xl font-black bg-transparent border-b pb-2 outline-none transition-colors ${
                isDark ? 'border-stone-800 focus:border-emerald-500 text-white' : 'border-stone-300 focus:border-emerald-600 text-stone-950'
              }`}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={`text-xs font-bold block mb-1 ${isDark ? 'text-stone-400' : 'text-stone-600'}`}>{t.quizDescription}:</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={lang === 'en' ? 'Brief description or instructions for students' : lang === 'ar' ? 'وصف موجز أو تعليمات للطلاب' : 'ڕوونکردنەوەی کورت یان ڕێنمایی بۆ بەشداربووان'}
                className={`w-full px-4 py-2.5 rounded-2xl border text-xs outline-none transition-all ${
                  isDark ? 'bg-stone-950 border-stone-800 text-white focus:border-emerald-500' : 'bg-stone-50 border-stone-300 text-stone-900 focus:border-emerald-600'
                }`}
              />
            </div>

            <div>
              <label className={`text-xs font-bold block mb-1 ${isDark ? 'text-stone-400' : 'text-stone-600'}`}>{t.quizCategory}:</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder={lang === 'en' ? 'e.g. Science, Mathematics, English' : lang === 'ar' ? 'مثال: العلوم، الرياضيات، التاريخ' : 'نموونە: زانست، بیرکاری، مێژوو'}
                className={`w-full px-4 py-2.5 rounded-2xl border text-xs outline-none transition-all ${
                  isDark ? 'bg-stone-950 border-stone-800 text-white focus:border-emerald-500' : 'bg-stone-50 border-stone-300 text-stone-900 focus:border-emerald-600'
                }`}
              />
            </div>
          </div>
        </div>

        {/* Tab Selection: Questions vs Settings */}
        <div className={`flex items-center gap-3 border-t pt-4 ${isDark ? 'border-stone-800' : 'border-stone-200'}`}>
          <button
            type="button"
            onClick={() => setActiveSubTab('questions')}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeSubTab === 'questions'
                ? 'bg-emerald-500 text-stone-950 shadow-md font-black'
                : isDark ? 'text-stone-400 hover:text-white bg-stone-950 border border-stone-800' : 'text-stone-600 hover:text-stone-950 bg-stone-100 border border-stone-200'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>{t.questionsCount} ({questions.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('settings')}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeSubTab === 'settings'
                ? 'bg-emerald-500 text-stone-950 shadow-md font-black'
                : isDark ? 'text-stone-400 hover:text-white bg-stone-950 border border-stone-800' : 'text-stone-600 hover:text-stone-950 bg-stone-100 border border-stone-200'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>{t.examSettings}</span>
          </button>

          <div className={`${isRtl ? 'mr-auto' : 'ml-auto'} flex items-center gap-2`}>
            <span className={`text-xs font-bold ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
              {lang === 'en' ? 'Total Points:' : 'کۆی نمرە:'} <span className="text-emerald-500 font-black">{totalCalculatedPoints}</span>
            </span>
          </div>
        </div>

      </div>

      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* ----------------- QUESTIONS TAB ----------------- */}
      {activeSubTab === 'questions' && (
        <div className="space-y-4">
          
          {/* Question Cards */}
          {questions.map((q, qIndex) => (
            <div
              key={q.id || qIndex}
              className={`border rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl relative transition-all ${
                isDark ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200'
              }`}
            >
              
              {/* Question Header */}
              <div className="flex items-center justify-between gap-3 border-b pb-3 border-stone-800/80">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-xl bg-emerald-500 text-stone-950 flex items-center justify-center text-xs font-black">
                    {qIndex + 1}
                  </span>
                  <span className={`text-xs font-bold ${isDark ? 'text-stone-300' : 'text-stone-700'}`}>
                    {lang === 'en' ? `Question ${qIndex + 1}` : `پرسیاری ${qIndex + 1}`}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {/* Points Input */}
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className={isDark ? 'text-stone-400' : 'text-stone-500'}>{t.points}:</span>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={q.points || 1}
                      onChange={(e) => handleUpdatePoints(qIndex, parseInt(e.target.value) || 1)}
                      className={`w-14 px-2 py-1 rounded-xl border text-center font-bold text-xs outline-none ${
                        isDark ? 'bg-stone-950 border-stone-800 text-emerald-400' : 'bg-stone-50 border-stone-300 text-emerald-600'
                      }`}
                    />
                  </div>

                  {/* Duplicate Button */}
                  <button
                    type="button"
                    onClick={() => handleDuplicateQuestion(qIndex)}
                    title={lang === 'en' ? 'Duplicate' : 'دووبارەکردنەوە (کۆپی)'}
                    className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                      isDark ? 'bg-stone-800 hover:bg-stone-700 text-stone-300 border-stone-700' : 'bg-stone-100 hover:bg-stone-200 text-stone-700 border-stone-200'
                    }`}
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>

                  {/* Remove Button */}
                  <button
                    type="button"
                    onClick={() => handleRemoveQuestion(qIndex)}
                    title={lang === 'en' ? 'Delete' : 'سڕینەوەی پرسیار'}
                    className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                      isDark ? 'bg-stone-800 hover:bg-rose-950 text-stone-400 hover:text-rose-400 border-stone-700' : 'bg-stone-100 hover:bg-rose-100 text-stone-600 hover:text-rose-600 border-stone-200'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Question Text Input */}
              <div>
                <textarea
                  rows={2}
                  value={q.text}
                  onChange={(e) => handleUpdateQuestionText(qIndex, e.target.value)}
                  placeholder={lang === 'en' ? 'Write question statement...' : lang === 'ar' ? 'اكتب نص السؤال...' : 'دەقی پرسیارەکە لێرە بنووسە...'}
                  className={`w-full p-4 rounded-2xl border text-xs sm:text-sm font-bold outline-none leading-relaxed resize-none transition-all ${
                    isDark ? 'bg-stone-950 border-stone-800 text-white focus:border-emerald-500' : 'bg-stone-50 border-stone-300 text-stone-900 focus:border-emerald-600'
                  }`}
                />
              </div>

              {/* Options Section */}
              <div className="space-y-2.5 pt-1">
                <span className={`text-[11px] font-bold block ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
                  {lang === 'en' ? 'Options (Select the radio icon next to the correct answer):' : lang === 'ar' ? 'الخيارات (اختر الدائرة بجانب الإجابة الصحيحة):' : 'هەڵبژاردەکان (کرتە لە بازنەی وەڵامی دروست بکە):'}
                </span>

                <div className="space-y-2">
                  {q.options.map((opt, oIdx) => {
                    const isCorrect = q.correctOptionIndex === oIdx;
                    return (
                      <div
                        key={oIdx}
                        className={`flex items-center gap-2.5 p-2 rounded-2xl border transition-all ${
                          isCorrect 
                            ? 'bg-emerald-500/10 border-emerald-500/40' 
                            : isDark ? 'bg-stone-950/60 border-stone-800/80' : 'bg-stone-50 border-stone-200'
                        }`}
                      >
                        {/* Radio Check Correct Option */}
                        <button
                          type="button"
                          onClick={() => handleSetCorrectOption(qIndex, oIdx)}
                          className={`w-6 h-6 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                            isCorrect 
                              ? 'bg-emerald-500 border-emerald-500 text-stone-950 font-black' 
                              : isDark ? 'border-stone-700 text-stone-500 hover:border-stone-500' : 'border-stone-300 text-stone-400 hover:border-stone-500'
                          }`}
                        >
                          {isCorrect ? <Check className="w-3.5 h-3.5" /> : String.fromCharCode(65 + oIdx)}
                        </button>

                        {/* Option Input */}
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) => handleUpdateOption(qIndex, oIdx, e.target.value)}
                          placeholder={`${lang === 'en' ? 'Option' : 'هەڵبژاردەی'} ${String.fromCharCode(65 + oIdx)}`}
                          className={`flex-1 bg-transparent text-xs outline-none font-medium ${
                            isDark ? 'text-white' : 'text-stone-900'
                          }`}
                        />

                        {/* Remove Option */}
                        {q.options.length > 2 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveOption(qIndex, oIdx)}
                            className="text-stone-400 hover:text-rose-500 p-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {q.options.length < 6 && (
                  <button
                    type="button"
                    onClick={() => handleAddOption(qIndex)}
                    className="text-xs font-bold text-emerald-500 hover:underline pt-1 flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{lang === 'en' ? 'Add Option' : 'زیادکردنی هەڵبژاردە'}</span>
                  </button>
                )}
              </div>

              {/* Explanation Field */}
              <div className="pt-2">
                <input
                  type="text"
                  value={q.explanation || ''}
                  onChange={(e) => handleUpdateExplanation(qIndex, e.target.value)}
                  placeholder={lang === 'en' ? 'Optional explanation for correct answer' : lang === 'ar' ? 'شرح اختياري للإجابة الصحيحة' : 'شیکردنەوەی وەڵامی دروست (ئارەزوومەندانە)'}
                  className={`w-full px-3.5 py-2 rounded-xl border text-xs outline-none transition-all ${
                    isDark ? 'bg-stone-950 border-stone-800 text-stone-300' : 'bg-stone-50 border-stone-200 text-stone-700'
                  }`}
                />
              </div>

            </div>
          ))}

          {/* Add Question Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleAddQuestion('multiple_choice')}
                className="px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>{lang === 'en' ? 'Add Multiple Choice Question' : lang === 'ar' ? 'إضافة سؤال اختيار متعدد' : 'زیادکردنی پرسیاری ٤ هەڵبژاردەیی'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleAddQuestion('true_false')}
                className={`px-4 py-3 rounded-2xl border font-bold text-xs transition-all flex items-center gap-2 cursor-pointer ${
                  isDark ? 'bg-stone-800 hover:bg-stone-700 text-stone-200 border-stone-700' : 'bg-stone-100 hover:bg-stone-200 text-stone-800 border-stone-200'
                }`}
              >
                <Plus className="w-4 h-4" />
                <span>{lang === 'en' ? 'Add True/False' : lang === 'ar' ? 'إضافة صح/خطأ' : 'پرسیاری ڕاست و هەڵە'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenBulkPaste}
              className="px-4 py-3 rounded-2xl bg-sky-500/10 hover:bg-sky-500/20 text-sky-500 border border-sky-500/30 text-xs font-bold transition-all flex items-center gap-2 cursor-pointer"
            >
              <ListPlus className="w-4 h-4" />
              <span>{t.bulkPaste} 🚀</span>
            </button>
          </div>

        </div>
      )}

      {/* ----------------- SETTINGS TAB ----------------- */}
      {activeSubTab === 'settings' && (
        <div className="space-y-6">
          
          {/* General Timing & Passing Config */}
          <div className={`border rounded-3xl p-6 space-y-5 shadow-xl ${
            isDark ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200'
          }`}>
            <h3 className={`font-black text-base flex items-center gap-2 ${isDark ? 'text-white' : 'text-stone-950'}`}>
              <Clock className="w-5 h-5 text-emerald-500" />
              <span>{lang === 'en' ? 'Timing & Score Settings' : 'ڕێکخستنی کات و نمرەی دەرچوون'}</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className={`text-xs font-bold ${isDark ? 'text-stone-300' : 'text-stone-700'}`}>{t.timeLimit} ({lang === 'en' ? 'minutes, 0 = unlimited' : 'بە خولەک، ٠ = بێ کات'}):</label>
                <input
                  type="number"
                  min={0}
                  max={240}
                  value={timeLimitMinutes}
                  onChange={(e) => setTimeLimitMinutes(parseInt(e.target.value) || 0)}
                  className={`w-full px-4 py-2.5 rounded-2xl border text-xs font-bold outline-none ${
                    isDark ? 'bg-stone-950 border-stone-800 text-white' : 'bg-stone-50 border-stone-300 text-stone-900'
                  }`}
                />
              </div>

              <div className="space-y-1.5">
                <label className={`text-xs font-bold ${isDark ? 'text-stone-300' : 'text-stone-700'}`}>{t.passRate} (%):</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={passingScorePercent}
                  onChange={(e) => setPassingScorePercent(parseInt(e.target.value) || 50)}
                  className={`w-full px-4 py-2.5 rounded-2xl border text-xs font-bold outline-none ${
                    isDark ? 'bg-stone-950 border-stone-800 text-white' : 'bg-stone-50 border-stone-300 text-stone-900'
                  }`}
                />
              </div>
            </div>
          </div>

          {/* Security & Student Input Config */}
          <div className={`border rounded-3xl p-6 space-y-4 shadow-xl ${
            isDark ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200'
          }`}>
            <h3 className={`font-black text-base flex items-center gap-2 ${isDark ? 'text-white' : 'text-stone-950'}`}>
              <ShieldAlert className="w-5 h-5 text-amber-500" />
              <span>{lang === 'en' ? 'Anti-Cheat & Student Verification' : 'ڕێگری لە قۆپیە و زانیاری بەشداربوو'}</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              
              <label className={`flex items-center gap-3 p-3.5 rounded-2xl border cursor-pointer ${
                isDark ? 'bg-stone-950 border-stone-800' : 'bg-stone-50 border-stone-200'
              }`}>
                <input
                  type="checkbox"
                  checked={antiCheatEnabled}
                  onChange={(e) => setAntiCheatEnabled(e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 rounded"
                />
                <div>
                  <span className={`text-xs font-bold block ${isDark ? 'text-white' : 'text-stone-900'}`}>{lang === 'en' ? 'Anti-Cheat Protection' : 'سیستەمی دژە قۆپیە'}</span>
                  <span className={`text-[10px] ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>{lang === 'en' ? 'Warn and log when student leaves the exam tab' : 'ئاگادارکردنەوە لە کاتی دەرچوون لە تاب'}</span>
                </div>
              </label>

              <label className={`flex items-center gap-3 p-3.5 rounded-2xl border cursor-pointer ${
                isDark ? 'bg-stone-950 border-stone-800' : 'bg-stone-50 border-stone-200'
              }`}>
                <input
                  type="checkbox"
                  checked={showCorrectAnswersAfterSubmission}
                  onChange={(e) => setShowCorrectAnswersAfterSubmission(e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 rounded"
                />
                <div>
                  <span className={`text-xs font-bold block ${isDark ? 'text-white' : 'text-stone-900'}`}>{lang === 'en' ? 'Show Answers on Completion' : 'پیشاندانی وەڵامی دروست'}</span>
                  <span className={`text-[10px] ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>{lang === 'en' ? 'Display answers to student after submission' : 'دوای ناردن وەڵامەکان ببینێت'}</span>
                </div>
              </label>

              <label className={`flex items-center gap-3 p-3.5 rounded-2xl border cursor-pointer ${
                isDark ? 'bg-stone-950 border-stone-800' : 'bg-stone-50 border-stone-200'
              }`}>
                <input
                  type="checkbox"
                  checked={requireGroup}
                  onChange={(e) => setRequireGroup(e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 rounded"
                />
                <div>
                  <span className={`text-xs font-bold block ${isDark ? 'text-white' : 'text-stone-900'}`}>{lang === 'en' ? 'Require Class / Group' : 'داواکردنی ناوی پۆل'}</span>
                  <span className={`text-[10px] ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>{lang === 'en' ? 'Student must enter their group or section' : 'خوێندکار پۆل یان بەشەکەی دەنووسێت'}</span>
                </div>
              </label>

              <label className={`flex items-center gap-3 p-3.5 rounded-2xl border cursor-pointer ${
                isDark ? 'bg-stone-950 border-stone-800' : 'bg-stone-50 border-stone-200'
              }`}>
                <input
                  type="checkbox"
                  checked={requirePhone}
                  onChange={(e) => setRequirePhone(e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 rounded"
                />
                <div>
                  <span className={`text-xs font-bold block ${isDark ? 'text-white' : 'text-stone-900'}`}>{lang === 'en' ? 'Require Phone Number' : 'داواکردنی ژمارەی مۆبایل'}</span>
                  <span className={`text-[10px] ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>{lang === 'en' ? 'For verification or contact' : 'بۆ پەیوەندیکردن لە کاتی پێویست'}</span>
                </div>
              </label>

            </div>
          </div>

          {/* Custom Telegram Channels & Action Buttons Setup */}
          <div className={`border rounded-3xl p-6 space-y-4 shadow-xl ${
            isDark ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <h3 className={`font-black text-base flex items-center gap-2 ${isDark ? 'text-white' : 'text-stone-950'}`}>
                  <LinkIcon className="w-5 h-5 text-sky-500" />
                  <span>{lang === 'en' ? 'Custom Action Buttons (Telegram, Website)' : 'دوگمەی تایبەتی خاوەن کویز (تیلیگرام، ماڵپەڕ)'}</span>
                </h3>
                <p className={`text-xs ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
                  {lang === 'en' ? 'Shown to students on completion screen' : 'خوێندکار دوای تەواوکردنی تاقیکردنەوە ئەم دوگمانە دەبینێت'}
                </p>
              </div>

              <button
                type="button"
                onClick={handleAddCustomButton}
                className="px-3 py-1.5 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 text-sky-500 border border-sky-500/30 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{lang === 'en' ? 'Add Button' : 'زیادکردنی دوگمە'}</span>
              </button>
            </div>

            <div className="space-y-3">
              {customButtons.map((btn, bIdx) => (
                <div
                  key={btn.id || bIdx}
                  className={`p-4 rounded-2xl border space-y-3 ${
                    isDark ? 'bg-stone-950 border-stone-800' : 'bg-stone-50 border-stone-200'
                  }`}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className={`text-[11px] font-bold ${isDark ? 'text-stone-400' : 'text-stone-600'}`}>{lang === 'en' ? 'Button Label:' : 'دەقی سەر دوگمەکە:'}</label>
                      <input
                        type="text"
                        value={btn.label}
                        onChange={(e) => {
                          const updated = [...customButtons];
                          updated[bIdx].label = e.target.value;
                          setCustomButtons(updated);
                        }}
                        placeholder="جۆینی چەناڵی تیلیگرام بکە 📢"
                        className={`w-full px-3.5 py-2 rounded-xl border text-xs outline-none ${
                          isDark ? 'bg-stone-900 border-stone-800 text-white' : 'bg-white border-stone-300 text-stone-900'
                        }`}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className={`text-[11px] font-bold ${isDark ? 'text-stone-400' : 'text-stone-600'}`}>{lang === 'en' ? 'Link (URL):' : 'بەستەر (URL):'}</label>
                      <input
                        type="url"
                        value={btn.url}
                        onChange={(e) => {
                          const updated = [...customButtons];
                          updated[bIdx].url = e.target.value;
                          setCustomButtons(updated);
                        }}
                        placeholder="https://t.me/your_channel"
                        className={`w-full px-3.5 py-2 rounded-xl border text-xs outline-none dir-ltr font-mono ${
                          isDark ? 'bg-stone-900 border-stone-800 text-white' : 'bg-white border-stone-300 text-stone-900'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={btn.isActive}
                        onChange={(e) => {
                          const updated = [...customButtons];
                          updated[bIdx].isActive = e.target.checked;
                          setCustomButtons(updated);
                        }}
                        className="w-4 h-4 accent-emerald-500 rounded"
                      />
                      <span className={`text-[11px] font-bold ${isDark ? 'text-stone-300' : 'text-stone-700'}`}>{lang === 'en' ? 'Active on result page' : 'چالاک بێت لە پەیجی ئەنجام'}</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => handleRemoveCustomButton(btn.id)}
                      className="text-stone-400 hover:text-rose-500 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Custom Completion Message */}
            <div className="space-y-1.5 pt-2">
              <label className={`text-xs font-bold ${isDark ? 'text-stone-300' : 'text-stone-700'}`}>{lang === 'en' ? 'Completion Congratulation Message:' : 'پەیامی پیرۆزبایی دوای تاقیکردنەوە:'}</label>
              <textarea
                rows={2}
                value={customCompletionMessage}
                onChange={(e) => setCustomCompletionMessage(e.target.value)}
                placeholder={lang === 'en' ? 'Congratulations! You have completed the quiz...' : 'دەستخۆش! تاقیکردنەوەکەت بە سەرکەوتوویی تەواو کرد...'}
                className={`w-full px-4 py-2.5 rounded-2xl border text-xs outline-none resize-none ${
                  isDark ? 'bg-stone-950 border-stone-800 text-stone-200' : 'bg-stone-50 border-stone-300 text-stone-800'
                }`}
              />
            </div>

          </div>

          {/* Co-Admins Management Card */}
          <div className={`border rounded-3xl p-6 space-y-4 shadow-xl ${
            isDark ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <h3 className={`font-black text-base flex items-center gap-2 ${isDark ? 'text-white' : 'text-stone-950'}`}>
                  <Users className="w-5 h-5 text-emerald-500" />
                  <span>{lang === 'en' ? 'Quiz Co-Admins & Sharing' : 'ئەدمینە هاوبەشەکان و سەرپەرشتیاران'}</span>
                </h3>
                <p className={`text-xs ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
                  {lang === 'en' ? 'Add other teachers/admins by Google email so this quiz appears on their dashboard' : 'بە ئیمەیڵ کەسانی تر بکە بە ئەدمین بۆ ئەوەی تاقیکردنەوەکە و ئەنجامەکانی بۆ ئەوانیش دەربکەوێت'}
                </p>
              </div>
            </div>

            {adminAddError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-bold">
                {adminAddError}
              </div>
            )}

            <div className="flex items-center gap-2">
              <input
                type="email"
                value={newAdminInput}
                onChange={(e) => {
                  setNewAdminInput(e.target.value);
                  if (adminAddError) setAdminAddError('');
                }}
                placeholder="teacher2@gmail.com"
                className={`flex-1 px-4 py-2.5 rounded-2xl border text-xs font-mono outline-none dir-ltr ${
                  isDark ? 'bg-stone-950 border-stone-800 text-stone-200' : 'bg-stone-50 border-stone-300 text-stone-900'
                }`}
              />
              <button
                type="button"
                onClick={() => {
                  const clean = newAdminInput.trim().toLowerCase();
                  if (!clean || !clean.includes('@')) {
                    setAdminAddError(lang === 'en' ? 'Enter a valid email' : 'تکایە ئیمەیڵێکی دروست بنووسە');
                    return;
                  }
                  if (coAdmins.some(a => a.toLowerCase() === clean)) {
                    setAdminAddError(lang === 'en' ? 'Already added' : 'ئەم ئیمەیڵە پێشتر زیاد کراوە');
                    return;
                  }
                  setCoAdmins(prev => [...prev, clean]);
                  setNewAdminInput('');
                  setAdminAddError('');
                }}
                className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
              >
                <UserPlus className="w-4 h-4" />
                <span>{lang === 'en' ? 'Add Admin' : 'زیادکردن وەک ئەدمین'}</span>
              </button>
            </div>

            <div className="space-y-2 pt-2">
              {coAdmins.length === 0 ? (
                <div className={`p-3.5 rounded-2xl border border-dashed text-center text-xs ${
                  isDark ? 'border-stone-800 text-stone-500' : 'border-stone-200 text-stone-400'
                }`}>
                  {lang === 'en' ? 'No co-admins yet. Add by email above.' : 'هیچ ئەدمینێکی هاوبەش زیاد نەکراوە.'}
                </div>
              ) : (
                coAdmins.map(adminEmail => (
                  <div 
                    key={adminEmail}
                    className={`p-3 rounded-2xl border flex items-center justify-between ${
                      isDark ? 'bg-stone-950 border-stone-800' : 'bg-stone-50 border-stone-200'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-mono text-xs font-bold text-emerald-500">
                      <Mail className="w-4 h-4" />
                      <span>{adminEmail}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCoAdmins(prev => prev.filter(a => a !== adminEmail))}
                      className="p-1.5 text-stone-400 hover:text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      )}

      {/* Bottom Sticky Action Footer */}
      <div className={`sticky bottom-4 z-20 border rounded-3xl p-4 shadow-2xl flex items-center justify-between gap-4 backdrop-blur-md transition-all ${
        isDark ? 'bg-stone-900/90 border-stone-800' : 'bg-white/90 border-stone-200'
      }`}>
        <button
          type="button"
          onClick={onCancel}
          className={`px-5 py-3 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
            isDark ? 'bg-stone-800 hover:bg-stone-700 text-stone-300 border-stone-700' : 'bg-stone-100 hover:bg-stone-200 text-stone-700 border-stone-200'
          }`}
        >
          {t.cancel}
        </button>

        <button
          type="button"
          onClick={handleSave}
          className="px-8 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs shadow-xl shadow-emerald-600/30 transition-all flex items-center gap-2 cursor-pointer active:scale-95"
        >
          <Save className="w-4 h-4" />
          <span>{t.saveQuiz} 💾</span>
        </button>
      </div>

    </div>
  );
};
