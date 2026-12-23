import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Sun, Moon, Laptop, MessageSquarePlus, ShieldCheck } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useData } from '../../context/DataContext';

export function Header({ onToggleSidebar }) {
  const { theme, setTheme } = useTheme();
  const { settings } = useData();
  const location = useLocation();

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'FacultyPulse Overview';
    if (path === '/dashboard') return 'Faculty Performance Analytics';
    if (path === '/feedback') return 'Submit Anonymous Evaluation';
    if (path === '/feedback/success') return 'Submission Confirmation';
    if (path.startsWith('/faculty/')) return 'Faculty Performance Report';
    if (path === '/faculty') return 'Faculty Directory';
    if (path === '/subjects') return 'Course Subjects Management';
    if (path === '/feedback-records') return 'Anonymous Evaluation Records';
    if (path === '/compare') return 'Faculty Comparative Analysis';
    if (path === '/reports') return 'Institutional Reports & Analytics';
    if (path === '/settings') return 'Platform Settings';
    return 'FacultyPulse';
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-8 flex items-center justify-between transition-colors">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-2 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 lg:hidden rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-tight">
            {getPageTitle()}
          </h1>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 hidden sm:block">
            {settings?.institutionName || 'FacultyPulse Academic Portal'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        {/* Anonymity reassurance tag */}
        <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Anonymous Session</span>
        </div>

        {/* Give Feedback Primary CTA (if not on feedback page) */}
        {location.pathname !== '/feedback' && (
          <Link
            to="/feedback"
            className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm hover:shadow transition-all"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
            <span>Give Feedback</span>
          </Link>
        )}

        {/* Theme Toggle Button */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-xl p-1 border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setTheme('light')}
            className={`p-1.5 rounded-lg transition-colors ${
              theme === 'light'
                ? 'bg-white dark:bg-slate-700 text-amber-500 shadow-xs'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
            }`}
            title="Light Theme"
            aria-label="Light Theme"
          >
            <Sun className="w-4 h-4" />
          </button>
          <button
            onClick={() => setTheme('dark')}
            className={`p-1.5 rounded-lg transition-colors ${
              theme === 'dark'
                ? 'bg-white dark:bg-slate-700 text-indigo-400 shadow-xs'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
            }`}
            title="Dark Theme"
            aria-label="Dark Theme"
          >
            <Moon className="w-4 h-4" />
          </button>
          <button
            onClick={() => setTheme('system')}
            className={`p-1.5 rounded-lg transition-colors ${
              theme === 'system'
                ? 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 shadow-xs'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
            }`}
            title="System Preference"
            aria-label="System Preference"
          >
            <Laptop className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
