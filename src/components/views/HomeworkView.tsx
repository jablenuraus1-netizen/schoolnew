import { useMemo, useState } from 'react';
import { BookOpenCheck, CheckCircle2, ClipboardList, Plus, RotateCcw, Search } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { PageLayout } from '../../layouts/PageLayout';
import type { HomeworkStatus, HomeworkTask } from '../../types/school';
import { Card } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { NeuralKpiGrid, StatCard } from '../StatCard';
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
  const { b, n, formatDhakaDate, localizeValue } = useLanguage();

  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'All' | HomeworkStatus>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingTask, setEditingTask] = useState<HomeworkTask | null>(null);
  const [deletingTask, setDeletingTask] = useState<HomeworkTask | null>(null);

  const homeworkFields = useMemo<Array<FieldConfig<HomeworkFormValues>>>(
    () => [
      {
        key: 'title',
        label: b('Assignment Title', 'বাড়ির কাজের শিরোনাম'),
        type: 'text',
        placeholder: b('e.g. Matrix Problem Set 4', 'যেমন: ম্যাট্রিক্স অনুশীলনী ৪'),
      },
      {
        key: 'subject',
        label: b('Subject', 'বিষয়'),
        type: 'text',
        placeholder: b('e.g. Higher Mathematics', 'যেমন: উচ্চতর গণিত'),
      },
      {
        key: 'gradeLevel',
        label: b('Grade Level', 'শ্রেণি'),
        type: 'text',
        placeholder: b('e.g. Grade 10', 'যেমন: ১০ম শ্রেণি'),
      },
      { key: 'dueDate', label: b('Due Date', 'জমা দেওয়ার শেষ তারিখ'), type: 'date' },
      {
        key: 'assignedBy',
        label: b('Assigned By', 'প্রদানকারী শিক্ষক'),
        type: 'text',
        placeholder: b('e.g. Dr. Anisur Rahman', 'যেমন: ড. আনিসুর রহমান'),
      },
      {
        key: 'status',
        label: b('Workflow Status', 'অবস্থা'),
        type: 'select',
        options: ['Open', 'Graded', 'Closed'],
      },
      {
        key: 'description',
        label: b('Instructions', 'নির্দেশনা'),
        type: 'textarea',
        placeholder: b(
          'Deliverables, page numbers, or rubric notes...',
          'পৃষ্ঠা নম্বর, অনুশীলনী বা মূল্যায়ন নির্দেশনা লিখুন...'
        ),
      },
    ],
    [b]
  );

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
      header: b('Assignment', 'বাড়ির কাজ'),
      minWidth: '220px',
      wrap: true,
      sortable: true,
      sortValue: (task) => task.title,
      render: (task) => (
        <div>
          <p className="m-0 font-semibold text-[var(--text)] wrap-anywhere">
            {localizeValue(task.title)}
          </p>
          <p className="m-0 mt-0.5 text-[12px] text-[var(--text-muted)] wrap-anywhere">
            {localizeValue(task.description)}
          </p>
        </div>
      ),
    },
    {
      key: 'subject',
      header: b('Subject & Grade', 'বিষয় ও শ্রেণি'),
      minWidth: '150px',
      sortable: true,
      sortValue: (task) => task.subject,
      render: (task) => (
        <div>
          <p className="m-0 font-mono text-[12px] font-semibold text-[var(--accent-text)]">
            {localizeValue(task.subject)}
          </p>
          <p className="m-0 text-[12px] text-[var(--text-muted)]">
            {localizeValue(task.gradeLevel)}
          </p>
        </div>
      ),
    },
    {
      key: 'assignedBy',
      header: b('Assigned By', 'প্রদানকারী'),
      sortable: true,
      sortValue: (task) => task.assignedBy,
      render: (task) => (
        <span className="text-[var(--text-muted)] wrap-anywhere">
          {localizeValue(task.assignedBy)}
        </span>
      ),
    },
    {
      key: 'dueDate',
      header: b('Due Date', 'শেষ তারিখ'),
      sortable: true,
      sortValue: (task) => task.dueDate,
      render: (task) => (
        <span className="font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
          {formatDhakaDate(task.dueDate)}
        </span>
      ),
    },
    {
      key: 'status',
      header: b('Status', 'অবস্থা'),
      align: 'right',
      sortable: true,
      sortValue: (task) => task.status,
      render: (task) => (
        <span
          className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[task.status]}`}
        >
          {localizeValue(task.status)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: b('Actions', 'কার্যক্রম'),
      align: 'right',
      render: (task) => (
        <TableRowActions
          compact
          entityLabel={localizeValue(task.title)}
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
        title={b('Homework & Assignments', 'বাড়ির কাজ ও অনুশীলনী')}
        subtitle={b(
          'Publish coursework tasks, track due dates, and oversee grading workflows',
          'দৈনিক বাড়ির কাজ প্রকাশ, জমা দেওয়ার তারিখ এবং মূল্যায়ন কার্যক্রম পরিচালনা করুন'
        )}
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingTask(null);
              setFormOpen(true);
            }}
            className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{b('Post Assignment', 'নতুন কাজ দিন')}</span>
          </button>
        }
      />

      <NeuralKpiGrid totalNeurons={3}>
        <StatCard
          neuronNumber={1}
          label={b('Total Tasks', 'মোট বাড়ির কাজ')}
          value={counts.total}
          line1={b('LMS deliverables', 'পাঠ্যক্রম অনুশীলনী')}
          line2={b('Show all assignments', 'সকল কাজ দেখুন')}
          icon={ClipboardList}
          tone="teal"
          active={statusFilter === 'All'}
          onClick={() => setStatusFilter('All')}
        />
        <StatCard
          neuronNumber={2}
          label={b('Open Deliverables', 'চলমান কাজ')}
          value={counts.open}
          line1={b('Awaiting completion', 'জমা অপেক্ষমাণ')}
          line2={b('Filter open tasks', 'চলমান কাজ দেখুন')}
          icon={BookOpenCheck}
          tone="gold"
          active={statusFilter === 'Open'}
          onClick={() => setStatusFilter((prev) => (prev === 'Open' ? 'All' : 'Open'))}
        />
        <StatCard
          neuronNumber={3}
          label={b('Graded', 'মূল্যায়িত')}
          value={counts.graded}
          line1={b('Evaluated & scored', 'নম্বর প্রদান সম্পন্ন')}
          line2={b('Filter graded tasks', 'মূল্যায়িত কাজ দেখুন')}
          icon={CheckCircle2}
          tone="violet"
          active={statusFilter === 'Graded'}
          onClick={() => setStatusFilter((prev) => (prev === 'Graded' ? 'All' : 'Graded'))}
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
                'Search assignment, subject, grade, or faculty...',
                'কাজ, বিষয়, শ্রেণি বা শিক্ষক খুঁজুন...'
              )}
              aria-label={b('Search homework assignments', 'বাড়ির কাজ অনুসন্ধান')}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-base sm:text-[14px]"
            />
          </div>

          <select
            id="homework-status-filter"
            aria-label={b('Filter homework by status', 'অবস্থা অনুযায়ী বাড়ির কাজ ছাঁকুন')}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | HomeworkStatus)}
            className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full sm:w-auto rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
          >
            {STATUS_FILTERS.map((st) => (
              <option key={st} value={st}>
                {st === 'All' ? b('All Assignments', 'সকল কাজ') : localizeValue(st)}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            {b(
              `Showing ${filteredTasks.length} of ${tasks.length} assignments`,
              `${n(tasks.length)}টির মধ্যে ${n(filteredTasks.length)}টি কাজ প্রদর্শিত`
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
        data={filteredTasks}
        columns={columns}
        getRowKey={(task) => task.id}
        emptyTitle={b('No homework tasks found', 'কোনো বাড়ির কাজ পাওয়া যায়নি')}
        emptyMessage={b(
          'Adjust filters or publish a new daily assignment for students.',
          'ফিল্টার পরিবর্তন করুন অথবা শিক্ষার্থীদের জন্য নতুন বাড়ির কাজ দিন।'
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
        mobileTitle={(task) => localizeValue(task.title)}
        mobileBadge={(task) => (
          <span
            className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[task.status]}`}
          >
            {localizeValue(task.status)}
          </span>
        )}
      />

      <EntityFormModal<HomeworkFormValues>
        open={formOpen}
        title={
          editingTask
            ? b('Edit Assignment', 'বাড়ির কাজ সম্পাদনা')
            : b('Post Daily Assignment', 'নতুন বাড়ির কাজ প্রদান')
        }
        subtitle={b(
          'LMS homework task and submission deadline',
          'পাঠ্যক্রম অনুশীলনী ও জমা দেওয়ার সময়সীমা'
        )}
        submitLabel={
          editingTask ? b('Save Assignment', 'সংরক্ষণ করুন') : b('Create Assignment', 'প্রকাশ করুন')
        }
        fields={homeworkFields}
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
        entityType={b('Assignment', 'বাড়ির কাজ')}
        itemLabel={deletingTask ? localizeValue(deletingTask.title) : ''}
        onClose={() => setDeletingTask(null)}
        onConfirm={() => {
          if (deletingTask) {
            onDeleteTask(deletingTask.id, localizeValue(deletingTask.title));
          }
        }}
      />
    </PageLayout>
  );
}
