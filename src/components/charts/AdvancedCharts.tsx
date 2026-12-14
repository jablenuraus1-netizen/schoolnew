import React, { useState, useEffect } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import { Download, Pause, Play, RefreshCw } from 'lucide-react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

export interface ChartTooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number | string; color?: string; payload?: Record<string, unknown> }>;
  label?: string;
  valueFormatter?: (val: number) => string;
}

export function GemRusChartTooltip({ active, payload, label, valueFormatter }: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-3 shadow-2xl backdrop-blur-md ring-1 ring-[var(--theme-primary)]/20">
      {label ? <p className="mb-1 text-xs font-semibold text-[var(--theme-primary)]">{label}</p> : null}
      <div className="space-y-1">
        {payload.map((item, idx) => (
          <div key={`tip-${idx}`} className="flex items-center justify-between gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-[var(--theme-text-muted)]">
              <span
                className="h-2 w-2 rounded-full shadow-[0_0_8px_var(--theme-primary)]"
                style={{ backgroundColor: item.color ?? 'var(--theme-primary)' }}
              />
              <span>{item.name}</span>
            </span>
            <span className="font-mono font-semibold text-[var(--theme-text)] tabular-nums">
              {valueFormatter && typeof item.value === 'number'
                ? valueFormatter(item.value)
                : String(item.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export interface VolcanicChartWrapperProps {
  title: string;
  subtitle?: string;
  children: (liveData: any[]) => React.ReactNode;
  initialData: any[];
  randomizer: (current: any[]) => any[];
}

export function VolcanicChartWrapper({
  title,
  subtitle,
  children,
  initialData,
  randomizer,
}: VolcanicChartWrapperProps) {
  const [data, setData] = useState<any[]>(initialData);
  const [isLive, setIsLive] = useState<boolean>(true);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [saveToast, setSaveToast] = useState<boolean>(false);

  useEffect(() => {
    setData(initialData);
  }, [initialData]);

  useEffect(() => {
    if (!isLive || isPaused) return;
    const interval = setInterval(() => {
      setData((prev) => randomizer(prev));
    }, 3200);
    return () => clearInterval(interval);
  }, [isLive, isPaused, randomizer]);

  const handleRandomize = () => {
    setData(randomizer(data));
  };

  const handleSave = () => {
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2200);
  };

  return (
    <div className="relative flex flex-col justify-between rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-5 shadow-[var(--shadow-2)] backdrop-blur-xl transition-all duration-300 hover:border-[var(--theme-primary)] hover:shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--theme-border)] pb-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold tracking-wide text-[var(--theme-text)] uppercase">{title}</h3>
            {isLive && !isPaused ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--theme-primary)] ring-1 ring-[var(--theme-primary)]/30">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--theme-primary)] animate-ping" />
                LIVE
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--theme-surface-alt)] px-2 py-0.5 text-[10px] font-semibold text-[var(--theme-text-muted)]">
                PAUSED
              </span>
            )}
          </div>
          {subtitle ? <p className="text-xs text-[var(--theme-text-muted)] mt-0.5">{subtitle}</p> : null}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleRandomize}
            title="Randomize Data"
            className="flex items-center gap-1 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] px-2.5 py-1 text-xs font-medium text-[var(--theme-text-muted)] hover:border-[var(--theme-primary)] hover:text-[var(--theme-primary)] transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Shuffle</span>
          </button>
          <button
            type="button"
            onClick={() => setIsPaused(!isPaused)}
            title={isPaused ? 'Resume Live Stream' : 'Pause Live Stream'}
            className="flex items-center gap-1 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] px-2.5 py-1 text-xs font-medium text-[var(--theme-text-muted)] hover:border-[var(--theme-primary)] hover:text-[var(--theme-primary)] transition-colors"
          >
            {isPaused ? <Play className="h-3.5 w-3.5 text-[var(--theme-primary)]" /> : <Pause className="h-3.5 w-3.5 text-[var(--theme-secondary)]" />}
            <span className="hidden sm:inline">{isPaused ? 'Resume' : 'Pause'}</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            title="Save Chart Snapshot"
            className="flex items-center gap-1 rounded-lg border border-[var(--theme-primary)] bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--theme-primary)] hover:opacity-90 transition-opacity"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Save</span>
          </button>
        </div>
      </div>

      {saveToast && (
        <div className="absolute right-4 top-14 z-20 rounded-lg bg-[var(--theme-primary)] px-3 py-1 text-xs font-bold text-[var(--theme-on-primary)] shadow-lg animate-fade-in">
          Chart Snapshot Saved!
        </div>
      )}

      <div className="w-full flex-1">{children(data)}</div>
    </div>
  );
}

// 1. Line Drawing Chart (Title with chart name removed per user request)
export function LineDrawingChart({
  initialData,
  title = 'Admissions & Enrollment Curve',
  subtitle = 'Continuous animated trajectory of monthly enrolled students',
}: {
  initialData?: any[];
  title?: string;
  subtitle?: string;
}) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const defaultData = initialData || [
    { month: 'Jan', current: 120, target: 100 },
    { month: 'Feb', current: 185, target: 160 },
    { month: 'Mar', current: 240, target: 210 },
    { month: 'Apr', current: 310, target: 280 },
    { month: 'May', current: 420, target: 360 },
    { month: 'Jun', current: 510, target: 450 },
    { month: 'Jul', current: 630, target: 550 },
  ];

  const randomizer = (prev: any[]) =>
    prev.map((item) => ({
      ...item,
      current: Math.round(item.current * (0.95 + Math.random() * 0.1)),
    }));

  return (
    <VolcanicChartWrapper title={title} subtitle={subtitle} initialData={defaultData} randomizer={randomizer}>
      {(liveData) => (
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={liveData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid stroke="var(--theme-chart-grid, var(--theme-border))" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" stroke="var(--theme-text-muted)" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--theme-text-muted)" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip content={<GemRusChartTooltip valueFormatter={(v) => `${v} Students`} />} />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px', color: 'var(--theme-text-muted)' }} />
              <Line
                type="monotone"
                dataKey="current"
                name="Enrolled"
                stroke="var(--theme-primary)"
                strokeWidth={3}
                dot={{ r: 4, fill: 'var(--theme-primary)', stroke: 'var(--theme-surface)', strokeWidth: 2 }}
                activeDot={{ r: 7, fill: 'var(--theme-primary)', stroke: 'var(--theme-surface)', strokeWidth: 2 }}
                isAnimationActive={!prefersReducedMotion}
              />
              <Line
                type="monotone"
                dataKey="target"
                name="Target Benchmark"
                stroke="var(--theme-secondary)"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={false}
                isAnimationActive={!prefersReducedMotion}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </VolcanicChartWrapper>
  );
}

// 2. Bar Growth Chart
export function BarGrowthChart({
  initialData,
  title = 'Academic Department Growth',
  subtitle = 'Year-over-Year student seat growth percentage',
}: {
  initialData?: any[];
  title?: string;
  subtitle?: string;
}) {
  const defaultData = initialData || [
    { dept: 'STEM', growth: 34, seats: 480 },
    { dept: 'Humanities', growth: 22, seats: 320 },
    { dept: 'Commerce', growth: 29, seats: 390 },
    { dept: 'Arts', growth: 18, seats: 210 },
    { dept: 'Sports', growth: 42, seats: 260 },
  ];

  const randomizer = (prev: any[]) =>
    prev.map((item) => ({
      ...item,
      growth: Math.min(60, Math.max(10, Math.round(item.growth + (Math.random() * 6 - 3)))),
    }));

  return (
    <VolcanicChartWrapper title={title} subtitle={subtitle} initialData={defaultData} randomizer={randomizer}>
      {(liveData) => (
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={liveData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid stroke="var(--theme-chart-grid, var(--theme-border))" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="dept" stroke="var(--theme-text-muted)" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--theme-text-muted)" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v) => `+${v}%`} />
              <Tooltip content={<GemRusChartTooltip valueFormatter={(v) => `+${v}% YoY`} />} />
              <Bar dataKey="growth" name="Growth Rate" fill="var(--theme-primary)" radius={[6, 6, 0, 0]}>
                {liveData.map((_, index) => (
                  <Cell
                    key={`bar-growth-${index}`}
                    fill={index % 2 === 0 ? 'var(--theme-primary)' : 'var(--theme-secondary)'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </VolcanicChartWrapper>
  );
}

// 3. Donut Rotation Chart
export function DonutRotationChart({
  initialData,
  title = 'School Fee Allocation',
  subtitle = 'Revenue distribution across institutional heads (BDT ৳)',
}: {
  initialData?: any[];
  title?: string;
  subtitle?: string;
}) {
  const defaultData = initialData || [
    { name: 'Tuition Fees', value: 55, color: 'var(--theme-primary)' },
    { name: 'Admission & Session', value: 20, color: 'var(--theme-secondary)' },
    { name: 'Lab & ICT', value: 12, color: 'var(--theme-tertiary)' },
    { name: 'Transport & Fleet', value: 8, color: 'var(--theme-primary-text)' },
    { name: 'Co-Curricular', value: 5, color: '#a855f7' },
  ];

  const randomizer = (prev: any[]) =>
    prev.map((item) => ({
      ...item,
      value: Math.max(4, Math.round(item.value + (Math.random() * 4 - 2))),
    }));

  return (
    <VolcanicChartWrapper title={title} subtitle={subtitle} initialData={defaultData} randomizer={randomizer}>
      {(liveData) => (
        <div className="h-[250px] w-full flex items-center justify-center">
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Tooltip content={<GemRusChartTooltip valueFormatter={(v) => `${v}% Share`} />} />
              <Pie
                data={liveData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={4}
                animationDuration={800}
              >
                {liveData.map((entry, index) => (
                  <Cell
                    key={`donut-rot-${index}`}
                    fill={entry.color}
                    stroke="var(--theme-surface)"
                    strokeWidth={2.5}
                    className="transition-transform duration-300 hover:scale-105"
                  />
                ))}
              </Pie>
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px', color: 'var(--theme-text-muted)' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </VolcanicChartWrapper>
  );
}

// 4. Sparkline Chart
export function SparklineChart({
  initialData,
  title = 'Real-Time Operational Signals',
  subtitle = 'High-frequency telemetry across gates and attendance',
}: {
  initialData?: any[];
  title?: string;
  subtitle?: string;
}) {
  const defaultData = initialData || [
    { time: '08:00', attendance: 92, gateway: 45 },
    { time: '09:00', attendance: 96, gateway: 52 },
    { time: '10:00', attendance: 97, gateway: 80 },
    { time: '11:00', attendance: 95, gateway: 72 },
    { time: '12:00', attendance: 94, gateway: 64 },
    { time: '13:00', attendance: 96, gateway: 88 },
    { time: '14:00', attendance: 98, gateway: 94 },
  ];

  const randomizer = (prev: any[]) =>
    prev.map((item) => ({
      ...item,
      attendance: Math.min(100, Math.max(88, Math.round(item.attendance + (Math.random() * 2 - 1)))),
      gateway: Math.min(100, Math.max(40, Math.round(item.gateway + (Math.random() * 6 - 3)))),
    }));

  return (
    <VolcanicChartWrapper title={title} subtitle={subtitle} initialData={defaultData} randomizer={randomizer}>
      {(liveData) => (
        <div className="h-[250px] w-full flex flex-col justify-between py-2">
          <div className="grid grid-cols-3 gap-3 mb-3">
            <div className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] p-2.5">
              <span className="text-[10px] font-semibold text-[var(--theme-text-muted)] uppercase tracking-wider">Attendance %</span>
              <p className="font-mono text-lg font-bold text-[var(--theme-primary)] tabular-nums">
                {liveData[liveData.length - 1]?.attendance ?? 96}%
              </p>
            </div>
            <div className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] p-2.5">
              <span className="text-[10px] font-semibold text-[var(--theme-text-muted)] uppercase tracking-wider">MFS Flow</span>
              <p className="font-mono text-lg font-bold text-[var(--theme-secondary)] tabular-nums">
                {liveData[liveData.length - 1]?.gateway ?? 78} tx/m
              </p>
            </div>
            <div className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] p-2.5">
              <span className="text-[10px] font-semibold text-[var(--theme-text-muted)] uppercase tracking-wider">Campus Grid</span>
              <p className="font-mono text-lg font-bold text-[var(--theme-text)] tabular-nums">Optimal</p>
            </div>
          </div>

          <div className="h-[140px] w-full">
            <ResponsiveContainer width="100%" height={140}>
              <AreaChart data={liveData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="sparkGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--theme-primary)" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="var(--theme-primary)" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--theme-chart-grid, var(--theme-border))" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="time" stroke="var(--theme-text-muted)" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--theme-text-muted)" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} domain={[80, 100]} />
                <Tooltip content={<GemRusChartTooltip valueFormatter={(v) => `${v}%`} />} />
                <Area type="monotone" dataKey="attendance" name="Attendance" stroke="var(--theme-primary)" strokeWidth={2.5} fill="url(#sparkGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </VolcanicChartWrapper>
  );
}

// 5. Area Wave Chart
export function AreaWaveChart({
  initialData,
  title = 'Daily Campus Traffic Influx',
  subtitle = 'Stacked wave harmonics of morning arrival density',
}: {
  initialData?: any[];
  title?: string;
  subtitle?: string;
}) {
  const defaultData = initialData || [
    { period: '07:30', bus: 380, pedestrian: 180 },
    { period: '08:00', bus: 890, pedestrian: 420 },
    { period: '08:30', bus: 1240, pedestrian: 650 },
    { period: '09:00', bus: 620, pedestrian: 310 },
    { period: '09:30', bus: 180, pedestrian: 90 },
  ];

  const randomizer = (prev: any[]) =>
    prev.map((item) => ({
      ...item,
      bus: Math.round(item.bus * (0.96 + Math.random() * 0.08)),
      pedestrian: Math.round(item.pedestrian * (0.96 + Math.random() * 0.08)),
    }));

  return (
    <VolcanicChartWrapper title={title} subtitle={subtitle} initialData={defaultData} randomizer={randomizer}>
      {(liveData) => (
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={liveData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
              <defs>
                <linearGradient id="waveBus" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--theme-primary)" stopOpacity={0.6} />
                  <stop offset="95%" stopColor="var(--theme-primary)" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="waveWalk" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--theme-secondary)" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="var(--theme-secondary)" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--theme-chart-grid, var(--theme-border))" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="period" stroke="var(--theme-text-muted)" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--theme-text-muted)" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip content={<GemRusChartTooltip valueFormatter={(v) => `${v} Learners`} />} />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px', color: 'var(--theme-text-muted)' }} />
              <Area type="natural" dataKey="bus" name="Fleet Transit" stroke="var(--theme-primary)" strokeWidth={2.5} fill="url(#waveBus)" />
              <Area type="natural" dataKey="pedestrian" name="Main Gate Walkers" stroke="var(--theme-secondary)" strokeWidth={2} fill="url(#waveWalk)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </VolcanicChartWrapper>
  );
}

// 6. Radial Progress Rings
export function RadialProgressRings({
  initialData,
  title = 'Institutional Milestones',
  subtitle = 'Concentric completion arcs for admissions, fees & syllabus',
}: {
  initialData?: any[];
  title?: string;
  subtitle?: string;
}) {
  const defaultData = initialData || [
    { label: 'Annual Admissions', pct: 94, color: 'var(--theme-primary)', current: '1,410 / 1,500' },
    { label: 'Term Fee Collection', pct: 86, color: 'var(--theme-secondary)', current: '৳ 4.8M / 5.5M' },
    { label: 'NCTB Curriculum Coverage', pct: 89, color: 'var(--theme-tertiary)', current: 'Term 2 Final' },
    { label: 'Staff Attendance Mastery', pct: 98, color: 'var(--theme-primary-text)', current: '98% On-Time' },
  ];

  const randomizer = (prev: any[]) =>
    prev.map((item) => ({
      ...item,
      pct: Math.min(100, Math.max(60, Math.round(item.pct + (Math.random() * 4 - 2)))),
    }));

  return (
    <VolcanicChartWrapper title={title} subtitle={subtitle} initialData={defaultData} randomizer={randomizer}>
      {(liveData) => (
        <div className="h-[250px] w-full flex flex-col justify-center gap-3.5 px-2">
          {liveData.map((ring, idx) => (
            <div key={`ring-item-${idx}`} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--theme-text)] flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: ring.color }} />
                  {ring.label}
                </span>
                <span className="font-mono text-[var(--theme-text-muted)] tabular-nums text-[11px]">
                  {ring.current} · <strong className="text-[var(--theme-primary)] font-bold">{ring.pct}%</strong>
                </span>
              </div>
              <div className="h-3 w-full rounded-full bg-[var(--theme-surface-alt)] border border-[var(--theme-border)] p-0.5">
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out shadow-[0_0_8px_var(--theme-primary)]"
                  style={{ width: `${ring.pct}%`, backgroundColor: ring.color }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </VolcanicChartWrapper>
  );
}

// 7. Stacked Bar Chart
export function StackedBarChart({
  initialData,
  title = 'Grade-Wise Fee Settlement',
  subtitle = 'Paid vs Partial vs Outstanding amounts across classes (BDT ৳)',
}: {
  initialData?: any[];
  title?: string;
  subtitle?: string;
}) {
  const defaultData = initialData || [
    { grade: 'Grade 6', paid: 480, partial: 80, due: 40 },
    { grade: 'Grade 7', paid: 520, partial: 70, due: 35 },
    { grade: 'Grade 8', paid: 560, partial: 90, due: 50 },
    { grade: 'Grade 9', paid: 610, partial: 110, due: 60 },
    { grade: 'Grade 10', paid: 690, partial: 130, due: 70 },
  ];

  const randomizer = (prev: any[]) =>
    prev.map((item) => ({
      ...item,
      paid: Math.round(item.paid * (0.97 + Math.random() * 0.06)),
      due: Math.max(10, Math.round(item.due + (Math.random() * 6 - 3))),
    }));

  return (
    <VolcanicChartWrapper title={title} subtitle={subtitle} initialData={defaultData} randomizer={randomizer}>
      {(liveData) => (
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={liveData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
              <CartesianGrid stroke="var(--theme-chart-grid, var(--theme-border))" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="grade" stroke="var(--theme-text-muted)" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--theme-text-muted)" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v) => `৳${v}k`} />
              <Tooltip content={<GemRusChartTooltip valueFormatter={(v) => `৳ ${v}K`} />} />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px', color: 'var(--theme-text-muted)' }} />
              <Bar dataKey="paid" name="Paid in Full" stackId="fee" fill="var(--theme-primary)" />
              <Bar dataKey="partial" name="Partial Payment" stackId="fee" fill="var(--theme-secondary)" />
              <Bar dataKey="due" name="Outstanding Due" stackId="fee" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </VolcanicChartWrapper>
  );
}

// 8. Neuron Scatter / Pulse Chart
export function NeuronScatterPulseChart({
  initialData,
  title = 'GPA vs Attendance Clusters',
  subtitle = 'Academic mastery correlation with cohort size node radius',
}: {
  initialData?: any[];
  title?: string;
  subtitle?: string;
}) {
  const defaultData = initialData || [
    { x: 94, y: 4.8, z: 80, name: 'Grade 10 Science Alpha' },
    { x: 88, y: 3.9, z: 65, name: 'Grade 9 Commerce Beta' },
    { x: 91, y: 4.2, z: 70, name: 'Grade 8 Humanities' },
    { x: 84, y: 3.2, z: 50, name: 'Grade 7 General' },
    { x: 96, y: 4.9, z: 90, name: 'Grade 10 Honors' },
    { x: 89, y: 3.7, z: 60, name: 'Grade 6 Primary' },
  ];

  const randomizer = (prev: any[]) =>
    prev.map((item) => ({
      ...item,
      x: Math.min(100, Math.max(75, Math.round(item.x + (Math.random() * 2 - 1)))),
      y: Math.min(5.0, Math.max(2.5, Number((item.y + (Math.random() * 0.1 - 0.05)).toFixed(2)))),
    }));

  return (
    <VolcanicChartWrapper title={title} subtitle={subtitle} initialData={defaultData} randomizer={randomizer}>
      {(liveData) => (
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height={250}>
            <ScatterChart margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid stroke="var(--theme-chart-grid, var(--theme-border))" strokeDasharray="3 3" />
              <XAxis type="number" dataKey="x" name="Attendance %" stroke="var(--theme-text-muted)" tick={{ fontSize: 11 }} domain={[80, 100]} />
              <YAxis type="number" dataKey="y" name="GPA (5.0 BD)" stroke="var(--theme-text-muted)" tick={{ fontSize: 11 }} domain={[2.5, 5.0]} />
              <ZAxis type="number" dataKey="z" range={[70, 240]} />
              <Tooltip content={<GemRusChartTooltip valueFormatter={(v) => String(v)} />} />
              <Scatter name="Cohort Clusters" data={liveData} fill="var(--theme-primary)" />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      )}
    </VolcanicChartWrapper>
  );
}

// 9. Live Pulsing Pie / Gauge
export function LivePulsingPieGauge({
  initialData,
  title = 'Core Infrastructure Health',
  subtitle = 'Real-time server latency, DB throughput & API availability',
}: {
  initialData?: any[];
  title?: string;
  subtitle?: string;
}) {
  const defaultData = initialData || [
    { metric: 'Uptime', value: 99.9, status: 'Healthy' },
    { metric: 'Latency', value: 42, status: 'Optimal' },
    { metric: 'DB Throughput', value: 98.4, status: 'Active' },
  ];

  const randomizer = (prev: any[]) => [
    { metric: 'Uptime', value: 99.9, status: 'Healthy' },
    { metric: 'Latency', value: Math.min(80, Math.max(25, Math.round(prev[1].value + (Math.random() * 8 - 4)))), status: 'Optimal' },
    { metric: 'DB Throughput', value: Number((98.0 + Math.random() * 1.5).toFixed(1)), status: 'Active' },
  ];

  return (
    <VolcanicChartWrapper title={title} subtitle={subtitle} initialData={defaultData} randomizer={randomizer}>
      {(liveData) => {
        const latency = liveData[1]?.value ?? 42;
        return (
          <div className="h-[250px] w-full flex flex-col items-center justify-center">
            <div className="relative flex items-center justify-center">
              <div className="h-36 w-36 rounded-full border-8 border-[var(--theme-surface-alt)] flex items-center justify-center relative overflow-hidden shadow-inner">
                <div
                  className="absolute inset-0 rounded-full border-8 border-[var(--theme-primary)] transition-all duration-700 shadow-[0_0_12px_var(--theme-primary)]"
                  style={{ clipPath: `polygon(0 0, 100% 0, 100% ${latency}%, 0 ${latency}%)` }}
                />
                <div className="flex flex-col items-center z-10 text-center">
                  <span className="font-mono text-3xl font-extrabold text-[var(--theme-text)] tabular-nums tracking-tight">
                    {latency}
                  </span>
                  <span className="text-[10px] text-[var(--theme-primary)] uppercase tracking-widest font-bold">ms latency</span>
                </div>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-center gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-[var(--theme-primary)] font-medium">
                <span className="h-2 w-2 rounded-full bg-[var(--theme-primary)] animate-pulse" />
                Firestore Realtime OK
              </span>
              <span className="text-[var(--theme-border)]">|</span>
              <span className="text-[var(--theme-text)] font-mono">99.9% Uptime</span>
            </div>
          </div>
        );
      }}
    </VolcanicChartWrapper>
  );
}

// 10. Horizontal Progress Bars
export function HorizontalProgressBars({
  initialData,
  title = 'Class Performance Ranking',
  subtitle = 'Mastery rankings and syllabus progress across cohorts',
}: {
  initialData?: any[];
  title?: string;
  subtitle?: string;
}) {
  const defaultData = initialData || [
    { rank: 1, cohort: 'Class 10 - Section A', mastery: 96, students: 48, gpa: '4.88 GPA' },
    { rank: 2, cohort: 'Class 9 - Section Science', mastery: 92, students: 46, gpa: '4.72 GPA' },
    { rank: 3, cohort: 'Class 10 - Section B', mastery: 88, students: 44, gpa: '4.55 GPA' },
    { rank: 4, cohort: 'Class 8 - Section A', mastery: 85, students: 50, gpa: '4.40 GPA' },
    { rank: 5, cohort: 'Class 7 - Section Green', mastery: 82, students: 45, gpa: '4.25 GPA' },
  ];

  const randomizer = (prev: any[]) =>
    prev.map((item) => ({
      ...item,
      mastery: Math.min(100, Math.max(70, Math.round(item.mastery + (Math.random() * 4 - 2)))),
    }));

  return (
    <VolcanicChartWrapper title={title} subtitle={subtitle} initialData={defaultData} randomizer={randomizer}>
      {(liveData) => (
        <div className="h-[250px] w-full flex flex-col justify-center gap-3">
          {liveData.map((item) => (
            <div key={`horiz-${item.rank}`} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--theme-text)] flex items-center gap-2">
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[10px] font-mono text-[var(--theme-primary)]">
                    {item.rank}
                  </span>
                  <span>{item.cohort}</span>
                </span>
                <span className="font-mono text-xs text-[var(--theme-text-muted)]">
                  {item.gpa} · <strong className="text-[var(--theme-primary)]">{item.mastery}%</strong>
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[var(--theme-surface-alt)] border border-[var(--theme-border)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-secondary)] transition-all duration-700 ease-out shadow-[0_0_8px_var(--theme-primary)]"
                  style={{ width: `${item.mastery}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </VolcanicChartWrapper>
  );
}
