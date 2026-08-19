import React from 'react';
import { Language, User, ThemeMode } from '../types';
import { TRANSLATIONS } from '../constants';
import { 
  ClipboardList, PlusCircle, BarChart3, 
  LogIn, User as UserIcon, Settings,
  Sun, Moon
} from 'lucide-react';

interface NavbarProps {
  activeTab: 'dashboard' | 'editor' | 'results' | 'simulator';
  setActiveTab: (tab: 'dashboard' | 'editor' | 'results' | 'simulator') => void;
  lang: Language;
  setLang: (lang: Language) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  currentUser: User | null;
  onOpenAuth: () => void;
  onOpenSettings: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  lang,
  setLang,
  theme,
  onToggleTheme,
  currentUser,
  onOpenAuth,
  onOpenSettings
}) => {
  const t = TRANSLATIONS[lang];
  const isDark = theme === 'dark';

  return (
    <header className={`sticky top-0 z-40 backdrop-blur-md border-b transition-colors duration-200 ${
      isDark ? 'bg-stone-950/90 border-stone-800/80 text-stone-100' : 'bg-white/95 border-stone-200 text-stone-900 shadow-xs'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 cursor-pointer select-none" onClick={() => setActiveTab('dashboard')}>
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-sky-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 text-white">
              <ClipboardList className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <span className={`font-black text-base sm:text-lg tracking-tight block ${isDark ? 'text-white' : 'text-stone-950'}`}>
                {t.appName}
              </span>
              <p className={`text-[11px] hidden sm:block ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
                {t.tagline}
              </p>
            </div>
          </div>

          {/* Center Navigation Tabs */}
          <nav className={`hidden md:flex items-center gap-1.5 p-1 rounded-2xl border transition-colors ${
            isDark ? 'bg-stone-900/90 border-stone-800' : 'bg-stone-100 border-stone-200'
          }`}>
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'bg-emerald-500 text-stone-950 shadow-md shadow-emerald-500/20 font-black'
                  : isDark
                    ? 'text-stone-300 hover:text-white hover:bg-stone-800/60'
                    : 'text-stone-600 hover:text-stone-950 hover:bg-white'
              }`}
            >
              <ClipboardList className="w-4 h-4" />
              <span>{t.myQuizzes}</span>
            </button>

            <button
              onClick={() => setActiveTab('editor')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'editor'
                  ? 'bg-emerald-500 text-stone-950 shadow-md shadow-emerald-500/20 font-black'
                  : isDark
                    ? 'text-stone-300 hover:text-white hover:bg-stone-800/60'
                    : 'text-stone-600 hover:text-stone-950 hover:bg-white'
              }`}
            >
              <PlusCircle className="w-4 h-4" />
              <span>{t.createQuiz}</span>
            </button>

            <button
              onClick={() => setActiveTab('results')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'results'
                  ? 'bg-emerald-500 text-stone-950 shadow-md shadow-emerald-500/20 font-black'
                  : isDark
                    ? 'text-stone-300 hover:text-white hover:bg-stone-800/60'
                    : 'text-stone-600 hover:text-stone-950 hover:bg-white'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>{t.results}</span>
            </button>
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 sm:gap-2.5">

            {/* Settings (سیتینگ) Button with Supervisor Badge */}
            <button
              type="button"
              onClick={onOpenSettings}
              title={lang === 'ku' ? 'سیتینگ و ڕێکخستنەکان' : lang === 'ar' ? 'الإعدادات' : 'Settings'}
              className={`px-3 py-2 rounded-2xl border transition-all flex items-center gap-2 cursor-pointer active:scale-95 ${
                isDark 
                  ? 'bg-stone-900 hover:bg-stone-800 text-stone-200 border-stone-800 hover:border-emerald-500/40' 
                  : 'bg-stone-100 hover:bg-stone-200 text-stone-800 border-stone-200 hover:border-emerald-500/40 shadow-xs'
              }`}
            >
              <Settings className="w-4 h-4 text-emerald-500" />
              <span className="text-xs font-bold">
                {lang === 'ku' ? 'سیتینگ' : lang === 'ar' ? 'الإعدادات' : 'Settings'}
              </span>
              {currentUser && (
                <span className="w-5 h-5 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 text-white text-[10px] font-black flex items-center justify-center shadow-xs">
                  {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                </span>
              )}
            </button>

            {/* If not logged in, show login button */}
            {!currentUser && (
              <button
                onClick={onOpenAuth}
                className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.loginWithGoogle}</span>
              </button>
            )}

          </div>

        </div>

        {/* Mobile Navigation Tabs */}
        <div className="md:hidden flex items-center justify-around py-2.5 border-t border-stone-800/40 gap-1 text-xs font-bold">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'dashboard'
                ? 'bg-emerald-500 text-stone-950 font-black shadow-xs'
                : isDark ? 'text-stone-400 hover:text-white' : 'text-stone-600 hover:text-stone-950'
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5" />
            <span>{t.myQuizzes}</span>
          </button>

          <button
            onClick={() => setActiveTab('editor')}
            className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'editor'
                ? 'bg-emerald-500 text-stone-950 font-black shadow-xs'
                : isDark ? 'text-stone-400 hover:text-white' : 'text-stone-600 hover:text-stone-950'
            }`}
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>{t.createQuiz}</span>
          </button>

          <button
            onClick={() => setActiveTab('results')}
            className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'results'
                ? 'bg-emerald-500 text-stone-950 font-black shadow-xs'
                : isDark ? 'text-stone-400 hover:text-white' : 'text-stone-600 hover:text-stone-950'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>{t.results}</span>
          </button>
        </div>

      </div>
    </header>
  );
};
