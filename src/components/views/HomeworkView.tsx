import { useMemo, useState } from 'react';
import { Calendar, ClipboardList, Edit2, Plus, Search, Trash2 } from 'lucide-react';
import type { HomeworkStatus, HomeworkTask } from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';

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
            <div
              role="group"
              aria-label="Filter homework by status"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-1"
            >
              {STATUS_FILTERS.map((st) => {
                const active = statusFilter === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    aria-pressed={active}
                    className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none ${
                      active
                        ? 'theme-segment-active'
                        : 'text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]'
                    }`}
                  >
                    {st}
                  </button>
                );
              })}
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
          <div className="hidden md:block overflow-x-auto rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)]">
            <table className="w-full text-left text-sm text-[var(--theme-text-muted)]">
              <thead className="border-b border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-xs uppercase tracking-wider text-[var(--theme-text-subtle)]">
                <tr>
                  <th scope="col" className="px-5 py-3.5">Assignment</th>
                  <th scope="col" className="px-4 py-3.5">Subject</th>
                  <th scope="col" className="px-4 py-3.5">Grade</th>
                  <th scope="col" className="px-4 py-3.5">Assigned By</th>
                  <th scope="col" className="px-4 py-3.5">Due Date</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Status</th>
                  <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTasks.map((task, index) => (
                  <tr
                    key={task.id}
                    style={{ animationDelay: `${index * 30}ms` }}
                    className="group border-b border-[var(--theme-border)] transition-colors duration-200 hover:bg-[var(--theme-surface-hover)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none"
                  >
                    <td className="max-w-xs px-5 py-3.5">
                      <p className="truncate font-medium text-[var(--theme-text)]">{task.title}</p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-[var(--theme-text-subtle)]">
                        {task.description}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[var(--theme-primary-text)]">{task.subject}</td>
                    <td className="px-4 py-3.5 text-[var(--theme-text-muted)]">{task.gradeLevel}</td>
                    <td className="px-4 py-3.5 text-[var(--theme-text-muted)]">{task.assignedBy}</td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[var(--theme-text-muted)] tabular-nums">
                      {task.dueDate}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <span
                        className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[task.status]}`}
                      >
                        {task.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 motion-reduce:transition-none">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingTask(task);
                            setFormOpen(true);
                          }}
                          aria-label={`Edit ${task.title}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--theme-text-subtle)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)]"
                        >
                          <Edit2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingTask(task)}
                          aria-label={`Delete ${task.title}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--theme-text-subtle)] transition-colors hover:bg-rose-500/15 hover:text-rose-700 dark:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 md:hidden">
            {filteredTasks.map((task, index) => (
              <div
                key={task.id}
                style={{ animationDelay: `${index * 30}ms` }}
                className="flex flex-col gap-2 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 shadow-lg animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100"
              >
                <div className="flex items-start justify-between gap-2 pb-1">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[rgba(var(--theme-primary-rgb),0.14)] text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)]">
                      <ClipboardList className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-semibold text-[var(--theme-text)]">
                        {task.title}
                      </p>
                      <p className="truncate font-mono text-xs text-[var(--theme-primary-text)]">{task.subject}</p>
                    </div>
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

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="shrink-0 text-[var(--theme-text-subtle)]">Grade</span>
                  <span className="min-w-0 truncate font-medium text-[var(--theme-text)]">{task.gradeLevel}</span>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="shrink-0 text-[var(--theme-text-subtle)]">Assigned By</span>
                  <span className="min-w-0 truncate font-medium text-[var(--theme-text)]">{task.assignedBy}</span>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="shrink-0 text-[var(--theme-text-subtle)]">Due Date</span>
                  <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[var(--theme-primary-text)] tabular-nums">
                    <Calendar className="h-3.5 w-3.5 text-[var(--theme-text-subtle)]" aria-hidden="true" />
                    <span>{task.dueDate}</span>
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-end gap-2 border-t border-[var(--theme-border)] pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTask(task);
                      setFormOpen(true);
                    }}
                    aria-label={`Edit ${task.title}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-[rgba(var(--theme-primary-rgb),0.15)] px-2.5 py-1.5 text-xs font-medium text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)] hover:bg-[rgba(var(--theme-primary-rgb),0.24)]"
                  >
                    <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingTask(task)}
                    aria-label={`Delete ${task.title}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2.5 py-1.5 text-xs font-medium text-rose-700 dark:text-rose-300 ring-1 ring-rose-600/25 dark:ring-rose-500/30 hover:bg-rose-500/25"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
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
