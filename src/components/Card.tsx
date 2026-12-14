import type { ReactNode } from 'react';

export interface CardProps {
  title?: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

export function Card({
  title,
  subtitle,
  action,
  footer,
  children,
  className = '',
  onClick,
}: CardProps) {
  const hasHeader = title !== undefined || subtitle !== undefined || action !== undefined;

  return (
    <article
      onClick={onClick}
      className={`flex h-full flex-col justify-between rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 text-[var(--text)] shadow-[var(--shadow)] md:p-6 ${
        onClick
          ? 'cursor-pointer transition-colors duration-150 hover:border-[var(--accent)] hover:bg-[var(--surface-2)]'
          : ''
      } ${className}`}
    >
      <div className="min-w-0 flex-1">
        {hasHeader ? (
          <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              {title !== undefined ? (
                <h3 className="m-0 text-[16px] font-semibold leading-[1.4] text-[var(--text)] wrap-anywhere">
                  {title}
                </h3>
              ) : null}
              {subtitle !== undefined ? (
                <p className="m-0 mt-1 text-[12px] font-normal leading-[1.5] text-[var(--text-muted)] opacity-90 wrap-anywhere">
                  {subtitle}
                </p>
              ) : null}
            </div>
            {action !== undefined ? <div className="shrink-0">{action}</div> : null}
          </header>
        ) : null}

        <div className="flex min-w-0 flex-col gap-3 text-[14px] leading-[1.6] text-[var(--text)] wrap-anywhere">
          {children}
        </div>
      </div>

      {footer !== undefined ? (
        <footer className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-4">
          {footer}
        </footer>
      ) : null}
    </article>
  );
}

export function CardGrid({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`ui-card-grid ${className}`}>{children}</div>;
}
