import React, { useEffect, useState } from 'react';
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
import { useLanguage } from '../../context/LanguageContext';
import { useNeural } from '../../context/NeuralContext';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

export interface ChartTooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number | string;
    color?: string;
    payload?: Record<string, unknown>;
  }>;
  label?: string;
  valueFormatter?: (val: number) => string;
}

export function GemRusChartTooltip({ active, payload, label, valueFormatter }: ChartTooltipProps) {
  const { n, localizeValue } = useLanguage();
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-3 shadow-2xl backdrop-blur-md ring-1 ring-[var(--theme-primary)]/20">
      {label ? (
        <p className="mb-1 text-xs font-semibold text-[var(--theme-primary-text)]">
          {localizeValue(String(label))}
        </p>
      ) : null}
      <div className="space-y-1">
        {payload.map((item, idx) => (
          <div key={`tip-${idx}`} className="flex items-center justify-between gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-[var(--theme-text-muted)]">
              <span
                className="h-2 w-2 rounded-full shadow-[0_0_8px_var(--theme-primary)]"
                style={{ backgroundColor: item.color ?? 'var(--theme-primary)' }}
              />
              <span>{localizeValue(String(item.name))}</span>
            </span>
            <span className="font-mono font-semibold text-[var(--theme-text)] tabular-nums">
              {valueFormatter && typeof item.value === 'number'
                ? valueFormatter(item.value)
                : n(String(item.value))}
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
  const { neuronsPaused } = useNeural();
  const { t } = useLanguage();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [data, setData] = useState<any[]>(initialData);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [saveToast, setSaveToast] = useState<boolean>(false);

  const effectivePaused = isPaused || neuronsPaused || prefersReducedMotion;

  useEffect(() => {
    setData(initialData);
  }, [initialData]);

  useEffect(() => {
    if (effectivePaused) return;
    const interval = setInterval(() => {
      setData((prev) => randomizer(prev));
    }, 3200);
    return () => clearInterval(interval);
  }, [effectivePaused, randomizer]);

  const handleRandomize = () => {
    setData(randomizer(data));
  };

  const handleSave = () => {
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2200);
  };

  return (
    <div className="relative flex min-w-0 flex-col justify-between rounded-[22px] border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 shadow-[var(--shadow-2)] backdrop-blur-xl transition-all duration-300 hover:border-[var(--theme-primary)] hover:shadow-lg sm:p-5">
      <div className="mb-4 flex flex-col gap-3 border-b border-[var(--theme-border)] pb-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="m-0 font-display text-sm font-bold tracking-wide text-[var(--theme-text)] wrap-anywhere">
              {title}
            </h3>
            {!effectivePaused ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--theme-primary-text)] ring-1 ring-[var(--theme-primary)]/30">
                <span className="h-1.5 w-1.5 animate-ping rounded-full bg-[var(--theme-primary)]" />
                {t('chart.live')}
              </span>
            ) : (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--theme-surface-alt)] px-2 py-0.5 text-[10px] font-semibold text-[var(--theme-text-muted)]">
                {t('chart.paused')}
              </span>
            )}
          </div>
          {subtitle ? (
            <p className="mt-0.5 text-xs text-[var(--theme-text-muted)] wrap-anywhere">
              {subtitle}
            </p>
          ) : null}
        </div>

        {/* Android-safe 48px control buttons with visible text on ALL widths */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleRandomize}
            title={t('chart.shuffle')}
            aria-label={t('chart.shuffle')}
            className="flex min-h-[48px] sm:min-h-[34px] items-center justify-center gap-1.5 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] px-3 sm:px-2.5 text-xs font-medium text-[var(--theme-text-muted)] transition-colors hover:border-[var(--theme-primary)] hover:text-[var(--theme-primary-text)]"
          >
            <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t('chart.shuffle')}</span>
          </button>
          <button
            type="button"
            onClick={() => setIsPaused(!isPaused)}
            title={isPaused ? t('chart.resume') : t('chart.pause')}
            aria-label={isPaused ? t('chart.resume') : t('chart.pause')}
            className="flex min-h-[48px] sm:min-h-[34px] items-center justify-center gap-1.5 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] px-3 sm:px-2.5 text-xs font-medium text-[var(--theme-text-muted)] transition-colors hover:border-[var(--theme-primary)] hover:text-[var(--theme-primary-text)]"
          >
            {isPaused ? (
              <Play className="h-3.5 w-3.5 shrink-0 text-[var(--theme-primary-text)]" aria-hidden="true" />
            ) : (
              <Pause className="h-3.5 w-3.5 shrink-0 text-[var(--theme-secondary-text)]" aria-hidden="true" />
            )}
            <span>{isPaused ? t('chart.resume') : t('chart.pause')}</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            title={t('chart.save')}
            aria-label={t('chart.save')}
            className="flex min-h-[48px] sm:min-h-[34px] items-center justify-center gap-1.5 rounded-lg border border-[var(--theme-primary)] bg-[var(--accent-soft)] px-3 sm:px-2.5 text-xs font-semibold text-[var(--theme-primary-text)] transition-opacity hover:opacity-90"
          >
            <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t('chart.save')}</span>
          </button>
        </div>
      </div>

      {saveToast ? (
        <div className="animate-fade-in absolute right-4 top-16 z-20 rounded-lg bg-[var(--theme-primary)] px-3 py-1.5 text-xs font-bold text-[var(--theme-on-primary)] shadow-lg">
          {t('chart.savedToast')}
        </div>
      ) : null}

      <div className="min-w-0 w-full flex-1">{children(data)}</div>
    </div>
  );
}

// 1. Line Drawing Chart
export function LineDrawingChart({
  initialData,
  title,
  subtitle,
}: {
  initialData?: any[];
  title?: string;
  subtitle?: string;
}) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const { t, b, n, localizeValue } = useLanguage();
  const defaultData = initialData || [
    { month: b('Jan', 'জানু'), current: 120, target: 100 },
    { month: b('Feb', 'ফেব্রু'), current: 185, target: 160 },
    { month: b('Mar', 'মার্চ'), current: 240, target: 210 },
    { month: b('Apr', 'এপ্রিল'), current: 310, target: 280 },
    { month: b('May', 'মে'), current: 420, target: 360 },
    { month: b('Jun', 'জুন'), current: 510, target: 450 },
    { month: b('Jul', 'জুলাই'), current: 630, target: 550 },
  ];

  const randomizer = (prev: any[]) =>
    prev.map((item) => ({
      ...item,
      current: Math.round(item.current * (0.95 + Math.random() * 0.1)),
    }));

  return (
    <VolcanicChartWrapper
      title={title ?? t('chart.line.title')}
      subtitle={subtitle ?? t('chart.line.sub')}
      initialData={defaultData}
      randomizer={randomizer}
    >
      {(liveData) => (
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={liveData} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="var(--theme-chart-grid, var(--theme-border))" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="month"
                stroke="var(--theme-text-muted)"
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => localizeValue(String(v))}
              />
              <YAxis
                width={38}
                stroke="var(--theme-text-muted)"
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => n(v)}
              />
              <Tooltip
                content={
                  <GemRusChartTooltip
                    valueFormatter={(v) => `${n(v)} ${b('Students', 'জন শিক্ষার্থী')}`}
                  />
                }
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px', color: 'var(--theme-text-muted)' }} />
              <Line
                type="monotone"
                dataKey="current"
                name={t('chart.line.enrolled')}
                stroke="var(--theme-primary)"
                strokeWidth={3}
                dot={{ r: 4, fill: 'var(--theme-primary)', stroke: 'var(--theme-surface)', strokeWidth: 2 }}
                activeDot={{ r: 7, fill: 'var(--theme-primary)', stroke: 'var(--theme-surface)', strokeWidth: 2 }}
                isAnimationActive={!prefersReducedMotion}
              />
              <Line
                type="monotone"
                dataKey="target"
                name={t('chart.line.target')}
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
  title,
  subtitle,
}: {
  initialData?: any[];
  title?: string;
  subtitle?: string;
}) {
  const { t, b, n, localizeValue } = useLanguage();
  const defaultData = initialData || [
    { dept: b('STEM', 'বিজ্ঞান'), growth: 34, seats: 480 },
    { dept: b('Humanities', 'মানবিক'), growth: 22, seats: 320 },
    { dept: b('Commerce', 'ব্যবসায়'), growth: 29, seats: 390 },
    { dept: b('Arts', 'চারুকলা'), growth: 18, seats: 210 },
    { dept: b('Athletics', 'ক্রীড়া'), growth: 42, seats: 260 },
  ];

  const randomizer = (prev: any[]) =>
    prev.map((item) => ({
      ...item,
      growth: Math.min(60, Math.max(10, Math.round(item.growth + (Math.random() * 6 - 3)))),
    }));

  return (
    <VolcanicChartWrapper
      title={title ?? t('chart.bar.title')}
      subtitle={subtitle ?? t('chart.bar.sub')}
      initialData={defaultData}
      randomizer={randomizer}
    >
      {(liveData) => (
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={liveData} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="var(--theme-chart-grid, var(--theme-border))" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="dept"
                stroke="var(--theme-text-muted)"
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => localizeValue(String(v))}
              />
              <YAxis
                width={42}
                stroke="var(--theme-text-muted)"
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `+${n(v)}%`}
              />
              <Tooltip
                content={
                  <GemRusChartTooltip valueFormatter={(v) => `+${n(v)}% ${b('YoY', 'বার্ষিক')}`} />
                }
              />
              <Bar dataKey="growth" name={t('chart.bar.series')} fill="var(--theme-primary)" radius={[6, 6, 0, 0]}>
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
  title,
  subtitle,
}: {
  initialData?: any[];
  title?: string;
  subtitle?: string;
}) {
  const { t, b, n } = useLanguage();
  const defaultData = initialData || [
    { name: b('Tuition Fees', 'মাসিক বেতন'), value: 55, color: 'var(--theme-primary)' },
    { name: b('Admission & Session', 'ভর্তি ও সেশন'), value: 20, color: 'var(--theme-secondary)' },
    { name: b('Lab & ICT', 'ল্যাব ও আইসিটি'), value: 12, color: 'var(--theme-tertiary)' },
    { name: b('Transport & Fleet', 'পরিবহন'), value: 8, color: 'var(--theme-primary-text)' },
    { name: b('Co-Curricular', 'সহশিক্ষা'), value: 5, color: '#a855f7' },
  ];

  const randomizer = (prev: any[]) =>
    prev.map((item) => ({
      ...item,
      value: Math.max(4, Math.round(item.value + (Math.random() * 4 - 2))),
    }));

  return (
    <VolcanicChartWrapper
      title={title ?? t('chart.donut.title')}
      subtitle={subtitle ?? t('chart.donut.sub')}
      initialData={defaultData}
      randomizer={randomizer}
    >
      {(liveData) => (
        <div className="flex min-h-[250px] w-full items-center justify-center">
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Tooltip
                content={
                  <GemRusChartTooltip valueFormatter={(v) => `${n(v)}% ${b('Share', 'অংশ')}`} />
                }
              />
              <Pie
                data={liveData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="48%"
                innerRadius={52}
                outerRadius={82}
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
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px', color: 'var(--theme-text-muted)' }} />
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
  title,
  subtitle,
}: {
  initialData?: any[];
  title?: string;
  subtitle?: string;
}) {
  const { t, b, n } = useLanguage();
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
    <VolcanicChartWrapper
      title={title ?? t('chart.spark.title')}
      subtitle={subtitle ?? t('chart.spark.sub')}
      initialData={defaultData}
      randomizer={randomizer}
    >
      {(liveData) => (
        <div className="flex min-h-[250px] w-full flex-col justify-between py-1">
          <div className="mb-3 grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-3">
            <div className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] p-2.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--theme-text-muted)]">
                {t('chart.spark.att')}
              </span>
              <p className="font-mono text-lg font-bold text-[var(--theme-primary-text)] tabular-nums">
                {n(liveData[liveData.length - 1]?.attendance ?? 96)}%
              </p>
            </div>
            <div className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] p-2.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--theme-text-muted)]">
                {t('chart.spark.mfs')}
              </span>
              <p className="font-mono text-lg font-bold text-[var(--theme-secondary-text)] tabular-nums">
                {n(liveData[liveData.length - 1]?.gateway ?? 78)} {b('tx/m', 'টি/মি')}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] p-2.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--theme-text-muted)]">
                {t('chart.spark.grid')}
              </span>
              <p className="font-mono text-lg font-bold text-[var(--theme-text)] tabular-nums">
                {t('chart.spark.optimal')}
              </p>
            </div>
          </div>

          <div className="h-[148px] w-full">
            <ResponsiveContainer width="100%" height={148}>
              <AreaChart data={liveData} margin={{ top: 5, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="sparkGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--theme-primary)" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="var(--theme-primary)" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--theme-chart-grid, var(--theme-border))" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="time"
                  stroke="var(--theme-text-muted)"
                  tick={{ fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => n(String(v))}
                />
                <YAxis
                  width={36}
                  stroke="var(--theme-text-muted)"
                  tick={{ fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  domain={[80, 100]}
                  tickFormatter={(v) => n(v)}
                />
                <Tooltip content={<GemRusChartTooltip valueFormatter={(v) => `${n(v)}%`} />} />
                <Area
                  type="monotone"
                  dataKey="attendance"
                  name={t('nav.attendance')}
                  stroke="var(--theme-primary)"
                  strokeWidth={2.5}
                  fill="url(#sparkGradient)"
                />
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
  title,
  subtitle,
}: {
  initialData?: any[];
  title?: string;
  subtitle?: string;
}) {
  const { t, b, n } = useLanguage();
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
    <VolcanicChartWrapper
      title={title ?? t('chart.area.title')}
      subtitle={subtitle ?? t('chart.area.sub')}
      initialData={defaultData}
      randomizer={randomizer}
    >
      {(liveData) => (
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={liveData} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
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
              <XAxis
                dataKey="period"
                stroke="var(--theme-text-muted)"
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => n(String(v))}
              />
              <YAxis
                width={42}
                stroke="var(--theme-text-muted)"
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => n(v)}
              />
              <Tooltip
                content={
                  <GemRusChartTooltip
                    valueFormatter={(v) => `${n(v)} ${b('Learners', 'শিক্ষার্থী')}`}
                  />
                }
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px', color: 'var(--theme-text-muted)' }} />
              <Area type="natural" dataKey="bus" name={t('chart.area.bus')} stroke="var(--theme-primary)" strokeWidth={2.5} fill="url(#waveBus)" />
              <Area type="natural" dataKey="pedestrian" name={t('chart.area.walk')} stroke="var(--theme-secondary)" strokeWidth={2} fill="url(#waveWalk)" />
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
  title,
  subtitle,
}: {
  initialData?: any[];
  title?: string;
  subtitle?: string;
}) {
  const { t, b, n } = useLanguage();
  const defaultData = initialData || [
    { label: b('Annual Admissions', 'বার্ষিক ভর্তি লক্ষ্যমাত্রা'), pct: 94, color: 'var(--theme-primary)', current: b('1,410 / 1,500', '১,৪১০ / ১,৫০০') },
    { label: b('Term Fee Collection', 'সাময়িক বেতন সংগ্রহ'), pct: 86, color: 'var(--theme-secondary)', current: b('৳ 4.8M / 5.5M', '৳ ৪৮ / ৫৫ লক্ষ') },
    { label: b('NCTB Curriculum Coverage', 'জাতীয় পাঠ্যক্রম অগ্রগতি'), pct: 89, color: 'var(--theme-tertiary)', current: b('Term 2 Final', 'দ্বিতীয় সাময়িক') },
    { label: b('Staff Attendance Mastery', 'শিক্ষক-কর্মী উপস্থিতি'), pct: 98, color: 'var(--theme-primary-text)', current: b('98% On-Time', '৯৮% যথাসময়ে') },
  ];

  const randomizer = (prev: any[]) =>
    prev.map((item) => ({
      ...item,
      pct: Math.min(100, Math.max(60, Math.round(item.pct + (Math.random() * 4 - 2)))),
    }));

  return (
    <VolcanicChartWrapper
      title={title ?? t('chart.radial.title')}
      subtitle={subtitle ?? t('chart.radial.sub')}
      initialData={defaultData}
      randomizer={randomizer}
    >
      {(liveData) => (
        <div className="flex min-h-[250px] w-full flex-col justify-center gap-3.5 px-1">
          {liveData.map((ring, idx) => (
            <div key={`ring-item-${idx}`} className="space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-[var(--theme-text)]">
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: ring.color }} />
                  <span>{ring.label}</span>
                </span>
                <span className="font-mono text-[11px] text-[var(--theme-text-muted)] tabular-nums">
                  {ring.current} · <strong className="font-bold text-[var(--theme-primary-text)]">{n(ring.pct)}%</strong>
                </span>
              </div>
              <div className="h-3 w-full rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] p-0.5">
                <div
                  className="h-full rounded-full shadow-[0_0_8px_var(--theme-primary)] transition-all duration-700 ease-out"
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
  title,
  subtitle,
}: {
  initialData?: any[];
  title?: string;
  subtitle?: string;
}) {
  const { t, b, n, formatGrade, formatCurrency } = useLanguage();
  const defaultData = initialData || [
    { grade: formatGrade(6), paid: 480000, partial: 80000, due: 40000 },
    { grade: formatGrade(7), paid: 520000, partial: 70000, due: 35000 },
    { grade: formatGrade(8), paid: 560000, partial: 90000, due: 50000 },
    { grade: formatGrade(9), paid: 610000, partial: 110000, due: 60000 },
    { grade: formatGrade(10), paid: 690000, partial: 130000, due: 70000 },
  ];

  const randomizer = (prev: any[]) =>
    prev.map((item) => ({
      ...item,
      paid: Math.round(item.paid * (0.97 + Math.random() * 0.06)),
      due: Math.max(10000, Math.round(item.due + (Math.random() * 6000 - 3000))),
    }));

  return (
    <VolcanicChartWrapper
      title={title ?? t('chart.stacked.title')}
      subtitle={subtitle ?? t('chart.stacked.sub')}
      initialData={defaultData}
      randomizer={randomizer}
    >
      {(liveData) => (
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={liveData} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="var(--theme-chart-grid, var(--theme-border))" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="grade" stroke="var(--theme-text-muted)" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
              <YAxis
                width={46}
                stroke="var(--theme-text-muted)"
                tick={{ fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${b('৳', '৳')}${n(Math.round(v / 1000))}${b('K', 'হা')}`}
              />
              <Tooltip content={<GemRusChartTooltip valueFormatter={(v) => formatCurrency(v)} />} />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px', color: 'var(--theme-text-muted)' }} />
              <Bar dataKey="paid" name={t('chart.stacked.paid')} stackId="fee" fill="var(--theme-primary)" />
              <Bar dataKey="partial" name={t('chart.stacked.partial')} stackId="fee" fill="var(--theme-secondary)" />
              <Bar dataKey="due" name={t('chart.stacked.due')} stackId="fee" fill="#ef4444" radius={[4, 4, 0, 0]} />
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
  title,
  subtitle,
}: {
  initialData?: any[];
  title?: string;
  subtitle?: string;
}) {
  const { t, b, n } = useLanguage();
  const defaultData = initialData || [
    { x: 94, y: 4.8, z: 80, name: b('Grade 10 Science', '১০ম শ্রেণি বিজ্ঞান') },
    { x: 88, y: 3.9, z: 65, name: b('Grade 9 Commerce', '৯ম শ্রেণি ব্যবসায়') },
    { x: 91, y: 4.2, z: 70, name: b('Grade 8 Humanities', '৮ম শ্রেণি মানবিক') },
    { x: 84, y: 3.2, z: 50, name: b('Grade 7 General', '৭ম শ্রেণি সাধারণ') },
    { x: 96, y: 4.9, z: 90, name: b('Grade 10 Honors', '১০ম শ্রেণি মেধা শাখা') },
    { x: 89, y: 3.7, z: 60, name: b('Grade 6 Primary', '৬ষ্ঠ শ্রেণি শাখা ক') },
  ];

  const randomizer = (prev: any[]) =>
    prev.map((item) => ({
      ...item,
      x: Math.min(100, Math.max(75, Math.round(item.x + (Math.random() * 2 - 1)))),
      y: Math.min(5.0, Math.max(2.5, Number((item.y + (Math.random() * 0.1 - 0.05)).toFixed(2)))),
    }));

  return (
    <VolcanicChartWrapper
      title={title ?? t('chart.scatter.title')}
      subtitle={subtitle ?? t('chart.scatter.sub')}
      initialData={defaultData}
      randomizer={randomizer}
    >
      {(liveData) => (
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height={250}>
            <ScatterChart margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="var(--theme-chart-grid, var(--theme-border))" strokeDasharray="3 3" />
              <XAxis
                type="number"
                dataKey="x"
                name={t('chart.scatter.x')}
                stroke="var(--theme-text-muted)"
                tick={{ fontSize: 11 }}
                domain={[80, 100]}
                tickFormatter={(v) => n(v)}
              />
              <YAxis
                width={38}
                type="number"
                dataKey="y"
                name={t('chart.scatter.y')}
                stroke="var(--theme-text-muted)"
                tick={{ fontSize: 11 }}
                domain={[2.5, 5.0]}
                tickFormatter={(v) => n(v)}
              />
              <ZAxis type="number" dataKey="z" range={[70, 240]} />
              <Tooltip content={<GemRusChartTooltip valueFormatter={(v) => n(v)} />} />
              <Scatter name={t('chart.scatter.series')} data={liveData} fill="var(--theme-primary)" />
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
  title,
  subtitle,
}: {
  initialData?: any[];
  title?: string;
  subtitle?: string;
}) {
  const { t, b, n } = useLanguage();
  const defaultData = initialData || [
    { metric: b('Uptime', 'সক্রিয়তা'), value: 99.9, status: b('Healthy', 'স্বাভাবিক') },
    { metric: b('Latency', 'বিলম্ব'), value: 42, status: b('Optimal', 'উত্তম') },
    { metric: b('DB Throughput', 'তথ্য গতি'), value: 98.4, status: b('Active', 'সক্রিয়') },
  ];

  const randomizer = (prev: any[]) => [
    { metric: b('Uptime', 'সক্রিয়তা'), value: 99.9, status: b('Healthy', 'স্বাভাবিক') },
    {
      metric: b('Latency', 'বিলম্ব'),
      value: Math.min(80, Math.max(25, Math.round(prev[1].value + (Math.random() * 8 - 4)))),
      status: b('Optimal', 'উত্তম'),
    },
    {
      metric: b('DB Throughput', 'তথ্য গতি'),
      value: Number((98.0 + Math.random() * 1.5).toFixed(1)),
      status: b('Active', 'সক্রিয়'),
    },
  ];

  return (
    <VolcanicChartWrapper
      title={title ?? t('chart.gauge.title')}
      subtitle={subtitle ?? t('chart.gauge.sub')}
      initialData={defaultData}
      randomizer={randomizer}
    >
      {(liveData) => {
        const latency = liveData[1]?.value ?? 42;
        return (
          <div className="flex min-h-[250px] w-full flex-col items-center justify-center">
            <div className="relative flex items-center justify-center">
              <div className="relative flex h-36 w-36 items-center justify-center overflow-hidden rounded-full border-8 border-[var(--theme-surface-alt)] shadow-inner">
                <div
                  className="absolute inset-0 rounded-full border-8 border-[var(--theme-primary)] shadow-[0_0_12px_var(--theme-primary)] transition-all duration-700"
                  style={{ clipPath: `polygon(0 0, 100% 0, 100% ${latency}%, 0 ${latency}%)` }}
                />
                <div className="z-10 flex flex-col items-center text-center">
                  <span className="font-mono text-3xl font-extrabold tracking-tight text-[var(--theme-text)] tabular-nums">
                    {n(latency)}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--theme-primary-text)]">
                    {t('chart.gauge.latency')}
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 font-medium text-[var(--theme-primary-text)]">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--theme-primary)]" />
                {t('chart.gauge.realtime')}
              </span>
              <span className="text-[var(--theme-border)]">|</span>
              <span className="font-mono text-[var(--theme-text)]">{t('chart.gauge.uptime')}</span>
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
  title,
  subtitle,
}: {
  initialData?: any[];
  title?: string;
  subtitle?: string;
}) {
  const { t, b, n, formatGPA } = useLanguage();
  const defaultData = initialData || [
    { rank: 1, cohort: b('Class 10 · Section Ka', '১০ম শ্রেণি · শাখা ক'), mastery: 96, students: 48, gpa: 4.88 },
    { rank: 2, cohort: b('Class 9 · Science', '৯ম শ্রেণি · বিজ্ঞান'), mastery: 92, students: 46, gpa: 4.72 },
    { rank: 3, cohort: b('Class 10 · Section Kha', '১০ম শ্রেণি · শাখা খ'), mastery: 88, students: 44, gpa: 4.55 },
    { rank: 4, cohort: b('Class 8 · Section Ka', '৮ম শ্রেণি · শাখা ক'), mastery: 85, students: 50, gpa: 4.4 },
    { rank: 5, cohort: b('Class 7 · Section Green', '৭ম শ্রেণি · সবুজ শাখা'), mastery: 82, students: 45, gpa: 4.25 },
  ];

  const randomizer = (prev: any[]) =>
    prev.map((item) => ({
      ...item,
      mastery: Math.min(100, Math.max(70, Math.round(item.mastery + (Math.random() * 4 - 2)))),
    }));

  return (
    <VolcanicChartWrapper
      title={title ?? t('chart.horiz.title')}
      subtitle={subtitle ?? t('chart.horiz.sub')}
      initialData={defaultData}
      randomizer={randomizer}
    >
      {(liveData) => (
        <div className="flex min-h-[250px] w-full flex-col justify-center gap-3">
          {liveData.map((item) => (
            <div key={`horiz-${item.rank}`} className="space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-2 font-semibold text-[var(--theme-text)]">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] font-mono text-[10px] text-[var(--theme-primary-text)]">
                    {n(item.rank)}
                  </span>
                  <span>{item.cohort}</span>
                </span>
                <span className="font-mono text-xs text-[var(--theme-text-muted)]">
                  {typeof item.gpa === 'number'
                    ? `${b('GPA', 'জিপিএ')} ${formatGPA(item.gpa)}`
                    : item.gpa}{' '}
                  · <strong className="text-[var(--theme-primary-text)]">{n(item.mastery)}%</strong>
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface-alt)]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-secondary)] shadow-[0_0_8px_var(--theme-primary)] transition-all duration-700 ease-out"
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
