import { useMemo, useState } from 'react';
import { Clock, FileText, Hourglass, Plus, Search, UserCheck } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { PageLayout } from '../../layouts/PageLayout';
import type {
  AdmissionApplication,
  AdmissionStatus,
  GradeBand,
} from '../../types/school';
import { Card } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { ChartDrilldownBanner, InteractiveChartTooltip } from '../InteractiveChart';
import { PageHeader } from '../PageHeader';
import { StatCard } from '../StatCard';
import { Table } from '../Table';
import type { TableColumn } from '../Table';
import { TableRowActions } from '../TableActionButtons';

export interface AdmissionsViewProps {
  admissions: AdmissionApplication[];
  onAddAdmission: (app: AdmissionApplication) => void;
  onUpdateAdmission: (app: AdmissionApplication) => void;
  onDeleteAdmission: (id: string, applicantName: string) => void;
}

type AdmissionFormValues = {
  applicantName: string;
  gradeApplied: number;
  guardianName: string;
  appliedDate: string;
  status: AdmissionStatus;
};

const ADMISSION_FIELDS: Array<FieldConfig<AdmissionFormValues>> = [
  { key: 'applicantName', label: 'Applicant Name', type: 'text', placeholder: 'e.g. Elena Rostova Jr.' },
  { key: 'gradeApplied', label: 'Grade Applied (6–12)', type: 'number', min: 6, max: 12 },
  { key: 'guardianName', label: 'Guardian Name', type: 'text', placeholder: 'e.g. Henrik Lindstrom' },
  { key: 'appliedDate', label: 'Application Date', type: 'date' },
  {
    key: 'status',
    label: 'Admission Status',
    type: 'select',
    options: ['Applied', 'Waitlisted', 'Enrolled', 'Rejected'],
  },
];

const EMPTY_FORM: AdmissionFormValues = {
  applicantName: '',
  gradeApplied: 9,
  guardianName: '',
  appliedDate: '2026-12-12',
  status: 'Applied',
};

const STATUS_BADGE: Record<AdmissionStatus, string> = {
  Applied: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 ring-1 ring-sky-500/30',
  'Under Review': 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-500/30',
  Waitlisted: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/30',
  Approved: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  Enrolled: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  Rejected: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-500/30',
};

const STAGE_COLOR: Record<AdmissionStatus, string> = {
  Applied: 'var(--accent)',
  'Under Review': 'var(--theme-secondary)',
  Waitlisted: 'var(--warning)',
  Approved: 'var(--success)',
  Enrolled: 'var(--success)',
  Rejected: 'var(--danger)',
};

function toGradeBand(num: number): GradeBand {
  if (num === 6 || num === 7 || num === 8 || num === 9 || num === 10 || num === 11 || num === 12) {
    return num;
  }
  return 9;
}

export function AdmissionsView({
  admissions,
  onAddAdmission,
  onUpdateAdmission,
  onDeleteAdmission,
}: AdmissionsViewProps) {
  const prefersReducedMotion = usePrefersReducedMotion();

  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'All' | AdmissionStatus>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingApp, setEditingApp] = useState<AdmissionApplication | null>(null);
  const [deletingApp, setDeletingApp] = useState<AdmissionApplication | null>(null);

  const stageCounts = useMemo(() => {
    const applied = admissions.filter((a) => a.status === 'Applied').length;
    const waitlisted = admissions.filter((a) => a.status === 'Waitlisted').length;
    const enrolled = admissions.filter((a) => a.status === 'Enrolled').length;
    const rejected = admissions.filter((a) => a.status === 'Rejected').length;
    return { total: admissions.length, applied, waitlisted, enrolled, rejected };
  }, [admissions]);

  const funnelChartData = useMemo(() => {
    const stages: AdmissionStatus[] = ['Applied', 'Waitlisted', 'Enrolled', 'Rejected'];
    return stages.map((stage) => {
      const group = admissions.filter((a) => a.status === stage);
      const gradeSummary = Array.from(new Set(group.map((a) => `G${a.gradeApplied}`))).join(', ');
      return {
        stage,
        count: group.length,
        detail:
          group.length > 0
            ? `${group.length} applicant${group.length === 1 ? '' : 's'} (${gradeSummary})`
            : 'No applications in this stage',
      };
    });
  }, [admissions]);

  const filteredApps = useMemo(() => {
    const q = search.trim().toLowerCase();
    return admissions.filter((app) => {
      const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
      const matchesSearch =
        q.length === 0 ||
        app.applicantName.toLowerCase().includes(q) ||
        app.guardianName.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [admissions, search, statusFilter]);

  const resetFilters = (): void => {
    setSearch('');
    setStatusFilter('All');
  };

  const hasActiveFilters = search.trim().length > 0 || statusFilter !== 'All';

  const selectedStage = useMemo(
    () =>
      statusFilter === 'All'
        ? null
        : funnelChartData.find((f) => f.stage === statusFilter) ?? null,
    [funnelChartData, statusFilter]
  );

  const initialValues: AdmissionFormValues = editingApp
    ? {
        applicantName: editingApp.applicantName,
        gradeApplied: editingApp.gradeApplied,
        guardianName: editingApp.guardianName,
        appliedDate: editingApp.appliedDate,
        status: editingApp.status,
      }
    : EMPTY_FORM;

  const columns: Array<TableColumn<AdmissionApplication>> = [
    {
      key: 'applicant',
      header: 'Applicant',
      minWidth: '180px',
      sortable: true,
      sortValue: (a) => a.applicantName,
      render: (app) => (
        <span className="font-semibold text-[var(--text)] wrap-anywhere">{app.applicantName}</span>
      ),
    },
    {
      key: 'gradeApplied',
      header: 'Grade Applied',
      sortable: true,
      sortValue: (a) => a.gradeApplied,
      render: (app) => (
        <span className="text-[var(--text-muted)] tabular-nums">Grade {app.gradeApplied}</span>
      ),
    },
    {
      key: 'guardian',
      header: 'Guardian',
      sortable: true,
      sortValue: (a) => a.guardianName,
      render: (app) => <span className="text-[var(--text-muted)] wrap-anywhere">{app.guardianName}</span>,
    },
    {
      key: 'appliedDate',
      header: 'Applied Date',
      sortable: true,
      sortValue: (a) => a.appliedDate,
      render: (app) => (
        <span className="font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
          {app.appliedDate}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      align: 'right',
      sortable: true,
      sortValue: (a) => a.status,
      render: (app) => (
        <span
          className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[app.status]}`}
        >
          {app.status}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (app) => (
        <TableRowActions
          compact
          entityLabel={app.applicantName}
          onEdit={() => {
            setEditingApp(app);
            setFormOpen(true);
          }}
          onDelete={() => setDeletingApp(app)}
        />
      ),
    },
  ];

  return (
    <PageLayout>
      <PageHeader
        title="Admissions Pipeline"
        subtitle="Manage prospective learner applications, waitlists, and intake confirmations"
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingApp(null);
              setFormOpen(true);
            }}
            className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Add Applicant</span>
          </button>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Applicants"
          value={stageCounts.total}
          caption="Show all"
          icon={FileText}
          tone="accent"
          active={statusFilter === 'All'}
          onClick={resetFilters}
        />
        <StatCard
          label="New Applied"
          value={stageCounts.applied}
          caption="Filter applied"
          icon={Clock}
          tone="accent"
          active={statusFilter === 'Applied'}
          onClick={() => setStatusFilter((p) => (p === 'Applied' ? 'All' : 'Applied'))}
        />
        <StatCard
          label="Waitlisted"
          value={stageCounts.waitlisted}
          caption="Filter waitlist"
          icon={Hourglass}
          tone="warning"
          active={statusFilter === 'Waitlisted'}
          onClick={() => setStatusFilter((p) => (p === 'Waitlisted' ? 'All' : 'Waitlisted'))}
        />
        <StatCard
          label="Enrolled Confirmed"
          value={stageCounts.enrolled}
          caption="Filter enrolled"
          icon={UserCheck}
          tone="success"
          active={statusFilter === 'Enrolled'}
          onClick={() => setStatusFilter((p) => (p === 'Enrolled' ? 'All' : 'Enrolled'))}
        />
      </section>

      <Card
        title="Intake Funnel Distribution"
        subtitle="Click any admissions stage bar to filter applicant records below"
      >
        <div className="h-[195px] w-full">
          <ResponsiveContainer width="100%" height={195}>
            <BarChart
              data={funnelChartData}
              margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
              onClick={(state) => {
                const match = funnelChartData.find((f) => f.stage === String(state?.activeLabel ?? ''));
                if (match) {
                  setStatusFilter((prev) => (prev === match.stage ? 'All' : match.stage));
                }
              }}
            >
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="stage"
                stroke="var(--text-muted)"
                tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                allowDecimals={false}
                stroke="var(--text-muted)"
                tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{ fill: 'var(--accent-soft)' }}
                content={
                  <InteractiveChartTooltip
                    valueFormatter={(val) => `${val} applicant${Number(val) === 1 ? '' : 's'}`}
                    subtitle={(p) => (typeof p.detail === 'string' ? p.detail : undefined)}
                    hint="Click stage bar to filter pipeline table"
                  />
                }
              />
              <Bar
                dataKey="count"
                name="Applicants"
                radius={[6, 6, 0, 0]}
                cursor="pointer"
                isAnimationActive={!prefersReducedMotion}
                animationDuration={440}
              >
                {funnelChartData.map((entry) => (
                  <Cell
                    key={entry.stage}
                    fill={STAGE_COLOR[entry.stage]}
                    fillOpacity={statusFilter !== 'All' && statusFilter !== entry.stage ? 0.35 : 0.92}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {selectedStage ? (
          <ChartDrilldownBanner
            label={`${selectedStage.stage} Stage`}
            detail={selectedStage.detail}
            onClear={() => setStatusFilter('All')}
          />
        ) : null}
      </Card>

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
              placeholder="Search applicant or guardian name..."
              aria-label="Search admissions applications"
              className="theme-input h-10 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-[14px]"
            />
          </div>

          <select
            id="admissions-status-filter"
            aria-label="Filter applications by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | AdmissionStatus)}
            className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
          >
            {(['All', 'Applied', 'Waitlisted', 'Enrolled', 'Rejected'] as const).map((status) => (
              <option key={status} value={status}>
                {status === 'All' ? 'All Applications' : status}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span className="tabular-nums">
            Showing {filteredApps.length} of {admissions.length} applications
          </span>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="font-medium text-[var(--accent-text)] hover:underline"
            >
              Reset filters
            </button>
          ) : null}
        </div>
      </Card>

      <Table
        data={filteredApps}
        columns={columns}
        getRowKey={(app) => app.id}
        emptyTitle="No applications found"
        emptyMessage="Adjust the status filter or add a new prospective student application."
        emptyAction={
          hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[14px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
            >
              Clear Filters
            </button>
          ) : undefined
        }
        mobileTitle={(app) => app.applicantName}
        mobileBadge={(app) => (
          <span
            className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[app.status]}`}
          >
            {app.status}
          </span>
        )}
      />

      <EntityFormModal<AdmissionFormValues>
        open={formOpen}
        title={editingApp ? 'Update Application' : 'New Admission Application'}
        subtitle="Prospective student intake and enrollment decision"
        submitLabel={editingApp ? 'Save Application' : 'Add Applicant'}
        fields={ADMISSION_FIELDS}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingApp(null);
        }}
        onSubmit={(values) => {
          if (editingApp) {
            onUpdateAdmission({
              ...editingApp,
              applicantName: values.applicantName.trim(),
              gradeApplied: toGradeBand(values.gradeApplied),
              guardianName: values.guardianName.trim(),
              appliedDate: values.appliedDate,
              status: values.status,
            });
          } else {
            onAddAdmission({
              id: `adm-${Date.now()}`,
              applicantName: values.applicantName.trim(),
              gradeApplied: toGradeBand(values.gradeApplied),
              guardianName: values.guardianName.trim(),
              appliedDate: values.appliedDate,
              status: values.status,
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingApp !== null}
        entityType="Application"
        itemLabel={
          deletingApp ? `${deletingApp.applicantName} (Grade ${deletingApp.gradeApplied})` : ''
        }
        onClose={() => setDeletingApp(null)}
        onConfirm={() => {
          if (deletingApp) {
            onDeleteAdmission(deletingApp.id, deletingApp.applicantName);
          }
        }}
      />
    </PageLayout>
  );
}
