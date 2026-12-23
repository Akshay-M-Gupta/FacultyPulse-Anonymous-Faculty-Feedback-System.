import React, { useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { StatCard } from '../components/common/StatCard';
import { ChartCard } from '../components/common/ChartCard';
import { FacultyCard } from '../components/faculty/FacultyCard';
import { FacultyBarChart } from '../components/charts/FacultyBarChart';
import { ParameterRadarChart } from '../components/charts/ParameterRadarChart';
import { FeedbackTrendLineChart } from '../components/charts/FeedbackTrendLineChart';
import { RatingDistributionDonut } from '../components/charts/RatingDistributionDonut';
import { DepartmentBarChart } from '../components/charts/DepartmentBarChart';
import { SemesterBarChart } from '../components/charts/SemesterBarChart';
import {
  Users,
  BookOpen,
  MessageSquare,
  Star,
  Award,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Building2,
  Calendar
} from 'lucide-react';
import { PARAMETER_KEYS, calculateParameterAverage } from '../utils/calculations';

export function DashboardPage() {
  const navigate = useNavigate();
  const {
    overallMetrics,
    rankedFaculty,
    departmentStats,
    semesterStats,
    feedbackTrend,
    ratingDistribution,
    topPerformingFaculty,
    improvementFaculty,
    feedback,
    settings
  } = useData();

  // Institution-wide parameter averages for the Radar Chart
  const institutionalParameterAverages = useMemo(() => {
    const averages = {};
    PARAMETER_KEYS.forEach(key => {
      averages[key] = calculateParameterAverage(feedback, key);
    });
    return averages;
  }, [feedback]);

  return (
    <div className="space-y-8 pb-10">
      {/* Top Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Faculty Performance Overview
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time aggregate performance metrics and student feedback analytics for {settings?.institutionName}.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to="/reports"
            className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-xs"
          >
            Export Reports
          </Link>
          <Link
            to="/faculty"
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-colors"
          >
            View All Faculty
          </Link>
        </div>
      </div>

      {/* 4 Main KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Faculty"
          value={overallMetrics.totalFaculty}
          subtitle="Across 5 departments"
          icon={Users}
          color="indigo"
        />

        <StatCard
          title="Total Subjects"
          value={overallMetrics.totalSubjects}
          subtitle="All semesters (1–8)"
          icon={BookOpen}
          color="blue"
        />

        <StatCard
          title="Total Feedback"
          value={overallMetrics.totalFeedback}
          subtitle="Anonymous student reviews"
          icon={MessageSquare}
          color="emerald"
          badge="+Live"
        />

        <StatCard
          title="Average Rating"
          value={`${overallMetrics.averageRating.toFixed(2)}`}
          subtitle={`${overallMetrics.overallPercentage.toFixed(1)}% Institutional Satisfaction`}
          icon={Star}
          color="amber"
          badge="/ 5.0"
        />
      </div>

      {/* Top Performing & Faculty Requiring Improvement Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Performing Faculty */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Top Performing Faculty
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Highest aggregate ratings (Min. {settings?.minFeedbackThreshold || 5} evaluations)
                </p>
              </div>
            </div>
            <Link
              to="/faculty"
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              <span>See all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {topPerformingFaculty.slice(0, 2).map((item) => (
              <FacultyCard key={item.faculty.id} item={item} rankBadge={true} />
            ))}
            {topPerformingFaculty.length === 0 && (
              <p className="col-span-2 text-xs text-slate-400 py-6 text-center">
                No faculty meet the Top Performing threshold yet.
              </p>
            )}
          </div>
        </div>

        {/* Faculty Requiring Improvement */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Faculty Requiring Improvement
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Targeted mentoring & pedagogical support focus
                </p>
              </div>
            </div>
            <Link
              to="/faculty"
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              <span>Audit</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {improvementFaculty.slice(0, 2).map((item) => (
              <FacultyCard key={item.faculty.id} item={item} />
            ))}
            {improvementFaculty.length === 0 && (
              <p className="col-span-2 text-xs text-slate-400 py-6 text-center">
                All faculty currently meet or exceed strong performance targets.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 6 Recharts Charts Grid */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Performance Analytics & Trends
          </h2>
          <span className="text-xs text-slate-400">
            Dynamically computed from {overallMetrics.totalFeedback} submissions
          </span>
        </div>

        {/* Chart Row 1: Faculty Rating Bar & Parameter Radar */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartCard
            title="Faculty Average Rating"
            subtitle="Overall rating score comparison across top evaluated professors"
            action={
              <Link to="/faculty" className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">
                Full Roster →
              </Link>
            }
          >
            <FacultyBarChart
              data={rankedFaculty}
              onSelectFaculty={(id) => navigate(`/faculty/${id}`)}
            />
          </ChartCard>

          <ChartCard
            title="Parameter Performance Radar"
            subtitle="Campus-wide assessment across the 6 academic criteria"
          >
            <ParameterRadarChart
              parameterAverages={institutionalParameterAverages}
              title="Campus Average"
            />
          </ChartCard>
        </div>

        {/* Chart Row 2: Monthly Feedback Trend & Rating Distribution Donut */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartCard
            title="Feedback Volume & Rating Trend"
            subtitle="Monthly student participation alongside average rating trajectory"
          >
            <FeedbackTrendLineChart trendData={feedbackTrend} />
          </ChartCard>

          <ChartCard
            title="Rating Distribution Breakdown"
            subtitle="Percentage share of 1 to 5 star scores awarded"
          >
            <RatingDistributionDonut distribution={ratingDistribution} />
          </ChartCard>
        </div>

        {/* Chart Row 3: Department Performance & Semester Performance */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartCard
            title="Department Performance Benchmark"
            subtitle="Comparative average ratings across academic departments"
            action={
              <Link to="/reports" className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">
                Department Report →
              </Link>
            }
          >
            <DepartmentBarChart departmentStats={departmentStats} />
          </ChartCard>

          <ChartCard
            title="Semester-Wise Performance"
            subtitle="Average student satisfaction and performance across semesters"
            action={
              <Link to="/reports" className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">
                Semester Report →
              </Link>
            }
          >
            <SemesterBarChart semesterStats={semesterStats} />
          </ChartCard>
        </div>
      </div>
    </div>
  );
}
