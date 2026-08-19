import React, { useState } from 'react';
import { Quiz, Language, ThemeMode } from '../types';
import { TRANSLATIONS } from '../constants';
import { 
  Share2, Copy, Check, ExternalLink, QrCode, MessageCircle, Send,
  Globe, ShieldAlert, Lock, Unlock, Users, X
} from 'lucide-react';

interface ShareQuizModalProps {
  quiz: Quiz | null;
  isOpen: boolean;
  onClose: () => void;
  onLaunchStudentExam: (quiz: Quiz) => void;
  onToggleStatus: (quizId: string) => void;
  lang?: Language;
  theme?: ThemeMode;
}

export const ShareQuizModal: React.FC<ShareQuizModalProps> = ({
  quiz,
  isOpen,
  onClose,
  onLaunchStudentExam,
  onToggleStatus,
  lang = 'ku',
  theme = 'light'
}) => {
  const t = TRANSLATIONS[lang];
  const isDark = theme === 'dark';
  const isRtl = lang !== 'en';
  const [copied, setCopied] = useState(false);

  if (!isOpen || !quiz) return null;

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

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div 
        className={`border rounded-3xl max-w-lg w-full p-4 sm:p-6 shadow-2xl space-y-4 sm:space-y-5 my-auto max-h-[95vh] overflow-y-auto animate-fadeIn transition-all ${
          isDark ? 'bg-stone-900 border-stone-800 text-stone-100' : 'bg-white border-stone-200 text-stone-900'
        }`}
        dir={isRtl ? 'rtl' : 'ltr'}
      >
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-500">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className={`font-black text-base ${isDark ? 'text-white' : 'text-stone-950'}`}>
                {t.shareLink}
              </h3>
              <p className={`text-xs ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
                {lang === 'ku' ? 'ئەم بەستەرە بۆ خوێندکاران و ئەندامەکانت بنێرە' : lang === 'ar' ? 'أرسل هذا الرابط للمشاركين والطلاب' : 'Send this link to students or participants'}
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
            {lang === 'ku' ? 'لینکی ڕاستەوخۆ:' : lang === 'ar' ? 'الرابط المباشر:' : 'Direct Link:'}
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
                  ? 'bg-emerald-500 text-stone-950'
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
            className="py-2.5 px-4 rounded-2xl bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>{lang === 'ku' ? 'ناردن بۆ تیلیگرام' : lang === 'ar' ? 'مشاركة في تيليجرام' : 'Share on Telegram'}</span>
          </button>

          <button
            onClick={handleShareWhatsApp}
            className="py-2.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{lang === 'ku' ? 'ناردن بۆ واتسئاپ' : lang === 'ar' ? 'مشاركة في واتساب' : 'Share on WhatsApp'}</span>
          </button>
        </div>

        {/* Test Link Action */}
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
