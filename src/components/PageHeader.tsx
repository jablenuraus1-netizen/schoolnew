import type { ReactNode } from 'react';

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

export function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-4 border-b border-[var(--border)] pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 flex-1">
        <h1 className="m-0 mb-2 text-[24px] font-bold leading-[1.3] text-[var(--text)] wrap-anywhere">
          {title}
        </h1>
        {subtitle ? (
          <p className="m-0 text-[14px] font-normal leading-[1.6] text-[var(--text-muted)] wrap-anywhere">
            {subtitle}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </header>
  );
}
