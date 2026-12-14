import { useEffect, useState } from 'react';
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
  active?: boolean;
  onClick?: () => void;
}

const TONE_COLOR: Record<StatTone, string> = {
  accent: 'var(--accent)',
  success: 'var(--success)',
  warning: 'var(--warning)',
  danger: 'var(--danger)',
};

function formatAnimatedToken(rawToken: string, progress: number): string {
  const hasCommas = rawToken.includes(',');
  const clean = rawToken.replace(/,/g, '');
  const numeric = Number(clean);
  if (!Number.isFinite(numeric)) {
    return rawToken;
  }

  const dotIndex = clean.indexOf('.');
  const decimals = dotIndex >= 0 ? clean.length - dotIndex - 1 : 0;
  const current = numeric * progress;

  if (decimals > 0) {
    const fixed = current.toFixed(decimals);
    if (!hasCommas) return fixed;
    const [whole, frac] = fixed.split('.');
    return `${Number(whole).toLocaleString()}.${frac}`;
  }

  const rounded = Math.round(current);
  return hasCommas ? rounded.toLocaleString() : String(rounded);
}

function formatAnimatedValue(target: string | number, progress: number): string {
  if (progress >= 1) {
    return typeof target === 'number' ? target.toLocaleString() : target;
  }

  if (typeof target === 'number') {
    if (!Number.isFinite(target)) return String(target);
    const str = String(target);
    const dotIndex = str.indexOf('.');
    const decimals = dotIndex >= 0 ? str.length - dotIndex - 1 : 0;
    const current = target * progress;
    return decimals > 0
      ? current.toFixed(decimals)
      : Math.round(current).toLocaleString();
  }

  return target.replace(/\d[\d,]*(?:\.\d+)?/g, (token) =>
    formatAnimatedToken(token, progress)
  );
}

function useStatCountUp(target: string | number, duration = 500): string {
  const [progress, setProgress] = useState<number>(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return 1;
    }
    return 0;
  });

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || duration <= 0) {
      setProgress(1);
      return;
    }

    let frameId = 0;
    let startTime: number | null = null;
    setProgress(0);

    const step = (timestamp: number): void => {
      if (startTime === null) {
        startTime = timestamp;
      }
      const elapsed = timestamp - startTime;
      const ratio = Math.min(elapsed / duration, 1);
      const eased = 1 - (1 - ratio) ** 3;
      setProgress(eased);

      if (ratio < 1) {
        frameId = window.requestAnimationFrame(step);
      } else {
        setProgress(1);
      }
    };

    frameId = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [target, duration]);

  return formatAnimatedValue(target, progress);
}

export function StatCard({
  label,
  value,
  delta,
  deltaPositive = true,
  caption,
  icon: Icon,
  tone = 'accent',
  active = false,
  onClick,
}: StatCardProps) {
  const color = TONE_COLOR[tone];
  const displayValue = useStatCountUp(value, 500);

  return (
    <article
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-pressed={onClick && active ? true : onClick ? false : undefined}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={`ui-card ui-stat-card flex h-full flex-col justify-between rounded-[var(--radius)] border bg-[var(--surface)] p-4 shadow-[var(--shadow)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] md:p-6 ${
        active
          ? 'border-[var(--accent)] ring-1 ring-[var(--accent)]'
          : 'border-[var(--border)]'
      } ${onClick ? 'cursor-pointer hover:bg-[var(--surface-2)]' : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="m-0 text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)] wrap-anywhere">
            {label}
          </p>
          <p className="m-0 mt-2 font-display text-[24px] font-bold leading-[1.3] tracking-tight text-[var(--text)] tabular-nums wrap-anywhere">
            {displayValue}
          </p>
        </div>

        {Icon ? (
          <div
            className="ui-stat-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)]"
            style={{ color }}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        ) : null}
      </div>

      {delta || caption ? (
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
