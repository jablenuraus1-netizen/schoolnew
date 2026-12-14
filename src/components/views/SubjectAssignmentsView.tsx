import { useMemo, useState } from 'react';
import { BookOpen, Link, MapPin, Plus, RotateCcw, Search, Users } from 'lucide-react';
import { PageLayout } from '../../layouts/PageLayout';
import type { Department, FacultyMember, SubjectAssignment } from '../../types/school';
import { Card } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { StatCard } from '../StatCard';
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
  'Grades 6–8',
  'Grades 9–12',
  'Grades 11–12',
];

const DEPARTMENTS: Array<'All' | Department> = [
  'All',
  'STEM',
  'Humanities',
  'Arts',
  'Athletics',
  'Commerce',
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
    return names.length > 0 ? names : ['Dr. Elena Rostova', 'Marcus Vance', 'Claire Whitaker'];
  }, [faculty, editingAssignment]);

  const assignmentFields: Array<FieldConfig<AssignmentFormValues>> = useMemo(
    () => [
      { key: 'teacherName', label: 'Faculty Instructor', type: 'select', options: teacherOptions },
      { key: 'subject', label: 'Assigned Subject', type: 'text', placeholder: 'e.g. AP Calculus BC' },
      { key: 'gradeLevel', label: 'Grade Level', type: 'select', options: GRADE_LEVEL_OPTIONS },
      { key: 'room', label: 'Classroom / Lab', type: 'text', placeholder: 'e.g. Room B-204' },
      {
        key: 'department',
        label: 'Department',
        type: 'select',
        options: ['STEM', 'Humanities', 'Arts', 'Athletics'],
      },
    ],
    [teacherOptions]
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
            teacherName: teacherOptions[0] ?? 'Dr. Elena Rostova',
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
      header: 'Instructor',
      minWidth: '180px',
      sortable: true,
      sortValue: (item) => item.teacherName,
      render: (item) => (
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] text-[var(--accent-text)]">
            <Link className="h-4 w-4" aria-hidden="true" />
          </div>
          <span className="font-medium text-[var(--text)] wrap-anywhere">{item.teacherName}</span>
        </div>
      ),
    },
    {
      key: 'subject',
      header: 'Subject & Grade',
      minWidth: '180px',
      sortable: true,
      sortValue: (item) => item.subject,
      render: (item) => (
        <div>
          <p className="m-0 font-semibold text-[var(--text)] wrap-anywhere">{item.subject}</p>
          <p className="m-0 font-mono text-[12px] text-[var(--accent-text)] tabular-nums">{item.gradeLevel}</p>
        </div>
      ),
    },
    {
      key: 'room',
      header: 'Room',
      sortable: true,
      sortValue: (item) => item.room,
      render: (item) => (
        <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{item.room}</span>
        </span>
      ),
    },
    {
      key: 'department',
      header: 'Department',
      align: 'right',
      sortable: true,
      sortValue: (item) => item.department,
      render: (item) => (
        <span
          className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${DEPT_BADGE[item.department]}`}
        >
          {item.department}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (item) => (
        <TableRowActions
          compact
          entityLabel={item.subject}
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
        title="Subject Assignments"
        subtitle="Link faculty instructors to courses, grade levels, and classroom laboratories"
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingAssignment(null);
              setFormOpen(true);
            }}
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Assign Subject</span>
          </button>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Assignments"
          value={metrics.total}
          icon={BookOpen}
          tone="accent"
          active={departmentFilter === 'All'}
          onClick={() => setDepartmentFilter('All')}
        />
        <StatCard
          label="Assigned Instructors"
          value={metrics.uniqueTeachers}
          icon={Users}
          tone="success"
        />
        <StatCard
          label="STEM Offerings"
          value={metrics.stemCount}
          caption="Click to filter STEM"
          icon={Link}
          tone="accent"
          active={departmentFilter === 'STEM'}
          onClick={() => setDepartmentFilter((prev) => (prev === 'STEM' ? 'All' : 'STEM'))}
        />
      </section>

      <Card>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search teacher, subject, grade level, or room..."
              aria-label="Search subject assignments"
              className="theme-input h-10 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-[14px]"
            />
          </div>

          <select
            aria-label="Filter assignments by department"
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value as 'All' | Department)}
            className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
          >
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept === 'All' ? 'All Departments' : dept}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            Showing {filteredAssignments.length} of {assignments.length} assignments
          </span>
          {hasFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 font-medium text-[var(--accent-text)] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          ) : null}
        </div>
      </Card>

      <Table
        data={filteredAssignments}
        columns={columns}
        getRowKey={(item) => item.id}
        emptyTitle="No assignments found"
        emptyMessage="Adjust your filter or link a faculty member to a subject and classroom."
        emptyAction={
          hasFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[13px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
            >
              Reset Filters
            </button>
          ) : undefined
        }
        mobileTitle={(item) => item.subject}
        mobileBadge={(item) => (
          <span
            className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${DEPT_BADGE[item.department]}`}
          >
            {item.department}
          </span>
        )}
      />

      <EntityFormModal<AssignmentFormValues>
        open={formOpen}
        title={editingAssignment ? 'Edit Subject Assignment' : 'New Subject Assignment'}
        subtitle="Link a faculty instructor to a subject, grade band, and classroom"
        submitLabel={editingAssignment ? 'Save Assignment' : 'Assign Subject'}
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
        entityType="Subject Assignment"
        itemLabel={
          deletingAssignment ? `${deletingAssignment.subject} (${deletingAssignment.teacherName})` : ''
        }
        onClose={() => setDeletingAssignment(null)}
        onConfirm={() => {
          if (deletingAssignment) {
            onDeleteAssignment(
              deletingAssignment.id,
              `${deletingAssignment.subject} · ${deletingAssignment.teacherName}`
            );
          }
        }}
      />
    </PageLayout>
  );
}
