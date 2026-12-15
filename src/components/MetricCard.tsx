import type { LucideIcon } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useCountUp } from '../hooks/useCountUp';

export type MetricAccent = 'cyan' | 'violet' | 'emerald';

export interface MetricCardProps {
  title: string;
  value: number;
  suffix?: string;
  decimals?: number;
  deltaText: string;
  deltaPositive: boolean;
  caption: string;
  icon: LucideIcon;
  accent: MetricAccent;
  index: number;
}

const ACCENT_TONE: Record<MetricAccent, string> = {
  cyan: 'var(--accent)',
  violet: 'var(--theme-secondary)',
  emerald: 'var(--success)',
};

export function MetricCard({
  title,
  value,
  suffix = '',
  decimals = 0,
  deltaText,
  deltaPositive,
  caption,
  icon: Icon,
  accent,
  index,
}: MetricCardProps) {
  const { n } = useLanguage();
  const animatedValue = useCountUp(value, 500, decimals);
  const color = ACCENT_TONE[accent];

  const formattedValue =
    decimals > 0
      ? animatedValue.toFixed(decimals)
      : Math.round(animatedValue).toLocaleString();

  return (
    <article
      style={{ animationDelay: `${Math.min(index * 40, 240)}ms` }}
      className="ui-card ui-stat-card flex h-full flex-col justify-between rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow)] md:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="m-0 text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)] wrap-anywhere">
            {title}
          </p>
          <p className="m-0 mt-2 font-display text-[24px] font-bold leading-[1.3] tracking-tight text-[var(--text)] tabular-nums wrap-anywhere">
            {n(formattedValue)}
            {suffix}
          </p>
        </div>

        <div
          className="ui-stat-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)]"
          style={{ color }}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3 text-[12px]">
        <span
          className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] px-2 py-0.5 font-mono text-[12px] font-semibold tabular-nums"
          style={{
            backgroundColor: deltaPositive
              ? 'rgba(34, 197, 94, 0.16)'
              : 'rgba(239, 68, 68, 0.16)',
            color: deltaPositive ? 'var(--success)' : 'var(--danger)',
          }}
        >
          <span aria-hidden="true">{deltaPositive ? '▲' : '▼'}</span>
          <span>{deltaText}</span>
        </span>
        <span className="text-[12px] text-[var(--text-muted)] wrap-anywhere">{caption}</span>
      </div>
    </article>
  );
}
