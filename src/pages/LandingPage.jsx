import React from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  ShieldCheck,
  BarChart3,
  CheckCircle,
  TrendingUp,
  ArrowRight,
  Lock,
  Layers,
  Sparkles,
  Users
} from 'lucide-react';
import { useData } from '../context/DataContext';

export function LandingPage() {
  const { overallMetrics, settings } = useData();

  const FEATURES = [
    {
      icon: ShieldCheck,
      title: '100% Anonymous',
      description: 'Zero personal data is gathered or stored. Session cryptography guarantees true anonymity while securing against duplicate votes.',
      color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50'
    },
    {
      icon: Layers,
      title: 'Structured Evaluation',
      description: 'Standardized 6-parameter academic rubric evaluates Subject Knowledge, Clarity, Communication, Engagement, Punctuality, and Satisfaction.',
      color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/50'
    },
    {
      icon: TrendingUp,
      title: 'Transparent Metrics',
      description: 'Fair, transparent performance thresholds and clear ranking metrics empower faculty to pinpoint actionable strengths and growth opportunities.',
      color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/50'
    },
    {
      icon: BarChart3,
      title: 'Data-Driven Analytics',
      description: 'Real-time statistical aggregation delivers instantaneous updates across department dashboards, radar charts, and trend projections.',
      color: 'text-purple-600 bg-purple-50 dark:bg-purple-950/50'
    },
  ];

  return (
    <div className="space-y-16 py-6 sm:py-10">
      {/* Top Brand Header for Landing Page */}
      <nav className="flex items-center justify-between pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-200 dark:shadow-none">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
              Faculty<span className="text-indigo-600 dark:text-indigo-400">Pulse</span>
            </span>
            <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
              {settings?.institutionName || 'Institutional Academic Portal'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4 text-xs font-semibold">
          <Link
            to="/feedback"
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-all"
          >
            Give Feedback
          </Link>
          <Link
            to="/dashboard"
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
          >
            Analytics
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="text-center max-w-3xl mx-auto space-y-6 pt-4">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/80 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs font-semibold shadow-xs animate-in fade-in duration-300">
          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
          <span>Anonymous Faculty Feedback & Performance Analytics</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.15]">
          Your Voice. <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-700">
            Better Teaching.
          </span>
        </h1>

        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
          Share honest anonymous feedback and help improve teaching quality across your institution. Objective, structured, and entirely confidential.
        </p>

        {/* Hero CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            to="/feedback"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-lg shadow-indigo-200 dark:shadow-none hover:-translate-y-0.5 transition-all"
          >
            <span>Give Anonymous Feedback</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            to="/dashboard"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-bold text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm"
          >
            <span>View Analytics</span>
          </Link>
        </div>

        {/* Privacy Highlight Message */}
        <div className="pt-2">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-100/80 dark:bg-slate-900/80 px-4 py-2 rounded-full border border-slate-200/60 dark:border-slate-800">
            <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>No student identity is displayed in faculty reports.</span>
          </div>
        </div>
      </section>

      {/* Live Impact Counters */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-4xl mx-auto">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 text-center shadow-xs">
          <span className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">
            {overallMetrics.totalFeedback}
          </span>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
            Anonymous Submissions
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 text-center shadow-xs">
          <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
            {overallMetrics.averageRating.toFixed(2)}
          </span>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
            Institutional Rating / 5
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 text-center shadow-xs">
          <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
            {overallMetrics.totalFaculty}
          </span>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
            Faculty Mentors
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 text-center shadow-xs">
          <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
            {overallMetrics.totalSubjects}
          </span>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
            Active Courses
          </p>
        </div>
      </section>

      {/* Four Feature Cards */}
      <section className="space-y-6 max-w-5xl mx-auto">
        <div className="text-center space-y-1">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Engineered for Integrity & Academic Growth
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            A comprehensive feedback infrastructure built for students, professors, and academic deans.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow space-y-3"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${feat.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {feat.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {feat.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
