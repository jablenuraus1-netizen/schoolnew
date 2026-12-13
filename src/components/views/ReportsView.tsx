import { useMemo, useState } from 'react';
import { Award, Edit2, Plus, Search, Trash2 } from 'lucide-react';
import type { ReportCard, ReportStatus } from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';

export interface ReportsViewProps {
  reports: ReportCard[];
  onAddReport: (report: ReportCard) => void;
  onUpdateReport: (report: ReportCard) => void;
  onDeleteReport: (id: string, studentName: string) => void;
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
  onAddReport,
  onUpdateReport,
  onDeleteReport,
}: ReportsViewProps) {
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'All' | ReportStatus>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingReport, setEditingReport] = useState<ReportCard | null>(null);
  const [deletingReport, setDeletingReport] = useState<ReportCard | null>(null);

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
            <div
              role="group"
              aria-label="Filter report cards by status"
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
          <div className="hidden md:block overflow-x-auto rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)]">
            <table className="w-full text-left text-sm text-[var(--theme-text-muted)]">
              <thead className="border-b border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-xs uppercase tracking-wider text-[var(--theme-text-subtle)]">
                <tr>
                  <th scope="col" className="px-5 py-3.5">Student &amp; Remarks</th>
                  <th scope="col" className="px-4 py-3.5">Term</th>
                  <th scope="col" className="px-4 py-3.5 text-right">GPA</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Average</th>
                  <th scope="col" className="px-4 py-3.5">Standing</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Status</th>
                  <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredReports.map((rep, index) => (
                  <tr
                    key={rep.id}
                    style={{ animationDelay: `${index * 30}ms` }}
                    className="group border-b border-[var(--theme-border)] transition-colors duration-200 hover:bg-[var(--theme-surface-hover)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none"
                  >
                    <td className="max-w-xs px-5 py-3.5">
                      <p className="truncate font-medium text-[var(--theme-text)]">{rep.studentName}</p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-[var(--theme-text-subtle)]">{rep.remarks}</p>
                    </td>
                    <td className="px-4 py-3.5 text-[var(--theme-text-muted)]">{rep.term}</td>
                    <td className="px-4 py-3.5 text-right font-mono font-semibold text-[var(--theme-primary-text)] tabular-nums">
                      {rep.gpa.toFixed(2)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-[var(--theme-text)] tabular-nums">
                      {rep.averageScore}%
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                      {rep.rank}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <span
                        className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[rep.status]}`}
                      >
                        {rep.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 motion-reduce:transition-none">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingReport(rep);
                            setFormOpen(true);
                          }}
                          aria-label={`Edit transcript for ${rep.studentName}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--theme-text-subtle)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)]"
                        >
                          <Edit2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingReport(rep)}
                          aria-label={`Delete transcript for ${rep.studentName}`}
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
            {filteredReports.map((rep, index) => (
              <div
                key={rep.id}
                style={{ animationDelay: `${index * 30}ms` }}
                className="flex flex-col gap-2 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 shadow-lg animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100"
              >
                <div className="flex items-start justify-between gap-2 pb-1">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[rgba(var(--theme-secondary-rgb),0.14)] text-[var(--theme-secondary-text)] ring-1 ring-[rgba(var(--theme-secondary-rgb),0.32)]">
                      <Award className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-semibold text-[var(--theme-text)]">
                        {rep.studentName}
                      </p>
                      <p className="truncate text-xs text-[var(--theme-text-subtle)]">{rep.term}</p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[rep.status]}`}
                  >
                    {rep.status}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="shrink-0 text-[var(--theme-text-subtle)]">Term GPA</span>
                  <span className="font-mono font-semibold text-[var(--theme-primary-text)] tabular-nums">
                    {rep.gpa.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="shrink-0 text-[var(--theme-text-subtle)]">Average Score</span>
                  <span className="font-mono font-medium text-[var(--theme-text)] tabular-nums">
                    {rep.averageScore}%
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="shrink-0 text-[var(--theme-text-subtle)]">Standing</span>
                  <span className="min-w-0 truncate text-xs font-medium text-emerald-700 dark:text-emerald-300">
                    {rep.rank}
                  </span>
                </div>

                <p className="line-clamp-2 text-xs leading-relaxed text-[var(--theme-text-muted)]">{rep.remarks}</p>

                <div className="mt-2 flex items-center justify-between gap-2 border-t border-[var(--theme-border)] pt-3">
                  <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[var(--theme-chart-grid)]">
                    <div
                      style={{ width: `${Math.min(100, Math.max(0, rep.averageScore))}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-[var(--theme-primary)] to-emerald-500"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingReport(rep);
                        setFormOpen(true);
                      }}
                      aria-label={`Edit transcript for ${rep.studentName}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-[rgba(var(--theme-primary-rgb),0.15)] px-2.5 py-1.5 text-xs font-medium text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)] hover:bg-[rgba(var(--theme-primary-rgb),0.24)]"
                    >
                      <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingReport(rep)}
                      aria-label={`Delete transcript for ${rep.studentName}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2.5 py-1.5 text-xs font-medium text-rose-700 dark:text-rose-300 ring-1 ring-rose-600/25 dark:ring-rose-500/30 hover:bg-rose-500/25"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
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
