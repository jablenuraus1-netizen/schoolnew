import { useMemo, useState } from 'react';
import { Calendar, Plus, Search } from 'lucide-react';
import type { Exam, ExamStatus } from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';
import { TableRowActions } from '../TableActionButtons';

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
            <div>
              <label htmlFor="exam-status-filter" className="sr-only">
                Filter exams by status
              </label>
              <select
                id="exam-status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'All' | ExamStatus)}
                className="h-11 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3.5 text-sm text-[var(--theme-text-muted)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
              >
                {(['All', 'Scheduled', 'Grading', 'Published'] as const).map((status) => (
                  <option key={status} value={status}>
                    {status === 'All' ? 'All Exam Statuses' : status}
                  </option>
                ))}
              </select>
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

      <div className="hidden md:block overflow-x-auto rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)]">
        <table className="w-full table-auto text-left text-sm text-[var(--theme-text-muted)]">
          <thead className="border-b border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-[11px] uppercase tracking-wider text-[var(--theme-text-subtle)]">
            <tr>
              <th scope="col" className="px-4 py-3.5">Exam &amp; Subject</th>
              <th scope="col" className="px-4 py-3.5">Date</th>
              <th scope="col" className="px-4 py-3.5">Room</th>
              <th scope="col" className="px-4 py-3.5 text-right">Max Score</th>
              <th scope="col" className="px-4 py-3.5 text-right">Status</th>
              <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredExams.map((exam, index) => (
              <tr
                key={exam.id}
                style={{ animationDelay: `${index * 25}ms` }}
                className="border-b border-[var(--theme-border)] last:border-b-0 transition-colors duration-200 hover:bg-[var(--theme-surface-hover)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none"
              >
                <td className="px-4 py-3">
                  <p className="font-medium text-[var(--theme-text)]">{exam.name}</p>
                  <p className="text-xs text-[var(--theme-text-subtle)]">{exam.subject}</p>
                </td>
                <td className="px-4 py-3 whitespace-nowrap font-mono text-xs text-[var(--theme-text-muted)] tabular-nums">
                  {exam.date}
                </td>
                <td className="px-4 py-3 text-[var(--theme-text-muted)]">{exam.room}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap font-mono text-[var(--theme-primary-text)] tabular-nums">
                  {exam.maxScore} pts
                </td>
                <td className="px-4 py-3 text-right">
                  <span
                    className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[exam.status]}`}
                  >
                    {exam.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <TableRowActions
                    compact
                    entityLabel={exam.name}
                    onEdit={() => {
                      setEditingExam(exam);
                      setFormOpen(true);
                    }}
                    onDelete={() => setDeletingExam(exam)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 md:hidden">
        {filteredExams.map((exam, index) => (
          <article
            key={exam.id}
            style={{ animationDelay: `${index * 25}ms` }}
            className="flex flex-col gap-2.5 rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="truncate font-display text-sm font-semibold text-[var(--theme-text)]">{exam.name}</h3>
                <p className="mt-0.5 truncate text-xs text-[var(--theme-text-subtle)]">
                  {exam.subject} · {exam.room}
                </p>
              </div>
              <span
                className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[exam.status]}`}
              >
                {exam.status}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="inline-flex items-center gap-1 font-mono text-[var(--theme-text-muted)] tabular-nums">
                <Calendar className="h-3.5 w-3.5 text-[var(--theme-text-subtle)]" aria-hidden="true" />
                <span>{exam.date}</span>
              </span>
              <span className="font-mono font-semibold text-[var(--theme-primary-text)] tabular-nums">
                {exam.maxScore} pts max
              </span>
            </div>

            <div className="flex items-center justify-end border-t border-[var(--theme-border)] pt-3">
              <TableRowActions
                entityLabel={exam.name}
                onEdit={() => {
                  setEditingExam(exam);
                  setFormOpen(true);
                }}
                onDelete={() => setDeletingExam(exam)}
              />
            </div>
          </article>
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
