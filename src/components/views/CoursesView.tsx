import { useMemo, useState } from 'react';
import { BookOpen, GraduationCap, Plus, RotateCcw, Search, Users } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { PageLayout } from '../../layouts/PageLayout';
import type { Course, Department } from '../../types/school';
import { Card, CardGrid } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EmptyState } from '../EmptyState';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { NeuralKpiGrid, StatCard } from '../StatCard';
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
  'Commerce',
  'Arts',
  'Athletics',
];

const DEPT_BADGE: Record<Department, string> = {
  STEM: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 ring-1 ring-sky-500/30',
  Humanities: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-500/30',
  Arts: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  Athletics: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/30',
  Commerce: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 ring-1 ring-violet-500/30',
};

export function CoursesView({
  courses,
  onAddCourse,
  onUpdateCourse,
  onDeleteCourse,
}: CoursesViewProps) {
  const { b, n, localizeValue } = useLanguage();

  const [search, setSearch] = useState<string>('');
  const [departmentFilter, setDepartmentFilter] = useState<'All' | Department>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [deletingCourse, setDeletingCourse] = useState<Course | null>(null);

  const courseFields = useMemo<Array<FieldConfig<CourseFormValues>>>(
    () => [
      {
        key: 'code',
        label: b('Course Code', 'কোর্স কোড'),
        type: 'text',
        placeholder: b('e.g. MTH-412', 'যেমন: MTH-৪১২'),
      },
      {
        key: 'title',
        label: b('Course Title', 'কোর্সের শিরোনাম'),
        type: 'text',
        placeholder: b('e.g. Higher Mathematics XI-XII', 'যেমন: উচ্চতর গণিত (একাদশ–দ্বাদশ)'),
      },
      {
        key: 'credits',
        label: b('Credit Hours', 'ক্রেডিট ঘণ্টা'),
        type: 'number',
        min: 1,
        max: 6,
      },
      {
        key: 'department',
        label: b('Department', 'বিভাগ'),
        type: 'select',
        options: ['STEM', 'Humanities', 'Commerce', 'Arts', 'Athletics'],
      },
      {
        key: 'instructor',
        label: b('Lead Instructor', 'মূল শিক্ষক'),
        type: 'text',
        placeholder: b('e.g. Prof. Kamrul Islam', 'যেমন: অধ্যাপক কামরুল ইসলাম'),
      },
      {
        key: 'enrolledCount',
        label: b('Enrolled Students', 'ভর্তিকৃত শিক্ষার্থী'),
        type: 'number',
        min: 0,
        max: 120,
      },
    ],
    [b]
  );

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

  const hasFilters = search.trim().length > 0 || departmentFilter !== 'All';
  const resetFilters = (): void => {
    setSearch('');
    setDepartmentFilter('All');
  };

  const totalSeats = useMemo(
    () => courses.reduce((sum, c) => sum + c.enrolledCount, 0),
    [courses]
  );
  const stemCount = useMemo(
    () => courses.filter((c) => c.department === 'STEM').length,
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
        title={b('Course Catalog', 'কোর্স ও পাঠ্যক্রম তালিকা')}
        subtitle={b(
          'Manage curriculum offerings, department credits, and enrolled student seats',
          'পাঠ্যক্রম, বিভাগীয় ক্রেডিট এবং শ্রেণিভিত্তিক আসন সংখ্যা ব্যবস্থাপনা করুন'
        )}
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingCourse(null);
              setFormOpen(true);
            }}
            className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{b('Add Course', 'নতুন কোর্স')}</span>
          </button>
        }
      />

      <NeuralKpiGrid totalNeurons={3}>
        <StatCard
          neuronNumber={1}
          label={b('Active Courses', 'সক্রিয় কোর্স')}
          value={courses.length}
          line1={b('Curriculum catalog', 'পাঠ্যক্রম তালিকা')}
          line2={b('Show all courses', 'সকল কোর্স দেখুন')}
          icon={BookOpen}
          tone="teal"
          active={departmentFilter === 'All'}
          onClick={() => setDepartmentFilter('All')}
        />
        <StatCard
          neuronNumber={2}
          label={b('Total Enrolled Seats', 'মোট ভর্তিকৃত আসন')}
          value={totalSeats}
          line1={b('Allocated capacity', 'বরাদ্দকৃত আসন')}
          line2={b('Across active sections', 'সকল সক্রিয় শাখায়')}
          icon={Users}
          tone="violet"
        />
        <StatCard
          neuronNumber={3}
          label={b('STEM Catalog', 'বিজ্ঞান ও প্রযুক্তি কোর্স')}
          value={stemCount}
          line1={b('STEM coursework', 'বিজ্ঞান পাঠ্যসূচি')}
          line2={b('Click to filter STEM', 'বিজ্ঞান বিভাগ দেখতে ক্লিক করুন')}
          caption={b('Click to filter STEM', 'বিজ্ঞান বিভাগ')}
          icon={GraduationCap}
          tone="gold"
          active={departmentFilter === 'STEM'}
          onClick={() => setDepartmentFilter((prev) => (prev === 'STEM' ? 'All' : 'STEM'))}
        />
      </NeuralKpiGrid>

      <Card>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={b(
                'Search course code, title, or instructor...',
                'কোর্স কোড, নাম বা শিক্ষক খুঁজুন...'
              )}
              aria-label={b('Search courses', 'কোর্স অনুসন্ধান')}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-base sm:text-[14px]"
            />
          </div>

          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value as 'All' | Department)}
            aria-label={b('Filter courses by department', 'বিভাগ অনুযায়ী কোর্স ছাঁকুন')}
            className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full sm:w-auto rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
          >
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept === 'All' ? b('All Departments', 'সকল বিভাগ') : localizeValue(dept)}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            {b(
              `Showing ${filteredCourses.length} of ${courses.length} courses`,
              `${n(courses.length)}টির মধ্যে ${n(filteredCourses.length)}টি কোর্স প্রদর্শিত`
            )}
          </span>
          {hasFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-[40px] items-center gap-1 font-medium text-[var(--accent-text)] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{b('Reset filters', 'ফিল্টার মুছুন')}</span>
            </button>
          ) : null}
        </div>
      </Card>

      {filteredCourses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={b('No courses found', 'কোনো কোর্স পাওয়া যায়নি')}
          message={b(
            'Adjust your department filter or add a new curriculum offering.',
            'বিভাগীয় ফিল্টার পরিবর্তন করুন অথবা নতুন কোর্স যুক্ত করুন।'
          )}
          action={
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setDepartmentFilter('All');
              }}
              className="min-h-[48px] sm:min-h-[38px] rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[14px] font-medium text-[var(--text)]"
            >
              {b('Reset Filters', 'ফিল্টার মুছুন')}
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
                    <span>{b(`${course.credits} cr`, `${n(course.credits)} ক্রেডিট`)}</span>
                    <span>·</span>
                    <span>{b(`${course.enrolledCount} seats`, `${n(course.enrolledCount)} আসন`)}</span>
                  </div>
                  <TableRowActions
                    compact
                    entityLabel={localizeValue(course.title)}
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
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] text-[var(--accent-text)]">
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-[12px] font-semibold text-[var(--accent-text)] tabular-nums">
                    {n(course.code)}
                  </span>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${DEPT_BADGE[course.department]}`}
                >
                  {localizeValue(course.department)}
                </span>
              </div>

              <h3 className="m-0 text-[16px] font-semibold text-[var(--text)] wrap-anywhere">
                {localizeValue(course.title)}
              </h3>
              <p className="m-0 text-[12px] text-[var(--text-muted)] wrap-anywhere">
                {b('Instructor', 'শিক্ষক')}: {localizeValue(course.instructor)}
              </p>
            </Card>
          ))}
        </CardGrid>
      )}

      <EntityFormModal<CourseFormValues>
        open={formOpen}
        title={editingCourse ? b('Edit Course', 'কোর্স সম্পাদনা') : b('Add Course', 'নতুন কোর্স')}
        subtitle={b('Curriculum catalog and credit hours', 'পাঠ্যক্রম ও ক্রেডিট ঘণ্টা')}
        submitLabel={editingCourse ? b('Save Course', 'সংরক্ষণ করুন') : b('Create Course', 'কোর্স তৈরি করুন')}
        fields={courseFields}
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
        entityType={b('Course', 'কোর্স')}
        itemLabel={
          deletingCourse
            ? `${n(deletingCourse.code)} · ${localizeValue(deletingCourse.title)}`
            : ''
        }
        onClose={() => setDeletingCourse(null)}
        onConfirm={() => {
          if (deletingCourse) {
            onDeleteCourse(deletingCourse.id, localizeValue(deletingCourse.title));
          }
        }}
      />
    </PageLayout>
  );
}
