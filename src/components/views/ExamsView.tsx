import { useMemo, useState } from 'react';
import { Calendar, Edit2, Plus, Search, Trash2 } from 'lucide-react';
import type { Exam, ExamStatus } from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';

export interface ExamsViewProps {
  exams: Exam[];
  onAddExam: (exam: Exam) => void;
  onUpdateExam: (exam: Exam) => void;
  onDeleteExam: (id: string, name: string) => void;
}

type ExamFormValues = {
  name: string;
  date: string;
  subject: string;
  maxScore: number;
  room: string;
  status: ExamStatus;
};

const EXAM_FIELDS: Array<FieldConfig<ExamFormValues>> = [
  { key: 'name', label: 'Exam Name', type: 'text', placeholder: 'e.g. Spring Mid-Term Exam' },
  { key: 'date', label: 'Exam Date', type: 'date' },
  { key: 'subject', label: 'Subject', type: 'text', placeholder: 'e.g. AP Chemistry' },
  { key: 'maxScore', label: 'Maximum Score', type: 'number', min: 10, max: 500 },
  { key: 'room', label: 'Assessment Room', type: 'text', placeholder: 'e.g. Founders Hall A' },
  {
    key: 'status',
    label: 'Grading Status',
    type: 'select',
    options: ['Scheduled', 'Grading', 'Published'],
  },
];

const EMPTY_FORM: ExamFormValues = {
  name: '',
  date: '2026-12-20',
  subject: '',
  maxScore: 100,
  room: '',
  status: 'Scheduled',
};

const STATUS_BADGE: Record<ExamStatus, string> = {
  Scheduled: 'bg-[rgba(var(--theme-primary-rgb),0.14)] text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)]',
  Grading: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-400/30',
  Published: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-400/30',
};

export function ExamsView({
  exams,
  onAddExam,
  onUpdateExam,
  onDeleteExam,
}: ExamsViewProps) {
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'All' | ExamStatus>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [deletingExam, setDeletingExam] = useState<Exam | null>(null);

  const filteredExams = useMemo(() => {
    const q = search.trim().toLowerCase();
    return exams.filter((exam) => {
      const matchesStatus = statusFilter === 'All' || exam.status === statusFilter;
      const matchesSearch =
        q.length === 0 ||
        exam.name.toLowerCase().includes(q) ||
        exam.subject.toLowerCase().includes(q) ||
        exam.room.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [exams, search, statusFilter]);

  const initialValues: ExamFormValues = editingExam
    ? {
        name: editingExam.name,
        date: editingExam.date,
        subject: editingExam.subject,
        maxScore: editingExam.maxScore,
        room: editingExam.room,
        status: editingExam.status,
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
              placeholder="Search exam name, subject, or room..."
              aria-label="Search exams"
              className="h-11 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] pl-10 pr-4 text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-text-subtle)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filter exams by status"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-1"
            >
              {(['All', 'Scheduled', 'Grading', 'Published'] as const).map((status) => {
                const active = statusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    aria-pressed={active}
                    className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none ${
                      active
                        ? 'theme-segment-active'
                        : 'text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]'
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>

            <NeuronButton
              variant="cyan"
              size="sm"
              onClick={() => {
                setEditingExam(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add Exam</span>
            </NeuronButton>
          </div>
        </div>
      </section>

      <div className="hidden md:block overflow-x-auto rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)]">
        <table className="w-full text-left text-sm text-[var(--theme-text-muted)]">
          <thead className="border-b border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-xs uppercase tracking-wider text-[var(--theme-text-subtle)]">
            <tr>
              <th scope="col" className="px-5 py-3.5">Exam Name</th>
              <th scope="col" className="px-4 py-3.5">Subject</th>
              <th scope="col" className="px-4 py-3.5">Date</th>
              <th scope="col" className="px-4 py-3.5">Room</th>
              <th scope="col" className="px-4 py-3.5 text-right">Max Score</th>
              <th scope="col" className="px-4 py-3.5 text-right">Status</th>
              <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredExams.map((exam, index) => (
              <tr
                key={exam.id}
                style={{ animationDelay: `${index * 30}ms` }}
                className="group border-b border-[var(--theme-border)] transition-colors duration-200 hover:bg-[var(--theme-surface-hover)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none"
              >
                <td className="px-5 py-3.5 font-medium text-[var(--theme-text)]">{exam.name}</td>
                <td className="px-4 py-3.5 text-[var(--theme-text-muted)]">{exam.subject}</td>
                <td className="px-4 py-3.5 font-mono text-xs text-[var(--theme-text-muted)] tabular-nums">
                  {exam.date}
                </td>
                <td className="px-4 py-3.5 text-[var(--theme-text-muted)]">{exam.room}</td>
                <td className="px-4 py-3.5 text-right font-mono text-[var(--theme-primary-text)] tabular-nums">
                  {exam.maxScore} pts
                </td>
                <td className="px-4 py-3.5 text-right">
                  <span
                    className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[exam.status]}`}
                  >
                    {exam.status}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <div className="inline-flex items-center justify-end gap-1.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 motion-reduce:transition-none">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingExam(exam);
                        setFormOpen(true);
                      }}
                      aria-label={`Edit ${exam.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)]"
                    >
                      <Edit2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingExam(exam)}
                      aria-label={`Delete ${exam.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--theme-text-subtle)] hover:bg-rose-500/15 hover:text-rose-700 dark:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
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
        {filteredExams.map((exam, index) => (
          <div
            key={exam.id}
            style={{ animationDelay: `${index * 30}ms` }}
            className="flex flex-col gap-2 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 shadow-lg animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100"
          >
            <div className="flex items-start justify-between gap-2 pb-1">
              <div className="min-w-0">
                <h3 className="truncate font-display text-sm font-semibold text-[var(--theme-text)]">{exam.name}</h3>
                <p className="mt-0.5 truncate text-xs text-[var(--theme-text-subtle)]">{exam.subject}</p>
              </div>
              <span
                className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[exam.status]}`}
              >
                {exam.status}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="shrink-0 text-[var(--theme-text-subtle)]">Date</span>
              <span className="inline-flex items-center gap-1 font-mono font-medium text-[var(--theme-text)] tabular-nums">
                <Calendar className="h-3.5 w-3.5 text-[var(--theme-text-subtle)]" aria-hidden="true" />
                <span>{exam.date}</span>
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="shrink-0 text-[var(--theme-text-subtle)]">Room</span>
              <span className="min-w-0 truncate font-medium text-[var(--theme-text)]">{exam.room}</span>
            </div>
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="shrink-0 text-[var(--theme-text-subtle)]">Max Score</span>
              <span className="font-mono font-medium text-[var(--theme-primary-text)] tabular-nums">{exam.maxScore} pts</span>
            </div>

            <div className="mt-2 flex items-center justify-end gap-2 border-t border-[var(--theme-border)] pt-3">
              <button
                type="button"
                onClick={() => {
                  setEditingExam(exam);
                  setFormOpen(true);
                }}
                aria-label={`Edit ${exam.name}`}
                className="inline-flex items-center gap-1 rounded-lg bg-[rgba(var(--theme-primary-rgb),0.15)] px-2.5 py-1.5 text-xs font-medium text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)] hover:bg-[rgba(var(--theme-primary-rgb),0.24)]"
              >
                <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => setDeletingExam(exam)}
                aria-label={`Delete ${exam.name}`}
                className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2.5 py-1.5 text-xs font-medium text-rose-700 dark:text-rose-300 ring-1 ring-rose-600/25 dark:ring-rose-500/30 hover:bg-rose-500/25"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      <EntityFormModal<ExamFormValues>
        open={formOpen}
        title={editingExam ? 'Edit Exam Schedule' : 'Schedule Exam'}
        subtitle="Assessment date, subject, and maximum scoring rubric"
        submitLabel={editingExam ? 'Save Exam' : 'Create Exam'}
        fields={EXAM_FIELDS}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingExam(null);
        }}
        onSubmit={(values) => {
          if (editingExam) {
            onUpdateExam({
              ...editingExam,
              name: values.name.trim(),
              date: values.date,
              subject: values.subject.trim(),
              maxScore: values.maxScore,
              room: values.room.trim(),
              status: values.status,
            });
          } else {
            onAddExam({
              id: `exm-${Date.now()}`,
              name: values.name.trim(),
              date: values.date,
              subject: values.subject.trim(),
              maxScore: values.maxScore,
              room: values.room.trim(),
              status: values.status,
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingExam !== null}
        entityType="Exam"
        itemLabel={deletingExam ? deletingExam.name : ''}
        onClose={() => setDeletingExam(null)}
        onConfirm={() => {
          if (deletingExam) {
            onDeleteExam(deletingExam.id, deletingExam.name);
          }
        }}
      />
    </div>
  );
}
