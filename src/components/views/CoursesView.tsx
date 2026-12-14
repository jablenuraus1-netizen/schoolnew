import { useMemo, useState } from 'react';
import { BookOpen, GraduationCap, Plus, Search, Users } from 'lucide-react';
import { PageLayout } from '../../layouts/PageLayout';
import type { Course, Department } from '../../types/school';
import { Card, CardGrid } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EmptyState } from '../EmptyState';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { StatCard } from '../StatCard';
import { TableRowActions } from '../TableActionButtons';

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
  STEM: 'bg-sky-500/15 text-sky-600 dark:text-sky-300 ring-1 ring-sky-500/30',
  Humanities: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 ring-1 ring-indigo-500/30',
  Arts: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  Athletics: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 ring-1 ring-amber-500/30',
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

  const totalSeats = useMemo(
    () => courses.reduce((sum, c) => sum + c.enrolledCount, 0),
    [courses]
  );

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
    <PageLayout>
      <PageHeader
        title="Course Catalog"
        subtitle="Manage curriculum offerings, department credits, and enrolled student seats"
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingCourse(null);
              setFormOpen(true);
            }}
            className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-white hover:opacity-95"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Course</span>
          </button>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Active Courses" value={courses.length} icon={BookOpen} tone="accent" />
        <StatCard label="Total Enrolled Seats" value={totalSeats} icon={Users} tone="success" />
        <StatCard label="Filtered Catalog" value={filteredCourses.length} caption={departmentFilter} icon={GraduationCap} tone="accent" />
      </section>

      <Card>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search course code, title, or instructor..."
              aria-label="Search courses"
              className="theme-input h-10 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-[14px]"
            />
          </div>

          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value as 'All' | Department)}
            aria-label="Filter courses by department"
            className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
          >
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept === 'All' ? 'All Departments' : dept}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {filteredCourses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses found"
          message="Adjust your department filter or add a new curriculum offering."
          action={
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setDepartmentFilter('All');
              }}
              className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[14px] font-medium text-[var(--text)]"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <CardGrid>
          {filteredCourses.map((course) => (
            <Card
              key={course.id}
              footer={
                <div className="flex w-full items-center justify-between gap-2 text-[12px]">
                  <div className="flex items-center gap-2 font-mono text-[var(--text-muted)] tabular-nums">
                    <span>{course.credits} cr</span>
                    <span>·</span>
                    <span>{course.enrolledCount} seats</span>
                  </div>
                  <TableRowActions
                    compact
                    entityLabel={course.title}
                    onEdit={() => {
                      setEditingCourse(course);
                      setFormOpen(true);
                    }}
                    onDelete={() => setDeletingCourse(course)}
                  />
                </div>
              }
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] text-[var(--accent)]">
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-[12px] font-semibold text-[var(--accent)] tabular-nums">
                    {course.code}
                  </span>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${DEPT_BADGE[course.department]}`}
                >
                  {course.department}
                </span>
              </div>

              <h3 className="m-0 text-[16px] font-semibold text-[var(--text)] wrap-anywhere">
                {course.title}
              </h3>
              <p className="m-0 text-[12px] text-[var(--text-muted)] wrap-anywhere">
                Instructor: {course.instructor}
              </p>
            </Card>
          ))}
        </CardGrid>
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
    </PageLayout>
  );
}
