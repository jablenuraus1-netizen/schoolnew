import type { ReactNode } from 'react';
import { Inbox } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  message: string;
  action?: ReactNode;
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  message,
  action,
}: EmptyStateProps) {
  return (
    <div className="ui-empty-state flex flex-col items-center justify-center rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-12 text-center shadow-[var(--shadow)]">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-muted)]">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="m-0 mb-2 text-[16px] font-semibold text-[var(--text)] wrap-anywhere">
        {title}
      </h3>
      <p className="m-0 max-w-md text-[14px] leading-[1.6] text-[var(--text-muted)] wrap-anywhere">
        {message}
      </p>
      {action ? <div className="mt-4 flex flex-wrap justify-center gap-2">{action}</div> : null}
    </div>
  );
}
