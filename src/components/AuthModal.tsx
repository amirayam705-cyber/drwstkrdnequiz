import React, { useState } from 'react';
import { User } from '../types';
import { LogIn, Mail, User as UserIcon, Shield, CheckCircle2 } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess
}) => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleGoogleLogin = () => {
    setLoading(true);
    setTimeout(() => {
      const user: User = {
        id: 'usr_g_' + Date.now(),
        email: email.trim() || 'user@gmail.com',
        name: name.trim() || 'سەرپەرشتیار',
        role: 'teacher',
        createdAt: new Date().toISOString()
      };
      onLoginSuccess(user);
      setLoading(false);
      onClose();
    }, 400);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name })
      });

      const data = await res.json();
      if (data.success && data.user) {
        onLoginSuccess(data.user);
        onClose();
      }
    } catch (err) {
      // Local fallback user
      const user: User = {
        id: 'usr_' + Date.now(),
        email: email.trim().toLowerCase(),
        name: name.trim() || email.split('@')[0],
        role: 'teacher',
        createdAt: new Date().toISOString()
      };
      onLoginSuccess(user);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-sm flex items-center justify-center p-4" dir="rtl">
      <div className="bg-stone-900 border border-stone-800 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-6 text-stone-100 animate-fadeIn">
        
        {/* Modal Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto">
            <LogIn className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-black text-white">داخڵبوون بۆ بەڕێوەبردنی کویزەکان</h3>
          <p className="text-xs text-stone-400">
            بە هەژماری گووگڵ یان ئیمەیڵی تایبەتیت داخڵ ببە
          </p>
        </div>

        {/* Google Sign-in button */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          className="w-full py-3.5 px-4 rounded-2xl bg-white hover:bg-stone-100 text-stone-900 font-extrabold text-xs shadow-lg transition-all flex items-center justify-center gap-2.5 border border-stone-200 cursor-pointer active:scale-[0.99]"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.36 24 12 24z" />
            <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.17 0 9.98 0 12s.45 3.83 1.25 5.42l4.03-3.15z" />
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.36 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
          </svg>
          <span>داخڵبوون بە گووگڵ (Sign in with Google)</span>
        </button>

        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-stone-800" />
          <span className="text-[10px] text-stone-500 font-bold">یان بە ئیمەیڵ</span>
          <div className="flex-1 h-px bg-stone-800" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Email */}
          <div className="space-y-1.5 text-right">
            <label className="text-xs font-bold text-stone-300">ئیمەیڵ (Email):</label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="teacher@example.com"
                className="w-full px-4 py-3 rounded-2xl bg-stone-950 border border-stone-800 focus:border-emerald-500 text-xs text-white outline-none dir-ltr font-mono text-left"
              />
              <Mail className="w-4 h-4 text-stone-500 absolute left-3.5 top-3.5" />
            </div>
          </div>

          {/* Name */}
          <div className="space-y-1.5 text-right">
            <label className="text-xs font-bold text-stone-300">ناوی تەواو (ئارەزوومەندانە):</label>
            <div className="relative">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ناوی بەڕێزتان بنووسە"
                className="w-full px-4 py-3 rounded-2xl bg-stone-950 border border-stone-800 focus:border-emerald-500 text-xs text-white outline-none text-right"
              />
              <UserIcon className="w-4 h-4 text-stone-500 absolute left-3.5 top-3.5" />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-black text-xs shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? 'خەریکی داخڵبوونە...' : 'داخڵبوون بە ئیمەیڵ 🚀'}
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 text-center text-xs text-stone-400 hover:text-white cursor-pointer"
          >
            داخستنی پەنجەرە
          </button>

        </form>

      </div>
    </div>
  );
};
