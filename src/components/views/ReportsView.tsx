import { useMemo, useState } from 'react';
import { Award, FileCheck, GraduationCap, Plus, Search } from 'lucide-react';
import { PageLayout } from '../../layouts/PageLayout';
import type { PrintDocumentPayload, ReportCard, ReportStatus, Student } from '../../types/school';
import { Card } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityAvatar } from '../EntityAvatar';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { StatCard } from '../StatCard';
import { Table } from '../Table';
import type { TableColumn } from '../Table';
import { TableRowActions } from '../TableActionButtons';

export interface ReportsViewProps {
  reports: ReportCard[];
  students?: Student[];
  onAddReport: (report: ReportCard) => void;
  onUpdateReport: (report: ReportCard) => void;
  onDeleteReport: (id: string, studentName: string) => void;
  onPrintDocument?: (payload: PrintDocumentPayload) => void;
}

type ReportFormValues = {
  studentName: string;
  term: string;
  gpa: number;
  averageScore: number;
  rank: string;
  status: ReportStatus;
  remarks: string;
};

const REPORT_FIELDS: Array<FieldConfig<ReportFormValues>> = [
  { key: 'studentName', label: 'Student Name', type: 'text', placeholder: 'e.g. Maya Patel' },
  { key: 'term', label: 'Academic Term', type: 'text', placeholder: 'Fall Semester 2026' },
  { key: 'gpa', label: 'Term GPA (0.00–4.00)', type: 'number', min: 0, max: 4.5, step: 0.01 },
  { key: 'averageScore', label: 'Average Score (%)', type: 'number', min: 0, max: 100 },
  { key: 'rank', label: 'Cohort Standing / Rank', type: 'text', placeholder: 'e.g. Top 5%' },
  {
    key: 'status',
    label: 'Publication Status',
    type: 'select',
    options: ['Draft', 'Published'],
  },
  {
    key: 'remarks',
    label: 'Advisor Remarks',
    type: 'textarea',
    placeholder: 'Summary of mastery, conduct, and term honors...',
  },
];

const EMPTY_FORM: ReportFormValues = {
  studentName: '',
  term: 'Fall Semester 2026',
  gpa: 3.6,
  averageScore: 90,
  rank: 'Top 15%',
  status: 'Draft',
  remarks: '',
};

const STATUS_FILTERS: Array<'All' | ReportStatus> = ['All', 'Published', 'Draft'];

const STATUS_BADGE: Record<ReportStatus, string> = {
  Published: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  Draft: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 ring-1 ring-amber-500/30',
};

export function ReportsView({
  reports,
  students = [],
  onAddReport,
  onUpdateReport,
  onDeleteReport,
  onPrintDocument,
}: ReportsViewProps) {
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'All' | ReportStatus>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingReport, setEditingReport] = useState<ReportCard | null>(null);
  const [deletingReport, setDeletingReport] = useState<ReportCard | null>(null);

  const studentByName = useMemo(() => {
    const map = new Map<string, Student>();
    for (const s of students) {
      map.set(s.name.toLowerCase(), s);
    }
    return map;
  }, [students]);

  const summary = useMemo(() => {
    const count = reports.length;
    const avgGpa = count > 0 ? reports.reduce((s, r) => s + r.gpa, 0) / count : 0;
    const publishedCount = reports.filter((r) => r.status === 'Published').length;
    const honorCount = reports.filter((r) => r.gpa >= 3.5).length;
    return { count, avgGpa, publishedCount, honorCount };
  }, [reports]);

  const filteredReports = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports.filter((rep) => {
      const matchesStatus = statusFilter === 'All' || rep.status === statusFilter;
      const matchesSearch =
        q.length === 0 ||
        rep.studentName.toLowerCase().includes(q) ||
        rep.term.toLowerCase().includes(q) ||
        rep.rank.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [reports, search, statusFilter]);

  const initialValues: ReportFormValues = editingReport
    ? {
        studentName: editingReport.studentName,
        term: editingReport.term,
        gpa: editingReport.gpa,
        averageScore: editingReport.averageScore,
        rank: editingReport.rank,
        status: editingReport.status,
        remarks: editingReport.remarks,
      }
    : EMPTY_FORM;

  const columns: Array<TableColumn<ReportCard>> = [
    {
      key: 'student',
      header: 'Student & Remarks',
      minWidth: '240px',
      wrap: true,
      render: (rep) => {
        const matchedStudent = studentByName.get(rep.studentName.toLowerCase());
        return (
          <div className="flex items-center gap-3">
            <EntityAvatar
              entityId={matchedStudent?.id ?? rep.id}
              name={rep.studentName}
              size="sm"
              tone="secondary"
            />
            <div className="min-w-0">
              <p className="m-0 font-semibold text-[var(--text)] wrap-anywhere">{rep.studentName}</p>
              <p className="m-0 text-[12px] text-[var(--text-muted)] wrap-anywhere">{rep.remarks}</p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'term',
      header: 'Term',
      render: (rep) => <span className="text-[var(--text-muted)]">{rep.term}</span>,
    },
    {
      key: 'gpa',
      header: 'GPA / Avg',
      align: 'right',
      render: (rep) => (
        <div className="tabular-nums">
          <p className="m-0 font-mono font-semibold text-[var(--accent)]">{rep.gpa.toFixed(2)} GPA</p>
          <p className="m-0 font-mono text-[12px] text-[var(--text-muted)]">{rep.averageScore}% avg</p>
        </div>
      ),
    },
    {
      key: 'rank',
      header: 'Standing',
      render: (rep) => (
        <span className="text-[12px] font-semibold text-[var(--success)]">{rep.rank}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      align: 'right',
      render: (rep) => (
        <span
          className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[rep.status]}`}
        >
          {rep.status}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (rep) => {
        const matchedStudent = studentByName.get(rep.studentName.toLowerCase());
        return (
          <TableRowActions
            compact
            entityLabel={rep.studentName}
            onPrint={
              onPrintDocument
                ? () =>
                    onPrintDocument({
                      kind: 'transcript',
                      report: rep,
                      student: matchedStudent,
                    })
                : undefined
            }
            printKind="print"
            printLabel="PDF"
            onEdit={() => {
              setEditingReport(rep);
              setFormOpen(true);
            }}
            onDelete={() => setDeletingReport(rep)}
          />
        );
      },
    },
  ];

  return (
    <PageLayout>
      <PageHeader
        title="Report Cards & Transcripts"
        subtitle="Review term GPA averages, honor roll standings, and print signed official PDF transcripts"
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingReport(null);
              setFormOpen(true);
            }}
            className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-white hover:opacity-95"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Report Card</span>
          </button>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Mean Term GPA" value={summary.avgGpa.toFixed(2)} icon={GraduationCap} tone="accent" />
        <StatCard label="Honor Roll (>= 3.50)" value={summary.honorCount} icon={Award} tone="success" />
        <StatCard label="Published Transcripts" value={`${summary.publishedCount}/${summary.count}`} icon={FileCheck} tone="accent" />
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
              placeholder="Search student, term, or standing..."
              aria-label="Search report cards"
              className="theme-input h-10 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-[14px]"
            />
          </div>

          <select
            id="report-status-filter"
            aria-label="Filter report cards by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | ReportStatus)}
            className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
          >
            {STATUS_FILTERS.map((st) => (
              <option key={st} value={st}>
                {st === 'All' ? 'All Transcripts' : st}
              </option>
            ))}
          </select>
        </div>
      </Card>

      <Table
        data={filteredReports}
        columns={columns}
        getRowKey={(rep) => rep.id}
        emptyTitle="No transcripts found"
        emptyMessage="Adjust your filter or generate a new student report card."
        mobileTitle={(rep) => rep.studentName}
        mobileBadge={(rep) => (
          <span
            className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[rep.status]}`}
          >
            {rep.status}
          </span>
        )}
      />

      <EntityFormModal<ReportFormValues>
        open={formOpen}
        title={editingReport ? 'Edit Report Card' : 'Create Report Card'}
        subtitle="Aggregated term GPA and faculty evaluation remarks"
        submitLabel={editingReport ? 'Save Report Card' : 'Create Report Card'}
        fields={REPORT_FIELDS}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingReport(null);
        }}
        onSubmit={(values) => {
          if (editingReport) {
            onUpdateReport({
              ...editingReport,
              studentName: values.studentName.trim(),
              term: values.term.trim(),
              gpa: values.gpa,
              averageScore: values.averageScore,
              rank: values.rank.trim(),
              status: values.status,
              remarks: values.remarks.trim(),
            });
          } else {
            onAddReport({
              id: `rep-${Date.now()}`,
              studentName: values.studentName.trim(),
              term: values.term.trim(),
              gpa: values.gpa,
              averageScore: values.averageScore,
              rank: values.rank.trim(),
              status: values.status,
              remarks: values.remarks.trim(),
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingReport !== null}
        entityType="Report Card"
        itemLabel={deletingReport ? `${deletingReport.studentName} (${deletingReport.term})` : ''}
        onClose={() => setDeletingReport(null)}
        onConfirm={() => {
          if (deletingReport) {
            onDeleteReport(deletingReport.id, deletingReport.studentName);
          }
        }}
      />
    </PageLayout>
  );
}
