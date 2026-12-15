import { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, ClipboardList, Plus, RotateCcw, Search } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { PageLayout } from '../../layouts/PageLayout';
import type { Exam, ExamStatus } from '../../types/school';
import { Card } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { NeuralKpiGrid, StatCard } from '../StatCard';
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

const EMPTY_FORM: ExamFormValues = {
  name: '',
  date: '2026-12-20',
  subject: '',
  maxScore: 100,
  room: '',
  status: 'Scheduled',
};

const STATUS_BADGE: Record<ExamStatus, string> = {
  Scheduled: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 ring-1 ring-sky-500/30',
  Grading: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/30',
  Published: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30',
};

export function ExamsView({
  exams,
  onAddExam,
  onUpdateExam,
  onDeleteExam,
}: ExamsViewProps) {
  const { b, n, formatDhakaDate, localizeValue } = useLanguage();

  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'All' | ExamStatus>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [deletingExam, setDeletingExam] = useState<Exam | null>(null);

  const examFields = useMemo<Array<FieldConfig<ExamFormValues>>>(
    () => [
      {
        key: 'name',
        label: b('Exam Name', 'পরীক্ষার নাম'),
        type: 'text',
        placeholder: b('e.g. Term Final Examination', 'যেমন: বার্ষিক সাময়িক পরীক্ষা'),
      },
      { key: 'date', label: b('Exam Date', 'পরীক্ষার তারিখ'), type: 'date' },
      {
        key: 'subject',
        label: b('Subject', 'বিষয়'),
        type: 'text',
        placeholder: b('e.g. Physics First Paper', 'যেমন: পদার্থবিজ্ঞান প্রথম পত্র'),
      },
      {
        key: 'maxScore',
        label: b('Maximum Score', 'পূর্ণমান'),
        type: 'number',
        min: 10,
        max: 500,
      },
      {
        key: 'room',
        label: b('Assessment Room', 'পরীক্ষা কক্ষ / হল'),
        type: 'text',
        placeholder: b('e.g. Exam Hall A', 'যেমন: পরীক্ষা হল ক'),
      },
      {
        key: 'status',
        label: b('Grading Status', 'মূল্যায়ন অবস্থা'),
        type: 'select',
        options: ['Scheduled', 'Grading', 'Published'],
      },
    ],
    [b]
  );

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

  const hasFilters = search.trim().length > 0 || statusFilter !== 'All';
  const resetFilters = (): void => {
    setSearch('');
    setStatusFilter('All');
  };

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
      header: b('Exam & Subject', 'পরীক্ষা ও বিষয়'),
      minWidth: '200px',
      sortable: true,
      sortValue: (exam) => exam.name,
      render: (exam) => (
        <div>
          <p className="m-0 font-semibold text-[var(--text)] wrap-anywhere">
            {localizeValue(exam.name)}
          </p>
          <p className="m-0 text-[12px] text-[var(--text-muted)] wrap-anywhere">
            {localizeValue(exam.subject)}
          </p>
        </div>
      ),
    },
    {
      key: 'date',
      header: b('Date', 'তারিখ'),
      sortable: true,
      sortValue: (exam) => exam.date,
      render: (exam) => (
        <span className="font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
          {formatDhakaDate(exam.date)}
        </span>
      ),
    },
    {
      key: 'room',
      header: b('Room', 'কক্ষ'),
      sortable: true,
      sortValue: (exam) => exam.room,
      render: (exam) => (
        <span className="text-[var(--text-muted)] wrap-anywhere">{localizeValue(exam.room)}</span>
      ),
    },
    {
      key: 'maxScore',
      header: b('Max Score', 'পূর্ণমান'),
      align: 'right',
      sortable: true,
      sortValue: (exam) => exam.maxScore,
      render: (exam) => (
        <span className="font-mono font-semibold text-[var(--accent-text)] tabular-nums">
          {b(`${exam.maxScore} pts`, `${n(exam.maxScore)} নম্বর`)}
        </span>
      ),
    },
    {
      key: 'status',
      header: b('Status', 'অবস্থা'),
      align: 'right',
      sortable: true,
      sortValue: (exam) => exam.status,
      render: (exam) => (
        <span
          className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[exam.status]}`}
        >
          {localizeValue(exam.status)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: b('Actions', 'কার্যক্রম'),
      align: 'right',
      render: (exam) => (
        <TableRowActions
          compact
          entityLabel={localizeValue(exam.name)}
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
        title={b('Exams & Assessment Schedule', 'পরীক্ষা ও মূল্যায়ন সূচি')}
        subtitle={b(
          'Track upcoming examination dates, rooms, scoring rubrics, and grading publication',
          'পরীক্ষার তারিখ, আসন কক্ষ, পূর্ণমান এবং ফলাফল প্রকাশের অবস্থা পরিচালনা করুন'
        )}
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingExam(null);
              setFormOpen(true);
            }}
            className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{b('Add Exam', 'নতুন পরীক্ষা')}</span>
          </button>
        }
      />

      <NeuralKpiGrid totalNeurons={3}>
        <StatCard
          neuronNumber={1}
          label={b('Total Assessments', 'মোট পরীক্ষা')}
          value={counts.total}
          line1={b('Term exam ledger', 'সাময়িক পরীক্ষার তালিকা')}
          line2={b('Show all exams', 'সকল পরীক্ষা দেখুন')}
          icon={ClipboardList}
          tone="teal"
          active={statusFilter === 'All'}
          onClick={() => setStatusFilter('All')}
        />
        <StatCard
          neuronNumber={2}
          label={b('Scheduled', 'নির্ধারিত')}
          value={counts.scheduled}
          line1={b('Upcoming sittings', 'আসন্ন পরীক্ষা')}
          line2={b('Filter scheduled', 'নির্ধারিত পরীক্ষা দেখুন')}
          icon={Calendar}
          tone="gold"
          active={statusFilter === 'Scheduled'}
          onClick={() => setStatusFilter((prev) => (prev === 'Scheduled' ? 'All' : 'Scheduled'))}
        />
        <StatCard
          neuronNumber={3}
          label={b('Published Results', 'প্রকাশিত ফলাফল')}
          value={counts.published}
          line1={b('Graded & released', 'মূল্যায়িত ও প্রকাশিত')}
          line2={b('Filter published', 'প্রকাশিত পরীক্ষা দেখুন')}
          icon={CheckCircle2}
          tone="violet"
          active={statusFilter === 'Published'}
          onClick={() => setStatusFilter((prev) => (prev === 'Published' ? 'All' : 'Published'))}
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
                'Search exam name, subject, or room...',
                'পরীক্ষার নাম, বিষয় বা কক্ষ খুঁজুন...'
              )}
              aria-label={b('Search exams', 'পরীক্ষা অনুসন্ধান')}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-base sm:text-[14px]"
            />
          </div>

          <select
            id="exam-status-filter"
            aria-label={b('Filter exams by status', 'অবস্থা অনুযায়ী পরীক্ষা ছাঁকুন')}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | ExamStatus)}
            className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full sm:w-auto rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
          >
            {(['All', 'Scheduled', 'Grading', 'Published'] as const).map((status) => (
              <option key={status} value={status}>
                {status === 'All' ? b('All Exam Statuses', 'সকল অবস্থা') : localizeValue(status)}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            {b(
              `Showing ${filteredExams.length} of ${exams.length} assessments`,
              `${n(exams.length)}টির মধ্যে ${n(filteredExams.length)}টি পরীক্ষা প্রদর্শিত`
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
        data={filteredExams}
        columns={columns}
        getRowKey={(exam) => exam.id}
        emptyTitle={b('No matching exams', 'কোনো পরীক্ষা পাওয়া যায়নি')}
        emptyMessage={b(
          'Adjust your filter or schedule a new assessment.',
          'ফিল্টার পরিবর্তন করুন অথবা নতুন পরীক্ষা নির্ধারণ করুন।'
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
        mobileTitle={(exam) => localizeValue(exam.name)}
        mobileBadge={(exam) => (
          <span
            className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[exam.status]}`}
          >
            {localizeValue(exam.status)}
          </span>
        )}
      />

      <EntityFormModal<ExamFormValues>
        open={formOpen}
        title={
          editingExam
            ? b('Edit Exam Schedule', 'পরীক্ষার সূচি সম্পাদনা')
            : b('Schedule Exam', 'নতুন পরীক্ষা নির্ধারণ')
        }
        subtitle={b(
          'Assessment date, subject, and maximum scoring rubric',
          'পরীক্ষার তারিখ, বিষয় ও পূর্ণমান নির্ধারণ করুন'
        )}
        submitLabel={editingExam ? b('Save Exam', 'সংরক্ষণ করুন') : b('Create Exam', 'পরীক্ষা তৈরি করুন')}
        fields={examFields}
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
        entityType={b('Exam', 'পরীক্ষা')}
        itemLabel={deletingExam ? localizeValue(deletingExam.name) : ''}
        onClose={() => setDeletingExam(null)}
        onConfirm={() => {
          if (deletingExam) {
            onDeleteExam(deletingExam.id, localizeValue(deletingExam.name));
          }
        }}
      />
    </PageLayout>
  );
}
