import { useMemo, useState } from 'react';
import { Award, FileCheck, GraduationCap, Plus, Search } from 'lucide-react';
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
import type { PrintDocumentPayload, ReportCard, ReportStatus, Student } from '../../types/school';
import { Card } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityAvatar } from '../EntityAvatar';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { ChartDrilldownBanner, InteractiveChartTooltip } from '../InteractiveChart';
import { PageHeader } from '../PageHeader';
import { NeuralKpiGrid, StatCard } from '../StatCard';
import { Table } from '../Table';
import type { TableColumn } from '../Table';
import { TableRowActions } from '../TableActionButtons';
import {
  LineDrawingChart,
  BarGrowthChart,
  DonutRotationChart,
  SparklineChart,
  AreaWaveChart,
  RadialProgressRings,
  StackedBarChart,
  NeuronScatterPulseChart,
  LivePulsingPieGauge,
  HorizontalProgressBars,
} from '../charts/AdvancedCharts';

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

type GpaTierKey = 'All' | 'Honors' | 'Merit' | 'Standard';

const EMPTY_FORM: ReportFormValues = {
  studentName: '',
  term: 'First Term 2026',
  gpa: 4.5,
  averageScore: 86,
  rank: 'Top 10%',
  status: 'Draft',
  remarks: '',
};

const STATUS_FILTERS: Array<'All' | ReportStatus> = ['All', 'Published', 'Draft'];

const STATUS_BADGE: Record<ReportStatus, string> = {
  Published: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  Draft: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/30',
};

function getGpaTier(gpa: number): Exclude<GpaTierKey, 'All'> {
  if (gpa >= 4.5) return 'Honors';
  if (gpa >= 4.0) return 'Merit';
  return 'Standard';
}

export function ReportsView({
  reports,
  students = [],
  onAddReport,
  onUpdateReport,
  onDeleteReport,
  onPrintDocument,
}: ReportsViewProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const { t, b, n, formatGPA, formatPercent, localizeValue } = useLanguage();

  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'All' | ReportStatus>('All');
  const [tierFilter, setTierFilter] = useState<GpaTierKey>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingReport, setEditingReport] = useState<ReportCard | null>(null);
  const [deletingReport, setDeletingReport] = useState<ReportCard | null>(null);

  const reportFields = useMemo<Array<FieldConfig<ReportFormValues>>>(
    () => [
      {
        key: 'studentName',
        label: b('Student Name', 'শিক্ষার্থীর নাম'),
        type: 'text',
        placeholder: b('e.g. Tanvir Ahmed', 'যেমন: তানভীর আহমেদ'),
      },
      {
        key: 'term',
        label: b('Academic Term', 'সাময়িক পরীক্ষা'),
        type: 'text',
        placeholder: b('First Term 2026', 'প্রথম সাময়িক ২০২৬'),
      },
      {
        key: 'gpa',
        label: b('Term GPA (0.00–5.00)', 'সাময়িক জিপিএ (০.০০–৫.০০)'),
        type: 'number',
        min: 0,
        max: 5,
        step: 0.01,
      },
      {
        key: 'averageScore',
        label: b('Average Score (%)', 'গড় নম্বর (%)'),
        type: 'number',
        min: 0,
        max: 100,
      },
      {
        key: 'rank',
        label: b('Cohort Standing / Rank', 'মেধাক্রম'),
        type: 'text',
        placeholder: b('e.g. Top 5%', 'যেমন: শীর্ষ ৫%'),
      },
      {
        key: 'status',
        label: b('Publication Status', 'প্রকাশের অবস্থা'),
        type: 'select',
        options: ['Draft', 'Published'],
      },
      {
        key: 'remarks',
        label: b('Advisor Remarks', 'শ্রেণি শিক্ষকের মন্তব্য'),
        type: 'textarea',
        placeholder: b(
          'Summary of mastery, conduct, and term honors...',
          'পড়াশোনায় অগ্রগতি, আচরণ এবং ফলাফল সংক্রান্ত মন্তব্য...'
        ),
      },
    ],
    [b]
  );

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
    const honorCount = reports.filter((r) => r.gpa >= 4.5).length;
    return { count, avgGpa, publishedCount, honorCount };
  }, [reports]);

  const tierLabels: Record<Exclude<GpaTierKey, 'All'>, string> = useMemo(
    () => ({
      Honors: b('Honors (4.50+)', 'গৌরব (৪.৫০+)'),
      Merit: b('Merit (4.00–4.49)', 'মেধা (৪.০০–৪.৪৯)'),
      Standard: b('Standard (<4.00)', 'সাধারণ (<৪.০০)'),
    }),
    [b]
  );

  const tierChartData = useMemo(() => {
    const tiers: Array<{ key: Exclude<GpaTierKey, 'All'>; color: string }> = [
      { key: 'Honors', color: 'var(--success)' },
      { key: 'Merit', color: 'var(--accent)' },
      { key: 'Standard', color: 'var(--warning)' },
    ];
    return tiers.map(({ key, color }) => {
      const group = reports.filter((r) => getGpaTier(r.gpa) === key);
      const meanScore =
        group.length > 0
          ? Math.round(group.reduce((s, r) => s + r.averageScore, 0) / group.length)
          : 0;
      return {
        tierKey: key,
        tier: tierLabels[key],
        color,
        count: group.length,
        meanScore,
        detail: b(
          `${group.length} transcript${group.length === 1 ? '' : 's'} · ${meanScore}% avg score`,
          `${n(group.length)}টি নম্বরপত্র · গড় নম্বর ${formatPercent(meanScore)}`
        ),
      };
    });
  }, [reports, tierLabels, b, n, formatPercent]);

  const filteredReports = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports.filter((rep) => {
      const matchesStatus = statusFilter === 'All' || rep.status === statusFilter;
      const matchesTier = tierFilter === 'All' || getGpaTier(rep.gpa) === tierFilter;
      const matchesSearch =
        q.length === 0 ||
        rep.studentName.toLowerCase().includes(q) ||
        rep.term.toLowerCase().includes(q) ||
        rep.rank.toLowerCase().includes(q);
      return matchesStatus && matchesTier && matchesSearch;
    });
  }, [reports, search, statusFilter, tierFilter]);

  const resetFilters = (): void => {
    setSearch('');
    setStatusFilter('All');
    setTierFilter('All');
  };

  const hasActiveFilters =
    search.trim().length > 0 || statusFilter !== 'All' || tierFilter !== 'All';

  const selectedTier = useMemo(
    () =>
      tierFilter === 'All'
        ? null
        : tierChartData.find((item) => item.tierKey === tierFilter) ?? null,
    [tierChartData, tierFilter]
  );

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
      header: b('Student & Remarks', 'শিক্ষার্থী ও মন্তব্য'),
      minWidth: '240px',
      wrap: true,
      sortable: true,
      sortValue: (r) => r.studentName,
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
              <p className="m-0 text-[12px] text-[var(--text-muted)] wrap-anywhere">
                {localizeValue(rep.remarks)}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'term',
      header: b('Term', 'সাময়িক'),
      sortable: true,
      sortValue: (r) => r.term,
      render: (rep) => (
        <span className="text-[var(--text-muted)]">{localizeValue(rep.term)}</span>
      ),
    },
    {
      key: 'gpa',
      header: b('GPA / Avg', 'জিপিএ ও গড়'),
      align: 'right',
      sortable: true,
      sortValue: (r) => r.gpa,
      render: (rep) => (
        <div className="tabular-nums">
          <p className="m-0 font-mono font-semibold text-[var(--accent-text)]">
            {b(`${rep.gpa.toFixed(2)} GPA`, `জিপিএ ${formatGPA(rep.gpa)}`)}
          </p>
          <p className="m-0 font-mono text-[12px] text-[var(--text-muted)]">
            {formatPercent(rep.averageScore)} {b('avg', 'গড়')}
          </p>
        </div>
      ),
    },
    {
      key: 'rank',
      header: b('Standing', 'মেধাক্রম'),
      sortable: true,
      sortValue: (r) => r.rank,
      render: (rep) => (
        <span className="text-[12px] font-semibold text-[var(--success)]">
          {localizeValue(rep.rank)}
        </span>
      ),
    },
    {
      key: 'status',
      header: b('Status', 'অবস্থা'),
      align: 'right',
      sortable: true,
      sortValue: (r) => r.status,
      render: (rep) => (
        <span
          className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[rep.status]}`}
        >
          {localizeValue(rep.status)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: b('Actions', 'কার্যক্রম'),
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
            printLabel={b('Transcript', 'নম্বরপত্র')}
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
        title={b('Report Cards & Transcripts', 'প্রগতিপত্র ও নম্বরপত্র')}
        subtitle={b(
          'Review term GPA averages, honor roll standings, and print signed official transcripts',
          'সাময়িক জিপিএ (৫.০০ স্কেল), মেধা তালিকা এবং স্বাক্ষরিত নম্বরপত্র পর্যালোচনা ও মুদ্রণ'
        )}
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingReport(null);
              setFormOpen(true);
            }}
            className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{b('Add Report Card', 'নতুন নম্বরপত্র')}</span>
          </button>
        }
      />

      <NeuralKpiGrid totalNeurons={3}>
        <StatCard
          neuronNumber={1}
          label={b('Mean Term GPA', 'সাময়িক গড় জিপিএ')}
          value={formatGPA(summary.avgGpa)}
          line1={b('Academic standing (5.00 scale)', 'শিক্ষামূলক মান (৫.০০ স্কেল)')}
          line2={b('Show all transcripts', 'সকল নম্বরপত্র দেখুন')}
          caption={b('Show all transcripts', 'সকল নম্বরপত্র')}
          icon={GraduationCap}
          tone="teal"
          active={!hasActiveFilters}
          onClick={resetFilters}
        />
        <StatCard
          neuronNumber={2}
          label={b('Honor Roll (GPA >= 4.50)', 'মেধাবী তালিকা (জিপিএ >= ৪.৫০)')}
          value={summary.honorCount}
          line1={b('High honors cohort', 'শীর্ষ মেধাবী শিক্ষার্থী')}
          line2={b('Filter 4.50+ Honors', '৪.৫০+ জিপিএ ছাঁকুন')}
          caption={b('Filter 4.50+ Honors', '৪.৫০+ জিপিএ')}
          icon={Award}
          tone="gold"
          active={tierFilter === 'Honors'}
          onClick={() => setTierFilter((p) => (p === 'Honors' ? 'All' : 'Honors'))}
        />
        <StatCard
          neuronNumber={3}
          label={b('Published Transcripts', 'প্রকাশিত নম্বরপত্র')}
          value={`${n(summary.publishedCount)}/${n(summary.count)}`}
          line1={b('Verified & signed', 'যাচাইকৃত ও স্বাক্ষরিত')}
          line2={b('Filter Published', 'প্রকাশিতগুলো দেখুন')}
          caption={b('Filter Published', 'প্রকাশিত')}
          icon={FileCheck}
          tone="violet"
          active={statusFilter === 'Published'}
          onClick={() => setStatusFilter((p) => (p === 'Published' ? 'All' : 'Published'))}
        />
      </NeuralKpiGrid>

      <Card
        title={b('Academic Standing Tiers', 'জিপিএ স্তরভিত্তিক বিভাজন')}
        subtitle={b(
          'Click any GPA tier bar to filter report cards below',
          'নিচের নম্বরপত্র ছাঁকতে যেকোনো স্তরে ক্লিক করুন'
        )}
      >
        <div className="h-[205px] min-w-0 w-full">
          <ResponsiveContainer width="100%" height={205}>
            <BarChart
              data={tierChartData}
              margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
              onClick={(state) => {
                const match = tierChartData.find((item) => item.tier === String(state?.activeLabel ?? ''));
                if (match) {
                  setTierFilter((prev) => (prev === match.tierKey ? 'All' : match.tierKey));
                }
              }}
            >
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="tier"
                stroke="var(--text-muted)"
                tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                width={34}
                allowDecimals={false}
                stroke="var(--text-muted)"
                tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v: number) => n(v)}
              />
              <Tooltip
                cursor={{ fill: 'var(--accent-soft)' }}
                content={
                  <InteractiveChartTooltip
                    valueFormatter={(val) =>
                      b(`${val} scholar${Number(val) === 1 ? '' : 's'}`, `${n(val)} জন শিক্ষার্থী`)
                    }
                    subtitle={(p) => (typeof p.detail === 'string' ? p.detail : undefined)}
                    hint={b('Click tier bar to filter transcripts', 'তালিকা ছাঁকতে ক্লিক করুন')}
                  />
                }
              />
              <Bar
                dataKey="count"
                name={b('Scholars', 'শিক্ষার্থী')}
                radius={[6, 6, 0, 0]}
                cursor="pointer"
                isAnimationActive={!prefersReducedMotion}
                animationDuration={440}
              >
                {tierChartData.map((entry) => (
                  <Cell
                    key={entry.tierKey}
                    fill={entry.color}
                    fillOpacity={tierFilter !== 'All' && tierFilter !== entry.tierKey ? 0.35 : 0.92}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {selectedTier ? (
          <ChartDrilldownBanner
            label={selectedTier.tier}
            detail={selectedTier.detail}
            onClear={() => setTierFilter('All')}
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
              placeholder={b('Search student, term, or standing...', 'শিক্ষার্থী, সাময়িক বা মেধাক্রম খুঁজুন...')}
              aria-label={b('Search report cards', 'নম্বরপত্র অনুসন্ধান')}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-base sm:text-[14px]"
            />
          </div>

          <select
            id="report-status-filter"
            aria-label={b('Filter report cards by status', 'অবস্থা অনুযায়ী নম্বরপত্র ছাঁকুন')}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | ReportStatus)}
            className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full sm:w-auto rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
          >
            {STATUS_FILTERS.map((st) => (
              <option key={st} value={st}>
                {st === 'All' ? b('All Transcripts', 'সকল নম্বরপত্র') : localizeValue(st)}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span className="tabular-nums">
            {b(
              `Showing ${filteredReports.length} of ${reports.length} transcripts`,
              `${n(reports.length)}টির মধ্যে ${n(filteredReports.length)}টি নম্বরপত্র প্রদর্শিত`
            )}
          </span>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-[40px] items-center font-medium text-[var(--accent-text)] hover:underline"
            >
              {b('Reset filters', 'ফিল্টার মুছুন')}
            </button>
          ) : null}
        </div>
      </Card>

      <Table
        data={filteredReports}
        columns={columns}
        getRowKey={(rep) => rep.id}
        emptyTitle={b('No transcripts found', 'কোনো নম্বরপত্র পাওয়া যায়নি')}
        emptyMessage={b(
          'Adjust your filter or generate a new student report card.',
          'ফিল্টার পরিবর্তন করুন অথবা নতুন নম্বরপত্র তৈরি করুন।'
        )}
        emptyAction={
          hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[48px] sm:min-h-[38px] rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[14px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
            >
              {b('Clear Filters', 'সব ফিল্টার মুছুন')}
            </button>
          ) : undefined
        }
        mobileTitle={(rep) => rep.studentName}
        mobileBadge={(rep) => (
          <span
            className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[rep.status]}`}
          >
            {localizeValue(rep.status)}
          </span>
        )}
      />

      <EntityFormModal<ReportFormValues>
        open={formOpen}
        title={editingReport ? b('Edit Report Card', 'নম্বরপত্র সম্পাদনা') : b('Create Report Card', 'নতুন নম্বরপত্র তৈরি')}
        subtitle={b(
          'Aggregated term GPA and faculty evaluation remarks',
          'সাময়িক জিপিএ (৫.০০ স্কেল) এবং শিক্ষকের মূল্যায়ন মন্তব্য'
        )}
        submitLabel={editingReport ? b('Save Report Card', 'সংরক্ষণ করুন') : b('Create Report Card', 'তৈরি করুন')}
        fields={reportFields}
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

      <div className="mt-8 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-[var(--theme-text)]">
            {t('overview.interactiveAnalytics')}
          </h2>
          <p className="text-xs text-[var(--theme-text-muted)]">
            {t('overview.interactiveSubtitle')}
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
          <LineDrawingChart />
          <BarGrowthChart />
          <DonutRotationChart />
          <SparklineChart />
          <AreaWaveChart />
          <RadialProgressRings />
          <StackedBarChart />
          <NeuronScatterPulseChart />
          <LivePulsingPieGauge />
          <HorizontalProgressBars />
        </div>
      </div>

      <DeleteConfirmModal
        open={deletingReport !== null}
        entityType={b('Report Card', 'নম্বরপত্র')}
        itemLabel={
          deletingReport ? `${deletingReport.studentName} (${localizeValue(deletingReport.term)})` : ''
        }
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
