import React, { useState } from 'react';
import { Quiz, QuizSubmission, Language, ThemeMode } from '../types';
import { TRANSLATIONS } from '../constants';
import { printOfficialPdfReport, exportSubmissionsToCSV } from '../utils/exportUtils';
import { 
  BarChart3, FileText, Download, Search, Filter, Trash2, Eye,
  Award, Users, CheckCircle2, XCircle, ArrowUpDown, Clock, Phone,
  Lock, Unlock, RefreshCw, AlertCircle, FileSpreadsheet, ShieldAlert, X
} from 'lucide-react';

interface QuizResultsViewProps {
  quizzes: Quiz[];
  submissions: QuizSubmission[];
  selectedQuizId: string | null;
  onSelectQuiz: (quizId: string) => void;
  onDeleteSubmission: (quizId: string, subId: string) => void;
  onClearSubmissions: (quizId: string) => void;
  onToggleQuizStatus: (quizId: string) => void;
  lang: Language;
  theme?: ThemeMode;
}

export const QuizResultsView: React.FC<QuizResultsViewProps> = ({
  quizzes,
  submissions,
  selectedQuizId,
  onSelectQuiz,
  onDeleteSubmission,
  onClearSubmissions,
  onToggleQuizStatus,
  lang,
  theme = 'light'
}) => {
  const t = TRANSLATIONS[lang];
  const isDark = theme === 'dark';
  const isRtl = lang !== 'en';

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'passed' | 'failed'>('all');
  const [inspectSubmission, setInspectSubmission] = useState<QuizSubmission | null>(null);

  const activeQuiz = quizzes.find(q => q.id === (selectedQuizId || quizzes[0]?.id)) || quizzes[0];
  const currentQuizSubmissions = activeQuiz ? submissions.filter(s => s.quizId === activeQuiz.id) : [];

  // Filter Submissions
  const filteredSubmissions = currentQuizSubmissions.filter(sub => {
    const matchesSearch = sub.participantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (sub.participantGroup && sub.participantGroup.toLowerCase().includes(searchTerm.toLowerCase())) ||
                          (sub.participantPhone && sub.participantPhone.includes(searchTerm));
    const matchesStatus = statusFilter === 'all' || 
                          (statusFilter === 'passed' && sub.isPassed) || 
                          (statusFilter === 'failed' && !sub.isPassed);
    return matchesSearch && matchesStatus;
  });

  // Calculate Metrics
  const totalStudents = currentQuizSubmissions.length;
  const passedStudents = currentQuizSubmissions.filter(s => s.isPassed).length;
  const passRate = totalStudents > 0 ? Math.round((passedStudents / totalStudents) * 100) : 0;
  const avgScore = totalStudents > 0 
    ? (currentQuizSubmissions.reduce((acc, curr) => acc + curr.score, 0) / totalStudents).toFixed(1) 
    : '0';
  const highestScore = totalStudents > 0 ? Math.max(...currentQuizSubmissions.map(s => s.score)) : 0;

  if (!activeQuiz) {
    return (
      <div className={`text-center py-16 ${isDark ? 'text-stone-400' : 'text-stone-500'}`} dir={isRtl ? 'rtl' : 'ltr'}>
        {lang === 'en' ? 'No quizzes available to show results.' : lang === 'ar' ? 'لا توجد اختبارات لعرض النتائج.' : 'هیچ تاقیکردنەوەیەک بوونی نییە بۆ پیشاندانی ئەنجامەکان.'}
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-fadeIn pb-16" dir={isRtl ? 'rtl' : 'ltr'}>
      
      {/* Header & Quiz Selector */}
      <div className={`border rounded-3xl p-6 shadow-xl space-y-5 transition-all ${
        isDark ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200 shadow-sm'
      }`}>
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className={`text-[11px] font-bold px-3 py-1 rounded-full border ${
              isDark ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-emerald-100 text-emerald-800 border-emerald-300'
            }`}>
              {activeQuiz.category || (lang === 'en' ? 'General' : 'گشتی')}
            </span>
            <h1 className={`text-xl sm:text-2xl font-black pt-2 ${isDark ? 'text-white' : 'text-stone-950'}`}>
              {activeQuiz.title}
            </h1>
            <p className={`text-xs ${isDark ? 'text-stone-400' : 'text-stone-600'}`}>
              {lang === 'ku' ? `نمرەی گشتی: ${activeQuiz.totalPoints} نمرە • ڕێژەی دەرچوون: ${activeQuiz.settings.passingScorePercent}%` : lang === 'ar' ? `الدرجة الإجمالية: ${activeQuiz.totalPoints} • نسبة النجاح: ${activeQuiz.settings.passingScorePercent}%` : `Total Points: ${activeQuiz.totalPoints} • Passing Score: ${activeQuiz.settings.passingScorePercent}%`}
            </p>
          </div>

          {/* Quiz Selector Dropdown */}
          <div className="flex items-center gap-2">
            <select
              value={activeQuiz.id}
              onChange={(e) => onSelectQuiz(e.target.value)}
              className={`px-4 py-2.5 rounded-2xl border text-xs font-bold outline-none transition-all ${
                isDark ? 'bg-stone-950 border-stone-800 text-white' : 'bg-stone-50 border-stone-300 text-stone-900'
              }`}
            >
              {quizzes.map(q => (
                <option key={q.id} value={q.id}>
                  {q.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Link Status & PDF / Excel Action Bar */}
        <div className={`flex flex-wrap items-center justify-between gap-3 pt-3 border-t ${isDark ? 'border-stone-800' : 'border-stone-100'}`}>
          
          {/* Status badge & toggle */}
          <div className="flex items-center gap-2">
            <span className={`text-xs font-bold px-3 py-1.5 rounded-xl border flex items-center gap-1.5 ${
              activeQuiz.isClosed 
                ? isDark ? 'bg-rose-950/40 border-rose-800 text-rose-300' : 'bg-rose-50 border-rose-200 text-rose-700'
                : isDark ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300' : 'bg-emerald-50 border-emerald-200 text-emerald-700'
            }`}>
              {activeQuiz.isClosed ? <Lock className="w-3.5 h-3.5 text-rose-400" /> : <Unlock className="w-3.5 h-3.5 text-emerald-400" />}
              <span>{activeQuiz.isClosed ? t.statusClosed : t.statusActive}</span>
            </span>

            <button
              type="button"
              onClick={() => onToggleQuizStatus(activeQuiz.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeQuiz.isClosed
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  : 'bg-rose-600 hover:bg-rose-500 text-white'
              }`}
            >
              {activeQuiz.isClosed ? t.openLink : t.closeLink}
            </button>
          </div>

          {/* PDF & Excel Export Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => exportSubmissionsToCSV(activeQuiz, currentQuizSubmissions)}
              disabled={currentQuizSubmissions.length === 0}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-40 ${
                isDark 
                  ? 'bg-stone-800 hover:bg-stone-700 text-stone-200 border-stone-700' 
                  : 'bg-stone-100 hover:bg-stone-200 text-stone-800 border-stone-200'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
              <span>{t.exportExcel} 📊</span>
            </button>

            <button
              onClick={() => printOfficialPdfReport(activeQuiz, currentQuizSubmissions)}
              disabled={currentQuizSubmissions.length === 0}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-black shadow-lg shadow-emerald-600/20 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-40"
            >
              <Download className="w-4 h-4" />
              <span>{t.exportPdf} 📑</span>
            </button>
          </div>

        </div>

      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        
        <div className={`p-5 rounded-3xl border space-y-1 transition-all ${
          isDark ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200 shadow-xs'
        }`}>
          <div className="flex items-center justify-between text-stone-400">
            <span className={`text-xs font-bold ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>{t.totalParticipants}</span>
            <Users className="w-4 h-4 text-sky-500" />
          </div>
          <div className={`text-2xl font-black ${isDark ? 'text-white' : 'text-stone-950'}`}>{totalStudents}</div>
          <p className={`text-[10px] ${isDark ? 'text-stone-500' : 'text-stone-400'}`}>
            {lang === 'ku' ? 'خوێندکار بەشداربوون' : lang === 'ar' ? 'طالب شارك' : 'students participated'}
          </p>
        </div>

        <div className={`p-5 rounded-3xl border space-y-1 transition-all ${
          isDark ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200 shadow-xs'
        }`}>
          <div className="flex items-center justify-between text-stone-400">
            <span className={`text-xs font-bold ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>{lang === 'ku' ? 'تێکڕای نمرە' : lang === 'ar' ? 'متوسط الدرجات' : 'Average Score'}</span>
            <BarChart3 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className={`text-2xl font-black text-emerald-500`}>{avgScore} <span className="text-xs text-stone-400 font-normal">/ {activeQuiz.totalPoints}</span></div>
          <p className={`text-[10px] ${isDark ? 'text-stone-500' : 'text-stone-400'}`}>
            {lang === 'ku' ? 'تێکڕای گشتی پۆل' : lang === 'ar' ? 'المعدل العام' : 'Overall class average'}
          </p>
        </div>

        <div className={`p-5 rounded-3xl border space-y-1 transition-all ${
          isDark ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200 shadow-xs'
        }`}>
          <div className="flex items-center justify-between text-stone-400">
            <span className={`text-xs font-bold ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>{t.passRate}</span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <div className={`text-2xl font-black ${isDark ? 'text-white' : 'text-stone-950'}`}>{passRate}%</div>
          <p className={`text-[10px] ${isDark ? 'text-stone-500' : 'text-stone-400'}`}>
            {lang === 'ku' ? `${passedStudents} دەرچوو لە ${totalStudents}` : lang === 'ar' ? `${passedStudents} ناجح من ${totalStudents}` : `${passedStudents} passed out of ${totalStudents}`}
          </p>
        </div>

        <div className={`p-5 rounded-3xl border space-y-1 transition-all ${
          isDark ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200 shadow-xs'
        }`}>
          <div className="flex items-center justify-between text-stone-400">
            <span className={`text-xs font-bold ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>{lang === 'ku' ? 'بەرزترین نمرە' : lang === 'ar' ? 'أعلى درجة' : 'Highest Score'}</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className={`text-2xl font-black ${isDark ? 'text-white' : 'text-stone-950'}`}>{highestScore} <span className="text-xs text-stone-400 font-normal">/ {activeQuiz.totalPoints}</span></div>
          <p className={`text-[10px] ${isDark ? 'text-stone-500' : 'text-stone-400'}`}>
            {lang === 'ku' ? 'یەکەمی تاقیکردنەوە' : lang === 'ar' ? 'المركز الأول' : 'Top score in quiz'}
          </p>
        </div>

      </div>

      {/* Filter and Search Bar */}
      <div className={`flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-3xl border transition-all ${
        isDark ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200 shadow-xs'
      }`}>
        
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={lang === 'ku' ? 'گەڕان بەپێی ناوی خوێندکار یان پۆل...' : lang === 'ar' ? 'بحث بالاسم أو الفصل...' : 'Search by student name or group...'}
            className={`w-full ${isRtl ? 'pl-4 pr-10' : 'pr-4 pl-10'} py-2.5 rounded-2xl border text-xs outline-none transition-all ${
              isDark ? 'bg-stone-950 border-stone-800 text-white focus:border-emerald-500' : 'bg-stone-50 border-stone-300 text-stone-900 focus:border-emerald-600'
            }`}
          />
          <Search className={`w-4 h-4 absolute ${isRtl ? 'right-3.5' : 'left-3.5'} top-3 ${isDark ? 'text-stone-500' : 'text-stone-400'}`} />
        </div>

        {/* Status Filters & Clear */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
          <div className={`flex p-1 rounded-2xl border text-xs font-bold ${
            isDark ? 'bg-stone-950 border-stone-800' : 'bg-stone-100 border-stone-200'
          }`}>
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1 rounded-xl transition-all cursor-pointer ${
                statusFilter === 'all' 
                  ? 'bg-emerald-500 text-stone-950 font-black' 
                  : isDark ? 'text-stone-400 hover:text-white' : 'text-stone-600 hover:text-stone-950'
              }`}
            >
              {lang === 'ku' ? `هەمووان (${totalStudents})` : lang === 'ar' ? `الكل (${totalStudents})` : `All (${totalStudents})`}
            </button>
            <button
              onClick={() => setStatusFilter('passed')}
              className={`px-3 py-1 rounded-xl transition-all cursor-pointer ${
                statusFilter === 'passed' 
                  ? 'bg-emerald-500 text-stone-950 font-black' 
                  : isDark ? 'text-stone-400 hover:text-white' : 'text-stone-600 hover:text-stone-950'
              }`}
            >
              {lang === 'ku' ? `دەرچووان (${passedStudents})` : lang === 'ar' ? `الناجحون (${passedStudents})` : `Passed (${passedStudents})`}
            </button>
            <button
              onClick={() => setStatusFilter('failed')}
              className={`px-3 py-1 rounded-xl transition-all cursor-pointer ${
                statusFilter === 'failed' 
                  ? 'bg-emerald-500 text-stone-950 font-black' 
                  : isDark ? 'text-stone-400 hover:text-white' : 'text-stone-600 hover:text-stone-950'
              }`}
            >
              {lang === 'ku' ? `کەوتووان (${totalStudents - passedStudents})` : lang === 'ar' ? `الراسبون (${totalStudents - passedStudents})` : `Failed (${totalStudents - passedStudents})`}
            </button>
          </div>

          {currentQuizSubmissions.length > 0 && (
            <button
              onClick={() => onClearSubmissions(activeQuiz.id)}
              title={lang === 'ku' ? 'سڕینەوەی هەموو نمرەکان' : lang === 'ar' ? 'مسح جميع النتائج' : 'Clear all results'}
              className={`p-2 rounded-xl transition-colors cursor-pointer ${
                isDark ? 'text-stone-500 hover:text-rose-400 hover:bg-stone-800' : 'text-stone-400 hover:text-rose-600 hover:bg-stone-100'
              }`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

      </div>

      {/* Submissions Table */}
      {filteredSubmissions.length === 0 ? (
        <div className={`p-12 text-center rounded-3xl border space-y-3 ${
          isDark ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200'
        }`}>
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto ${
            isDark ? 'bg-stone-800 text-stone-500' : 'bg-stone-100 text-stone-500'
          }`}>
            <Users className="w-6 h-6" />
          </div>
          <h3 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-stone-900'}`}>
            {lang === 'ku' ? 'هیچ نمرەیەک تۆمار نەکراوە' : lang === 'ar' ? 'لم يتم تسجيل أي نتيجة' : 'No submissions recorded'}
          </h3>
          <p className={`text-xs ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
            {lang === 'ku' ? 'لینکەکە هاوبەش بکە تا خوێندکاران بەشداربن' : lang === 'ar' ? 'شارك الرابط مع الطلاب لبدء الاختبار' : 'Share the quiz link to start gathering submissions'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Mobile View: Clean Native Cards */}
          <div className="block sm:hidden space-y-3">
            {filteredSubmissions.map((sub, idx) => (
              <div 
                key={sub.id} 
                className={`p-4 rounded-2xl border transition-all space-y-3 ${
                  isDark ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200 shadow-xs'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      isDark ? 'bg-stone-800 text-stone-300' : 'bg-stone-100 text-stone-700'
                    }`}>
                      {idx + 1}
                    </span>
                    <span className={`font-black text-sm ${isDark ? 'text-white' : 'text-stone-950'}`}>
                      {sub.participantName}
                    </span>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    sub.isPassed ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-500 border border-rose-500/30'
                  }`}>
                    {sub.isPassed ? (lang === 'en' ? 'Passed ✓' : 'دەرچووە ✓') : (lang === 'en' ? 'Failed ✕' : 'کەوتووە ✕')}
                  </span>
                </div>

                <div className={`grid grid-cols-2 gap-2 p-2.5 rounded-xl text-xs border ${
                  isDark ? 'bg-stone-950 border-stone-800/80' : 'bg-stone-50 border-stone-200'
                }`}>
                  <div>
                    <span className={`text-[10px] block ${isDark ? 'text-stone-500' : 'text-stone-400'}`}>{lang === 'ku' ? 'نمرە و ڕێژە:' : 'Score:'}</span>
                    <span className="font-black text-emerald-500">{sub.score}/{sub.totalPossiblePoints} ({sub.percentage}%)</span>
                  </div>
                  <div>
                    <span className={`text-[10px] block ${isDark ? 'text-stone-500' : 'text-stone-400'}`}>{lang === 'ku' ? 'پۆل / گرووپ:' : 'Group:'}</span>
                    <span className={`font-bold ${isDark ? 'text-stone-300' : 'text-stone-700'}`}>{sub.participantGroup || '-'}</span>
                  </div>
                  <div>
                    <span className={`text-[10px] block ${isDark ? 'text-stone-500' : 'text-stone-400'}`}>{lang === 'ku' ? 'ماوە:' : 'Time:'}</span>
                    <span className={isDark ? 'text-stone-400' : 'text-stone-600'}>
                      {Math.floor(sub.timeSpentSeconds / 60)} {lang === 'en' ? 'm' : 'خ'} {sub.timeSpentSeconds % 60} {lang === 'en' ? 's' : 'چ'}
                    </span>
                  </div>
                  <div>
                    <span className={`text-[10px] block ${isDark ? 'text-stone-500' : 'text-stone-400'}`}>{lang === 'ku' ? 'بەروار:' : 'Date:'}</span>
                    <span className={isDark ? 'text-stone-400' : 'text-stone-600'}>
                      {new Date(sub.submittedAt).toLocaleTimeString(lang === 'ku' ? 'ku' : lang === 'ar' ? 'ar' : 'en', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1 border-t border-stone-800/20">
                  <button
                    onClick={() => setInspectSubmission(sub)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      isDark ? 'bg-stone-800 text-stone-200 hover:bg-stone-700' : 'bg-stone-100 text-stone-800 hover:bg-stone-200'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{lang === 'ku' ? 'بینینی وەڵامەکان' : lang === 'ar' ? 'الإجابات' : 'View Answers'}</span>
                  </button>
                  <button
                    onClick={() => onDeleteSubmission(activeQuiz.id, sub.id)}
                    className="p-1.5 rounded-xl text-rose-400 hover:bg-rose-950/30 transition-all cursor-pointer"
                    title={lang === 'ku' ? 'سڕینەوە' : 'Delete'}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop View: Full Table */}
          <div className={`hidden sm:block border rounded-3xl overflow-hidden shadow-xl ${
            isDark ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200'
          }`}>
            <div className="overflow-x-auto">
              <table className={`w-full border-collapse ${isRtl ? 'text-right' : 'text-left'}`}>
                <thead>
                  <tr className={`border-b text-[11px] font-bold ${
                    isDark ? 'border-stone-800 bg-stone-950/60 text-stone-400' : 'border-stone-200 bg-stone-50 text-stone-600'
                  }`}>
                    <th className="p-4 text-center w-12">#</th>
                    <th className="p-4">{lang === 'ku' ? 'ناوی خوێندکار' : lang === 'ar' ? 'اسم الطالب' : 'Student Name'}</th>
                    <th className="p-4">{lang === 'ku' ? 'پۆل / گرووپ' : lang === 'ar' ? 'الفصل / الشعبة' : 'Group / Class'}</th>
                    <th className="p-4">{lang === 'ku' ? 'ژمارەی مۆبایل' : lang === 'ar' ? 'رقم الهاتف' : 'Phone'}</th>
                    <th className="p-4">{lang === 'ku' ? 'نمرە' : lang === 'ar' ? 'الدرجة' : 'Score'}</th>
                    <th className="p-4">{lang === 'ku' ? 'ڕێژە' : lang === 'ar' ? 'النسبة' : 'Percentage'}</th>
                    <th className="p-4">{lang === 'ku' ? 'دۆخ' : lang === 'ar' ? 'الحالة' : 'Status'}</th>
                    <th className="p-4">{lang === 'ku' ? 'ماوەی خایەندراو' : lang === 'ar' ? 'الوقت المستغرق' : 'Time Spent'}</th>
                    <th className="p-4">{lang === 'ku' ? 'بەروار' : lang === 'ar' ? 'التاريخ' : 'Date'}</th>
                    <th className="p-4 text-center">{lang === 'ku' ? 'کردار' : lang === 'ar' ? 'إجراء' : 'Action'}</th>
                  </tr>
                </thead>
                <tbody className={`divide-y text-xs ${isDark ? 'divide-stone-800' : 'divide-stone-100'}`}>
                  {filteredSubmissions.map((sub, idx) => (
                    <tr key={sub.id} className={`transition-colors ${isDark ? 'hover:bg-stone-800/40' : 'hover:bg-stone-50'}`}>
                      <td className="p-4 text-center font-bold text-stone-400">{idx + 1}</td>
                      <td className={`p-4 font-bold ${isDark ? 'text-white' : 'text-stone-900'}`}>{sub.participantName}</td>
                      <td className={`p-4 ${isDark ? 'text-stone-300' : 'text-stone-600'}`}>{sub.participantGroup || '-'}</td>
                      <td className="p-4 text-stone-400 font-mono dir-ltr">{sub.participantPhone || '-'}</td>
                      <td className="p-4 font-black text-emerald-500">{sub.score} / {sub.totalPossiblePoints}</td>
                      <td className={`p-4 font-bold ${isDark ? 'text-stone-200' : 'text-stone-800'}`}>{sub.percentage}%</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          sub.isPassed ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-500 border border-rose-500/30'
                        }`}>
                          {sub.isPassed ? (lang === 'en' ? 'Passed ✓' : 'دەرچووە ✓') : (lang === 'en' ? 'Failed ✕' : 'کەوتووە ✕')}
                        </span>
                      </td>
                      <td className={`p-4 ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
                        {Math.floor(sub.timeSpentSeconds / 60)} {lang === 'en' ? 'min' : 'خولەک'} {sub.timeSpentSeconds % 60} {lang === 'en' ? 'sec' : 'چرکە'}
                      </td>
                      <td className={`p-4 text-[11px] ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
                        {new Date(sub.submittedAt).toLocaleTimeString(lang === 'ku' ? 'ku' : lang === 'ar' ? 'ar' : 'en', { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => setInspectSubmission(sub)}
                            title={lang === 'ku' ? 'بینینی وەڵامەکانی خوێندکار' : lang === 'ar' ? 'عرض الإجابات' : 'View answers'}
                            className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                              isDark ? 'text-stone-400 hover:text-emerald-400 hover:bg-stone-800' : 'text-stone-500 hover:text-emerald-600 hover:bg-stone-100'
                            }`}
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onDeleteSubmission(activeQuiz.id, sub.id)}
                            title={lang === 'ku' ? 'سڕینەوەی ئەم نمرەیە' : lang === 'ar' ? 'حذف هذه النتيجة' : 'Delete submission'}
                            className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                              isDark ? 'text-stone-400 hover:text-rose-400 hover:bg-stone-800' : 'text-stone-500 hover:text-rose-600 hover:bg-stone-100'
                            }`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Inspect Single Student Answer Modal */}
      {inspectSubmission && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`border rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto animate-fadeIn transition-all ${
            isDark ? 'bg-stone-900 border-stone-800 text-stone-100' : 'bg-white border-stone-200 text-stone-900'
          }`} dir={isRtl ? 'rtl' : 'ltr'}>
            
            <div className={`flex items-center justify-between border-b pb-3 ${isDark ? 'border-stone-800' : 'border-stone-200'}`}>
              <div>
                <h3 className={`font-black text-base ${isDark ? 'text-white' : 'text-stone-950'}`}>
                  {lang === 'ku' ? `وەڵامەکانی خوێندکار: ${inspectSubmission.participantName}` : lang === 'ar' ? `إجابات الطالب: ${inspectSubmission.participantName}` : `Student Answers: ${inspectSubmission.participantName}`}
                </h3>
                <p className={`text-xs ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
                  {lang === 'ku' ? `نمرە: ${inspectSubmission.score} / ${inspectSubmission.totalPossiblePoints} (${inspectSubmission.percentage}%)` : lang === 'ar' ? `الدرجة: ${inspectSubmission.score} / ${inspectSubmission.totalPossiblePoints} (${inspectSubmission.percentage}%)` : `Score: ${inspectSubmission.score} / ${inspectSubmission.totalPossiblePoints} (${inspectSubmission.percentage}%)`}
                </p>
              </div>
              <button
                onClick={() => setInspectSubmission(null)}
                className={`p-1.5 rounded-xl transition-all cursor-pointer ${
                  isDark ? 'text-stone-400 hover:text-white hover:bg-stone-800' : 'text-stone-500 hover:text-stone-900 hover:bg-stone-100'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 pt-2">
              {activeQuiz.questions.map((q, qIdx) => {
                const studentAns = inspectSubmission.answers ? inspectSubmission.answers[q.id] : undefined;
                const isCorrect = studentAns !== undefined && studentAns === q.correctOptionIndex;

                return (
                  <div
                    key={q.id || qIdx}
                    className={`p-4 rounded-2xl border space-y-2 ${
                      isCorrect 
                        ? isDark ? 'bg-emerald-950/20 border-emerald-900/40' : 'bg-emerald-50 border-emerald-200' 
                        : isDark ? 'bg-rose-950/20 border-rose-900/40' : 'bg-rose-50 border-rose-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-bold ${isDark ? 'text-white' : 'text-stone-900'}`}>
                        {qIdx + 1}. {q.text}
                      </span>
                      <span className={`text-[11px] font-black px-2 py-0.5 rounded-lg ${
                        isCorrect ? 'bg-emerald-500 text-stone-950' : 'bg-rose-500 text-white'
                      }`}>
                        {isCorrect ? `${q.points || 1} ${t.points} ✓` : `0 ${t.points} ✕`}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs pt-1">
                      {q.options.map((opt, oIdx) => {
                        const isStudent = studentAns === oIdx;
                        const isRight = q.correctOptionIndex === oIdx;

                        return (
                          <div
                            key={oIdx}
                            className={`p-2 rounded-xl border flex items-center justify-between ${
                              isRight
                                ? isDark ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold' : 'bg-emerald-100 border-emerald-300 text-emerald-900 font-bold'
                                : isStudent && !isRight
                                ? isDark ? 'bg-rose-500/20 border-rose-500 text-rose-300 line-through' : 'bg-rose-100 border-rose-300 text-rose-800 line-through'
                                : isDark ? 'bg-stone-950 border-stone-800 text-stone-400' : 'bg-white border-stone-200 text-stone-600'
                            }`}
                          >
                            <span>{opt}</span>
                            {isRight && <span className="text-[10px] text-emerald-500 font-bold">{lang === 'en' ? 'Correct answer' : 'وەڵامی دروست'}</span>}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className={`pt-2 border-t flex justify-end ${isDark ? 'border-stone-800' : 'border-stone-200'}`}>
              <button
                onClick={() => setInspectSubmission(null)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isDark ? 'bg-stone-800 hover:bg-stone-700 text-stone-300' : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                }`}
              >
                {lang === 'en' ? 'Close' : 'داخستن'}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
