import type { ReactNode } from 'react';
import { BarChart3, RotateCcw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export interface ChartTooltipItem {
  name?: string | number;
  value?: number | string;
  color?: string;
  dataKey?: string | number;
  payload?: Record<string, unknown>;
}

export interface InteractiveChartTooltipProps {
  active?: boolean;
  payload?: ChartTooltipItem[];
  label?: string | number;
  valueFormatter?: (value: number | string, item: ChartTooltipItem) => string;
  subtitle?: (payload: Record<string, unknown>) => string | undefined;
  hint?: string;
}

export function InteractiveChartTooltip({
  active,
  payload,
  label,
  valueFormatter,
  subtitle,
  hint,
}: InteractiveChartTooltipProps) {
  const { b } = useLanguage();
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const firstPayload = payload[0]?.payload;
  const subText = firstPayload && subtitle ? subtitle(firstPayload) : undefined;

  return (
    <div className="ui-no-lift min-w-[168px] max-w-[260px] rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-[12px] text-[var(--text)] shadow-2xl backdrop-blur-md">
      {label !== undefined ? (
        <div className="mb-1.5 border-b border-[var(--border)] pb-1.5">
          <p className="m-0 font-semibold text-[var(--text)] wrap-anywhere">{String(label)}</p>
          {subText ? (
            <p className="m-0 mt-0.5 text-[11px] text-[var(--text-muted)] wrap-anywhere">
              {subText}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="space-y-1">
        {payload.map((entry, idx) => {
          const val = entry.value ?? '—';
          const formatted = valueFormatter ? valueFormatter(val, entry) : String(val);
          return (
            <div
              key={`${String(entry.dataKey ?? entry.name)}-${idx}`}
              className="flex items-center justify-between gap-4"
            >
              <span className="flex min-w-0 items-center gap-2 text-[var(--text-muted)]">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-black/10 dark:ring-white/20"
                  style={{ backgroundColor: entry.color ?? 'var(--accent)' }}
                />
                <span className="truncate">{String(entry.name ?? b('Metric', 'সূচক'))}</span>
              </span>
              <span className="shrink-0 font-mono font-semibold text-[var(--text)] tabular-nums">
                {formatted}
              </span>
            </div>
          );
        })}
      </div>

      {hint ? (
        <p className="m-0 mt-2 border-t border-[var(--border)] pt-1.5 text-[11px] text-[var(--accent-text)]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export interface LegendSeriesItem {
  key: string;
  label: string;
  color: string;
  metric?: string;
}

export interface InteractiveLegendProps {
  items: LegendSeriesItem[];
  hiddenKeys: Set<string>;
  onToggle: (key: string) => void;
  className?: string;
}

export function InteractiveLegend({
  items,
  hiddenKeys,
  onToggle,
  className = '',
}: InteractiveLegendProps) {
  const { b } = useLanguage();
  return (
    <div
      role="group"
      aria-label={b('Toggle chart series', 'তথ্যসূত্র প্রদর্শন পরিবর্তন করুন')}
      className={`flex flex-wrap items-center gap-1.5 ${className}`}
    >
      {items.map((item) => {
        const hidden = hiddenKeys.has(item.key);
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onToggle(item.key)}
            aria-pressed={!hidden}
            className={`inline-flex min-h-[44px] sm:min-h-[32px] items-center gap-1.5 rounded-[var(--radius-sm)] border px-3 py-1.5 sm:px-2.5 sm:py-1 text-[12px] font-medium transition-all ${
              hidden
                ? 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] opacity-55 hover:opacity-85'
                : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] hover:border-[var(--accent)]'
            }`}
          >
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 shrink-0 rounded-full transition-opacity"
              style={{
                backgroundColor: item.color,
                opacity: hidden ? 0.35 : 1,
              }}
            />
            <span className={hidden ? 'line-through' : ''}>{item.label}</span>
            {item.metric ? (
              <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                {item.metric}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export function ChartEmptyState({
  title,
  message,
  onReset,
}: {
  title?: string;
  message?: string;
  onReset?: () => void;
}) {
  const { b } = useLanguage();
  return (
    <div className="flex min-h-[240px] flex-col items-center justify-center rounded-[var(--radius-sm)] border border-dashed border-[var(--border)] bg-[var(--surface-2)] p-6 text-center">
      <BarChart3 className="mb-2 h-7 w-7 text-[var(--text-muted)]" aria-hidden="true" />
      <p className="m-0 text-[14px] font-semibold text-[var(--text)]">
        {title ?? b('No chart data in current filter', 'বর্তমান ছাঁকনিতে কোনো চিত্র তথ্য নেই')}
      </p>
      <p className="m-0 mt-1 max-w-sm text-[12px] text-[var(--text-muted)]">
        {message ?? b('Adjust or reset your filters to visualize live metrics.', 'তথ্য দেখতে আপনার ছাঁকনি পরিবর্তন বা পুনঃস্থাপন করুন।')}
      </p>
      {onReset ? (
        <button
          type="button"
          onClick={onReset}
          className="mt-3 inline-flex min-h-[48px] sm:min-h-[36px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-[12px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{b('Reset Filters', 'ছাঁকনি পুনঃস্থাপন')}</span>
        </button>
      ) : null}
    </div>
  );
}

export function ChartDrilldownBanner({
  label,
  detail,
  onClear,
  action,
}: {
  label: string;
  detail: string;
  onClear: () => void;
  action?: ReactNode;
}) {
  const { b } = useLanguage();
  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[rgba(var(--theme-primary-rgb),0.32)] bg-[var(--accent-soft)] px-3 py-2 text-[12px]">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <span className="font-semibold text-[var(--accent-text)]">{label}</span>
        <span className="text-[var(--text-muted)]">·</span>
        <span className="text-[var(--text)] wrap-anywhere">{detail}</span>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {action}
        <button
          type="button"
          onClick={onClear}
          className="min-h-[44px] sm:min-h-[30px] rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[11px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
        >
          {b('Clear Selection', 'নির্বাচন মুছুন')}
        </button>
      </div>
    </div>
  );
}
