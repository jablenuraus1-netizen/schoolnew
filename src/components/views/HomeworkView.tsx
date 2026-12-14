import { useMemo, useState } from 'react';
import { BookOpenCheck, CheckCircle2, ClipboardList, Plus, RotateCcw, Search } from 'lucide-react';
import { PageLayout } from '../../layouts/PageLayout';
import type { HomeworkStatus, HomeworkTask } from '../../types/school';
import { Card } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { StatCard } from '../StatCard';
import { Table } from '../Table';
import type { TableColumn } from '../Table';
import { TableRowActions } from '../TableActionButtons';

export interface HomeworkViewProps {
  tasks: HomeworkTask[];
  onAddTask: (task: HomeworkTask) => void;
  onUpdateTask: (task: HomeworkTask) => void;
  onDeleteTask: (id: string, title: string) => void;
}

type HomeworkFormValues = {
  title: string;
  subject: string;
  gradeLevel: string;
  dueDate: string;
  assignedBy: string;
  status: HomeworkStatus;
  description: string;
};

const HOMEWORK_FIELDS: Array<FieldConfig<HomeworkFormValues>> = [
  { key: 'title', label: 'Assignment Title', type: 'text', placeholder: 'e.g. Problem Set 12' },
  { key: 'subject', label: 'Subject', type: 'text', placeholder: 'e.g. AP Calculus BC' },
  { key: 'gradeLevel', label: 'Grade Level', type: 'text', placeholder: 'e.g. Grades 11-12' },
  { key: 'dueDate', label: 'Due Date', type: 'date' },
  { key: 'assignedBy', label: 'Assigned By', type: 'text', placeholder: 'e.g. Dr. Elena Rostova' },
  {
    key: 'status',
    label: 'Workflow Status',
    type: 'select',
    options: ['Open', 'Graded', 'Closed'],
  },
  {
    key: 'description',
    label: 'Instructions',
    type: 'textarea',
    placeholder: 'Deliverables, page numbers, or rubric notes...',
  },
];

const EMPTY_FORM: HomeworkFormValues = {
  title: '',
  subject: '',
  gradeLevel: 'Grade 10',
  dueDate: '2026-12-19',
  assignedBy: '',
  status: 'Open',
  description: '',
};

const STATUS_FILTERS: Array<'All' | HomeworkStatus> = ['All', 'Open', 'Graded', 'Closed'];

const STATUS_BADGE: Record<HomeworkStatus, string> = {
  Open: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 ring-1 ring-sky-500/30',
  Graded: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  Closed: 'bg-slate-500/15 text-[var(--text-muted)] ring-1 ring-slate-400/30',
};

export function HomeworkView({
  tasks,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
}: HomeworkViewProps) {
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'All' | HomeworkStatus>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingTask, setEditingTask] = useState<HomeworkTask | null>(null);
  const [deletingTask, setDeletingTask] = useState<HomeworkTask | null>(null);

  const counts = useMemo(
    () => ({
      total: tasks.length,
      open: tasks.filter((t) => t.status === 'Open').length,
      graded: tasks.filter((t) => t.status === 'Graded').length,
    }),
    [tasks]
  );

  const hasFilters = search.trim().length > 0 || statusFilter !== 'All';
  const resetFilters = (): void => {
    setSearch('');
    setStatusFilter('All');
  };

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((task) => {
      const matchesStatus = statusFilter === 'All' || task.status === statusFilter;
      const matchesSearch =
        q.length === 0 ||
        task.title.toLowerCase().includes(q) ||
        task.subject.toLowerCase().includes(q) ||
        task.assignedBy.toLowerCase().includes(q) ||
        task.gradeLevel.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [tasks, search, statusFilter]);

  const initialValues: HomeworkFormValues = editingTask
    ? {
        title: editingTask.title,
        subject: editingTask.subject,
        gradeLevel: editingTask.gradeLevel,
        dueDate: editingTask.dueDate,
        assignedBy: editingTask.assignedBy,
        status: editingTask.status,
        description: editingTask.description,
      }
    : EMPTY_FORM;

  const columns: Array<TableColumn<HomeworkTask>> = [
    {
      key: 'assignment',
      header: 'Assignment',
      minWidth: '220px',
      wrap: true,
      sortable: true,
      sortValue: (task) => task.title,
      render: (task) => (
        <div>
          <p className="m-0 font-semibold text-[var(--text)] wrap-anywhere">{task.title}</p>
          <p className="m-0 mt-0.5 text-[12px] text-[var(--text-muted)] wrap-anywhere">{task.description}</p>
        </div>
      ),
    },
    {
      key: 'subject',
      header: 'Subject & Grade',
      minWidth: '150px',
      sortable: true,
      sortValue: (task) => task.subject,
      render: (task) => (
        <div>
          <p className="m-0 font-mono text-[12px] font-semibold text-[var(--accent-text)]">{task.subject}</p>
          <p className="m-0 text-[12px] text-[var(--text-muted)]">{task.gradeLevel}</p>
        </div>
      ),
    },
    {
      key: 'assignedBy',
      header: 'Assigned By',
      sortable: true,
      sortValue: (task) => task.assignedBy,
      render: (task) => <span className="text-[var(--text-muted)] wrap-anywhere">{task.assignedBy}</span>,
    },
    {
      key: 'dueDate',
      header: 'Due Date',
      sortable: true,
      sortValue: (task) => task.dueDate,
      render: (task) => (
        <span className="font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
          {task.dueDate}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      align: 'right',
      sortable: true,
      sortValue: (task) => task.status,
      render: (task) => (
        <span
          className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[task.status]}`}
        >
          {task.status}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (task) => (
        <TableRowActions
          compact
          entityLabel={task.title}
          onEdit={() => {
            setEditingTask(task);
            setFormOpen(true);
          }}
          onDelete={() => setDeletingTask(task)}
        />
      ),
    },
  ];

  return (
    <PageLayout>
      <PageHeader
        title="Homework & Assignments"
        subtitle="Publish coursework tasks, track due dates, and oversee grading workflows"
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingTask(null);
              setFormOpen(true);
            }}
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Post Assignment</span>
          </button>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Tasks"
          value={counts.total}
          icon={ClipboardList}
          tone="accent"
          active={statusFilter === 'All'}
          onClick={() => setStatusFilter('All')}
        />
        <StatCard
          label="Open Deliverables"
          value={counts.open}
          icon={BookOpenCheck}
          tone="warning"
          active={statusFilter === 'Open'}
          onClick={() => setStatusFilter((prev) => (prev === 'Open' ? 'All' : 'Open'))}
        />
        <StatCard
          label="Graded"
          value={counts.graded}
          icon={CheckCircle2}
          tone="success"
          active={statusFilter === 'Graded'}
          onClick={() => setStatusFilter((prev) => (prev === 'Graded' ? 'All' : 'Graded'))}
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
              placeholder="Search assignment, subject, grade, or faculty..."
              aria-label="Search homework assignments"
              className="theme-input h-10 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-[14px]"
            />
          </div>

          <select
            id="homework-status-filter"
            aria-label="Filter homework by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | HomeworkStatus)}
            className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
          >
            {STATUS_FILTERS.map((st) => (
              <option key={st} value={st}>
                {st === 'All' ? 'All Assignments' : st}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            Showing {filteredTasks.length} of {tasks.length} assignments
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
        data={filteredTasks}
        columns={columns}
        getRowKey={(task) => task.id}
        emptyTitle="No homework tasks found"
        emptyMessage="Adjust filters or publish a new daily assignment for students."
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
        mobileTitle={(task) => task.title}
        mobileBadge={(task) => (
          <span
            className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[task.status]}`}
          >
            {task.status}
          </span>
        )}
      />

      <EntityFormModal<HomeworkFormValues>
        open={formOpen}
        title={editingTask ? 'Edit Assignment' : 'Post Daily Assignment'}
        subtitle="LMS homework task and submission deadline"
        submitLabel={editingTask ? 'Save Assignment' : 'Create Assignment'}
        fields={HOMEWORK_FIELDS}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingTask(null);
        }}
        onSubmit={(values) => {
          if (editingTask) {
            onUpdateTask({
              ...editingTask,
              title: values.title.trim(),
              subject: values.subject.trim(),
              gradeLevel: values.gradeLevel.trim(),
              dueDate: values.dueDate,
              assignedBy: values.assignedBy.trim(),
              status: values.status,
              description: values.description.trim(),
            });
          } else {
            onAddTask({
              id: `hw-${Date.now()}`,
              title: values.title.trim(),
              subject: values.subject.trim(),
              gradeLevel: values.gradeLevel.trim(),
              dueDate: values.dueDate,
              assignedBy: values.assignedBy.trim(),
              status: values.status,
              description: values.description.trim(),
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingTask !== null}
        entityType="Assignment"
        itemLabel={deletingTask ? deletingTask.title : ''}
        onClose={() => setDeletingTask(null)}
        onConfirm={() => {
          if (deletingTask) {
            onDeleteTask(deletingTask.id, deletingTask.title);
          }
        }}
      />
    </PageLayout>
  );
}
