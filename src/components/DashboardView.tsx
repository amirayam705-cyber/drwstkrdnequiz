import React, { useState } from 'react';
import { Quiz, QuizSubmission, User, Language, ThemeMode } from '../types';
import { TRANSLATIONS } from '../constants';
import { 
  ClipboardList, PlusCircle, ListPlus, Share2, BarChart3, 
  Clock, CheckCircle2, Lock, Unlock, Edit3, Trash2, ExternalLink,
  Users, Award, Search, Filter, AlertCircle, FileSpreadsheet,
  UserCheck
} from 'lucide-react';

interface DashboardViewProps {
  quizzes: Quiz[];
  submissions: QuizSubmission[];
  lang: Language;
  theme?: ThemeMode;
  currentUser?: User | null;
  onOpenCreate: () => void;
  onOpenBulkPaste: () => void;
  onEditQuiz: (quiz: Quiz) => void;
  onDeleteQuiz: (quizId: string) => void;
  onToggleQuizStatus: (quizId: string) => void;
  onShareQuiz: (quiz: Quiz) => void;
  onViewResults: (quiz: Quiz) => void;
  onLaunchStudentExam: (quiz: Quiz) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  quizzes,
  submissions,
  lang,
  theme = 'light',
  currentUser,
  onOpenCreate,
  onOpenBulkPaste,
  onEditQuiz,
  onDeleteQuiz,
  onToggleQuizStatus,
  onShareQuiz,
  onViewResults,
  onLaunchStudentExam
}) => {
  const t = TRANSLATIONS[lang];
  const isDark = theme === 'dark';
  const isRtl = lang !== 'en';

  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [ownershipFilter, setOwnershipFilter] = useState<'all' | 'mine'>('all');

  const categories = ['all', ...Array.from(new Set(quizzes.map(q => q.category)))];

  const filteredQuizzes = quizzes.filter(q => {
    const matchesSearch = q.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          q.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || q.category === filterCategory;
    const matchesOwnership = ownershipFilter === 'all' || !currentUser || !q.creatorEmail || q.creatorEmail.toLowerCase() === currentUser.email.toLowerCase();
    return matchesSearch && matchesCategory && matchesOwnership;
  });

  const totalQuizzes = quizzes.length;
  const myQuizzesCount = currentUser ? quizzes.filter(q => !q.creatorEmail || q.creatorEmail.toLowerCase() === currentUser.email.toLowerCase()).length : totalQuizzes;
  const totalParticipants = submissions.length;
  const passedCount = submissions.filter(s => s.isPassed).length;
  const overallPassRate = totalParticipants > 0 ? Math.round((passedCount / totalParticipants) * 100) : 0;
  const activeQuizzesCount = quizzes.filter(q => !q.isClosed).length;

  return (
    <div className="space-y-8 animate-fadeIn" dir={isRtl ? 'rtl' : 'ltr'}>
      
      {/* Top Banner & Fast Actions */}
      <div className={`rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden border transition-all ${
        isDark 
          ? 'bg-gradient-to-br from-stone-900 via-stone-900 to-stone-950 border-stone-800' 
          : 'bg-gradient-to-br from-emerald-50 via-white to-teal-50 border-stone-200'
      }`}>
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className={`space-y-2 max-w-2xl ${isRtl ? 'text-right' : 'text-left'}`}>
            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold ${
              isDark ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400' : 'bg-emerald-100 border border-emerald-300 text-emerald-800'
            }`}>
              <ClipboardList className="w-3.5 h-3.5" />
              <span>{t.appName}</span>
              {currentUser && (
                <span className="text-[10px] opacity-80 border-r pr-2 mr-1 border-emerald-500/40">
                  {currentUser.email}
                </span>
              )}
            </div>
            <h1 className={`text-2xl sm:text-3xl font-black tracking-tight ${isDark ? 'text-white' : 'text-stone-950'}`}>
              {t.welcomeBanner}
            </h1>
            <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? 'text-stone-300' : 'text-stone-600'}`}>
              {t.welcomeSub}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={onOpenBulkPaste}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs shadow-lg shadow-emerald-600/20 transition-all flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <ListPlus className="w-4 h-4" />
              <span>{t.bulkPaste} 🚀</span>
            </button>

            <button
              onClick={onOpenCreate}
              className={`px-4 py-3 rounded-2xl font-bold text-xs border transition-all flex items-center gap-2 cursor-pointer active:scale-95 ${
                isDark 
                  ? 'bg-stone-800 hover:bg-stone-700 text-stone-200 border-stone-700' 
                  : 'bg-white hover:bg-stone-100 text-stone-800 border-stone-300 shadow-xs'
              }`}
            >
              <PlusCircle className="w-4 h-4 text-emerald-500" />
              <span>{t.createQuiz}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Analytics Statistics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <div className={`p-5 rounded-3xl border transition-all ${
          isDark ? 'bg-stone-900/90 border-stone-800' : 'bg-white border-stone-200 shadow-xs'
        }`}>
          <div className="flex items-center justify-between pb-3">
            <span className={`text-xs font-bold ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>{t.totalQuizzes}</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <ClipboardList className="w-4 h-4" />
            </div>
          </div>
          <div className={`text-2xl sm:text-3xl font-black ${isDark ? 'text-white' : 'text-stone-950'}`}>
            {totalQuizzes}
          </div>
          <span className="text-[11px] text-emerald-500 font-bold mt-1 block">
            {activeQuizzesCount} {lang === 'en' ? 'Active' : 'کویزی چالاک'}
          </span>
        </div>

        <div className={`p-5 rounded-3xl border transition-all ${
          isDark ? 'bg-stone-900/90 border-stone-800' : 'bg-white border-stone-200 shadow-xs'
        }`}>
          <div className="flex items-center justify-between pb-3">
            <span className={`text-xs font-bold ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>{t.totalParticipants}</span>
            <div className="w-8 h-8 rounded-xl bg-sky-500/10 text-sky-500 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className={`text-2xl sm:text-3xl font-black ${isDark ? 'text-white' : 'text-stone-950'}`}>
            {totalParticipants}
          </div>
          <span className="text-[11px] text-sky-500 font-bold mt-1 block">
            {lang === 'en' ? 'Total Submissions' : 'وەڵامدانەوەی تۆمارکراو'}
          </span>
        </div>

        <div className={`p-5 rounded-3xl border transition-all ${
          isDark ? 'bg-stone-900/90 border-stone-800' : 'bg-white border-stone-200 shadow-xs'
        }`}>
          <div className="flex items-center justify-between pb-3">
            <span className={`text-xs font-bold ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>{t.passRate}</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className={`text-2xl sm:text-3xl font-black ${isDark ? 'text-white' : 'text-stone-950'}`}>
            {overallPassRate}%
          </div>
          <span className="text-[11px] text-amber-500 font-bold mt-1 block">
            {passedCount} {lang === 'en' ? 'Students passed' : 'خوێندکاری دەرچوو'}
          </span>
        </div>

        <div className={`p-5 rounded-3xl border transition-all ${
          isDark ? 'bg-stone-900/90 border-stone-800' : 'bg-white border-stone-200 shadow-xs'
        }`}>
          <div className="flex items-center justify-between pb-3">
            <span className={`text-xs font-bold ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
              {lang === 'ku' ? 'کویزەکانی من' : lang === 'ar' ? 'اختباراتي' : 'My Quizzes'}
            </span>
            <div className="w-8 h-8 rounded-xl bg-teal-500/10 text-teal-500 flex items-center justify-center">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <div className={`text-2xl sm:text-3xl font-black ${isDark ? 'text-white' : 'text-stone-950'}`}>
            {myQuizzesCount}
          </div>
          <span className="text-[11px] text-teal-500 font-bold mt-1 block truncate">
            {currentUser?.email || (lang === 'en' ? 'Current User' : 'ئەم ئەکاونتە')}
          </span>
        </div>
      </div>

      {/* Search and Category Filter Bar */}
      <div className={`p-4 rounded-3xl border flex flex-col sm:flex-row items-center justify-between gap-3 transition-all ${
        isDark ? 'bg-stone-900/60 border-stone-800' : 'bg-white border-stone-200 shadow-xs'
      }`}>
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t.searchQuizPlaceholder}
            className={`w-full py-2.5 px-4 rounded-2xl border text-xs outline-none transition-all ${
              isDark 
                ? 'bg-stone-950 border-stone-800 text-stone-100 focus:border-emerald-500' 
                : 'bg-stone-50 border-stone-200 text-stone-900 focus:border-emerald-600'
            }`}
          />
          <Search className={`w-4 h-4 absolute ${isRtl ? 'left-3' : 'right-3'} top-3 ${isDark ? 'text-stone-500' : 'text-stone-400'}`} />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0 no-scrollbar flex-nowrap sm:flex-wrap">
          {/* Ownership Toggle */}
          {currentUser && (
            <div className={`flex items-center shrink-0 p-1 rounded-2xl border text-xs font-bold mr-1 ${
              isDark ? 'bg-stone-950 border-stone-800' : 'bg-stone-100 border-stone-200'
            }`}>
              <button
                type="button"
                onClick={() => setOwnershipFilter('all')}
                className={`px-2.5 sm:px-3 py-1 rounded-xl transition-all cursor-pointer shrink-0 ${
                  ownershipFilter === 'all' 
                    ? 'bg-emerald-500 text-stone-950 shadow-xs font-black' 
                    : isDark ? 'text-stone-400 hover:text-white' : 'text-stone-600 hover:text-stone-950'
                }`}
              >
                {lang === 'ku' ? 'هەموو کویزەکان' : lang === 'ar' ? 'جميع الاختبارات' : 'All'}
              </button>
              <button
                type="button"
                onClick={() => setOwnershipFilter('mine')}
                className={`px-2.5 sm:px-3 py-1 rounded-xl transition-all cursor-pointer shrink-0 ${
                  ownershipFilter === 'mine' 
                    ? 'bg-emerald-500 text-stone-950 shadow-xs font-black' 
                    : isDark ? 'text-stone-400 hover:text-white' : 'text-stone-600 hover:text-stone-950'
                }`}
              >
                {lang === 'ku' ? 'کویزەکانی ئەم ئەکاونتە' : lang === 'ar' ? 'اختباراتي فقط' : 'My Quizzes'}
              </button>
            </div>
          )}

          {/* Category Pills */}
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                filterCategory === cat
                  ? 'bg-emerald-500 text-stone-950 font-black shadow-xs'
                  : isDark 
                    ? 'bg-stone-800 text-stone-300 hover:bg-stone-700' 
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              {cat === 'all' ? (lang === 'en' ? 'All categories' : 'هەموو پۆلەکان') : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Quizzes List Cards Grid */}
      {filteredQuizzes.length === 0 ? (
        <div className={`p-12 rounded-3xl border text-center space-y-4 ${
          isDark ? 'bg-stone-900/40 border-stone-800' : 'bg-stone-50 border-stone-200'
        }`}>
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
            <ClipboardList className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className={`font-black text-base ${isDark ? 'text-white' : 'text-stone-950'}`}>
              {t.noQuizzesFound}
            </h3>
            <p className={`text-xs ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
              {lang === 'ku' ? 'دەتوانیت بە ئاسانی یەکەم تاقیکردنەوەت دروستبکەیت یان پرسیارەکانت پەیست بکەیت.' : 'You can create your first quiz or paste questions directly.'}
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={onOpenBulkPaste}
              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-bold text-xs shadow-md transition-all cursor-pointer"
            >
              {t.bulkPaste}
            </button>
            <button
              onClick={onOpenCreate}
              className={`px-4 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                isDark ? 'bg-stone-800 text-white border-stone-700' : 'bg-white text-stone-800 border-stone-300'
              }`}
            >
              {t.createQuiz}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredQuizzes.map(quiz => {
            const quizSubs = submissions.filter(s => s.quizId === quiz.id);
            const subCount = quizSubs.length;
            const isClosed = quiz.isClosed;

            return (
              <div
                key={quiz.id}
                className={`rounded-3xl border p-5 sm:p-6 flex flex-col justify-between transition-all duration-200 hover:shadow-lg ${
                  isDark 
                    ? 'bg-stone-900/90 border-stone-800 hover:border-stone-700' 
                    : 'bg-white border-stone-200 hover:border-emerald-300 shadow-xs'
                }`}
              >
                
                {/* Card Header & Status */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-[11px] font-extrabold px-3 py-1 rounded-full border ${
                      isDark ? 'bg-stone-800 text-emerald-400 border-stone-700' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    }`}>
                      {quiz.category || (lang === 'en' ? 'General' : 'گشتی')}
                    </span>

                    {/* Open/Close status toggle badge */}
                    <button
                      onClick={() => onToggleQuizStatus(quiz.id)}
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 border transition-all cursor-pointer ${
                        isClosed
                          ? 'bg-rose-500/10 text-rose-400 border-rose-500/30 hover:bg-rose-500/20'
                          : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30 hover:bg-emerald-500/20'
                      }`}
                      title={isClosed ? (lang === 'en' ? 'Click to open' : 'بیکەرەوە') : (lang === 'en' ? 'Click to close' : 'دایبخە')}
                    >
                      {isClosed ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                      <span>{isClosed ? t.closed : t.open}</span>
                    </button>
                  </div>

                  <div>
                    <h3 className={`font-black text-base leading-snug line-clamp-1 ${isDark ? 'text-white' : 'text-stone-950'}`}>
                      {quiz.title}
                    </h3>
                    <p className={`text-xs mt-1 line-clamp-2 leading-relaxed ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
                      {quiz.description || (lang === 'en' ? 'No description' : 'بێ کورتەباس')}
                    </p>
                  </div>

                  {/* Metadata Stats */}
                  <div className={`grid grid-cols-3 gap-2 p-3 rounded-2xl border text-center text-xs ${
                    isDark ? 'bg-stone-950/60 border-stone-800/80' : 'bg-stone-50 border-stone-200/80'
                  }`}>
                    <div>
                      <span className={`block text-[10px] ${isDark ? 'text-stone-500' : 'text-stone-400'}`}>{t.questionsCount}</span>
                      <span className={`font-bold ${isDark ? 'text-stone-200' : 'text-stone-800'}`}>{quiz.questions.length}</span>
                    </div>
                    <div>
                      <span className={`block text-[10px] ${isDark ? 'text-stone-500' : 'text-stone-400'}`}>{t.timeLimit}</span>
                      <span className={`font-bold ${isDark ? 'text-stone-200' : 'text-stone-800'}`}>
                        {quiz.settings.timeLimitMinutes > 0 ? `${quiz.settings.timeLimitMinutes} ${lang === 'en' ? 'min' : 'خولەک'}` : (lang === 'en' ? 'No limit' : 'بێ کات')}
                      </span>
                    </div>
                    <div>
                      <span className={`block text-[10px] ${isDark ? 'text-stone-500' : 'text-stone-400'}`}>{t.participants}</span>
                      <span className="font-bold text-emerald-500">{subCount}</span>
                    </div>
                  </div>
                </div>

                {/* Bottom Action Footer */}
                <div className={`pt-4 mt-4 border-t space-y-2.5 ${isDark ? 'border-stone-800' : 'border-stone-100'}`}>
                  
                  {/* Share and Results Action */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onShareQuiz(quiz)}
                      className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>{t.shareLink}</span>
                    </button>

                    <button
                      onClick={() => onViewResults(quiz)}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                        isDark 
                          ? 'bg-stone-800 hover:bg-stone-700 text-stone-200 border-stone-700' 
                          : 'bg-stone-100 hover:bg-stone-200 text-stone-800 border-stone-200'
                      }`}
                    >
                      <BarChart3 className="w-3.5 h-3.5 text-sky-500" />
                      <span>{t.results} ({subCount})</span>
                    </button>
                  </div>

                  {/* Secondary Edit, Test & Delete Actions */}
                  <div className="flex items-center justify-between pt-1">
                    <button
                      onClick={() => onLaunchStudentExam(quiz)}
                      className={`text-xs font-bold hover:underline flex items-center gap-1 transition-colors ${
                        isDark ? 'text-stone-400 hover:text-stone-200' : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>{t.testLink}</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onEditQuiz(quiz)}
                        title={t.editQuiz}
                        className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                          isDark 
                            ? 'bg-stone-800/80 hover:bg-stone-700 text-stone-300 border-stone-700' 
                            : 'bg-stone-100 hover:bg-stone-200 text-stone-700 border-stone-200'
                        }`}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => onDeleteQuiz(quiz.id)}
                        title={t.deleteQuiz}
                        className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                          isDark 
                            ? 'bg-stone-800/80 hover:bg-rose-950/40 text-stone-400 hover:text-rose-400 border-stone-700' 
                            : 'bg-stone-100 hover:bg-rose-50 text-stone-500 hover:text-rose-600 border-stone-200'
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
