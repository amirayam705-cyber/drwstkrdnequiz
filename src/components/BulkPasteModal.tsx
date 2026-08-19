import React, { useState, useEffect } from 'react';
import { Question, Language, ThemeMode } from '../types';
import { TRANSLATIONS } from '../constants';
import { parseBulkQuestionsClient } from '../utils/parser';
import { 
  FileText, Check, AlertCircle, Copy, ArrowLeft, ArrowRight,
  ListPlus, Trash2, CheckCircle2, RefreshCw, HelpCircle, Layers, Zap, X,
  Clock, Tag, Bookmark
} from 'lucide-react';

interface BulkPasteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onQuestionsImported: (
    questions: Question[], 
    meta?: { title?: string; category?: string; timeLimitMinutes?: number; autoSaveDirectly?: boolean }
  ) => void;
  lang?: Language;
  theme?: ThemeMode;
}

const SAMPLE_KURDISH_QUESTIONS = `1. گەورەترین دەریاچەی جیهان کامەیە؟
A) دەریای قەزوین (کاسپیەن)
B) دەریاچەی ڤیکتۆریا
C) دەریاچەی بایکاڵ
D) دەریاچەی هۆرۆن
وەڵام: A
نمرە: 2
شیکردنەوە: دەریای قەزوین گەورەترین شێوە دەریاچەی ئاوداخراوی جیهانە.

2. شاری سلێمانی لە ساڵی ١٧٨٤ لەلایەن ئیبراهیم پاشای بابان بنیاتنرا.
A) ڕاستە
B) هەڵەیە
وەڵامی ڕاست: A
نمرە: 2

3. خێرایی ڕووناکی لە بۆشاییدا نزیکەی چەندە؟
A) ٣٠٠,٠٠٠ کم لە چرکەیەکدا
B) ١٥٠,٠٠٠ کم لە چرکەیەکدا
C) ٥٠٠,٠٠٠ کم لە چرکەیەکدا
D) ١,٠٠٠,٠٠٠ کم لە چرکەیەکدا
Answer: A
نمرە: 1

4. کام لەم گازانە زۆرترین ڕێژەی بەرگەهەوای زەوی پێکدەهێنێت؟
A) ئۆکسجین
B) نایترۆجین
C) دوانۆکسیدی کاربۆن
D) هیلیۆم
وەڵام: B
نمرە: 1

5. کام لەم شارانە دەکەوێتە باکووری کوردستان؟
A) ئامەد (دیاربەکر)
B) سلێمانی
C) کەرکووک
D) قامیشلۆ
وەڵام: A
نمرە: 2`;

export const BulkPasteModal: React.FC<BulkPasteModalProps> = ({
  isOpen,
  onClose,
  onQuestionsImported,
  lang = 'ku',
  theme = 'light'
}) => {
  const t = TRANSLATIONS[lang];
  const isDark = theme === 'dark';
  const isRtl = lang !== 'en';

  const [rawText, setRawText] = useState('');
  const [quizTitle, setQuizTitle] = useState(lang === 'en' ? 'Quick Comprehensive Quiz' : lang === 'ar' ? 'اختبار مجمع شامل' : 'تاقیکردنەوەی خێرای گشتی');
  const [quizCategory, setQuizCategory] = useState(lang === 'en' ? 'General' : lang === 'ar' ? 'عام' : 'زانیاری گشتی');
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(15);

  const [parsedQuestions, setParsedQuestions] = useState<Question[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [step, setStep] = useState<'input' | 'preview'>('input');
  const [errorMessage, setErrorMessage] = useState('');

  // Live real-time question count and total points estimation
  const [liveCount, setLiveCount] = useState(0);
  const [livePoints, setLivePoints] = useState(0);

  useEffect(() => {
    if (rawText.trim()) {
      const detected = parseBulkQuestionsClient(rawText);
      setLiveCount(detected.length);
      const pts = detected.reduce((acc, q) => acc + (q.points || 1), 0);
      setLivePoints(pts);
    } else {
      setLiveCount(0);
      setLivePoints(0);
    }
  }, [rawText]);

  if (!isOpen) return null;

  const handleParse = (andAutoSave = false) => {
    if (!rawText.trim()) {
      setErrorMessage(lang === 'en' ? 'Please paste your questions first' : 'تکایە دەقی پرسیارەکانت پەیست بکە');
      return;
    }

    setIsProcessing(true);
    setErrorMessage('');

    try {
      const questions = parseBulkQuestionsClient(rawText);
      if (questions.length === 0) {
        setErrorMessage(lang === 'en' ? 'No valid questions recognized. Check the format.' : 'هیچ پرسیارێک نەناسرایەوە. تکایە سەیری شێوازی نموونەکە بکە.');
        setIsProcessing(false);
        return;
      }

      setParsedQuestions(questions);

      if (andAutoSave) {
        // Direct creation: Combine ALL questions into 1 Quiz immediately!
        onQuestionsImported(questions, {
          title: quizTitle.trim() || (lang === 'en' ? 'Pasted Quiz' : 'کویزی پرسیارەکان'),
          category: quizCategory.trim() || 'گشتی',
          timeLimitMinutes,
          autoSaveDirectly: true
        });
        onClose();
        setRawText('');
        setParsedQuestions([]);
        setStep('input');
      } else {
        setStep('preview');
      }
    } catch {
      setErrorMessage(lang === 'en' ? 'Failed to process questions' : 'نەتوانرا پرسیارەکان شیبکرێنەوە');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApply = (autoSaveDirectly = false) => {
    if (parsedQuestions.length > 0) {
      onQuestionsImported(parsedQuestions, {
        title: quizTitle.trim() || (lang === 'en' ? 'Pasted Quiz' : 'کویزی پرسیارەکان'),
        category: quizCategory.trim() || 'گشتی',
        timeLimitMinutes,
        autoSaveDirectly
      });
      onClose();
      setRawText('');
      setParsedQuestions([]);
      setStep('input');
    }
  };

  const handleLoadSample = () => {
    setRawText(SAMPLE_KURDISH_QUESTIONS);
    setErrorMessage('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4 overflow-y-auto">
      <div 
        className={`border rounded-3xl max-w-3xl w-full p-4 sm:p-8 shadow-2xl space-y-4 sm:space-y-6 max-h-[94vh] overflow-y-auto my-auto animate-fadeIn transition-all ${
          isDark ? 'bg-stone-900 border-stone-800 text-stone-100' : 'bg-white border-stone-200 text-stone-900'
        }`}
        dir={isRtl ? 'rtl' : 'ltr'}
      >
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-500 shadow-sm">
              <ListPlus className="w-6 h-6" />
            </div>
            <div>
              <h2 className={`font-black text-lg sm:text-xl ${isDark ? 'text-white' : 'text-stone-950'}`}>
                {t.bulkPaste}
              </h2>
              <p className={`text-xs ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
                {lang === 'ku' ? 'پرسیارەکانت کۆپی بکە و پەیستی بکە، هەموویان بەیەکەوە دەبنە یەک کویزی تەواو' : lang === 'ar' ? 'الصق جميع الأسئلة لتتحول مباشرة إلى اختبار موحد وشامل' : 'Paste all your questions to turn them directly into one unified quiz'}
              </p>
            </div>
          </div>

          <button 
            onClick={onClose} 
            className={`p-2 rounded-xl transition-all cursor-pointer ${
              isDark ? 'text-stone-400 hover:text-white hover:bg-stone-800' : 'text-stone-500 hover:text-stone-900 hover:bg-stone-100'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center gap-2">
          <div className={`flex-1 h-1.5 rounded-full transition-all ${
            step === 'input' ? 'bg-emerald-500' : 'bg-emerald-500/40'
          }`} />
          <div className={`flex-1 h-1.5 rounded-full transition-all ${
            step === 'preview' ? 'bg-emerald-500' : isDark ? 'bg-stone-800' : 'bg-stone-200'
          }`} />
        </div>

        {/* Step 1: Input Area */}
        {step === 'input' ? (
          <div className="space-y-4">
            
            {/* Quick Quiz Metadata Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1 sm:col-span-1.5">
                <label className={`text-[11px] font-bold flex items-center gap-1.5 ${isDark ? 'text-stone-300' : 'text-stone-700'}`}>
                  <Bookmark className="w-3.5 h-3.5 text-emerald-500" />
                  <span>{lang === 'ku' ? 'ناونیشانی کویزەکە:' : lang === 'ar' ? 'عنوان الاختبار:' : 'Quiz Title:'}</span>
                </label>
                <input
                  type="text"
                  value={quizTitle}
                  onChange={(e) => setQuizTitle(e.target.value)}
                  placeholder={lang === 'ku' ? 'ناونیشانی کویز بنووسە' : 'Enter quiz title'}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs outline-none transition-all ${
                    isDark ? 'bg-stone-950 border-stone-800 text-white focus:border-emerald-500' : 'bg-stone-50 border-stone-300 text-stone-900 focus:border-emerald-600'
                  }`}
                />
              </div>

              <div className="space-y-1">
                <label className={`text-[11px] font-bold flex items-center gap-1.5 ${isDark ? 'text-stone-300' : 'text-stone-700'}`}>
                  <Tag className="w-3.5 h-3.5 text-emerald-500" />
                  <span>{lang === 'ku' ? 'پۆلێن / بەش:' : lang === 'ar' ? 'التصنيف:' : 'Category:'}</span>
                </label>
                <input
                  type="text"
                  value={quizCategory}
                  onChange={(e) => setQuizCategory(e.target.value)}
                  placeholder={lang === 'ku' ? 'بۆ نموونە: زانیاری گشتی' : 'Category'}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs outline-none transition-all ${
                    isDark ? 'bg-stone-950 border-stone-800 text-white focus:border-emerald-500' : 'bg-stone-50 border-stone-300 text-stone-900 focus:border-emerald-600'
                  }`}
                />
              </div>

              <div className="space-y-1">
                <label className={`text-[11px] font-bold flex items-center gap-1.5 ${isDark ? 'text-stone-300' : 'text-stone-700'}`}>
                  <Clock className="w-3.5 h-3.5 text-emerald-500" />
                  <span>{lang === 'ku' ? 'کاتی تاقیکردنەوە (خولەک):' : lang === 'ar' ? 'الوقت (دقائق):' : 'Time Limit (min):'}</span>
                </label>
                <input
                  type="number"
                  min="0"
                  max="300"
                  value={timeLimitMinutes}
                  onChange={(e) => setTimeLimitMinutes(Number(e.target.value) || 0)}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs outline-none transition-all ${
                    isDark ? 'bg-stone-950 border-stone-800 text-white focus:border-emerald-500' : 'bg-stone-50 border-stone-300 text-stone-900 focus:border-emerald-600'
                  }`}
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className={`text-xs font-bold ${isDark ? 'text-stone-300' : 'text-stone-700'}`}>
                {lang === 'ku' ? 'دەقی سەرجەم پرسیارەکان لێرە پەیست بکە:' : lang === 'ar' ? 'الصق نص الأسئلة هنا:' : 'Paste all question text here:'}
              </span>
              
              <div className="flex items-center gap-2">
                {liveCount > 0 && (
                  <span className="text-xs font-black text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/30 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5" />
                    <span>{lang === 'ku' ? `${liveCount} پرسیار ناسرانەوە (${livePoints} نمرە)` : lang === 'ar' ? `${liveCount} سؤال (${livePoints} درجة)` : `${liveCount} questions (${livePoints} pts)`}</span>
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleLoadSample}
                  className={`text-xs font-bold hover:underline transition-colors ${
                    isDark ? 'text-stone-400 hover:text-white' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {lang === 'ku' ? 'نموونەی پرسیار دابنێ' : lang === 'ar' ? 'وضع نموذج تجريبي' : 'Load sample'}
                </button>
              </div>
            </div>

            <textarea
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder={lang === 'ku' ? 'پرسیارەکانت (٥، ٢٠، ٥٠+ پرسیار) لێرە پەیست بکە...\n\nنموونە:\n1. پایتەختی کوردستان کامەیە؟\nA) هەولێر\nB) سلێمانی\nC) دهۆک\nD) کەرکووک\nوەڵام: A\nنمرە: 2' : 'Paste your questions here...'}
              rows={11}
              className={`w-full p-4 rounded-2xl border text-xs leading-relaxed outline-none font-sans transition-all resize-y ${
                isDark 
                  ? 'bg-stone-950 border-stone-800 text-white focus:border-emerald-500' 
                  : 'bg-stone-50 border-stone-300 text-stone-900 focus:border-emerald-600'
              }`}
            />

            {errorMessage && (
              <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                  isDark ? 'bg-stone-800 hover:bg-stone-700 text-stone-300' : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                }`}
              >
                {t.cancel}
              </button>

              <div className="flex flex-wrap items-center gap-2">
                {/* Secondary Preview button */}
                <button
                  type="button"
                  disabled={isProcessing || !rawText.trim()}
                  onClick={() => handleParse(false)}
                  className={`px-4 py-3 rounded-2xl text-xs font-bold border transition-all cursor-pointer active:scale-95 disabled:opacity-50 ${
                    isDark ? 'bg-stone-800 hover:bg-stone-700 text-stone-200 border-stone-700' : 'bg-stone-100 hover:bg-stone-200 text-stone-800 border-stone-300'
                  }`}
                >
                  <span>{lang === 'ku' ? 'پێداچوونەوە 👁️' : lang === 'ar' ? 'معاينة الأسئلة 👁️' : 'Preview 👁️'}</span>
                </button>

                {/* Primary Direct Combine & Create Quiz Button */}
                <button
                  type="button"
                  disabled={isProcessing || !rawText.trim()}
                  onClick={() => handleParse(true)}
                  className="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs shadow-lg shadow-emerald-600/25 transition-all flex items-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>{lang === 'en' ? 'Creating Quiz...' : 'خەریکی دروستکردنە...'}</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4" />
                      <span>{lang === 'ku' ? `دروستکردنی یەک کویز لە هەموویان (${liveCount > 0 ? liveCount : ''} پرسیار) 🚀` : lang === 'ar' ? `إنشاء اختبار موحد من جميع الأسئلة 🚀` : `Create 1 Unified Quiz from All 🚀`}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

          </div>
        ) : (
          /* Step 2: Preview Area */
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className={`font-black text-sm ${isDark ? 'text-white' : 'text-stone-950'}`}>
                  {lang === 'ku' ? `سەرجەم پرسیارە ناسراوەکان بۆ کویزی «${quizTitle}» (${parsedQuestions.length} پرسیار)` : lang === 'ar' ? `الأسئلة المعترف بها (${parsedQuestions.length})` : `Parsed Questions (${parsedQuestions.length})`}
                </h3>
                <p className={`text-xs ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
                  {lang === 'ku' ? 'تکایە دڵنیابەرەوە لە ڕاستی وەڵامەکان پێش تۆمارکردنی یەکجارەکی.' : lang === 'ar' ? 'يرجى مراجعة الأسئلة والإجابات قبل إضافتها.' : 'Please verify questions and answers before importing.'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setStep('input')}
                className={`text-xs font-bold hover:underline ${isDark ? 'text-stone-400 hover:text-white' : 'text-stone-600 hover:text-stone-900'}`}
              >
                {lang === 'ku' ? 'گەڕانەوە بۆ دەستکاریکردن' : lang === 'ar' ? 'الرجوع للتعديل' : 'Back to edit'}
              </button>
            </div>

            {/* Questions Preview List */}
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {parsedQuestions.map((q, idx) => (
                <div
                  key={q.id || idx}
                  className={`p-4 rounded-2xl border space-y-2 ${
                    isDark ? 'bg-stone-950 border-stone-800' : 'bg-stone-50 border-stone-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-black text-xs text-emerald-500">
                      {idx + 1}. {q.text}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border shrink-0 ${
                      isDark ? 'bg-stone-900 text-stone-400 border-stone-800' : 'bg-white text-stone-600 border-stone-300'
                    }`}>
                      {q.points} {t.points}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {q.options.map((opt, oIdx) => (
                      <div
                        key={oIdx}
                        className={`px-3 py-1.5 rounded-xl text-xs border flex items-center gap-2 ${
                          oIdx === q.correctOptionIndex
                            ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400 font-bold'
                            : isDark ? 'bg-stone-900/60 border-stone-800 text-stone-300' : 'bg-white border-stone-200 text-stone-700'
                        }`}
                      >
                        <span className="w-4 h-4 rounded-full bg-stone-800 text-[10px] flex items-center justify-center font-bold">
                          {String.fromCharCode(65 + oIdx)}
                        </span>
                        <span className="truncate">{opt}</span>
                        {oIdx === q.correctOptionIndex && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 ml-auto shrink-0" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep('input')}
                className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                  isDark ? 'bg-stone-800 hover:bg-stone-700 text-stone-300' : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                }`}
              >
                {lang === 'ku' ? 'پێشوو' : lang === 'ar' ? 'السابق' : 'Back'}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleApply(false)}
                  className={`px-4 py-3 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                    isDark ? 'bg-stone-800 hover:bg-stone-700 text-stone-200 border-stone-700' : 'bg-stone-100 hover:bg-stone-200 text-stone-800 border-stone-300'
                  }`}
                >
                  {lang === 'ku' ? 'کردنەوە لە دەستکاریکەردا ✏️' : 'Open in Editor'}
                </button>

                <button
                  type="button"
                  onClick={() => handleApply(true)}
                  className="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs shadow-lg shadow-emerald-600/20 transition-all flex items-center gap-2 cursor-pointer active:scale-95"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{lang === 'ku' ? `دروستکردنی یەک کویز لە هەموو ${parsedQuestions.length} پرسیارەکە ✅` : lang === 'ar' ? `إنشاء اختبار موحد من ${parsedQuestions.length} سؤال ✅` : `Create 1 Quiz with ${parsedQuestions.length} Questions ✅`}</span>
                </button>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
