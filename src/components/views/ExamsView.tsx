import { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, ClipboardList, Plus, Search } from 'lucide-react';
import { PageLayout } from '../../layouts/PageLayout';
import type { Exam, ExamStatus } from '../../types/school';
import { Card } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { StatCard } from '../StatCard';
import { Table } from '../Table';
import type { TableColumn } from '../Table';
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
  Scheduled: 'bg-sky-500/15 text-sky-600 dark:text-sky-300 ring-1 ring-sky-500/30',
  Grading: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 ring-1 ring-amber-500/30',
  Published: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 ring-1 ring-emerald-500/30',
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

  const counts = useMemo(
    () => ({
      total: exams.length,
      scheduled: exams.filter((e) => e.status === 'Scheduled').length,
      published: exams.filter((e) => e.status === 'Published').length,
    }),
    [exams]
  );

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

  const columns: Array<TableColumn<Exam>> = [
    {
      key: 'name',
      header: 'Exam & Subject',
      minWidth: '200px',
      render: (exam) => (
        <div>
          <p className="m-0 font-semibold text-[var(--text)] wrap-anywhere">{exam.name}</p>
          <p className="m-0 text-[12px] text-[var(--text-muted)] wrap-anywhere">{exam.subject}</p>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Date',
      render: (exam) => (
        <span className="font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
          {exam.date}
        </span>
      ),
    },
    {
      key: 'room',
      header: 'Room',
      render: (exam) => <span className="text-[var(--text-muted)] wrap-anywhere">{exam.room}</span>,
    },
    {
      key: 'maxScore',
      header: 'Max Score',
      align: 'right',
      render: (exam) => (
        <span className="font-mono font-semibold text-[var(--accent)] tabular-nums">
          {exam.maxScore} pts
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      align: 'right',
      render: (exam) => (
        <span
          className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[exam.status]}`}
        >
          {exam.status}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (exam) => (
        <TableRowActions
          compact
          entityLabel={exam.name}
          onEdit={() => {
            setEditingExam(exam);
            setFormOpen(true);
          }}
          onDelete={() => setDeletingExam(exam)}
        />
      ),
    },
  ];

  return (
    <PageLayout>
      <PageHeader
        title="Exams & Assessment Schedule"
        subtitle="Track upcoming examination dates, rooms, scoring rubrics, and grading publication"
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingExam(null);
              setFormOpen(true);
            }}
            className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-white hover:opacity-95"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Exam</span>
          </button>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total Assessments" value={counts.total} icon={ClipboardList} tone="accent" />
        <StatCard label="Scheduled" value={counts.scheduled} icon={Calendar} tone="warning" />
        <StatCard label="Published Results" value={counts.published} icon={CheckCircle2} tone="success" />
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
              placeholder="Search exam name, subject, or room..."
              aria-label="Search exams"
              className="theme-input h-10 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-[14px]"
            />
          </div>

          <select
            id="exam-status-filter"
            aria-label="Filter exams by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | ExamStatus)}
            className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
          >
            {(['All', 'Scheduled', 'Grading', 'Published'] as const).map((status) => (
              <option key={status} value={status}>
                {status === 'All' ? 'All Exam Statuses' : status}
              </option>
            ))}
          </select>
        </div>
      </Card>

      <Table
        data={filteredExams}
        columns={columns}
        getRowKey={(exam) => exam.id}
        emptyTitle="No matching exams"
        emptyMessage="Adjust your filter or schedule a new assessment."
        mobileTitle={(exam) => exam.name}
        mobileBadge={(exam) => (
          <span
            className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[exam.status]}`}
          >
            {exam.status}
          </span>
        )}
      />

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
    </PageLayout>
  );
}
