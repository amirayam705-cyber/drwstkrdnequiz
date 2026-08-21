import React, { useState } from 'react';
import { Quiz, Language, ThemeMode, User } from '../types';
import { TRANSLATIONS } from '../constants';
import { 
  Share2, Copy, Check, ExternalLink, MessageCircle, Send,
  Lock, Unlock, Users, X, UserPlus, Trash2, Mail, ShieldCheck,
  AlertCircle
} from 'lucide-react';

interface ShareQuizModalProps {
  quiz: Quiz | null;
  isOpen: boolean;
  onClose: () => void;
  onLaunchStudentExam: (quiz: Quiz) => void;
  onToggleStatus: (quizId: string) => void;
  onUpdateCoAdmins?: (quizId: string, coAdmins: string[]) => void;
  currentUser?: User | null;
  initialTab?: 'link' | 'admins';
  lang?: Language;
  theme?: ThemeMode;
}

export const ShareQuizModal: React.FC<ShareQuizModalProps> = ({
  quiz,
  isOpen,
  onClose,
  onLaunchStudentExam,
  onToggleStatus,
  onUpdateCoAdmins,
  currentUser,
  initialTab = 'link',
  lang = 'ku',
  theme = 'light'
}) => {
  const t = TRANSLATIONS[lang];
  const isDark = theme === 'dark';
  const isRtl = lang !== 'en';
  
  const [activeTab, setActiveTab] = useState<'link' | 'admins'>(initialTab);
  const [copied, setCopied] = useState(false);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [adminError, setAdminError] = useState<string | null>(null);
  const [adminSuccess, setAdminSuccess] = useState<string | null>(null);

  // Sync initial tab when opening modal
  React.useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setNewAdminEmail('');
      setAdminError(null);
      setAdminSuccess(null);
    }
  }, [isOpen, initialTab]);

  if (!isOpen || !quiz) return null;

  const currentCoAdmins = quiz.coAdmins || [];
  const isOwner = !currentUser || !quiz.creatorEmail || (currentUser.email && quiz.creatorEmail.toLowerCase() === currentUser.email.toLowerCase()) || (currentUser.id && quiz.creatorId === currentUser.id);

  const getShareableUrl = () => {
    if (typeof window === 'undefined') return `https://kurdquiz.com/?exam=${quiz.id}`;
    const base = `${window.location.origin}${window.location.pathname}`;
    const cleanBase = base.endsWith('/') ? base.slice(0, -1) : base;
    return `${cleanBase}/?exam=${quiz.id}`;
  };

  const shareableUrl = getShareableUrl();

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareableUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleShareTelegram = () => {
    const text = encodeURIComponent(`📝 ${quiz.title}\n\n🔗 ${shareableUrl}`);
    window.open(`https://t.me/share/url?url=${encodeURIComponent(shareableUrl)}&text=${text}`, '_blank');
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(`📝 ${quiz.title}\n${shareableUrl}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  // Add Co-Admin by Email
  const handleAddCoAdmin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanEmail = newAdminEmail.trim().toLowerCase();
    
    if (!cleanEmail) {
      setAdminError(lang === 'ku' ? 'تکایە ئیمەیڵی گووگڵ بنووسە' : lang === 'ar' ? 'يرجى إدخال البريد الإلكتروني' : 'Please enter an email');
      return;
    }

    if (!cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      setAdminError(lang === 'ku' ? 'تکایە ئیمەیڵێکی دروست بنووسە (نموونە: teacher@gmail.com)' : 'Please enter a valid email format');
      return;
    }

    if (quiz.creatorEmail && quiz.creatorEmail.toLowerCase() === cleanEmail) {
      setAdminError(lang === 'ku' ? 'ئەم ئیمەیڵە خاوەنی سەرەکیی ئەم کویزەیە' : 'This email is already the owner');
      return;
    }

    if (currentCoAdmins.some(a => a.toLowerCase() === cleanEmail)) {
      setAdminError(lang === 'ku' ? 'ئەم ئیمەیڵە پێشتر وەک ئەدمین زیاد کراوە' : 'This email is already added as co-admin');
      return;
    }

    const updated = [...currentCoAdmins, cleanEmail];
    if (onUpdateCoAdmins) {
      onUpdateCoAdmins(quiz.id, updated);
    }
    setNewAdminEmail('');
    setAdminError(null);
    setAdminSuccess(lang === 'ku' ? `ئیمەیڵی ${cleanEmail} بە سەرکەوتوویی وەک ئەدمین زیاد کرا!` : `Added ${cleanEmail} as admin!`);
    setTimeout(() => setAdminSuccess(null), 3500);
  };

  // Remove Co-Admin
  const handleRemoveCoAdmin = (targetEmail: string) => {
    const updated = currentCoAdmins.filter(a => a.toLowerCase() !== targetEmail.toLowerCase());
    if (onUpdateCoAdmins) {
      onUpdateCoAdmins(quiz.id, updated);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div 
        className={`border rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-5 my-auto max-h-[95vh] overflow-y-auto animate-fadeIn transition-all ${
          isDark ? 'bg-stone-900 border-stone-800 text-stone-100' : 'bg-white border-stone-200 text-stone-900'
        }`}
        dir={isRtl ? 'rtl' : 'ltr'}
      >
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-500">
              {activeTab === 'link' ? <Share2 className="w-5 h-5" /> : <Users className="w-5 h-5" />}
            </div>
            <div>
              <h3 className={`font-black text-base ${isDark ? 'text-white' : 'text-stone-950'}`}>
                {activeTab === 'link' ? t.shareLink : (lang === 'ku' ? 'زیادکردنی ئەدمین و هاوبەشەکان' : lang === 'ar' ? 'إضافة مشرفين ومشاركين' : 'Manage Co-Admins')}
              </h3>
              <p className={`text-xs ${isDark ? 'text-stone-400' : 'text-stone-500'} line-clamp-1`}>
                {quiz.title}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className={`p-2 rounded-xl transition-all cursor-pointer ${
              isDark ? 'text-stone-400 hover:text-white hover:bg-stone-800' : 'text-stone-500 hover:text-stone-900 hover:bg-stone-100'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className={`flex rounded-2xl p-1 border ${isDark ? 'bg-stone-950/60 border-stone-800' : 'bg-stone-100 border-stone-200'}`}>
          <button
            type="button"
            onClick={() => setActiveTab('link')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'link'
                ? isDark ? 'bg-stone-800 text-white shadow-xs' : 'bg-white text-stone-900 shadow-xs font-black'
                : isDark ? 'text-stone-400 hover:text-stone-200' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{lang === 'ku' ? 'بەستەری خوێندکاران' : lang === 'ar' ? 'رابط الطلاب' : 'Student Link'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('admins')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'admins'
                ? isDark ? 'bg-stone-800 text-white shadow-xs' : 'bg-white text-stone-900 shadow-xs font-black'
                : isDark ? 'text-stone-400 hover:text-stone-200' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>{lang === 'ku' ? 'ئەدمینە هاوبەشەکان' : lang === 'ar' ? 'المشرفون' : 'Co-Admins'}</span>
            {currentCoAdmins.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-500 text-stone-950 font-black">
                {currentCoAdmins.length}
              </span>
            )}
          </button>
        </div>

        {/* TAB 1: Student Link */}
        {activeTab === 'link' && (
          <div className="space-y-4 animate-fadeIn">
            {/* Quiz Status Badge Alert */}
            <div className={`p-4 rounded-2xl border flex items-center justify-between ${
              quiz.isClosed 
                ? isDark ? 'bg-rose-950/30 border-rose-800/60 text-rose-300' : 'bg-rose-50 border-rose-200 text-rose-700'
                : isDark ? 'bg-emerald-950/30 border-emerald-800/60 text-emerald-300' : 'bg-emerald-50 border-emerald-200 text-emerald-700'
            }`}>
              <div className="flex items-center gap-2 text-xs font-bold">
                {quiz.isClosed ? <Lock className="w-4 h-4 text-rose-500" /> : <Unlock className="w-4 h-4 text-emerald-500" />}
                <span>{quiz.isClosed ? t.statusClosed : t.statusActive}</span>
              </div>

              <button
                type="button"
                onClick={() => onToggleStatus(quiz.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  quiz.isClosed 
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white' 
                    : 'bg-rose-600 hover:bg-rose-500 text-white'
                }`}
              >
                {quiz.isClosed ? t.openLink : t.closeLink}
              </button>
            </div>

            {/* Link Input and Copy Button */}
            <div className="space-y-1.5">
              <label className={`text-xs font-bold ${isDark ? 'text-stone-300' : 'text-stone-700'}`}>
                {lang === 'ku' ? 'لینکی ڕاستەوخۆ بۆ خوێندکاران:' : lang === 'ar' ? 'الرابط المباشر للطلاب:' : 'Direct Link for Students:'}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={shareableUrl}
                  className={`flex-1 px-4 py-2.5 rounded-2xl border text-xs font-mono outline-none dir-ltr transition-all ${
                    isDark ? 'bg-stone-950 border-stone-800 text-stone-200' : 'bg-stone-50 border-stone-300 text-stone-900'
                  }`}
                />
                <button
                  onClick={handleCopyLink}
                  className={`px-4 py-2.5 rounded-2xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-sm ${
                    copied
                      ? 'bg-emerald-500 text-stone-950 font-black'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  }`}
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? (lang === 'en' ? 'Copied!' : 'کۆپیکرا!') : (lang === 'en' ? 'Copy' : 'کۆپی')}</span>
                </button>
              </div>
            </div>

            {/* Social Quick Share Buttons */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                onClick={handleShareTelegram}
                className="py-2.5 px-4 rounded-2xl bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
              >
                <Send className="w-4 h-4" />
                <span>{lang === 'ku' ? 'ناردن بۆ تیلیگرام' : lang === 'ar' ? 'مشاركة في تيليجرام' : 'Telegram'}</span>
              </button>

              <button
                onClick={handleShareWhatsApp}
                className="py-2.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{lang === 'ku' ? 'ناردن بۆ واتسئاپ' : lang === 'ar' ? 'مشاركة في واتساب' : 'WhatsApp'}</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: Co-Admins Management */}
        {activeTab === 'admins' && (
          <div className="space-y-4 animate-fadeIn">
            {/* Info Message Box */}
            <div className={`p-3.5 rounded-2xl border text-xs leading-relaxed ${
              isDark ? 'bg-sky-950/20 border-sky-800/40 text-sky-300' : 'bg-sky-50 border-sky-200 text-sky-800'
            }`}>
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block mb-0.5">
                    {lang === 'ku' ? 'هاوبەشکردنی بەڕێوەبردن (Co-Admins):' : 'Co-Admin Collaboration:'}
                  </span>
                  <span>
                    {lang === 'ku'
                      ? 'هەر کەسێک بە ئیمەیڵی خۆی لێرە زیاد بکەیت، کاتێک بەو ئیمەیڵەی دەچێتە ژوورەوە ئەم تاقیکردنەوەیە و سەرجەم نمرە و ئەنجامەکان بۆ ئەویش دیار دەبێت و دەتوانێت بەڕێوەی ببات.'
                      : 'Anyone added here by email will be able to see and manage this quiz and its results when they log in.'}
                  </span>
                </div>
              </div>
            </div>

            {/* Error / Success feedback */}
            {adminError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-bold text-center animate-shake">
                {adminError}
              </div>
            )}
            {adminSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-xs font-bold text-center animate-fadeIn">
                {adminSuccess}
              </div>
            )}

            {/* Add Admin Form */}
            <form onSubmit={handleAddCoAdmin} className="space-y-1.5">
              <label className={`text-xs font-bold ${isDark ? 'text-stone-300' : 'text-stone-700'}`}>
                {lang === 'ku' ? 'ئیمەیڵی گووگڵ (Gmail)ی ئەدمینی نوێ:' : 'Add Co-Admin Google Email:'}
              </label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <input
                    type="email"
                    value={newAdminEmail}
                    onChange={(e) => {
                      setNewAdminEmail(e.target.value);
                      if (adminError) setAdminError(null);
                    }}
                    placeholder="teacher2@gmail.com"
                    className={`w-full px-4 py-2.5 rounded-2xl border text-xs font-mono outline-none dir-ltr transition-all ${
                      isDark ? 'bg-stone-950 border-stone-800 text-stone-200 focus:border-emerald-500' : 'bg-stone-50 border-stone-300 text-stone-900 focus:border-emerald-600'
                    }`}
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-sm shrink-0"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{lang === 'ku' ? 'زیادکردن' : lang === 'ar' ? 'إضافة' : 'Add Admin'}</span>
                </button>
              </div>
            </form>

            {/* Admin List */}
            <div className="space-y-2 pt-2">
              <label className={`text-xs font-bold block ${isDark ? 'text-stone-400' : 'text-stone-600'}`}>
                {lang === 'ku' ? 'لیستی سەرپەرشتیاران:' : 'List of Admins:'}
              </label>

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {/* Main Creator */}
                <div className={`p-3 rounded-2xl border flex items-center justify-between ${
                  isDark ? 'bg-stone-950/80 border-stone-800' : 'bg-stone-50 border-stone-200'
                }`}>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/30 flex items-center justify-center text-xs font-black shrink-0">
                      👑
                    </div>
                    <div className="min-w-0">
                      <span className={`text-xs font-mono font-bold block truncate ${isDark ? 'text-stone-200' : 'text-stone-800'}`}>
                        {quiz.creatorEmail || 'خاوەنی سەرەکی'}
                      </span>
                      <span className="text-[10px] text-amber-500 font-bold block">
                        {lang === 'ku' ? 'خاوەنی سەرەکی (دروستکەر)' : 'Primary Owner'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Co-Admins */}
                {currentCoAdmins.length === 0 ? (
                  <div className={`p-4 rounded-2xl border border-dashed text-center text-xs ${
                    isDark ? 'border-stone-800 text-stone-500' : 'border-stone-200 text-stone-400'
                  }`}>
                    {lang === 'ku' ? 'هیچ ئەدمینێکی هاوبەش دیاری نەکراوە.' : 'No co-admins added yet.'}
                  </div>
                ) : (
                  currentCoAdmins.map((adminEmail) => (
                    <div 
                      key={adminEmail}
                      className={`p-3 rounded-2xl border flex items-center justify-between transition-all ${
                        isDark ? 'bg-stone-950/80 border-stone-800 hover:border-stone-700' : 'bg-white border-stone-200 hover:border-emerald-200 shadow-xs'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 flex items-center justify-center text-xs font-black shrink-0">
                          <Users className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <span className={`text-xs font-mono font-bold block truncate ${isDark ? 'text-stone-200' : 'text-stone-800'}`}>
                            {adminEmail}
                          </span>
                          <span className="text-[10px] text-emerald-500 font-bold block">
                            {lang === 'ku' ? 'ئەدمینی هاوبەش (Co-Admin)' : 'Co-Admin'}
                          </span>
                        </div>
                      </div>

                      {isOwner && (
                        <button
                          type="button"
                          onClick={() => handleRemoveCoAdmin(adminEmail)}
                          className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                            isDark 
                              ? 'bg-stone-800 hover:bg-rose-950/40 text-stone-400 hover:text-rose-400 border-stone-700' 
                              : 'bg-stone-100 hover:bg-rose-50 text-stone-500 hover:text-rose-600 border-stone-200'
                          }`}
                          title={lang === 'ku' ? 'سڕینەوە لە ئەدمین' : 'Remove Admin'}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className={`pt-3 border-t flex items-center justify-between ${isDark ? 'border-stone-800' : 'border-stone-200'}`}>
          <button
            onClick={() => {
              onClose();
              onLaunchStudentExam(quiz);
            }}
            className="text-xs font-bold text-emerald-500 hover:underline flex items-center gap-1.5 cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{t.testLink}</span>
          </button>

          <button
            onClick={onClose}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              isDark ? 'bg-stone-800 hover:bg-stone-700 text-stone-300' : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
            }`}
          >
            {t.cancel}
          </button>
        </div>

      </div>
    </div>
  );
};
