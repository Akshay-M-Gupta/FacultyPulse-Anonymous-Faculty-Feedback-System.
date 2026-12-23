import React, { useMemo } from 'react';
import { BookOpen, GraduationCap, Building2, Calendar, Users, ArrowRight, CheckCircle2 } from 'lucide-react';

export function Step1CourseSelect({
  formData,
  setFormData,
  onContinue,
  departments = [],
  facultyList = [],
  subjectsList = [],
  classesMap = {}
}) {
  const { departmentId, semester, className, facultyId, subjectId } = formData;

  // Filter available classes based on department
  const availableClasses = useMemo(() => {
    if (!departmentId) return [];
    return classesMap[departmentId] || ['Section-A', 'Section-B'];
  }, [departmentId, classesMap]);

  // Filter available faculty based on department
  const availableFaculty = useMemo(() => {
    if (!departmentId) return facultyList;
    return facultyList.filter(f => f.departmentId === departmentId);
  }, [departmentId, facultyList]);

  // Filter available subjects based on department and semester
  const availableSubjects = useMemo(() => {
    return subjectsList.filter(sub => {
      const matchesDept = !departmentId || sub.departmentId === departmentId;
      const matchesSem = !semester || Number(sub.semester) === Number(semester);
      const matchesFaculty = !facultyId || (sub.facultyIds && sub.facultyIds.includes(facultyId));
      return matchesDept && matchesSem && matchesFaculty;
    });
  }, [departmentId, semester, facultyId, subjectsList]);

  // Fallback subjects if faculty wasn't explicitly assigned
  const selectableSubjects = useMemo(() => {
    if (availableSubjects.length > 0) return availableSubjects;
    return subjectsList.filter(s => (!departmentId || s.departmentId === departmentId) && (!semester || Number(s.semester) === Number(semester)));
  }, [availableSubjects, departmentId, semester, subjectsList]);

  // Selected entities for the Summary Card
  const selectedDept = departments.find(d => d.id === departmentId);
  const selectedFaculty = facultyList.find(f => f.id === facultyId);
  const selectedSubject = subjectsList.find(s => s.id === subjectId);

  const isComplete = departmentId && semester && className && facultyId && subjectId;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isComplete) {
      onContinue();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Select Course & Faculty
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Choose your academic parameters. All evaluations remain strictly anonymous.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Department Select */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-indigo-600" />
              Department <span className="text-rose-500">*</span>
            </label>
            <select
              value={departmentId}
              onChange={(e) => {
                const newDept = e.target.value;
                setFormData(prev => ({
                  ...prev,
                  departmentId: newDept,
                  className: '',
                  facultyId: '',
                  subjectId: ''
                }));
              }}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Select Department...</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name} ({dept.code})
                </option>
              ))}
            </select>
          </div>

          {/* Semester Select */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-indigo-600" />
              Semester <span className="text-rose-500">*</span>
            </label>
            <select
              value={semester}
              onChange={(e) => {
                setFormData(prev => ({
                  ...prev,
                  semester: e.target.value,
                  subjectId: ''
                }));
              }}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Select Semester...</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                <option key={sem} value={sem}>
                  Semester {sem}
                </option>
              ))}
            </select>
          </div>

          {/* Class Select */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-indigo-600" />
              Class / Section <span className="text-rose-500">*</span>
            </label>
            <select
              value={className}
              onChange={(e) => setFormData(prev => ({ ...prev, className: e.target.value }))}
              required
              disabled={!departmentId}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
            >
              <option value="">Select Class Section...</option>
              {availableClasses.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
          </div>

          {/* Faculty Select */}
          <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
              Faculty Member <span className="text-rose-500">*</span>
            </label>
            <select
              value={facultyId}
              onChange={(e) => {
                const newFac = e.target.value;
                setFormData(prev => ({
                  ...prev,
                  facultyId: newFac,
                  subjectId: ''
                }));
              }}
              required
              disabled={!departmentId}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
            >
              <option value="">Select Faculty...</option>
              {availableFaculty.map((fac) => (
                <option key={fac.id} value={fac.id}>
                  {fac.name} — {fac.designation}
                </option>
              ))}
            </select>
          </div>

          {/* Subject Select */}
          <div className="space-y-1.5 sm:col-span-2 lg:col-span-2">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
              Subject / Course <span className="text-rose-500">*</span>
            </label>
            <select
              value={subjectId}
              onChange={(e) => setFormData(prev => ({ ...prev, subjectId: e.target.value }))}
              required
              disabled={!semester || !departmentId}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
            >
              <option value="">Select Subject...</option>
              {selectableSubjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.code}: {sub.name} (Semester {sub.semester})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Selected Course Summary Card */}
      <div className={`p-5 rounded-2xl border transition-all ${
        isComplete
          ? 'bg-indigo-50/60 dark:bg-indigo-950/30 border-indigo-200 dark:border-indigo-800'
          : 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800'
      }`}>
        <div className="flex items-center gap-2 mb-3">
          <CheckCircle2 className={`w-4 h-4 ${isComplete ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`} />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Selected Course Information Summary
          </h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Department</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">
              {selectedDept ? selectedDept.name : '—'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Semester</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200 block">
              {semester ? `Semester ${semester}` : '—'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Class Section</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200 block">
              {className || '—'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Faculty</span>
            <span className="font-semibold text-indigo-700 dark:text-indigo-300 truncate block">
              {selectedFaculty ? selectedFaculty.name : '—'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Subject</span>
            <span className="font-semibold text-indigo-700 dark:text-indigo-300 truncate block">
              {selectedSubject ? `${selectedSubject.code} ${selectedSubject.name}` : '—'}
            </span>
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={!isComplete}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-sm shadow-md shadow-indigo-200 dark:shadow-none transition-all cursor-pointer disabled:cursor-not-allowed"
        >
          <span>Continue to Ratings</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
}
