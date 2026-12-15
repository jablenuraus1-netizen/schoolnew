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
import { useLanguage } from '../../context/LanguageContext';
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
import { NeuralKpiGrid, StatCard } from '../StatCard';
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
  if (num >= 1 && num <= 12 && Number.isInteger(num)) {
    return num as GradeBand;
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
  const { b, n, formatGrade, formatDhakaDate, localizeValue } = useLanguage();

  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'All' | AdmissionStatus>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingApp, setEditingApp] = useState<AdmissionApplication | null>(null);
  const [deletingApp, setDeletingApp] = useState<AdmissionApplication | null>(null);

  const admissionFields = useMemo<Array<FieldConfig<AdmissionFormValues>>>(
    () => [
      {
        key: 'applicantName',
        label: b('Applicant Name', 'আবেদনকারীর নাম'),
        type: 'text',
        placeholder: b('e.g. Fahim Faisal', 'যেমন: ফাহিম ফয়সাল'),
      },
      {
        key: 'gradeApplied',
        label: b('Grade Applied (1–12)', 'আবেদিত শ্রেণি (১–১২)'),
        type: 'number',
        min: 1,
        max: 12,
      },
      {
        key: 'guardianName',
        label: b('Guardian Name', 'অভিভাবকের নাম'),
        type: 'text',
        placeholder: b('e.g. Monirul Faisal', 'যেমন: মনিরুল ফয়সাল'),
      },
      { key: 'appliedDate', label: b('Application Date', 'আবেদনের তারিখ'), type: 'date' },
      {
        key: 'status',
        label: b('Admission Status', 'ভর্তি অবস্থা'),
        type: 'select',
        options: ['Applied', 'Under Review', 'Waitlisted', 'Approved', 'Enrolled', 'Rejected'],
      },
    ],
    [b]
  );

  const stageCounts = useMemo(() => {
    const applied = admissions.filter(
      (a) => a.status === 'Applied' || a.status === 'Under Review'
    ).length;
    const waitlisted = admissions.filter((a) => a.status === 'Waitlisted').length;
    const enrolled = admissions.filter(
      (a) => a.status === 'Enrolled' || a.status === 'Approved'
    ).length;
    const rejected = admissions.filter((a) => a.status === 'Rejected').length;
    return { total: admissions.length, applied, waitlisted, enrolled, rejected };
  }, [admissions]);

  const funnelChartData = useMemo(() => {
    const stages: AdmissionStatus[] = [
      'Applied',
      'Under Review',
      'Waitlisted',
      'Approved',
      'Enrolled',
      'Rejected',
    ];
    return stages.map((stage) => {
      const group = admissions.filter((a) => a.status === stage);
      const gradeSummary = Array.from(new Set(group.map((a) => formatGrade(a.gradeApplied)))).join(', ');
      return {
        stage,
        label: localizeValue(stage),
        count: group.length,
        detail:
          group.length > 0
            ? b(
                `${group.length} applicant${group.length === 1 ? '' : 's'} (${gradeSummary})`,
                `${n(group.length)} জন আবেদনকারী (${gradeSummary})`
              )
            : b('No applications in this stage', 'এই ধাপে কোনো আবেদন নেই'),
      };
    });
  }, [admissions, formatGrade, localizeValue, b, n]);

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
      header: b('Applicant', 'আবেদনকারী'),
      minWidth: '180px',
      sortable: true,
      sortValue: (a) => a.applicantName,
      render: (app) => (
        <span className="font-semibold text-[var(--text)] wrap-anywhere">{app.applicantName}</span>
      ),
    },
    {
      key: 'gradeApplied',
      header: b('Grade Applied', 'আবেদিত শ্রেণি'),
      sortable: true,
      sortValue: (a) => a.gradeApplied,
      render: (app) => (
        <span className="text-[var(--text-muted)] tabular-nums">{formatGrade(app.gradeApplied)}</span>
      ),
    },
    {
      key: 'guardian',
      header: b('Guardian', 'অভিভাবক'),
      sortable: true,
      sortValue: (a) => a.guardianName,
      render: (app) => <span className="text-[var(--text-muted)] wrap-anywhere">{app.guardianName}</span>,
    },
    {
      key: 'appliedDate',
      header: b('Applied Date', 'আবেদনের তারিখ'),
      sortable: true,
      sortValue: (a) => a.appliedDate,
      render: (app) => (
        <span className="font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
          {formatDhakaDate(app.appliedDate)}
        </span>
      ),
    },
    {
      key: 'status',
      header: b('Status', 'অবস্থা'),
      align: 'right',
      sortable: true,
      sortValue: (a) => a.status,
      render: (app) => (
        <span
          className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[app.status]}`}
        >
          {localizeValue(app.status)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: b('Actions', 'কার্যক্রম'),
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
        title={b('Admissions Pipeline', 'ভর্তি কার্যক্রম ও আবেদন তালিকা')}
        subtitle={b(
          'Manage prospective learner applications, waitlists, and intake confirmations',
          'নতুন শিক্ষার্থীর ভর্তি আবেদন, অপেক্ষমাণ তালিকা এবং ভর্তি নিশ্চিতকরণ পরিচালনা করুন'
        )}
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingApp(null);
              setFormOpen(true);
            }}
            className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{b('Add Applicant', 'নতুন আবেদন যোগ')}</span>
          </button>
        }
      />

      <NeuralKpiGrid totalNeurons={4}>
        <StatCard
          neuronNumber={1}
          label={b('Total Applicants', 'মোট আবেদনকারী')}
          value={n(stageCounts.total)}
          line1={b('Intake pipeline', 'ভর্তি প্রক্রিয়া')}
          line2={b('Show all applicants', 'সকল আবেদনকারী দেখুন')}
          caption={b('Show all', 'সকল')}
          icon={FileText}
          tone="teal"
          active={statusFilter === 'All'}
          onClick={resetFilters}
        />
        <StatCard
          neuronNumber={2}
          label={b('Pending Review', 'পর্যালোচনাধীন আবেদন')}
          value={n(stageCounts.applied)}
          line1={b('Applied & review', 'নতুন ও যাচাইকৃত আবেদন')}
          line2={b('Filter applied stage', 'আবেদিত ধাপ দেখুন')}
          caption={b('Filter applied', 'আবেদিত')}
          icon={Clock}
          tone="violet"
          active={statusFilter === 'Applied'}
          onClick={() => setStatusFilter((p) => (p === 'Applied' ? 'All' : 'Applied'))}
        />
        <StatCard
          neuronNumber={3}
          label={b('Waitlisted', 'অপেক্ষমাণ তালিকা')}
          value={n(stageCounts.waitlisted)}
          line1={b('Seat hold queue', 'আসন অপেক্ষা তালিকা')}
          line2={b('Filter waitlist', 'অপেক্ষমাণ দেখুন')}
          caption={b('Filter waitlist', 'অপেক্ষমাণ')}
          icon={Hourglass}
          tone="gold"
          active={statusFilter === 'Waitlisted'}
          onClick={() => setStatusFilter((p) => (p === 'Waitlisted' ? 'All' : 'Waitlisted'))}
        />
        <StatCard
          neuronNumber={4}
          label={b('Approved & Enrolled', 'অনুমোদিত ও ভর্তিকৃত')}
          value={n(stageCounts.enrolled)}
          line1={b('Accepted offers', 'গৃহীত ভর্তি আবেদন')}
          line2={b('Filter approved', 'অনুমোদিত দেখুন')}
          caption={b('Filter approved', 'অনুমোদিত')}
          icon={UserCheck}
          tone="teal"
          active={statusFilter === 'Approved'}
          onClick={() => setStatusFilter((p) => (p === 'Approved' ? 'All' : 'Approved'))}
        />
      </NeuralKpiGrid>

      <Card
        title={b('Intake Funnel Distribution', 'ভর্তি ধাপভিত্তিক পরিসংখ্যান')}
        subtitle={b(
          'Click any admissions stage bar to filter applicant records below',
          'নিচের আবেদন তালিকা ছাঁকতে যেকোনো ধাপের স্তম্ভে ক্লিক করুন'
        )}
      >
        <div className="h-[205px] min-w-0 w-full">
          <ResponsiveContainer width="100%" height={205}>
            <BarChart
              data={funnelChartData}
              margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
              onClick={(state) => {
                const match = funnelChartData.find((f) => f.label === String(state?.activeLabel ?? ''));
                if (match) {
                  setStatusFilter((prev) => (prev === match.stage ? 'All' : match.stage));
                }
              }}
            >
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="label"
                stroke="var(--text-muted)"
                tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                width={34}
                allowDecimals={false}
                stroke="var(--text-muted)"
                tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v: number) => n(v)}
              />
              <Tooltip
                cursor={{ fill: 'var(--accent-soft)' }}
                content={
                  <InteractiveChartTooltip
                    valueFormatter={(val) =>
                      b(
                        `${val} applicant${Number(val) === 1 ? '' : 's'}`,
                        `${n(val)} জন আবেদনকারী`
                      )
                    }
                    subtitle={(p) => (typeof p.detail === 'string' ? p.detail : undefined)}
                    hint={b('Click stage bar to filter pipeline table', 'আবেদন ছাঁকতে ক্লিক করুন')}
                  />
                }
              />
              <Bar
                dataKey="count"
                name={b('Applicants', 'আবেদনকারী')}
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
            label={selectedStage.label}
            detail={selectedStage.detail}
            onClear={() => setStatusFilter('All')}
          />
        ) : null}
      </Card>

      <Card>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={b('Search applicant or guardian name...', 'আবেদনকারী বা অভিভাবকের নাম খুঁজুন...')}
              aria-label={b('Search admissions applications', 'ভর্তি আবেদন অনুসন্ধান')}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-base sm:text-[14px]"
            />
          </div>

          <select
            id="admissions-status-filter"
            aria-label={b('Filter applications by status', 'অবস্থা অনুযায়ী আবেদন ছাঁকুন')}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | AdmissionStatus)}
            className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full sm:w-auto rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
          >
            {(['All', 'Applied', 'Under Review', 'Waitlisted', 'Approved', 'Enrolled', 'Rejected'] as const).map(
              (status) => (
                <option key={status} value={status}>
                  {status === 'All' ? b('All Applications', 'সকল আবেদন') : localizeValue(status)}
                </option>
              )
            )}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span className="tabular-nums">
            {b(
              `Showing ${filteredApps.length} of ${admissions.length} applications`,
              `${n(admissions.length)}টি আবেদনের মধ্যে ${n(filteredApps.length)}টি প্রদর্শিত`
            )}
          </span>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-[40px] items-center font-medium text-[var(--accent-text)] hover:underline"
            >
              {b('Reset filters', 'ছাঁকনি মুছুন')}
            </button>
          ) : null}
        </div>
      </Card>

      <Table
        data={filteredApps}
        columns={columns}
        getRowKey={(app) => app.id}
        emptyTitle={b('No applications found', 'কোনো আবেদন পাওয়া যায়নি')}
        emptyMessage={b(
          'Adjust the status filter or add a new prospective student application.',
          'অবস্থা ছাঁকনি পরিবর্তন করুন অথবা নতুন ভর্তি আবেদন যোগ করুন।'
        )}
        emptyAction={
          hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[48px] sm:min-h-[38px] rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[14px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
            >
              {b('Clear Filters', 'সব ছাঁকনি মুছুন')}
            </button>
          ) : undefined
        }
        mobileTitle={(app) => app.applicantName}
        mobileBadge={(app) => (
          <span
            className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[app.status]}`}
          >
            {localizeValue(app.status)}
          </span>
        )}
      />

      <EntityFormModal<AdmissionFormValues>
        open={formOpen}
        title={editingApp ? b('Update Application', 'ভর্তি আবেদন হালনাগাদ') : b('New Admission Application', 'নতুন ভর্তি আবেদন')}
        subtitle={b('Prospective student intake and enrollment decision', 'নতুন শিক্ষার্থীর আবেদন ও ভর্তি সিদ্ধান্ত')}
        submitLabel={editingApp ? b('Save Application', 'সংরক্ষণ করুন') : b('Add Applicant', 'আবেদন যোগ করুন')}
        fields={admissionFields}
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
        entityType={b('Application', 'ভর্তি আবেদন')}
        itemLabel={
          deletingApp ? `${deletingApp.applicantName} (${formatGrade(deletingApp.gradeApplied)})` : ''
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
