import { useMemo, useState } from 'react';
import { BookOpen, Link, MapPin, Plus, RotateCcw, Search, Users } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { PageLayout } from '../../layouts/PageLayout';
import type { Department, FacultyMember, SubjectAssignment } from '../../types/school';
import { Card } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { NeuralKpiGrid, StatCard } from '../StatCard';
import { Table } from '../Table';
import type { TableColumn } from '../Table';
import { TableRowActions } from '../TableActionButtons';

export interface SubjectAssignmentsViewProps {
  assignments: SubjectAssignment[];
  faculty: FacultyMember[];
  onAddAssignment: (assignment: SubjectAssignment) => void;
  onUpdateAssignment: (assignment: SubjectAssignment) => void;
  onDeleteAssignment: (id: string, label: string) => void;
}

type AssignmentFormValues = {
  teacherName: string;
  subject: string;
  gradeLevel: string;
  room: string;
  department: Department;
};

const GRADE_LEVEL_OPTIONS: string[] = [
  'Grade 6',
  'Grade 7',
  'Grade 8',
  'Grade 9',
  'Grade 10',
  'Grade 11',
  'Grade 12',
  'Grades 6-8',
  'Grades 9-12',
];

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

export function SubjectAssignmentsView({
  assignments,
  faculty,
  onAddAssignment,
  onUpdateAssignment,
  onDeleteAssignment,
}: SubjectAssignmentsViewProps) {
  const { b, n, localizeValue } = useLanguage();

  const [search, setSearch] = useState<string>('');
  const [departmentFilter, setDepartmentFilter] = useState<'All' | Department>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingAssignment, setEditingAssignment] = useState<SubjectAssignment | null>(null);
  const [deletingAssignment, setDeletingAssignment] = useState<SubjectAssignment | null>(null);

  const teacherOptions = useMemo(() => {
    const names = Array.from(new Set(faculty.map((member) => member.name)));
    if (editingAssignment && !names.includes(editingAssignment.teacherName)) {
      names.unshift(editingAssignment.teacherName);
    }
    return names.length > 0 ? names : ['Dr. Anisur Rahman', 'Prof. Kamrul Islam', 'Farhana Sultana'];
  }, [faculty, editingAssignment]);

  const assignmentFields: Array<FieldConfig<AssignmentFormValues>> = useMemo(
    () => [
      {
        key: 'teacherName',
        label: b('Faculty Instructor', 'দায়িত্বপ্রাপ্ত শিক্ষক'),
        type: 'select',
        options: teacherOptions,
      },
      {
        key: 'subject',
        label: b('Assigned Subject', 'নির্ধারিত বিষয়'),
        type: 'text',
        placeholder: b('e.g. Higher Mathematics', 'যেমন: উচ্চতর গণিত'),
      },
      {
        key: 'gradeLevel',
        label: b('Grade Level', 'শ্রেণি স্তর'),
        type: 'select',
        options: GRADE_LEVEL_OPTIONS,
      },
      {
        key: 'room',
        label: b('Classroom / Lab', 'শ্রেণিকক্ষ / গবেষণাগার'),
        type: 'text',
        placeholder: b('e.g. Room B-204', 'যেমন: কক্ষ খ-২০৪'),
      },
      {
        key: 'department',
        label: b('Department', 'বিভাগ'),
        type: 'select',
        options: ['STEM', 'Humanities', 'Commerce', 'Arts', 'Athletics'],
      },
    ],
    [teacherOptions, b]
  );

  const metrics = useMemo(() => {
    const uniqueTeachers = new Set(assignments.map((a) => a.teacherName)).size;
    const stemCount = assignments.filter((a) => a.department === 'STEM').length;
    return { total: assignments.length, uniqueTeachers, stemCount };
  }, [assignments]);

  const hasFilters = search.trim().length > 0 || departmentFilter !== 'All';
  const resetFilters = (): void => {
    setSearch('');
    setDepartmentFilter('All');
  };

  const filteredAssignments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assignments.filter((item) => {
      const matchesDept = departmentFilter === 'All' || item.department === departmentFilter;
      const matchesSearch =
        q.length === 0 ||
        item.teacherName.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.gradeLevel.toLowerCase().includes(q) ||
        item.room.toLowerCase().includes(q);
      return matchesDept && matchesSearch;
    });
  }, [assignments, search, departmentFilter]);

  const initialValues: AssignmentFormValues = useMemo(
    () =>
      editingAssignment
        ? {
            teacherName: editingAssignment.teacherName,
            subject: editingAssignment.subject,
            gradeLevel: editingAssignment.gradeLevel,
            room: editingAssignment.room,
            department: editingAssignment.department,
          }
        : {
            teacherName: teacherOptions[0] ?? 'Dr. Anisur Rahman',
            subject: '',
            gradeLevel: 'Grade 10',
            room: '',
            department: 'STEM',
          },
    [editingAssignment, teacherOptions]
  );

  const columns: Array<TableColumn<SubjectAssignment>> = [
    {
      key: 'teacher',
      header: b('Instructor', 'শিক্ষক'),
      minWidth: '180px',
      sortable: true,
      sortValue: (item) => item.teacherName,
      render: (item) => (
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] text-[var(--accent-text)]">
            <Link className="h-4 w-4" aria-hidden="true" />
          </div>
          <span className="font-medium text-[var(--text)] wrap-anywhere">
            {localizeValue(item.teacherName)}
          </span>
        </div>
      ),
    },
    {
      key: 'subject',
      header: b('Subject & Grade', 'বিষয় ও শ্রেণি'),
      minWidth: '180px',
      sortable: true,
      sortValue: (item) => item.subject,
      render: (item) => (
        <div>
          <p className="m-0 font-semibold text-[var(--text)] wrap-anywhere">
            {localizeValue(item.subject)}
          </p>
          <p className="m-0 font-mono text-[12px] text-[var(--accent-text)] tabular-nums">
            {localizeValue(item.gradeLevel)}
          </p>
        </div>
      ),
    },
    {
      key: 'room',
      header: b('Room', 'কক্ষ'),
      sortable: true,
      sortValue: (item) => item.room,
      render: (item) => (
        <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{localizeValue(item.room)}</span>
        </span>
      ),
    },
    {
      key: 'department',
      header: b('Department', 'বিভাগ'),
      align: 'right',
      sortable: true,
      sortValue: (item) => item.department,
      render: (item) => (
        <span
          className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${DEPT_BADGE[item.department]}`}
        >
          {localizeValue(item.department)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: b('Actions', 'কার্যক্রম'),
      align: 'right',
      render: (item) => (
        <TableRowActions
          compact
          entityLabel={localizeValue(item.subject)}
          onEdit={() => {
            setEditingAssignment(item);
            setFormOpen(true);
          }}
          onDelete={() => setDeletingAssignment(item)}
        />
      ),
    },
  ];

  return (
    <PageLayout>
      <PageHeader
        title={b('Subject Assignments', 'বিষয় বণ্টন')}
        subtitle={b(
          'Link faculty instructors to courses, grade levels, and classroom laboratories',
          'শিক্ষকদের সাথে কোর্স, শ্রেণি এবং শ্রেণিকক্ষ ও গবেষণাগার সংযুক্ত করুন'
        )}
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingAssignment(null);
              setFormOpen(true);
            }}
            className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{b('Assign Subject', 'বিষয় বণ্টন করুন')}</span>
          </button>
        }
      />

      <NeuralKpiGrid totalNeurons={3}>
        <StatCard
          neuronNumber={1}
          label={b('Total Assignments', 'মোট বিষয় বণ্টন')}
          value={metrics.total}
          line1={b('Mapped subjects', 'নির্ধারিত বিষয়সমূহ')}
          line2={b('Show all assignments', 'সকল বণ্টন দেখুন')}
          icon={BookOpen}
          tone="teal"
          active={departmentFilter === 'All'}
          onClick={() => setDepartmentFilter('All')}
        />
        <StatCard
          neuronNumber={2}
          label={b('Assigned Instructors', 'নিয়োজিত শিক্ষক')}
          value={metrics.uniqueTeachers}
          line1={b('Faculty leads', 'বিষয় শিক্ষকবৃন্দ')}
          line2={b('Active room allocations', 'সক্রিয় কক্ষ বরাদ্দ')}
          icon={Users}
          tone="violet"
        />
        <StatCard
          neuronNumber={3}
          label={b('STEM Offerings', 'বিজ্ঞান ও প্রযুক্তি বিষয়')}
          value={metrics.stemCount}
          line1={b('STEM curriculum', 'বিজ্ঞান পাঠ্যক্রম')}
          line2={b('Click to filter STEM', 'বিজ্ঞান বিভাগ দেখতে ক্লিক করুন')}
          caption={b('Click to filter STEM', 'বিজ্ঞান বিভাগ')}
          icon={Link}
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
                'Search teacher, subject, grade level, or room...',
                'শিক্ষক, বিষয়, শ্রেণি বা কক্ষ খুঁজুন...'
              )}
              aria-label={b('Search subject assignments', 'বিষয় বণ্টন অনুসন্ধান')}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-base sm:text-[14px]"
            />
          </div>

          <select
            aria-label={b('Filter assignments by department', 'বিভাগ অনুযায়ী বিষয় বণ্টন ছাঁকুন')}
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value as 'All' | Department)}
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
              `Showing ${filteredAssignments.length} of ${assignments.length} assignments`,
              `${n(assignments.length)}টির মধ্যে ${n(filteredAssignments.length)}টি বণ্টন প্রদর্শিত`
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

      <Table
        data={filteredAssignments}
        columns={columns}
        getRowKey={(item) => item.id}
        emptyTitle={b('No assignments found', 'কোনো বিষয় বণ্টন পাওয়া যায়নি')}
        emptyMessage={b(
          'Adjust your filter or link a faculty member to a subject and classroom.',
          'ফিল্টার পরিবর্তন করুন অথবা একজন শিক্ষককে বিষয় ও কক্ষে যুক্ত করুন।'
        )}
        emptyAction={
          hasFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[48px] sm:min-h-[38px] rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[13px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
            >
              {b('Reset Filters', 'ফিল্টার মুছুন')}
            </button>
          ) : undefined
        }
        mobileTitle={(item) => localizeValue(item.subject)}
        mobileBadge={(item) => (
          <span
            className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${DEPT_BADGE[item.department]}`}
          >
            {localizeValue(item.department)}
          </span>
        )}
      />

      <EntityFormModal<AssignmentFormValues>
        open={formOpen}
        title={
          editingAssignment
            ? b('Edit Subject Assignment', 'বিষয় বণ্টন সম্পাদনা')
            : b('New Subject Assignment', 'নতুন বিষয় বণ্টন')
        }
        subtitle={b(
          'Link a faculty instructor to a subject, grade band, and classroom',
          'শিক্ষক, বিষয়, শ্রেণি এবং শ্রেণিকক্ষ নির্ধারণ করুন'
        )}
        submitLabel={
          editingAssignment ? b('Save Assignment', 'বণ্টন সংরক্ষণ') : b('Assign Subject', 'বিষয় বণ্টন করুন')
        }
        fields={assignmentFields}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingAssignment(null);
        }}
        onSubmit={(values) => {
          if (editingAssignment) {
            onUpdateAssignment({
              ...editingAssignment,
              teacherName: values.teacherName.trim(),
              subject: values.subject.trim(),
              gradeLevel: values.gradeLevel.trim(),
              room: values.room.trim(),
              department: values.department,
            });
          } else {
            onAddAssignment({
              id: `asg-${Date.now()}`,
              teacherName: values.teacherName.trim(),
              subject: values.subject.trim(),
              gradeLevel: values.gradeLevel.trim(),
              room: values.room.trim(),
              department: values.department,
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingAssignment !== null}
        entityType={b('Subject Assignment', 'বিষয় বণ্টন')}
        itemLabel={
          deletingAssignment
            ? `${localizeValue(deletingAssignment.subject)} (${localizeValue(deletingAssignment.teacherName)})`
            : ''
        }
        onClose={() => setDeletingAssignment(null)}
        onConfirm={() => {
          if (deletingAssignment) {
            onDeleteAssignment(
              deletingAssignment.id,
              `${localizeValue(deletingAssignment.subject)} · ${localizeValue(deletingAssignment.teacherName)}`
            );
          }
        }}
      />
    </PageLayout>
  );
}
