import { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import type { PrintDocumentPayload, ReportCard, ReportStatus, Student } from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityAvatar } from '../EntityAvatar';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';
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
  Published: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-400/30',
  Draft: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-400/30',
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

  return (
    <div className="space-y-5">
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div
          style={{ animationDelay: '0ms' }}
          className="animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4"
        >
          <p className="text-xs text-[var(--theme-text-subtle)]">Mean Term GPA</p>
          <p className="mt-1 font-display text-2xl font-semibold text-[var(--theme-primary-text)] tabular-nums">
            {summary.avgGpa.toFixed(2)}
          </p>
        </div>
        <div
          style={{ animationDelay: '30ms' }}
          className="animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4"
        >
          <p className="text-xs text-[var(--theme-text-subtle)]">Honor Roll (&ge; 3.50)</p>
          <p className="mt-1 font-display text-2xl font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">
            {summary.honorCount}
          </p>
        </div>
        <div
          style={{ animationDelay: '60ms' }}
          className="animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4"
        >
          <p className="text-xs text-[var(--theme-text-subtle)]">Published Transcripts</p>
          <p className="mt-1 font-display text-2xl font-semibold text-[var(--theme-secondary-text)] tabular-nums">
            {summary.publishedCount}/{summary.count}
          </p>
        </div>
      </section>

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
              placeholder="Search student, term, or standing..."
              aria-label="Search report cards"
              className="h-11 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] pl-10 pr-4 text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-text-subtle)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <label htmlFor="report-status-filter" className="sr-only">
                Filter report cards by status
              </label>
              <select
                id="report-status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'All' | ReportStatus)}
                className="h-11 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3.5 text-sm text-[var(--theme-text-muted)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
              >
                {STATUS_FILTERS.map((st) => (
                  <option key={st} value={st}>
                    {st === 'All' ? 'All Transcripts' : st}
                  </option>
                ))}
              </select>
            </div>

            <NeuronButton
              variant="cyan"
              size="sm"
              onClick={() => {
                setEditingReport(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add Report Card</span>
            </NeuronButton>
          </div>
        </div>
      </section>

      {filteredReports.length === 0 ? (
        <div className="animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 rounded-2xl theme-glass-panel p-10 text-center">
          <p className="font-display text-base font-semibold text-[var(--theme-text)]">No transcripts found</p>
          <p className="mt-1 text-xs text-[var(--theme-text-subtle)]">
            Adjust your filter or generate a new student report card.
          </p>
        </div>
      ) : (
        <>
          <div className="hidden md:block overflow-x-auto rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)]">
            <table className="w-full table-auto text-left text-sm text-[var(--theme-text-muted)]">
              <thead className="border-b border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-[11px] uppercase tracking-wider text-[var(--theme-text-subtle)]">
                <tr>
                  <th scope="col" className="px-4 py-3.5">Student &amp; Remarks</th>
                  <th scope="col" className="px-4 py-3.5">Term</th>
                  <th scope="col" className="px-4 py-3.5 text-right">GPA / Avg</th>
                  <th scope="col" className="px-4 py-3.5">Standing</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Status</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredReports.map((rep, index) => {
                  const matchedStudent = studentByName.get(rep.studentName.toLowerCase());
                  return (
                    <tr
                      key={rep.id}
                      style={{ animationDelay: `${index * 25}ms` }}
                      className="border-b border-[var(--theme-border)] last:border-b-0 transition-colors duration-200 hover:bg-[var(--theme-surface-hover)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none"
                    >
                      <td className="max-w-xs px-4 py-3">
                        <div className="flex items-center gap-3">
                          <EntityAvatar
                            entityId={matchedStudent?.id ?? rep.id}
                            name={rep.studentName}
                            size="sm"
                            tone="secondary"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-medium text-[var(--theme-text)]">{rep.studentName}</p>
                            <p className="mt-0.5 line-clamp-1 text-xs text-[var(--theme-text-subtle)]">{rep.remarks}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-[var(--theme-text-muted)]">{rep.term}</td>
                      <td className="px-4 py-3 text-right whitespace-nowrap tabular-nums">
                        <p className="font-mono font-semibold text-[var(--theme-primary-text)]">
                          {rep.gpa.toFixed(2)} GPA
                        </p>
                        <p className="font-mono text-xs text-[var(--theme-text-subtle)]">{rep.averageScore}% avg</p>
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                        {rep.rank}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span
                          className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[rep.status]}`}
                        >
                          {rep.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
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
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 md:hidden">
            {filteredReports.map((rep, index) => {
              const matchedStudent = studentByName.get(rep.studentName.toLowerCase());
              return (
                <article
                  key={rep.id}
                  style={{ animationDelay: `${index * 25}ms` }}
                  className="flex flex-col gap-2.5 rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-3">
                      <EntityAvatar
                        entityId={matchedStudent?.id ?? rep.id}
                        name={rep.studentName}
                        size="md"
                        tone="secondary"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-semibold text-[var(--theme-text)]">
                          {rep.studentName}
                        </p>
                        <p className="truncate text-xs text-[var(--theme-text-subtle)]">
                          {rep.term} · {rep.rank}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[rep.status]}`}
                    >
                      {rep.status}
                    </span>
                  </div>

                  <p className="line-clamp-2 text-xs leading-relaxed text-[var(--theme-text-muted)]">{rep.remarks}</p>

                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-[var(--theme-primary-text)] tabular-nums">
                      {rep.gpa.toFixed(2)} GPA · {rep.averageScore}%
                    </span>
                    <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[var(--theme-chart-grid)]">
                      <div
                        style={{ width: `${Math.min(100, Math.max(0, rep.averageScore))}%` }}
                        className="h-full rounded-full bg-gradient-to-r from-[var(--theme-primary)] to-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end border-t border-[var(--theme-border)] pt-3">
                    <TableRowActions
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
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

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
    </div>
  );
}
