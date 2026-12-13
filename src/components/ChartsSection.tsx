import { useMemo, useState } from 'react';
import { BarChart3, PieChart as PieChartIcon } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ATTENDANCE_TRENDS, DEPARTMENT_METRICS } from '../data/mockSchoolData';
import type { Department, DepartmentMetric, Timeframe } from '../types/school';

type DepartmentFilter = 'All' | Department;
type ChartMode = 'bar' | 'pie';

interface ChartTooltipEntry {
  name?: string | number;
  value?: number | string;
  color?: string;
  payload?: DepartmentMetric;
}

interface CustomChartTooltipProps {
  active?: boolean;
  payload?: ChartTooltipEntry[];
  label?: string | number;
  unit?: string;
}

function CustomChartTooltip({
  active,
  payload,
  label,
  unit = '%',
}: CustomChartTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  return (
    <div className="theme-glass-panel rounded-xl px-3.5 py-2.5 text-xs shadow-2xl">
      {label !== undefined ? (
        <p className="mb-1.5 font-medium text-[var(--theme-text)]">{String(label)}</p>
      ) : null}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={`${String(entry.name)}-${idx}`} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-[var(--theme-text-muted)]">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color ?? 'var(--theme-primary)' }}
              />
              <span>{String(entry.name ?? 'Value')}</span>
            </span>
            <span className="font-mono font-medium text-[var(--theme-text)] tabular-nums">
              {entry.value}
              {unit}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const TIMEFRAMES: Timeframe[] = ['Weekly', 'Monthly', 'Term'];
const DEPARTMENTS: DepartmentFilter[] = ['All', 'STEM', 'Humanities', 'Arts', 'Athletics'];

export function ChartsSection() {
  const [timeframe, setTimeframe] = useState<Timeframe>('Weekly');
  const [departmentFilter, setDepartmentFilter] = useState<DepartmentFilter>('All');
  const [chartMode, setChartMode] = useState<ChartMode>('bar');

  const trendData = ATTENDANCE_TRENDS[timeframe];

  const filteredDepartments = useMemo(() => {
    if (departmentFilter === 'All') {
      return DEPARTMENT_METRICS;
    }
    return DEPARTMENT_METRICS.filter((item) => item.department === departmentFilter);
  }, [departmentFilter]);

  const totalSeats = useMemo(
    () => filteredDepartments.reduce((sum, item) => sum + item.enrolledSeats, 0),
    [filteredDepartments]
  );

  return (
    <section aria-label="Academic Analytics" className="grid grid-cols-1 gap-4 xl:grid-cols-12">
      <div
        style={{ animationDelay: '180ms' }}
        className="theme-glass-panel card-enter min-w-0 rounded-2xl p-5 xl:col-span-7 motion-reduce:animate-none"
      >
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-[var(--theme-text)]">
              Attendance &amp; Engagement Trend
            </h2>
            <p className="text-xs text-[var(--theme-text-subtle)]">
              Daily campus presence compared against classroom participation
            </p>
          </div>

          <div
            role="group"
            aria-label="Select timeframe"
            className="inline-flex w-fit items-center gap-1 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-1"
          >
            {TIMEFRAMES.map((item) => {
              const active = timeframe === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTimeframe(item)}
                  aria-pressed={active}
                  className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none ${
                    active
                      ? 'theme-segment-active'
                      : 'text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        <div className="min-h-[280px] w-full">
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={trendData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="attendanceThemeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--theme-primary)" stopOpacity={0.36} />
                  <stop offset="95%" stopColor="var(--theme-primary)" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="engagementThemeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--theme-secondary)" stopOpacity={0.34} />
                  <stop offset="95%" stopColor="var(--theme-secondary)" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--theme-chart-grid)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="label"
                stroke="var(--theme-text-subtle)"
                tick={{ fill: 'var(--theme-text-subtle)', fontSize: 12 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                domain={[80, 100]}
                stroke="var(--theme-text-subtle)"
                tick={{ fill: 'var(--theme-text-subtle)', fontSize: 12, className: 'tabular-nums font-mono' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val: number) => `${val}%`}
              />
              <Tooltip content={<CustomChartTooltip unit="%" />} />
              <Area
                type="monotone"
                dataKey="attendance"
                name="Attendance"
                stroke="var(--theme-primary)"
                strokeWidth={2.2}
                fillOpacity={1}
                fill="url(#attendanceThemeGrad)"
              />
              <Area
                type="monotone"
                dataKey="engagement"
                name="Engagement"
                stroke="var(--theme-secondary)"
                strokeWidth={2.2}
                fillOpacity={1}
                fill="url(#engagementThemeGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div
        style={{ animationDelay: '240ms' }}
        className="theme-glass-panel card-enter min-w-0 rounded-2xl p-5 xl:col-span-5 motion-reduce:animate-none"
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-[var(--theme-text)]">
              Grade &amp; Department Breakdown
            </h2>
            <p className="text-xs text-[var(--theme-text-subtle)]">
              Enrolled course seats across academic divisions
            </p>
          </div>

          <div
            role="group"
            aria-label="Chart visualization style"
            className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-1"
          >
            <button
              type="button"
              onClick={() => setChartMode('bar')}
              aria-label="Bar chart view"
              aria-pressed={chartMode === 'bar'}
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none ${
                chartMode === 'bar'
                  ? 'theme-segment-active'
                  : 'text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]'
              }`}
            >
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setChartMode('pie')}
              aria-label="Donut chart view"
              aria-pressed={chartMode === 'pie'}
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none ${
                chartMode === 'pie'
                  ? 'theme-segment-active'
                  : 'text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]'
              }`}
            >
              <PieChartIcon className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          role="group"
          aria-label="Filter by department"
          className="mb-3 flex flex-wrap items-center gap-1.5"
        >
          {DEPARTMENTS.map((dept) => {
            const active = departmentFilter === dept;
            return (
              <button
                key={dept}
                type="button"
                onClick={() => setDepartmentFilter(dept)}
                aria-pressed={active}
                className={`whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-secondary)] motion-reduce:transition-none ${
                  active
                    ? 'theme-secondary-active'
                    : 'bg-[var(--theme-surface)] text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]'
                }`}
              >
                {dept}
              </button>
            );
          })}
        </div>

        <div className="relative min-h-[280px] w-full">
          {chartMode === 'bar' ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart
                data={filteredDepartments}
                margin={{ top: 10, right: 8, left: -16, bottom: 0 }}
              >
                <CartesianGrid stroke="var(--theme-chart-grid)" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="department"
                  stroke="var(--theme-text-subtle)"
                  tick={{ fill: 'var(--theme-text-subtle)', fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="var(--theme-text-subtle)"
                  tick={{ fill: 'var(--theme-text-subtle)', fontSize: 12, className: 'tabular-nums font-mono' }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'var(--theme-surface-hover)' }}
                  content={<CustomChartTooltip unit=" seats" />}
                />
                <Bar
                  dataKey="enrolledSeats"
                  name="Enrolled Seats"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={52}
                >
                  {filteredDepartments.map((entry) => (
                    <Cell key={entry.department} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="relative h-[280px] w-full">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Tooltip content={<CustomChartTooltip unit=" seats" />} />
                  <Pie
                    data={filteredDepartments}
                    dataKey="enrolledSeats"
                    nameKey="department"
                    cx="50%"
                    cy="46%"
                    innerRadius={60}
                    outerRadius={92}
                    paddingAngle={4}
                    stroke="none"
                  >
                    {filteredDepartments.map((entry) => (
                      <Cell key={entry.department} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>

              <div className="pointer-events-none absolute inset-x-0 top-[46%] flex -translate-y-1/2 flex-col items-center justify-center text-center">
                <span className="font-display text-2xl font-semibold text-[var(--theme-text)] tabular-nums">
                  {totalSeats.toLocaleString()}
                </span>
                <span className="text-xs text-[var(--theme-text-subtle)]">Total Seats</span>
              </div>

              <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs">
                {filteredDepartments.map((item) => (
                  <div key={item.department} className="flex items-center gap-1.5 text-[var(--theme-text-muted)]">
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span>{item.department}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
