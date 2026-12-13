import { useMemo, useState } from 'react';
import { Calendar, Plus, Search } from 'lucide-react';
import type { HomeworkStatus, HomeworkTask } from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';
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
  Open: 'bg-[rgba(var(--theme-primary-rgb),0.14)] text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)]',
  Graded: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-400/30',
  Closed: 'bg-slate-500/15 text-[var(--theme-text-muted)] ring-1 ring-slate-400/30',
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

  return (
    <div className="space-y-5">
      <section className="card-enter rounded-2xl theme-glass-panel p-4 sm:p-5 motion-reduce:animate-none">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--theme-text-subtle)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search assignment, subject, grade, or faculty..."
              aria-label="Search homework assignments"
              className="h-11 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] pl-10 pr-4 text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-text-subtle)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <label htmlFor="homework-status-filter" className="sr-only">
                Filter homework by status
              </label>
              <select
                id="homework-status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'All' | HomeworkStatus)}
                className="h-11 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3.5 text-sm text-[var(--theme-text-muted)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
              >
                {STATUS_FILTERS.map((st) => (
                  <option key={st} value={st}>
                    {st === 'All' ? 'All Assignments' : st}
                  </option>
                ))}
              </select>
            </div>

            <NeuronButton
              variant="cyan"
              size="sm"
              onClick={() => {
                setEditingTask(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Post Assignment</span>
            </NeuronButton>
          </div>
        </div>
      </section>

      {filteredTasks.length === 0 ? (
        <div className="animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 rounded-2xl theme-glass-panel p-10 text-center">
          <p className="font-display text-base font-semibold text-[var(--theme-text)]">No homework tasks found</p>
          <p className="mt-1 text-xs text-[var(--theme-text-subtle)]">
            Adjust filters or publish a new daily assignment for students.
          </p>
        </div>
      ) : (
        <>
          <div className="hidden md:block overflow-x-auto rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)]">
            <table className="w-full table-auto text-left text-sm text-[var(--theme-text-muted)]">
              <thead className="border-b border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-[11px] uppercase tracking-wider text-[var(--theme-text-subtle)]">
                <tr>
                  <th scope="col" className="px-4 py-3.5">Assignment</th>
                  <th scope="col" className="px-4 py-3.5">Subject &amp; Grade</th>
                  <th scope="col" className="px-4 py-3.5">Assigned By</th>
                  <th scope="col" className="px-4 py-3.5">Due Date</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Status</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTasks.map((task, index) => (
                  <tr
                    key={task.id}
                    style={{ animationDelay: `${index * 25}ms` }}
                    className="border-b border-[var(--theme-border)] last:border-b-0 transition-colors duration-200 hover:bg-[var(--theme-surface-hover)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none"
                  >
                    <td className="max-w-xs px-4 py-3">
                      <p className="truncate font-medium text-[var(--theme-text)]">{task.title}</p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-[var(--theme-text-subtle)]">
                        {task.description}
                      </p>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <p className="font-mono text-xs text-[var(--theme-primary-text)]">{task.subject}</p>
                      <p className="text-xs text-[var(--theme-text-subtle)]">{task.gradeLevel}</p>
                    </td>
                    <td className="px-4 py-3 text-[var(--theme-text-muted)]">{task.assignedBy}</td>
                    <td className="px-4 py-3 whitespace-nowrap font-mono text-xs text-[var(--theme-text-muted)] tabular-nums">
                      {task.dueDate}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span
                        className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[task.status]}`}
                      >
                        {task.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <TableRowActions
                        compact
                        entityLabel={task.title}
                        onEdit={() => {
                          setEditingTask(task);
                          setFormOpen(true);
                        }}
                        onDelete={() => setDeletingTask(task)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 md:hidden">
            {filteredTasks.map((task, index) => (
              <article
                key={task.id}
                style={{ animationDelay: `${index * 25}ms` }}
                className="flex flex-col gap-2.5 rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-semibold text-[var(--theme-text)]">
                      {task.title}
                    </p>
                    <p className="truncate font-mono text-xs text-[var(--theme-primary-text)]">
                      {task.subject} · {task.gradeLevel}
                    </p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[task.status]}`}
                  >
                    {task.status}
                  </span>
                </div>

                <p className="line-clamp-2 text-xs leading-relaxed text-[var(--theme-text-muted)]">
                  {task.description}
                </p>

                <div className="flex items-center justify-between gap-2 border-t border-[var(--theme-border)] pt-3 text-xs">
                  <span className="inline-flex items-center gap-1 font-mono text-[var(--theme-text-subtle)] tabular-nums">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Due {task.dueDate} · {task.assignedBy}</span>
                  </span>
                  <TableRowActions
                    entityLabel={task.title}
                    onEdit={() => {
                      setEditingTask(task);
                      setFormOpen(true);
                    }}
                    onDelete={() => setDeletingTask(task)}
                  />
                </div>
              </article>
            ))}
          </div>
        </>
      )}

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
    </div>
  );
}
