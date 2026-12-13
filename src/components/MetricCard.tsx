import type { LucideIcon } from 'lucide-react';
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

const ACCENT_MAP: Record<
  MetricAccent,
  {
    blob: string;
    iconBox: string;
    hoverBorder: string;
  }
> = {
  cyan: {
    blob: 'bg-[rgba(var(--theme-primary-rgb),0.22)]',
    iconBox:
      'bg-[rgba(var(--theme-primary-rgb),0.15)] text-[var(--theme-primary-text)] ring-[rgba(var(--theme-primary-rgb),0.32)]',
    hoverBorder:
      'hover:ring-[rgba(var(--theme-primary-rgb),0.45)] hover:shadow-[0_12px_32px_rgba(var(--theme-primary-rgb),0.14)]',
  },
  violet: {
    blob: 'bg-[rgba(var(--theme-secondary-rgb),0.22)]',
    iconBox:
      'bg-[rgba(var(--theme-secondary-rgb),0.15)] text-[var(--theme-secondary-text)] ring-[rgba(var(--theme-secondary-rgb),0.32)]',
    hoverBorder:
      'hover:ring-[rgba(var(--theme-secondary-rgb),0.45)] hover:shadow-[0_12px_32px_rgba(var(--theme-secondary-rgb),0.14)]',
  },
  emerald: {
    blob: 'bg-emerald-500/20',
    iconBox:
      'bg-emerald-500/15 text-emerald-700 ring-emerald-600/30 dark:text-emerald-300 dark:ring-emerald-400/30',
    hoverBorder:
      'hover:ring-emerald-500/40 hover:shadow-[0_12px_32px_rgba(16,185,129,0.14)]',
  },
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
  const animatedValue = useCountUp(value, 750, decimals);
  const style = ACCENT_MAP[accent];

  const formattedValue =
    decimals > 0
      ? animatedValue.toFixed(decimals)
      : Math.round(animatedValue).toLocaleString();

  return (
    <article
      style={{ animationDelay: `${index * 30}ms` }}
      className={`theme-surface-card animate-fade-in-up opacity-0 relative overflow-hidden rounded-2xl p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${style.hoverBorder}`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full blur-2xl ${style.blob}`}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-[var(--theme-text-subtle)]">{title}</p>
          <p className="mt-2 font-display text-2xl font-semibold tracking-tight text-[var(--theme-text)] tabular-nums sm:text-3xl">
            {formattedValue}
            {suffix}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${style.iconBox}`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>

      <div className="relative mt-4 flex items-center justify-between gap-2 text-xs">
        <span
          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-medium tabular-nums ${
            deltaPositive
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
              : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
          }`}
        >
          <span aria-hidden="true">{deltaPositive ? '▲' : '▼'}</span>
          <span>{deltaText}</span>
        </span>
        <span className="truncate text-[var(--theme-text-subtle)]">{caption}</span>
      </div>
    </article>
  );
}
