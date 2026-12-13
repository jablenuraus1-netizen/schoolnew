import { useMemo, useState } from 'react';
import { BookOpen, Edit2, Plus, Search, Trash2 } from 'lucide-react';
import type { Course, Department } from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';

export interface CoursesViewProps {
  courses: Course[];
  onAddCourse: (course: Course) => void;
  onUpdateCourse: (course: Course) => void;
  onDeleteCourse: (id: string, title: string) => void;
}

type CourseFormValues = {
  code: string;
  title: string;
  credits: number;
  department: Department;
  instructor: string;
  enrolledCount: number;
};

const COURSE_FIELDS: Array<FieldConfig<CourseFormValues>> = [
  { key: 'code', label: 'Course Code', type: 'text', placeholder: 'e.g. MTH-412' },
  { key: 'title', label: 'Course Title', type: 'text', placeholder: 'e.g. Multivariable Calculus' },
  { key: 'credits', label: 'Credit Hours', type: 'number', min: 1, max: 6 },
  {
    key: 'department',
    label: 'Department',
    type: 'select',
    options: ['STEM', 'Humanities', 'Arts', 'Athletics'],
  },
  { key: 'instructor', label: 'Lead Instructor', type: 'text', placeholder: 'e.g. Dr. Elena Rostova' },
  { key: 'enrolledCount', label: 'Enrolled Students', type: 'number', min: 0, max: 120 },
];

const EMPTY_FORM: CourseFormValues = {
  code: '',
  title: '',
  credits: 3,
  department: 'STEM',
  instructor: '',
  enrolledCount: 24,
};

const DEPARTMENTS: Array<'All' | Department> = [
  'All',
  'STEM',
  'Humanities',
  'Arts',
  'Athletics',
];

const DEPT_BADGE: Record<Department, string> = {
  STEM: 'bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-400/30',
  Humanities: 'bg-violet-500/15 text-violet-300 ring-1 ring-violet-400/30',
  Arts: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30',
  Athletics: 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/30',
};

export function CoursesView({
  courses,
  onAddCourse,
  onUpdateCourse,
  onDeleteCourse,
}: CoursesViewProps) {
  const [search, setSearch] = useState<string>('');
  const [departmentFilter, setDepartmentFilter] = useState<'All' | Department>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [deletingCourse, setDeletingCourse] = useState<Course | null>(null);

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter((course) => {
      const matchesDept = departmentFilter === 'All' || course.department === departmentFilter;
      const matchesSearch =
        q.length === 0 ||
        course.code.toLowerCase().includes(q) ||
        course.title.toLowerCase().includes(q) ||
        course.instructor.toLowerCase().includes(q);
      return matchesDept && matchesSearch;
    });
  }, [courses, search, departmentFilter]);

  const initialValues: CourseFormValues = editingCourse
    ? {
        code: editingCourse.code,
        title: editingCourse.title,
        credits: editingCourse.credits,
        department: editingCourse.department,
        instructor: editingCourse.instructor,
        enrolledCount: editingCourse.enrolledCount,
      }
    : EMPTY_FORM;

  return (
    <div className="space-y-5">
      <section className="card-enter rounded-2xl bg-white/5 p-4 backdrop-blur ring-1 ring-white/10 sm:p-5 motion-reduce:animate-none">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search course code, title, or instructor..."
              aria-label="Search courses"
              className="h-11 w-full rounded-xl border border-slate-800 bg-[#0d1322] pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filter courses by department"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-800 bg-[#0d1322] p-1"
            >
              {DEPARTMENTS.map((dept) => {
                const active = departmentFilter === dept;
                return (
                  <button
                    key={dept}
                    type="button"
                    onClick={() => setDepartmentFilter(dept)}
                    aria-pressed={active}
                    className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 motion-reduce:transition-none ${
                      active
                        ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40'
                        : 'text-slate-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {dept}
                  </button>
                );
              })}
            </div>

            <NeuronButton
              variant="cyan"
              size="sm"
              onClick={() => {
                setEditingCourse(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add Course</span>
            </NeuronButton>
          </div>
        </div>
      </section>

      {filteredCourses.length === 0 ? (
        <div className="animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 rounded-2xl bg-white/5 p-10 text-center ring-1 ring-white/10">
          <p className="font-display text-base font-semibold text-white">No courses found</p>
          <p className="mt-1 text-xs text-slate-400">
            Adjust your department filter or add a new curriculum offering.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredCourses.map((course, index) => (
            <article
              key={course.id}
              style={{ animationDelay: `${index * 30}ms` }}
              className="flex h-full flex-col justify-between rounded-xl border border-slate-800 bg-[#0d1322] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#00f0ff]/50 hover:shadow-[0_0_20px_rgba(0,240,255,0.15)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <div className="min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-400/30">
                      <BookOpen className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <span className="truncate font-mono text-xs font-semibold text-cyan-200 tabular-nums">
                      {course.code}
                    </span>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${DEPT_BADGE[course.department]}`}
                  >
                    {course.department}
                  </span>
                </div>

                <h3 className="mt-3 line-clamp-2 font-display text-base font-semibold text-white">
                  {course.title}
                </h3>
                <p className="mt-1 truncate text-xs text-slate-400">
                  Instructor: {course.instructor}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-800/80 pt-3.5 text-xs">
                <div className="flex min-w-0 items-center gap-2 text-slate-300 tabular-nums">
                  <span className="truncate font-mono">{course.credits} cr</span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate font-mono">{course.enrolledCount} seats</span>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCourse(course);
                      setFormOpen(true);
                    }}
                    aria-label={`Edit ${course.title}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 motion-reduce:transition-none"
                  >
                    <Edit2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingCourse(course)}
                    aria-label={`Delete ${course.title}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-500/15 hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 motion-reduce:transition-none"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <EntityFormModal<CourseFormValues>
        open={formOpen}
        title={editingCourse ? 'Edit Course' : 'Add Course'}
        subtitle="Curriculum catalog and credit hours"
        submitLabel={editingCourse ? 'Save Course' : 'Create Course'}
        fields={COURSE_FIELDS}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingCourse(null);
        }}
        onSubmit={(values) => {
          if (editingCourse) {
            onUpdateCourse({
              ...editingCourse,
              code: values.code.trim().toUpperCase(),
              title: values.title.trim(),
              credits: values.credits,
              department: values.department,
              instructor: values.instructor.trim(),
              enrolledCount: values.enrolledCount,
            });
          } else {
            onAddCourse({
              id: `crs-${Date.now()}`,
              code: values.code.trim().toUpperCase(),
              title: values.title.trim(),
              credits: values.credits,
              department: values.department,
              instructor: values.instructor.trim(),
              enrolledCount: values.enrolledCount,
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingCourse !== null}
        entityType="Course"
        itemLabel={deletingCourse ? `${deletingCourse.code} · ${deletingCourse.title}` : ''}
        onClose={() => setDeletingCourse(null)}
        onConfirm={() => {
          if (deletingCourse) {
            onDeleteCourse(deletingCourse.id, deletingCourse.title);
          }
        }}
      />
    </div>
  );
}
