import { useEffect, useState } from 'react';

export interface AnimatedProgressBarProps {
  value: number;
  color?: string;
  trackClassName?: string;
  fillClassName?: string;
  ariaLabel?: string;
}

export function AnimatedProgressBar({
  value,
  color = 'var(--accent)',
  trackClassName = 'h-2 w-full overflow-hidden rounded-[var(--radius-sm)] bg-[var(--surface-2)]',
  fillClassName = 'h-full rounded-[var(--radius-sm)]',
  ariaLabel,
}: AnimatedProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0));

  const [displayPct, setDisplayPct] = useState<number>(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return clamped;
    }
    return 0;
  });

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setDisplayPct(clamped);
      return;
    }

    const frameId = window.requestAnimationFrame(() => {
      setDisplayPct(clamped);
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [clamped]);

  return (
    <div
      role={ariaLabel ? 'progressbar' : undefined}
      aria-label={ariaLabel}
      aria-valuenow={ariaLabel ? Math.round(clamped) : undefined}
      aria-valuemin={ariaLabel ? 0 : undefined}
      aria-valuemax={ariaLabel ? 100 : undefined}
      className={trackClassName}
    >
      <div
        style={{
          width: `${displayPct}%`,
          backgroundColor: color,
        }}
        className={`ui-progress-fill ${fillClassName}`}
      />
    </div>
  );
}
