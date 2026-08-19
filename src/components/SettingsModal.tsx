import React from 'react';
import { User, Language, ThemeMode } from '../types';
import { TRANSLATIONS } from '../constants';
import { 
  Settings, X, User as UserIcon, Mail, ShieldCheck, 
  Sun, Moon, Globe, RefreshCw, LogOut, CheckCircle2,
  Sliders, Award, ClipboardList, Users
} from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  lang: Language;
  setLang: (l: Language) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onSwitchAccount: () => void;
  onLogout: () => void;
  totalQuizzesCount?: number;
  totalSubmissionsCount?: number;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  lang,
  setLang,
  theme,
  onToggleTheme,
  onSwitchAccount,
  onLogout,
  totalQuizzesCount = 0,
  totalSubmissionsCount = 0
}) => {
  const t = TRANSLATIONS[lang];
  const isDark = theme === 'dark';
  const isRtl = lang !== 'en';

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fadeIn">
      <div 
        className={`border rounded-3xl max-w-lg w-full p-5 sm:p-7 shadow-2xl space-y-6 my-auto max-h-[94vh] overflow-y-auto transition-all ${
          isDark ? 'bg-stone-900 border-stone-800 text-stone-100' : 'bg-white border-stone-200 text-stone-900'
        }`}
        dir={isRtl ? 'rtl' : 'ltr'}
      >
        
        {/* Header */}
        <div className="flex items-center justify-between border-b pb-4 border-stone-800/30 dark:border-stone-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-500 shadow-sm">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h3 className={`font-black text-base sm:text-lg ${isDark ? 'text-white' : 'text-stone-950'}`}>
                {lang === 'ku' ? 'سیتینگ و ڕێکخستنەکان' : lang === 'ar' ? 'الإعدادات والحساب' : 'Settings & Preferences'}
              </h3>
              <p className={`text-xs ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
                {lang === 'ku' ? 'بەڕێوەبردنی هەژماری سەرپەرشتیار و ڕووکار' : lang === 'ar' ? 'إدارة حساب المشرف وإعدادات المظهر' : 'Manage supervisor account and app settings'}
              </p>
            </div>
          </div>

          <button 
            type="button"
            onClick={onClose}
            className={`p-2 rounded-xl transition-all cursor-pointer ${
              isDark ? 'text-stone-400 hover:text-white hover:bg-stone-800' : 'text-stone-500 hover:text-stone-900 hover:bg-stone-100'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Section 1: Supervisor Profile (بەشی سەرپەرشتیار) */}
        {currentUser && (
          <div className={`p-4 sm:p-5 rounded-2xl border transition-all space-y-4 ${
            isDark ? 'bg-stone-950/80 border-stone-800' : 'bg-stone-50 border-stone-200'
          }`}>
            <div className="flex items-center gap-3.5">
              <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-sky-500 flex items-center justify-center text-white font-black text-xl shadow-md shadow-emerald-500/20 shrink-0">
                {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
              </div>

              <div className="space-y-1 flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className={`font-black text-sm sm:text-base truncate ${isDark ? 'text-white' : 'text-stone-950'}`}>
                    {currentUser.name}
                  </h4>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                    isDark ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-emerald-100 border-emerald-200 text-emerald-800'
                  }`}>
                    {lang === 'ku' ? 'سەرپەرشتیاری باوەڕپێکراو' : lang === 'ar' ? 'مشرف معتمد' : 'Verified Teacher'}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400 font-mono truncate">
                  <Mail className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span className="truncate">{currentUser.email}</span>
                </div>
              </div>
            </div>

            {/* Switch Account Quick Button */}
            <button
              type="button"
              onClick={() => {
                onClose();
                onSwitchAccount();
              }}
              className={`w-full py-2.5 px-4 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98 ${
                isDark 
                  ? 'bg-stone-900 hover:bg-stone-800 text-stone-200 border-stone-700' 
                  : 'bg-white hover:bg-stone-100 text-stone-800 border-stone-300 shadow-2xs'
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5 text-emerald-500" />
              <span>{lang === 'ku' ? 'گۆڕینی هەژمار / چوونەژوورەوە بە ئیمەیڵی تر' : lang === 'ar' ? 'تبديل الحساب' : 'Switch Account'}</span>
            </button>
          </div>
        )}

        {/* Section 2: Display & Appearance (شەو و ڕۆژ) */}
        <div className="space-y-3">
          <label className={`text-xs font-bold block ${isDark ? 'text-stone-300' : 'text-stone-700'}`}>
            {lang === 'ku' ? 'ڕووکار و دۆخی بینین' : lang === 'ar' ? 'المظهر والرؤية' : 'Appearance & Theme'}
          </label>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (theme !== 'light') onToggleTheme();
              }}
              className={`p-3 rounded-2xl border flex items-center justify-center gap-2.5 text-xs font-bold transition-all cursor-pointer ${
                theme === 'light'
                  ? 'bg-emerald-500/15 border-emerald-500 text-emerald-700 font-black shadow-xs ring-1 ring-emerald-500/50'
                  : isDark 
                    ? 'bg-stone-950 border-stone-800 text-stone-400 hover:text-white' 
                    : 'bg-stone-100 border-stone-200 text-stone-600 hover:text-stone-950'
              }`}
            >
              <Sun className="w-4 h-4 text-amber-500" />
              <span>{lang === 'ku' ? 'دۆخی ڕۆژ (Light)' : lang === 'ar' ? 'الوضع النهاري' : 'Light Mode'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (theme !== 'dark') onToggleTheme();
              }}
              className={`p-3 rounded-2xl border flex items-center justify-center gap-2.5 text-xs font-bold transition-all cursor-pointer ${
                theme === 'dark'
                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400 font-black shadow-xs ring-1 ring-emerald-500/50'
                  : isDark 
                    ? 'bg-stone-950 border-stone-800 text-stone-400 hover:text-white' 
                    : 'bg-stone-100 border-stone-200 text-stone-600 hover:text-stone-950'
              }`}
            >
              <Moon className="w-4 h-4 text-indigo-400" />
              <span>{lang === 'ku' ? 'دۆخی شەو (Dark)' : lang === 'ar' ? 'الوضع الليلي' : 'Dark Mode'}</span>
            </button>
          </div>
        </div>

        {/* Section 3: Language Settings (زمانی سیستەم) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className={`text-xs font-bold ${isDark ? 'text-stone-300' : 'text-stone-700'}`}>
              {lang === 'ku' ? 'زمانی سیستەم' : lang === 'ar' ? 'لغة النظام' : 'System Language'}
            </label>
            <span className="text-[11px] text-stone-500 flex items-center gap-1 font-mono">
              <Globe className="w-3.5 h-3.5" />
              {lang.toUpperCase()}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { code: 'ku', label: 'کوردی (سۆرانی)' },
              { code: 'ar', label: 'العربية' },
              { code: 'en', label: 'English' }
            ].map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => setLang(item.code as Language)}
                className={`py-2.5 px-2 rounded-xl text-xs font-bold border text-center transition-all cursor-pointer ${
                  lang === item.code
                    ? 'bg-emerald-500 text-stone-950 font-black border-emerald-400 shadow-xs'
                    : isDark
                      ? 'bg-stone-950 border-stone-800 text-stone-300 hover:text-white hover:bg-stone-800'
                      : 'bg-stone-100 border-stone-200 text-stone-700 hover:text-stone-950 hover:bg-stone-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Section 4: Supervisor Quick Overview Stats */}
        <div className={`p-4 rounded-2xl border grid grid-cols-2 gap-3 text-center ${
          isDark ? 'bg-stone-950/60 border-stone-800/80' : 'bg-stone-50 border-stone-200'
        }`}>
          <div className="space-y-0.5">
            <span className={`text-[10px] block ${isDark ? 'text-stone-500' : 'text-stone-400'}`}>
              {lang === 'ku' ? 'کۆی کویزەکان' : 'Total Quizzes'}
            </span>
            <span className={`text-base font-black ${isDark ? 'text-white' : 'text-stone-950'}`}>
              {totalQuizzesCount}
            </span>
          </div>
          <div className="space-y-0.5 border-r dark:border-stone-800 border-stone-200">
            <span className={`text-[10px] block ${isDark ? 'text-stone-500' : 'text-stone-400'}`}>
              {lang === 'ku' ? 'وەڵامدانەوەکان' : 'Submissions'}
            </span>
            <span className="text-base font-black text-emerald-500">
              {totalSubmissionsCount}
            </span>
          </div>
        </div>

        {/* Section 5: Log Out Button */}
        <div className="pt-2 border-t border-stone-800/30 dark:border-stone-800 space-y-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              onLogout();
            }}
            className="w-full py-3 px-4 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/30 text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
          >
            <LogOut className="w-4 h-4" />
            <span>{lang === 'ku' ? 'دەرچوون لە ئەکاونت' : lang === 'ar' ? 'تسجيل الخروج من الحساب' : 'Log Out from Account'}</span>
          </button>

          {/* Developer Attribution */}
          <div className="text-center text-[11px] text-stone-500 dark:text-stone-400 font-semibold pt-1">
            {lang === 'en' ? 'Developer: أیــام الکردي' : lang === 'ar' ? 'المطور: أیــام الکردي' : 'گەشەپێدەر: أیــام الکردي'}
          </div>
        </div>

      </div>
    </div>
  );
};
