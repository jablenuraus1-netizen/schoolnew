import type { CSSProperties } from 'react';

export interface SkeletonProps {
  className?: string;
  height?: number | string;
  width?: number | string;
}

export function Skeleton({ className = '', height = 16, width = '100%' }: SkeletonProps) {
  const style: CSSProperties = {
    height: typeof height === 'number' ? `${height}px` : height,
    width: typeof width === 'number' ? `${width}px` : width,
  };

  return <div aria-hidden="true" style={style} className={`ui-shimmer ${className}`} />;
}

export function SkeletonTableRows({ rows = 5, columns = 5 }: { rows?: number; columns?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading table data"
      className="overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow)]"
    >
      <div className="border-b border-[var(--border)] bg-[var(--surface-2)] px-4 py-3">
        <Skeleton height={14} width="40%" />
      </div>
      <div className="divide-y divide-[var(--border)]">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div key={rIdx} className="grid grid-cols-2 gap-4 px-4 py-3 sm:grid-cols-5">
            {Array.from({ length: columns }).map((__, cIdx) => (
              <Skeleton key={cIdx} height={16} width={cIdx === 0 ? '85%' : '65%'} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkeletonCardGrid({ count = 3 }: { count?: number }) {
  return (
    <div role="status" aria-label="Loading cards" className="ui-card-grid">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="flex flex-col gap-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow)] md:p-6"
        >
          <div className="flex items-center justify-between gap-4">
            <Skeleton height={18} width="55%" />
            <Skeleton height={24} width={64} />
          </div>
          <Skeleton height={14} width="90%" />
          <Skeleton height={14} width="70%" />
          <div className="mt-2 border-t border-[var(--border)] pt-4">
            <Skeleton height={28} width="45%" />
          </div>
        </div>
      ))}
    </div>
  );
}
