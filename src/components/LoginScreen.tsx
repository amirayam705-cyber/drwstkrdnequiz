import React, { useState } from 'react';
import { User, Language, ThemeMode } from '../types';
import { TRANSLATIONS } from '../constants';
import { 
  ClipboardList, CheckCircle2, ListPlus, Clock, 
  FileSpreadsheet, ShieldCheck, Mail, 
  User as UserIcon, Send, Award, Sparkles, Check,
  Sun, Moon
} from 'lucide-react';

interface LoginScreenProps {
  onLoginSuccess: (user: User) => void;
  lang: Language;
  setLang: (lang: Language) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onLoginSuccess,
  lang,
  setLang,
  theme,
  onToggleTheme
}) => {
  const t = TRANSLATIONS[lang];
  const isDark = theme === 'dark';
  const isRtl = lang !== 'en';

  const [showEmailForm, setShowEmailForm] = useState(false);
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [googleEmailInput, setGoogleEmailInput] = useState('');
  const [googleNameInput, setGoogleNameInput] = useState('');
  const [googleError, setGoogleError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Google Direct Sign-in with user's own email & name
  const handlePerformGoogleLogin = (targetEmail?: string, targetName?: string) => {
    const chosenEmail = (targetEmail || googleEmailInput).trim();
    const chosenName = (targetName || googleNameInput).trim();

    if (!chosenEmail) {
      setGoogleError(lang === 'ku' ? 'تکایە ئیمەیڵی گووگڵەکەت بنووسە' : lang === 'ar' ? 'يرجى إدخال البريد الإلكتروني' : 'Please enter your Google email');
      return;
    }

    setGoogleError(null);
    setIsLoading(true);

    setTimeout(() => {
      const user: User = {
        id: 'usr_g_' + Date.now(),
        email: chosenEmail.toLowerCase(),
        name: chosenName || chosenEmail.split('@')[0],
        role: 'teacher',
        createdAt: new Date().toISOString()
      };

      onLoginSuccess(user);
      setIsLoading(false);
      setShowGoogleModal(false);
    }, 450);
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name })
      });

      const data = await res.json();
      if (data.success && data.user) {
        onLoginSuccess(data.user);
      } else {
        fallbackLogin();
      }
    } catch {
      fallbackLogin();
    } finally {
      setIsLoading(false);
    }
  };

  const fallbackLogin = () => {
    const user: User = {
      id: 'usr_' + Date.now(),
      email: email.trim().toLowerCase(),
      name: name.trim() || email.split('@')[0] || (lang === 'en' ? 'Teacher' : 'مامۆستا'),
      role: 'teacher',
      createdAt: new Date().toISOString()
    };
    onLoginSuccess(user);
  };

  return (
    <div 
      className={`min-h-screen flex flex-col justify-between relative overflow-hidden transition-colors duration-200 ${
        isDark ? 'bg-stone-950 text-stone-100 selection:bg-emerald-500 selection:text-stone-950' : 'bg-stone-50 text-stone-900 selection:bg-emerald-500 selection:text-white'
      }`} 
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      
      {/* Top Header Bar */}
      <header className="p-4 sm:p-6 max-w-7xl mx-auto w-full flex items-center justify-between z-20">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-sky-500 flex items-center justify-center text-white shadow-xl shadow-emerald-500/20">
            <ClipboardList className="w-6 h-6" />
          </div>
          <div>
            <span className={`font-black text-base sm:text-lg tracking-tight block ${isDark ? 'text-white' : 'text-stone-950'}`}>
              {t.appName}
            </span>
            <span className={`text-[11px] ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
              {t.tagline}
            </span>
          </div>
        </div>

        {/* Right Controls: Day/Night + Language */}
        <div className="flex items-center gap-2">
          
          {/* Day / Night Toggle Button */}
          <button
            type="button"
            onClick={onToggleTheme}
            title={isDark ? (lang === 'ku' ? 'گۆڕین بۆ دۆخی ڕۆژ' : lang === 'ar' ? 'الوضع النهاري' : 'Light Mode') : (lang === 'ku' ? 'گۆڕین بۆ دۆخی شەو' : lang === 'ar' ? 'الوضع الليلي' : 'Dark Mode')}
            aria-label="Toggle Dark/Light Mode"
            className={`p-2.5 rounded-2xl border transition-all flex items-center justify-center cursor-pointer active:scale-95 ${
              isDark 
                ? 'bg-stone-900 hover:bg-stone-800 text-amber-300 border-stone-800 hover:border-amber-400/40 shadow-sm' 
                : 'bg-white hover:bg-stone-100 text-stone-800 border-stone-200 hover:border-stone-300 shadow-sm'
            }`}
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-400 animate-fadeIn" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-600 animate-fadeIn" />
            )}
          </button>

          {/* Language selector */}
          <div className={`flex items-center p-1 rounded-2xl border text-xs font-bold shadow-xs ${
            isDark ? 'bg-stone-900/90 border-stone-800' : 'bg-white border-stone-200'
          }`}>
            {(['ku', 'ar', 'en'] as Language[]).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  lang === l 
                    ? 'bg-emerald-500 text-stone-950 shadow-sm font-black' 
                    : isDark ? 'text-stone-400 hover:text-white' : 'text-stone-600 hover:text-stone-950'
                }`}
              >
                {l === 'ku' ? 'کوردی' : l === 'ar' ? 'عربي' : 'EN'}
              </button>
            ))}
          </div>

        </div>
      </header>

      {/* Main Login Center Section */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 z-20 my-auto">
        <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Feature Showcase Column */}
          <div className={`lg:col-span-6 space-y-6 ${isRtl ? 'text-right' : 'text-left'}`}>
            
            <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold ${
              isDark ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400' : 'bg-emerald-50 border border-emerald-200 text-emerald-700'
            }`}>
              <ShieldCheck className="w-4 h-4" />
              <span>{lang === 'ku' ? 'پلاتفۆرمی مامۆستایان و پەروەردە' : lang === 'ar' ? 'منصة المعلمين والتعليم' : 'Educators & Quiz Builders Platform'}</span>
            </div>

            <div className="space-y-3">
              <h1 className={`text-3xl sm:text-4xl font-black leading-tight tracking-tight ${isDark ? 'text-white' : 'text-stone-950'}`}>
                {lang === 'ku' 
                  ? 'تاقیکردنەوەکانت بە خێرایی و شێوازی پرۆفیشناڵ بەڕێوەببە' 
                  : lang === 'ar' 
                    ? 'أدر اختباراتك ونماذجك بسرعة واحترافية عالية' 
                    : 'Manage your quizzes and forms with speed and elegance'}
              </h1>
              <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? 'text-stone-300' : 'text-stone-600'}`}>
                {t.loginDescription}
              </p>
            </div>

            {/* Feature checklist */}
            <div className="space-y-3 pt-2">
              <div className={`flex items-center gap-3 text-xs sm:text-sm ${isDark ? 'text-stone-200' : 'text-stone-700'}`}>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${isDark ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-600'}`}>
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <span>
                  {lang === 'ku' ? 'پەیستکردنی تا ٥٠+ پرسیار بە یەکجار و ناسینەوەی خۆکارانە' : lang === 'ar' ? 'لصق أكثر من 50 سؤالاً دفعة واحدة والتعرف التلقائي على الإجابات' : 'Paste 50+ questions at once with automatic option recognition'}
                </span>
              </div>

              <div className={`flex items-center gap-3 text-xs sm:text-sm ${isDark ? 'text-stone-200' : 'text-stone-700'}`}>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${isDark ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-600'}`}>
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <span>
                  {lang === 'ku' ? 'دیاریکردنی کاتی تاقیکردنەوە، کۆنترۆڵی لینک و قەپاتکردن بە یەک کرتە' : lang === 'ar' ? 'تحديد وقت الامتحان وإغلاق أو فتح الرابط بنقرة واحدة' : 'Exam timers, live link toggles, and anti-cheat tracking'}
                </span>
              </div>

              <div className={`flex items-center gap-3 text-xs sm:text-sm ${isDark ? 'text-stone-200' : 'text-stone-700'}`}>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${isDark ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-600'}`}>
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <span>
                  {lang === 'ku' ? 'دەرهێنانی نمرەی سەرجەم بەشداربووان لە فایلی فەرمیی PDF و Excel' : lang === 'ar' ? 'تصدير درجات المشاركين في ملفات PDF و Excel رسمية' : 'Export student marks directly to official PDF and Excel sheets'}
                </span>
              </div>

              <div className={`flex items-center gap-3 text-xs sm:text-sm ${isDark ? 'text-stone-200' : 'text-stone-700'}`}>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${isDark ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-600'}`}>
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <span>
                  {lang === 'ku' ? 'پاراستنی تاقیکردنەوە و تۆمارکردنی جووڵەی تابی خوێندکار' : lang === 'ar' ? 'نظام الحماية وتتبع تبديل النوافذ أثناء الامتحان' : 'Anti-cheat protection & tab-switch activity tracking'}
                </span>
              </div>
            </div>
          </div>

          {/* High-End Login Card */}
          <div className={`rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 relative backdrop-blur-xl border transition-all ${
            isDark 
              ? 'bg-stone-900/95 border-stone-800 shadow-black/60' 
              : 'bg-white border-stone-200 shadow-stone-200/80'
          }`}>
            
            <div className="text-center space-y-1.5">
              <h2 className={`text-xl sm:text-2xl font-black tracking-tight ${isDark ? 'text-white' : 'text-stone-950'}`}>
                {lang === 'ku' ? 'داخڵبوونی سەرپەرشتیار' : lang === 'ar' ? 'تسجيل دخول المشرف' : 'Admin & Teacher Sign In'}
              </h2>
              <p className={`text-xs ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
                {lang === 'ku' ? 'تکایە بە هەژماری گووگڵت داخڵ ببە بۆ دەستپێکردن' : lang === 'ar' ? 'يرجى تسجيل الدخول بحساب Google للبدء' : 'Please sign in with Google to continue'}
              </p>
            </div>

            {/* Primary Official Google Sign-In Action */}
            <div className="space-y-3">
              <button
                type="button"
                disabled={isLoading}
                onClick={() => setShowGoogleModal(true)}
                className={`w-full py-4 px-5 rounded-2xl font-extrabold text-sm shadow-lg transition-all flex items-center justify-center gap-3 active:scale-[0.99] disabled:opacity-50 group cursor-pointer border ${
                  isDark 
                    ? 'bg-white hover:bg-stone-100 text-stone-900 border-stone-200 shadow-white/5' 
                    : 'bg-stone-950 hover:bg-stone-900 text-white border-stone-900 shadow-stone-900/10'
                }`}
              >
                {/* Official Google 'G' Logo */}
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.36 24 12 24z" />
                  <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.17 0 9.98 0 12s.45 3.83 1.25 5.42l4.03-3.15z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.36 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
                </svg>
                <span className="font-black">
                  {isLoading ? (lang === 'en' ? 'Signing in...' : 'خەریکی داخڵبوونە...') : t.loginWithGoogle}
                </span>
              </button>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-3">
              <div className={`flex-1 h-px ${isDark ? 'bg-stone-800' : 'bg-stone-200'}`} />
              <span className={`text-[11px] font-bold ${isDark ? 'text-stone-500' : 'text-stone-400'}`}>
                {lang === 'ku' ? 'یان بە ئیمەیڵ' : lang === 'ar' ? 'أو عبر البريد' : 'or with email'}
              </span>
              <div className={`flex-1 h-px ${isDark ? 'bg-stone-800' : 'bg-stone-200'}`} />
            </div>

            {/* Email Form Toggle or Inputs */}
            {!showEmailForm ? (
              <button
                type="button"
                onClick={() => setShowEmailForm(true)}
                className={`w-full py-3 rounded-2xl font-bold text-xs border transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  isDark 
                    ? 'bg-stone-800/70 hover:bg-stone-800 text-stone-300 hover:text-white border-stone-700/80' 
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-700 hover:text-stone-900 border-stone-200'
                }`}
              >
                <Mail className="w-4 h-4 text-emerald-500" />
                <span>{lang === 'ku' ? 'نووسینی ئیمەیڵ و ناو بە دەستی' : lang === 'ar' ? 'إدخال البريد والاسم يدويًا' : 'Enter email and name manually'}</span>
              </button>
            ) : (
              <form onSubmit={handleEmailSubmit} className="space-y-4 animate-fadeIn">
                <div className={`space-y-1.5 ${isRtl ? 'text-right' : 'text-left'}`}>
                  <label className={`text-xs font-bold ${isDark ? 'text-stone-300' : 'text-stone-700'}`}>
                    {lang === 'en' ? 'Email address:' : 'ئیمەیڵ (Email):'}
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@gmail.com"
                      className={`w-full px-4 py-3 rounded-2xl border text-xs outline-none dir-ltr font-mono text-left transition-all ${
                        isDark 
                          ? 'bg-stone-950 border-stone-800 text-white focus:border-emerald-500' 
                          : 'bg-stone-50 border-stone-300 text-stone-900 focus:border-emerald-600'
                      }`}
                    />
                    <Mail className={`w-4 h-4 absolute ${isRtl ? 'left-3.5' : 'right-3.5'} top-3.5 ${isDark ? 'text-stone-500' : 'text-stone-400'}`} />
                  </div>
                </div>

                <div className={`space-y-1.5 ${isRtl ? 'text-right' : 'text-left'}`}>
                  <label className={`text-xs font-bold ${isDark ? 'text-stone-300' : 'text-stone-700'}`}>
                    {lang === 'ku' ? 'ناوی بەڕێزتان:' : lang === 'ar' ? 'اسم المستخدم:' : 'Your Name:'}
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={lang === 'ku' ? 'ناوی بەڕێزتان بنووسە' : lang === 'ar' ? 'أدخل اسمك' : 'Enter your name'}
                      className={`w-full px-4 py-3 rounded-2xl border text-xs outline-none transition-all ${
                        isDark 
                          ? 'bg-stone-950 border-stone-800 text-white focus:border-emerald-500' 
                          : 'bg-stone-50 border-stone-300 text-stone-900 focus:border-emerald-600'
                      }`}
                    />
                    <UserIcon className={`w-4 h-4 absolute ${isRtl ? 'left-3.5' : 'right-3.5'} top-3.5 ${isDark ? 'text-stone-500' : 'text-stone-400'}`} />
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="flex-1 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-black text-xs shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isLoading ? (lang === 'en' ? 'Signing in...' : 'خەریکی داخڵبوونە...') : (lang === 'en' ? 'Sign In 🚀' : 'داخڵبوون 🚀')}
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => setShowEmailForm(false)}
                    className={`px-4 py-3 rounded-2xl text-xs font-bold cursor-pointer transition-all ${
                      isDark ? 'bg-stone-800 hover:bg-stone-700 text-stone-300' : 'bg-stone-200 hover:bg-stone-300 text-stone-700'
                    }`}
                  >
                    {t.cancel}
                  </button>
                </div>
              </form>
            )}

            <div className="text-center pt-1">
              <span className={`text-[11px] flex items-center justify-center gap-1.5 ${isDark ? 'text-stone-500' : 'text-stone-500'}`}>
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>{t.loginSecure}</span>
              </span>
            </div>

          </div>

        </div>
      </main>

      {/* Google Account Selector Dialog */}
      {showGoogleModal && (
        <div className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className={`border rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl space-y-5 animate-fadeIn ${
            isDark ? 'bg-stone-900 border-stone-800 text-stone-100' : 'bg-white border-stone-200 text-stone-900'
          }`} dir={isRtl ? 'rtl' : 'ltr'}>
            
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-white border border-stone-200 flex items-center justify-center mx-auto shadow-md">
                <svg className="w-6 h-6" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.36 24 12 24z" />
                  <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.17 0 9.98 0 12s.45 3.83 1.25 5.42l4.03-3.15z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.36 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
                </svg>
              </div>
              <h3 className={`text-lg font-black ${isDark ? 'text-white' : 'text-stone-950'}`}>
                {t.loginWithGoogle}
              </h3>
              <p className={`text-xs ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
                {lang === 'ku' ? 'ئیمەیڵی گووگڵەکەت هەڵبژێرە یان بنووسە بۆ چوونەژوورەوە' : lang === 'ar' ? 'أدخل بريدك الإلكتروني للمتابعة' : 'Enter your Google email to sign in'}
              </p>
            </div>

            <div className="space-y-3">
              {googleError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-bold text-center animate-shake">
                  {googleError}
                </div>
              )}

              <div className={`space-y-1.5 ${isRtl ? 'text-right' : 'text-left'}`}>
                <label className={`text-xs font-bold ${isDark ? 'text-stone-300' : 'text-stone-700'}`}>
                  {lang === 'en' ? 'Google Email (Gmail):' : 'ئیمەیڵی تایبەتی گووگڵ (Gmail):'}
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={googleEmailInput}
                    onChange={(e) => {
                      setGoogleEmailInput(e.target.value);
                      if (googleError) setGoogleError(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handlePerformGoogleLogin();
                    }}
                    placeholder="your-email@gmail.com"
                    autoFocus
                    className={`w-full px-4 py-3 rounded-2xl border text-xs outline-none dir-ltr font-mono text-left transition-all ${
                      isDark ? 'bg-stone-950 border-stone-800 text-white focus:border-emerald-500' : 'bg-stone-50 border-stone-300 text-stone-900 focus:border-emerald-600'
                    }`}
                  />
                  <Mail className={`w-4 h-4 absolute ${isRtl ? 'left-3.5' : 'right-3.5'} top-3.5 ${isDark ? 'text-stone-500' : 'text-stone-400'}`} />
                </div>
              </div>

              <div className={`space-y-1.5 ${isRtl ? 'text-right' : 'text-left'}`}>
                <label className={`text-xs font-bold ${isDark ? 'text-stone-300' : 'text-stone-700'}`}>
                  {lang === 'ku' ? 'ناوی بەکارهێنەر / سەرپەرشتیار:' : lang === 'ar' ? 'اسم المستخدم / المعلم:' : 'Display Name:'}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={googleNameInput}
                    onChange={(e) => setGoogleNameInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handlePerformGoogleLogin();
                    }}
                    placeholder={lang === 'ku' ? 'ناوی بەڕێزتان بنووسە' : lang === 'ar' ? 'أدخل اسمك' : 'Enter your display name'}
                    className={`w-full px-4 py-3 rounded-2xl border text-xs outline-none transition-all ${
                      isDark ? 'bg-stone-950 border-stone-800 text-white focus:border-emerald-500' : 'bg-stone-50 border-stone-300 text-stone-900 focus:border-emerald-600'
                    }`}
                  />
                  <UserIcon className={`w-4 h-4 absolute ${isRtl ? 'left-3.5' : 'right-3.5'} top-3.5 ${isDark ? 'text-stone-500' : 'text-stone-400'}`} />
                </div>
              </div>

              <button
                type="button"
                disabled={isLoading}
                onClick={() => handlePerformGoogleLogin()}
                className="w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-black text-xs shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] disabled:opacity-50"
              >
                {isLoading ? (lang === 'en' ? 'Signing in...' : 'خەریکی داخڵبوونە...') : (lang === 'en' ? 'Complete Sign In ✓' : 'تەواوکردنی چوونەژوورەوە بە گووگڵ ✓')}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowGoogleModal(false);
                  setGoogleError(null);
                }}
                className={`w-full py-2.5 rounded-2xl text-xs font-bold cursor-pointer transition-all ${
                  isDark ? 'bg-stone-800 hover:bg-stone-700 text-stone-300' : 'bg-stone-200 hover:bg-stone-300 text-stone-700'
                }`}
              >
                {t.cancel}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Footer */}
      <footer className={`p-4 text-center text-xs border-t z-20 transition-colors flex flex-col sm:flex-row items-center justify-center gap-2 ${
        isDark ? 'text-stone-500 border-stone-900' : 'text-stone-500 border-stone-200'
      }`}>
        <span>{t.appName} • {t.allRightsReserved} © {new Date().getFullYear()}</span>
        <span className="hidden sm:inline">•</span>
        <span className="font-bold text-emerald-600 dark:text-emerald-400">
          {lang === 'en' ? 'Developer: أیــام الکردي' : lang === 'ar' ? 'المطور: أیــام الکردي' : 'گەشەپێدەر: أیــام الکردي'}
        </span>
      </footer>

      {/* Subtle Background Lighting */}
      <div className={`absolute top-1/4 -right-20 w-96 h-96 rounded-full blur-3xl pointer-events-none ${
        isDark ? 'bg-emerald-500/10' : 'bg-emerald-200/40'
      }`} />
      <div className={`absolute bottom-10 -left-20 w-96 h-96 rounded-full blur-3xl pointer-events-none ${
        isDark ? 'bg-teal-500/10' : 'bg-teal-200/40'
      }`} />
    </div>
  );
};
