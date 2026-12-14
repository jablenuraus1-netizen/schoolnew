import type { LucideIcon } from 'lucide-react';

export type StatTone = 'accent' | 'success' | 'warning' | 'danger';

export interface StatCardProps {
  label: string;
  value: string | number;
  delta?: string;
  deltaPositive?: boolean;
  caption?: string;
  icon?: LucideIcon;
  tone?: StatTone;
  onClick?: () => void;
}

const TONE_COLOR: Record<StatTone, string> = {
  accent: 'var(--accent)',
  success: 'var(--success)',
  warning: 'var(--warning)',
  danger: 'var(--danger)',
};

export function StatCard({
  label,
  value,
  delta,
  deltaPositive = true,
  caption,
  icon: Icon,
  tone = 'accent',
  onClick,
}: StatCardProps) {
  const color = TONE_COLOR[tone];

  return (
    <article
      onClick={onClick}
      className={`flex h-full flex-col justify-between rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow)] md:p-6 ${
        onClick
          ? 'cursor-pointer transition-colors duration-150 hover:border-[var(--accent)] hover:bg-[var(--surface-2)]'
          : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="m-0 text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)] wrap-anywhere">
            {label}
          </p>
          <p className="m-0 mt-2 font-display text-[24px] font-bold leading-[1.3] tracking-tight text-[var(--text)] tabular-nums wrap-anywhere">
            {value}
          </p>
        </div>

        {Icon ? (
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)]"
            style={{ color }}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        ) : null}
      </div>

      {(delta || caption) ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3 text-[12px]">
          {delta ? (
            <span
              className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] px-2 py-0.5 font-mono text-[12px] font-semibold tabular-nums"
              style={{
                backgroundColor: deltaPositive
                  ? 'rgba(34, 197, 94, 0.16)'
                  : 'rgba(239, 68, 68, 0.16)',
                color: deltaPositive ? 'var(--success)' : 'var(--danger)',
              }}
            >
              {delta}
            </span>
          ) : (
            <span />
          )}
          {caption ? (
            <span className="text-[12px] text-[var(--text-muted)] opacity-85 wrap-anywhere">
              {caption}
            </span>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
