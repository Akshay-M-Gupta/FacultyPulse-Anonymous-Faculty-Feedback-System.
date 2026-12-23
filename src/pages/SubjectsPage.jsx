import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { BookOpen, Search, Star, Users, Building2, Calendar, MessageSquare } from 'lucide-react';
import { calculateOverallAverage } from '../utils/calculations';

export function SubjectsPage() {
  const { subjects, departments, faculty, feedback } = useData();

  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('');

  // Compute stats per subject
  const subjectsWithStats = useMemo(() => {
    return subjects.map(sub => {
      const subFeedback = feedback.filter(fb => fb.subjectId === sub.id);
      const avg = calculateOverallAverage(subFeedback);
      const dept = departments.find(d => d.id === sub.departmentId);
      const assignedFaculty = faculty.filter(f => sub.facultyIds && sub.facultyIds.includes(f.id));

      return {
        ...sub,
        feedbackCount: subFeedback.length,
        averageRating: avg,
        departmentName: dept?.name || 'Unknown',
        departmentCode: dept?.code || '',
        assignedFaculty
      };
    });
  }, [subjects, departments, faculty, feedback]);

  const filteredSubjects = useMemo(() => {
    return subjectsWithStats.filter(sub => {
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchesName = sub.name.toLowerCase().includes(q);
        const matchesCode = sub.code.toLowerCase().includes(q);
        if (!matchesName && !matchesCode) return false;
      }
      if (departmentFilter && sub.departmentId !== departmentFilter) {
        return false;
      }
      if (semesterFilter && Number(sub.semester) !== Number(semesterFilter)) {
        return false;
      }
      return true;
    });
  }, [subjectsWithStats, search, departmentFilter, semesterFilter]);

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Academic Course Subjects
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Subject-wise syllabus tracking, faculty assignments, and cumulative student evaluation scores.
          </p>
        </div>
        <div className="text-xs text-slate-500">
          Showing <strong className="text-slate-900 dark:text-white">{filteredSubjects.length}</strong> of {subjects.length} subjects
        </div>
      </div>

      {/* Filter toolbar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search subject title or course code..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/60 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Departments</option>
            {departments.map(d => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>

          <select
            value={semesterFilter}
            onChange={(e) => setSemesterFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Semesters</option>
            {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
              <option key={sem} value={sem}>Semester {sem}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Subjects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSubjects.map((sub) => (
          <div
            key={sub.id}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                  {sub.code}
                </span>
                <span className="text-[11px] font-semibold text-slate-500">
                  Semester {sub.semester}
                </span>
              </div>

              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {sub.name}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {sub.departmentName}
              </p>
            </div>

            <div className="space-y-3">
              {/* Assigned Faculty */}
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider mb-1.5">
                  Assigned Faculty
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {sub.assignedFaculty.map(f => (
                    <span
                      key={f.id}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                    >
                      <Users className="w-3 h-3 text-slate-400" />
                      {f.name}
                    </span>
                  ))}
                  {sub.assignedFaculty.length === 0 && (
                    <span className="text-xs text-slate-400 italic">Unassigned</span>
                  )}
                </div>
              </div>

              {/* Stats Bar */}
              <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Subject Rating</span>
                  <div className="flex items-center gap-1 font-extrabold text-slate-900 dark:text-white text-sm">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{sub.averageRating.toFixed(2)}</span>
                  </div>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Feedback</span>
                  <div className="flex items-center gap-1 font-bold text-slate-700 dark:text-slate-300 text-sm">
                    <MessageSquare className="w-3.5 h-3.5 text-indigo-500" />
                    <span>{sub.feedbackCount} reviews</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
