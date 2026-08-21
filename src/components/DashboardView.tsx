import React, { useState } from 'react';
import { Quiz, QuizSubmission, Language, ThemeMode, User } from '../types';
import { TRANSLATIONS } from '../constants';
import { 
  Plus, Upload, Share2, BarChart3, Edit3, Trash2, ExternalLink,
  Lock, Unlock, Search, Filter, ClipboardList, CheckCircle2,
  Clock, Award, Users, AlertCircle, Sparkles, UserPlus, ShieldCheck, Mail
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
  onShareQuiz: (quiz: Quiz, tab?: 'link' | 'admins') => void;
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
  const [ownershipFilter, setOwnershipFilter] = useState<'all' | 'mine' | 'shared'>('all');

  const currentEmail = currentUser?.email?.toLowerCase().trim() || '';

  const categories = ['all', ...Array.from(new Set(quizzes.map(q => q.category)))];

  const filteredQuizzes = quizzes.filter(q => {
    const matchesSearch = q.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          q.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || q.category === filterCategory;
    
    let matchesOwnership = true;
    if (ownershipFilter === 'mine') {
      matchesOwnership = !currentEmail || !q.creatorEmail || q.creatorEmail.toLowerCase().trim() === currentEmail;
    } else if (ownershipFilter === 'shared') {
      const isCoAdmin = Array.isArray(q.coAdmins) && q.coAdmins.some(a => a && a.toLowerCase().trim() === currentEmail);
      const isNotCreator = q.creatorEmail && q.creatorEmail.toLowerCase().trim() !== currentEmail;
      matchesOwnership = isCoAdmin && Boolean(isNotCreator);
    }

    return matchesSearch && matchesCategory && matchesOwnership;
  });

  const totalQuizzes = quizzes.length;
  const myQuizzesCount = currentEmail ? quizzes.filter(q => !q.creatorEmail || q.creatorEmail.toLowerCase().trim() === currentEmail).length : totalQuizzes;
  const sharedWithMeCount = currentEmail ? quizzes.filter(q => Array.isArray(q.coAdmins) && q.coAdmins.some(a => a && a.toLowerCase().trim() === currentEmail) && q.creatorEmail && q.creatorEmail.toLowerCase().trim() !== currentEmail).length : 0;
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
              className={`px-4 sm:px-5 py-3 rounded-2xl font-bold text-xs sm:text-sm border transition-all flex items-center gap-2 cursor-pointer shadow-sm hover:scale-[1.02] active:scale-95 ${
                isDark 
                  ? 'bg-stone-800 hover:bg-stone-700 text-stone-200 border-stone-700' 
                  : 'bg-white hover:bg-stone-50 text-stone-800 border-stone-300'
              }`}
            >
              <Upload className="w-4 h-4 text-emerald-500" />
              <span>{t.bulkImport} ⚡</span>
            </button>

            <button
              onClick={onOpenCreate}
              className="px-5 sm:px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs sm:text-sm shadow-xl shadow-emerald-600/30 transition-all flex items-center gap-2 cursor-pointer hover:scale-[1.02] active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>{t.createQuiz}</span>
            </button>
          </div>
        </div>

        {/* Decorative background blurs */}
        <div className="absolute -top-12 -right-12 w-64 h-64 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-64 h-64 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />
      </div>

      {/* Metrics Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        
        <div className={`p-4 sm:p-5 rounded-2xl border transition-all ${
          isDark ? 'bg-stone-900/60 border-stone-800' : 'bg-white border-stone-200 shadow-xs'
        }`}>
          <div className="flex items-center justify-between">
            <span className={`text-xs font-bold ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>{t.totalQuizzes}</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <ClipboardList className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-2xl sm:text-3xl font-black ${isDark ? 'text-white' : 'text-stone-950'}`}>
              {totalQuizzes}
            </span>
            <span className="text-[11px] text-emerald-500 font-bold">
              {activeQuizzesCount} {lang === 'en' ? 'Active' : 'چالاک'}
            </span>
          </div>
        </div>

        <div className={`p-4 sm:p-5 rounded-2xl border transition-all ${
          isDark ? 'bg-stone-900/60 border-stone-800' : 'bg-white border-stone-200 shadow-xs'
        }`}>
          <div className="flex items-center justify-between">
            <span className={`text-xs font-bold ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>{t.totalParticipants}</span>
            <div className="w-8 h-8 rounded-xl bg-sky-500/10 text-sky-500 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-2xl sm:text-3xl font-black ${isDark ? 'text-white' : 'text-stone-950'}`}>
              {totalParticipants}
            </span>
            <span className={`text-[11px] font-bold ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
              {lang === 'en' ? 'Submissions' : 'وەڵامدانەوە'}
            </span>
          </div>
        </div>

        <div className={`p-4 sm:p-5 rounded-2xl border transition-all ${
          isDark ? 'bg-stone-900/60 border-stone-800' : 'bg-white border-stone-200 shadow-xs'
        }`}>
          <div className="flex items-center justify-between">
            <span className={`text-xs font-bold ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>{t.passRate}</span>
            <div className="w-8 h-8 rounded-xl bg-teal-500/10 text-teal-500 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-2xl sm:text-3xl font-black ${isDark ? 'text-white' : 'text-stone-950'}`}>
              %{overallPassRate}
            </span>
            <span className="text-[11px] text-teal-500 font-bold">
              {passedCount} {lang === 'en' ? 'Passed' : 'دەرچوو'}
            </span>
          </div>
        </div>

        <div className={`p-4 sm:p-5 rounded-2xl border transition-all ${
          isDark ? 'bg-stone-900/60 border-stone-800' : 'bg-white border-stone-200 shadow-xs'
        }`}>
          <div className="flex items-center justify-between">
            <span className={`text-xs font-bold ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
              {lang === 'ku' ? 'ئەدمینە هاوبەشەکان' : lang === 'ar' ? 'المشاركات' : 'Co-Admins / Shared'}
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-2xl sm:text-3xl font-black ${isDark ? 'text-white' : 'text-stone-950'}`}>
              {sharedWithMeCount}
            </span>
            <span className="text-[11px] text-amber-500 font-bold">
              {lang === 'ku' ? 'هاوبەشکراو' : 'Shared with you'}
            </span>
          </div>
        </div>

      </div>

      {/* Filter and Search Bar */}
      <div className={`p-4 sm:p-5 rounded-2xl border space-y-3 transition-all ${
        isDark ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200 shadow-xs'
      }`}>
        <div className="flex flex-col sm:flex-row items-center gap-3">
          
          {/* Search Input */}
          <div className="relative flex-1 w-full">
            <Search className={`w-4 h-4 absolute top-3.5 ${isRtl ? 'right-4' : 'left-4'} ${isDark ? 'text-stone-500' : 'text-stone-400'}`} />
            <input
              type="text"
              placeholder={t.searchQuizzes}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full py-2.5 rounded-xl border text-xs sm:text-sm outline-none transition-all ${
                isRtl ? 'pr-11 pl-4' : 'pl-11 pr-4'
              } ${
                isDark 
                  ? 'bg-stone-950 border-stone-800 text-stone-200 focus:border-emerald-500' 
                  : 'bg-stone-50 border-stone-300 text-stone-900 focus:border-emerald-600'
              }`}
            />
          </div>

        </div>

        {/* Categories and Ownership Badges */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          
          {/* Account Filter Pills */}
          {currentUser && (
            <div className={`flex items-center rounded-xl p-0.5 border shrink-0 ${isDark ? 'bg-stone-950 border-stone-800' : 'bg-stone-100 border-stone-200'}`}>
              <button
                type="button"
                onClick={() => setOwnershipFilter('all')}
                className={`px-2.5 sm:px-3 py-1 rounded-xl transition-all cursor-pointer shrink-0 ${
                  ownershipFilter === 'all' 
                    ? 'bg-emerald-500 text-stone-950 shadow-xs font-black' 
                    : isDark ? 'text-stone-400 hover:text-white' : 'text-stone-600 hover:text-stone-950'
                }`}
              >
                {lang === 'ku' ? `هەموو (${totalQuizzes})` : `All (${totalQuizzes})`}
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
                {lang === 'ku' ? `کویزەکانی من (${myQuizzesCount})` : `Created by Me (${myQuizzesCount})`}
              </button>
              <button
                type="button"
                onClick={() => setOwnershipFilter('shared')}
                className={`px-2.5 sm:px-3 py-1 rounded-xl transition-all cursor-pointer shrink-0 ${
                  ownershipFilter === 'shared' 
                    ? 'bg-emerald-500 text-stone-950 shadow-xs font-black' 
                    : isDark ? 'text-stone-400 hover:text-white' : 'text-stone-600 hover:text-stone-950'
                }`}
              >
                {lang === 'ku' ? `هاوبەش لەگەڵم (${sharedWithMeCount})` : `Shared with Me (${sharedWithMeCount})`}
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
        <div className={`p-12 text-center rounded-3xl border ${
          isDark ? 'bg-stone-900 border-stone-800 text-stone-400' : 'bg-white border-stone-200 text-stone-500'
        }`}>
          <ClipboardList className="w-12 h-12 mx-auto mb-3 text-emerald-500 opacity-40" />
          <h3 className={`font-black text-base ${isDark ? 'text-white' : 'text-stone-900'}`}>
            {lang === 'en' ? 'No quizzes found' : 'هیچ تاقیکردنەوەیەک نەدۆزرایەوە'}
          </h3>
          <p className="text-xs mt-1 max-w-sm mx-auto">
            {lang === 'en' ? 'Try creating a new quiz or importing questions from text.' : 'دەتوانیت تاقیکردنەوەی نوێ دروست بکەیت یان بە دەق پرسیارەکان هاوردە بکەیت.'}
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            <button
              onClick={onOpenCreate}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all cursor-pointer"
            >
              {t.createQuiz}
            </button>
            <button
              onClick={onOpenBulkPaste}
              className={`px-4 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                isDark ? 'bg-stone-800 border-stone-700 text-stone-300' : 'bg-stone-100 border-stone-200 text-stone-700'
              }`}
            >
              {t.bulkImport}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredQuizzes.map((quiz) => {
            const quizSubs = submissions.filter(s => s.quizId === quiz.id);
            const subCount = quizSubs.length;
            const isClosed = quiz.isClosed;
            const coAdminsList = quiz.coAdmins || [];
            const isOwner = !currentEmail || !quiz.creatorEmail || quiz.creatorEmail.toLowerCase().trim() === currentEmail;
            const isCoAdmin = !isOwner && coAdminsList.some(a => a && a.toLowerCase().trim() === currentEmail);

            return (
              <div 
                key={quiz.id}
                className={`border rounded-3xl p-5 sm:p-6 transition-all duration-200 hover:shadow-xl flex flex-col justify-between group ${
                  isDark 
                    ? 'bg-stone-900 border-stone-800 hover:border-emerald-500/50' 
                    : 'bg-white border-stone-200 hover:border-emerald-300 shadow-xs'
                }`}
              >
                
                {/* Card Header & Status */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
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

                  {/* Title & Description */}
                  <div>
                    <h3 className={`font-black text-base leading-snug line-clamp-1 ${isDark ? 'text-white' : 'text-stone-950'}`}>
                      {quiz.title}
                    </h3>
                    <p className={`text-xs mt-1 line-clamp-2 leading-relaxed ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
                      {quiz.description || (lang === 'en' ? 'No description' : 'بێ کورتەباس')}
                    </p>
                  </div>

                  {/* Collaborator / Co-Admin Tag */}
                  <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                    {isCoAdmin ? (
                      <div className="flex items-center gap-1 text-[10px] text-amber-500 font-bold bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded-lg">
                        <Users className="w-3 h-3" />
                        <span>{lang === 'ku' ? `ئەدمینی هاوبەش (خاوەن: ${quiz.creatorEmail || 'مامۆستا'})` : `Co-Admin (Owner: ${quiz.creatorEmail})`}</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onShareQuiz(quiz, 'admins')}
                        className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-lg border transition-all cursor-pointer ${
                          coAdminsList.length > 0
                            ? 'bg-sky-500/10 text-sky-400 border-sky-500/30 hover:bg-sky-500/20'
                            : isDark ? 'bg-stone-800 text-stone-400 border-stone-700 hover:text-emerald-400' : 'bg-stone-100 text-stone-600 border-stone-200 hover:text-emerald-700'
                        }`}
                        title={lang === 'ku' ? 'زیادکردنی ئەدمین و مامۆستای تر' : 'Manage Admins'}
                      >
                        <Users className="w-3 h-3 text-sky-500" />
                        <span>
                          {coAdminsList.length > 0 
                            ? (lang === 'ku' ? `👥 ${coAdminsList.length} ئەدمینی هاوبەش` : `👥 ${coAdminsList.length} Co-Admins`) 
                            : (lang === 'ku' ? '+ ئەدمین زیاد بکە' : '+ Add Admin')}
                        </span>
                      </button>
                    )}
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
                      onClick={() => onShareQuiz(quiz, 'link')}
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

                      {isOwner && (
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
                      )}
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
