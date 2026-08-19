import React, { useState, useEffect } from 'react';
import { Quiz, QuizSubmission, User, Language, Question, ThemeMode } from './types';
import { INITIAL_QUIZZES, INITIAL_SUBMISSIONS, TRANSLATIONS } from './constants';
import { Navbar } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { QuizEditorView } from './components/QuizEditorView';
import { QuizResultsView } from './components/QuizResultsView';
import { ParticipantExamView } from './components/ParticipantExamView';
import { BulkPasteModal } from './components/BulkPasteModal';
import { ShareQuizModal } from './components/ShareQuizModal';
import { AuthModal } from './components/AuthModal';
import { SettingsModal } from './components/SettingsModal';
import { LoginScreen } from './components/LoginScreen';
import { LogOut } from 'lucide-react';

export const App: React.FC = () => {
  // App State
  const [quizzes, setQuizzes] = useState<Quiz[]>(() => {
    const saved = localStorage.getItem('kurd_quizzes');
    if (saved) {
      try { 
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {}
    }
    return INITIAL_QUIZZES;
  });

  const [submissions, setSubmissions] = useState<QuizSubmission[]>(() => {
    const saved = localStorage.getItem('kurd_submissions');
    if (saved) {
      try { 
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {}
    }
    return INITIAL_SUBMISSIONS;
  });

  // Start with null if not logged in so Google Sign-in gateway appears first
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('kurd_user');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return null;
  });

  const [lang, setLang] = useState<Language>('ku');
  
  // Theme Mode: Day / Night (شەو و ڕۆژ) - Defaults to Light (ڕۆژ) on first load
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('kurd_theme');
    return (saved === 'light' || saved === 'dark') ? saved : 'light';
  });

  const [activeTab, setActiveTab] = useState<'dashboard' | 'editor' | 'results' | 'simulator'>('dashboard');

  // Active Selections
  const [selectedQuizForResults, setSelectedQuizForResults] = useState<string | null>(null);
  const [quizToEdit, setQuizToEdit] = useState<Quiz | null>(null);

  // User email & ID for data isolation per account
  const userEmail = currentUser?.email?.toLowerCase().trim() || '';
  const userId = currentUser?.id || '';

  // Filter quizzes and submissions strictly for the current logged-in user
  const myQuizzes = React.useMemo(() => {
    if (!userEmail && !userId) return [];
    return quizzes.filter(q => {
      const qEmail = q.creatorEmail ? q.creatorEmail.toLowerCase().trim() : '';
      return (userEmail && qEmail === userEmail) || (userId && q.creatorId === userId);
    });
  }, [quizzes, userEmail, userId]);

  const myQuizIds = React.useMemo(() => new Set(myQuizzes.map(q => q.id)), [myQuizzes]);

  const mySubmissions = React.useMemo(() => {
    return submissions.filter(s => myQuizIds.has(s.quizId));
  }, [submissions, myQuizIds]);

  // Synchronously initialize direct student exam quiz from URL params so students never see the teacher login screen
  const [studentExamQuiz, setStudentExamQuiz] = useState<Quiz | null>(() => {
    try {
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const examId = params.get('exam') || params.get('quiz') || params.get('id');
        if (examId) {
          const saved = localStorage.getItem('kurd_quizzes');
          const allList: Quiz[] = saved ? JSON.parse(saved) : INITIAL_QUIZZES;
          return allList.find(q => q.id === examId) || null;
        }
      }
    } catch (e) {}
    return null;
  });

  // Modals
  const [isBulkPasteOpen, setIsBulkPasteOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [quizToShare, setQuizToShare] = useState<Quiz | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const t = TRANSLATIONS[lang];
  const isRtl = lang !== 'en';
  const isDark = theme === 'dark';

  // Apply Theme effect
  useEffect(() => {
    localStorage.setItem('kurd_theme', theme);
    if (theme === 'light') {
      document.documentElement.classList.add('light-mode');
      document.documentElement.classList.remove('dark-mode');
    } else {
      document.documentElement.classList.add('dark-mode');
      document.documentElement.classList.remove('light-mode');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Save to LocalStorage
  useEffect(() => {
    localStorage.setItem('kurd_quizzes', JSON.stringify(quizzes));
  }, [quizzes]);

  useEffect(() => {
    localStorage.setItem('kurd_submissions', JSON.stringify(submissions));
  }, [submissions]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('kurd_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('kurd_user');
    }
  }, [currentUser]);

  // Handle URL Query Params for direct student link (e.g. ?exam=quiz_1)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const examId = params.get('exam');
    if (examId) {
      const found = quizzes.find(q => q.id === examId);
      if (found) {
        setStudentExamQuiz(found);
      }
    }
  }, [quizzes]);

  // Sync to Backend Express server
  useEffect(() => {
    const syncBackend = async () => {
      try {
        await fetch('/api/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ quizzes, submissions })
        });
      } catch (e) {
        // Fallback gracefully
      }
    };
    syncBackend();
  }, [quizzes, submissions]);

  // Delete Quiz
  const handleDeleteQuiz = (id: string) => {
    setQuizzes(prev => prev.filter(q => q.id !== id));
    setSubmissions(prev => prev.filter(s => s.quizId !== id));
    if (selectedQuizForResults === id) {
      setSelectedQuizForResults(null);
    }
  };

  // Toggle Quiz Status (Open / Closed)
  const handleToggleQuizStatus = (id: string) => {
    setQuizzes(prev => prev.map(q => {
      if (q.id === id) {
        return { ...q, isClosed: !q.isClosed, updatedAt: new Date().toISOString() };
      }
      return q;
    }));
  };

  // Delete Single Submission
  const handleDeleteSubmission = (id: string) => {
    setSubmissions(prev => prev.filter(s => s.id !== id));
  };

  // Clear All Submissions of a Quiz
  const handleClearSubmissions = (quizId: string) => {
    setSubmissions(prev => prev.filter(s => s.quizId !== quizId));
  };

  // Import Questions from Bulk Paste modal and combine into 1 Quiz
  const handleBulkQuestionsImported = (
    newQuestions: Question[],
    meta?: { title?: string; category?: string; timeLimitMinutes?: number; autoSaveDirectly?: boolean }
  ) => {
    const totalPoints = newQuestions.reduce((acc, q) => acc + (q.points || 1), 0);
    const quizTitle = meta?.title?.trim() || (lang === 'en' ? 'Pasted Comprehensive Quiz' : lang === 'ar' ? 'اختبار الأسئلة المجمعة' : 'تاقیکردنەوەی پرسیارە پەیستکراوەکان');
    const quizCategory = meta?.category?.trim() || (lang === 'en' ? 'General' : 'زانیاری گشتی');
    const timeLimit = meta?.timeLimitMinutes !== undefined ? meta.timeLimitMinutes : 15;

    if (quizToEdit) {
      setQuizToEdit(prev => prev ? {
        ...prev,
        title: meta?.title ? meta.title : prev.title,
        category: meta?.category ? meta.category : prev.category,
        questions: [...prev.questions, ...newQuestions],
        totalPoints: (prev.totalPoints || 0) + totalPoints
      } : null);
      if (meta?.autoSaveDirectly) {
        setActiveTab('editor');
      }
    } else {
      const newDraftQuiz: Quiz = {
        id: 'quiz_' + Date.now(),
        creatorId: currentUser?.id || 'usr_' + Date.now(),
        creatorEmail: currentUser?.email ? currentUser.email.toLowerCase().trim() : 'teacher@quizmaker.krd',
        title: quizTitle,
        description: lang === 'ku' ? `کویزێکی تایبەت و ڕێکخراو لە سەرجەم ${newQuestions.length} پرسیارە پەیستکراوەکان.` : `A unified quiz compiled from ${newQuestions.length} questions.`,
        category: quizCategory,
        isClosed: false,
        questions: newQuestions,
        totalPoints,
        settings: {
          timeLimitMinutes: timeLimit,
          passingScorePercent: 50,
          shuffleQuestions: false,
          shuffleOptions: false,
          showResultImmediately: true,
          showCorrectAnswersAfterSubmission: true,
          antiCheatEnabled: true,
          requirePhone: false,
          requireGroup: true,
          allowMultipleAttempts: true,
          customButtons: [],
          customCompletionMessage: lang === 'en' ? 'Congratulations! Your answers have been recorded.' : 'دەستخۆشیتان لێدەکەین! تاقیکردنەوەکەت بە سەرکەوتوویی تەواو کرد.'
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      if (meta?.autoSaveDirectly) {
        // Combine all questions directly into one quiz in the dashboard!
        setQuizzes(prev => [newDraftQuiz, ...prev.filter(q => q.id !== newDraftQuiz.id)]);
        setActiveTab('dashboard');
      } else {
        setQuizToEdit(newDraftQuiz);
        setActiveTab('editor');
      }
    }
    setIsBulkPasteOpen(false);
  };

  // Save or Update Quiz
  const handleSaveQuiz = (quizData: Partial<Quiz>) => {
    const ownerId = currentUser?.id || 'usr_' + Date.now();
    const ownerEmail = currentUser?.email ? currentUser.email.toLowerCase().trim() : 'teacher@quizmaker.krd';

    if (quizToEdit && quizData.id) {
      // Update existing
      setQuizzes(prev => prev.map(q => {
        if (q.id === quizData.id) {
          return {
            ...q,
            ...quizData,
            creatorId: q.creatorId || ownerId,
            creatorEmail: q.creatorEmail || ownerEmail,
            updatedAt: new Date().toISOString()
          } as Quiz;
        }
        return q;
      }));
      setQuizToEdit(null);
      setActiveTab('dashboard');
    } else {
      // Create brand new
      const newQuiz: Quiz = {
        id: 'quiz_' + Date.now(),
        creatorId: ownerId,
        creatorEmail: ownerEmail,
        title: quizData.title || (lang === 'en' ? 'Untitled Quiz' : 'تاقیکردنەوەی نوێ'),
        description: quizData.description || '',
        category: quizData.category || (lang === 'en' ? 'General' : 'زانیاری گشتی'),
        isClosed: quizData.isClosed ?? false,
        questions: quizData.questions || [],
        totalPoints: quizData.totalPoints || 10,
        settings: quizData.settings || {
          timeLimitMinutes: 15,
          passingScorePercent: 50,
          shuffleQuestions: false,
          shuffleOptions: false,
          showResultImmediately: true,
          showCorrectAnswersAfterSubmission: true,
          antiCheatEnabled: true,
          requirePhone: false,
          requireGroup: true,
          allowMultipleAttempts: true,
          customButtons: [],
          customCompletionMessage: lang === 'en' ? 'Congratulations! You have completed the quiz.' : 'دەستخۆشیتان لێدەکەین! ئەنجامەکانت بە سەرکەوتوویی تۆمارکرا.'
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      setQuizzes(prev => [newQuiz, ...prev]);
      setActiveTab('dashboard');
    }
  };

  // Handle Logout
  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('kurd_user');
  };

  // If user is not logged in, show Google Sign-in Login Screen first
  if (!currentUser && !studentExamQuiz) {
    return (
      <LoginScreen
        onLoginSuccess={(user) => setCurrentUser(user)}
        lang={lang}
        setLang={setLang}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    );
  }

  // Student Direct Exam Mode View
  if (studentExamQuiz) {
    return (
      <div className={`min-h-screen p-4 sm:p-6 selection:bg-emerald-500 transition-colors duration-200 ${
        isDark ? 'bg-stone-950 text-stone-100 selection:text-stone-950' : 'bg-stone-50 text-stone-900 selection:text-white'
      }`} dir={isRtl ? 'rtl' : 'ltr'}>
        <header className={`max-w-3xl mx-auto flex items-center justify-between pb-6 mb-6 border-b ${
          isDark ? 'border-stone-800' : 'border-stone-200'
        }`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white font-black shadow-md">
              📝
            </div>
            <div>
              <span className={`font-extrabold text-sm sm:text-base tracking-tight block ${isDark ? 'text-white' : 'text-stone-950'}`}>
                {t.appName}
              </span>
              <span className={`text-[11px] ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
                {t.tagline}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Day / Night toggle in exam view */}
            <button
              type="button"
              onClick={toggleTheme}
              className={`p-2.5 rounded-2xl border text-amber-400 cursor-pointer transition-all ${
                isDark ? 'border-stone-800 bg-stone-900 hover:bg-stone-800' : 'border-stone-300 bg-white hover:bg-stone-100 shadow-xs'
              }`}
              title={lang === 'en' ? 'Toggle Day / Night' : 'گۆڕینی دۆخی شەو و ڕۆژ'}
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>

            <button
              onClick={() => {
                setStudentExamQuiz(null);
                const url = new URL(window.location.href);
                url.searchParams.delete('exam');
                url.searchParams.delete('quiz');
                url.searchParams.delete('id');
                window.history.pushState({}, '', url);
                try { window.close(); } catch(e) {}
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                isDark ? 'bg-stone-800 hover:bg-stone-700 text-stone-300' : 'bg-stone-200 hover:bg-stone-300 text-stone-800'
              }`}
            >
              <LogOut className="w-3.5 h-3.5 text-rose-400" />
              <span>{lang === 'en' ? 'Exit Exam' : lang === 'ar' ? 'الخروج من الاختبار' : 'دەرچوون لە تاقیکردنەوە'}</span>
            </button>
          </div>
        </header>

        <ParticipantExamView
          quiz={studentExamQuiz}
          lang={lang}
          theme={theme}
          onSubmissionCreated={(newSub) => {
            setSubmissions(prev => [newSub, ...prev.filter(s => s.id !== newSub.id)]);
          }}
          onExit={() => {
            setStudentExamQuiz(null);
            const url = new URL(window.location.href);
            url.searchParams.delete('exam');
            url.searchParams.delete('quiz');
            url.searchParams.delete('id');
            window.history.pushState({}, '', url);
          }}
        />
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex flex-col justify-between selection:bg-emerald-500 transition-colors duration-200 ${
      isDark ? 'bg-stone-950 text-stone-100 selection:text-stone-950' : 'bg-stone-50 text-stone-900 selection:text-white'
    }`} dir={isRtl ? 'rtl' : 'ltr'}>
      
      {/* Top Main Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          if (tab === 'editor') setQuizToEdit(null);
          setActiveTab(tab);
        }}
        lang={lang}
        setLang={setLang}
        theme={theme}
        onToggleTheme={toggleTheme}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 pb-16 sm:pb-8">
        
        {/* View 1: My Quizzes Dashboard */}
        {activeTab === 'dashboard' && (
          <DashboardView
            quizzes={myQuizzes}
            submissions={mySubmissions}
            lang={lang}
            theme={theme}
            currentUser={currentUser}
            onOpenCreate={() => {
              setQuizToEdit(null);
              setActiveTab('editor');
            }}
            onOpenBulkPaste={() => setIsBulkPasteOpen(true)}
            onEditQuiz={(q) => {
              setQuizToEdit(q);
              setActiveTab('editor');
            }}
            onDeleteQuiz={handleDeleteQuiz}
            onToggleQuizStatus={handleToggleQuizStatus}
            onShareQuiz={(q) => {
              setQuizToShare(q);
              setIsShareModalOpen(true);
            }}
            onViewResults={(q) => {
              setSelectedQuizForResults(q.id);
              setActiveTab('results');
            }}
            onLaunchStudentExam={(q) => setStudentExamQuiz(q)}
          />
        )}

        {/* View 2: Quiz Editor / Form Builder */}
        {activeTab === 'editor' && (
          <QuizEditorView
            quizToEdit={quizToEdit}
            onSaveQuiz={handleSaveQuiz}
            onCancel={() => {
              setQuizToEdit(null);
              setActiveTab('dashboard');
            }}
            onOpenBulkPaste={() => setIsBulkPasteOpen(true)}
            lang={lang}
            theme={theme}
          />
        )}

        {/* View 3: Results & PDF Export Center */}
        {activeTab === 'results' && (
          <QuizResultsView
            quizzes={myQuizzes}
            submissions={mySubmissions}
            selectedQuizId={selectedQuizForResults}
            onSelectQuiz={(id) => setSelectedQuizForResults(id)}
            onDeleteSubmission={handleDeleteSubmission}
            onClearSubmissions={handleClearSubmissions}
            onToggleQuizStatus={handleToggleQuizStatus}
            lang={lang}
            theme={theme}
          />
        )}

      </main>

      {/* Footer */}
      <footer className={`border-t py-6 text-center text-xs transition-colors ${
        isDark ? 'border-stone-800/80 text-stone-500' : 'border-stone-200 text-stone-600 bg-white/50'
      }`}>
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>{t.appName} • {t.tagline}</span>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="font-bold text-emerald-600 dark:text-emerald-400">
              {lang === 'en' ? 'Developer: أیــام الکردي' : lang === 'ar' ? 'المطور: أیــام الکردي' : 'گەشەپێدەر: أیــام الکردي'}
            </span>
            <span>•</span>
            <span>© {new Date().getFullYear()} {t.allRightsReserved}</span>
          </div>
        </div>
      </footer>

      {/* Global Modals */}
      <BulkPasteModal
        isOpen={isBulkPasteOpen}
        onClose={() => setIsBulkPasteOpen(false)}
        onQuestionsImported={handleBulkQuestionsImported}
        lang={lang}
        theme={theme}
      />

      <ShareQuizModal
        quiz={quizToShare}
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        onLaunchStudentExam={(q) => setStudentExamQuiz(q)}
        onToggleStatus={handleToggleQuizStatus}
        lang={lang}
        theme={theme}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={(user) => setCurrentUser(user)}
      />

      {/* Settings and Supervisor Management Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        currentUser={currentUser}
        lang={lang}
        setLang={setLang}
        theme={theme}
        onToggleTheme={toggleTheme}
        onSwitchAccount={() => {
          setIsSettingsOpen(false);
          setCurrentUser(null);
        }}
        onLogout={() => {
          setIsSettingsOpen(false);
          handleLogout();
        }}
        totalQuizzesCount={myQuizzes.length}
        totalSubmissionsCount={mySubmissions.length}
      />

    </div>
  );
};

export default App;
