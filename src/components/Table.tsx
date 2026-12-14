import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { EmptyState } from './EmptyState';
import { SkeletonTableRows } from './Skeleton';

export interface TableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  wrap?: boolean;
  minWidth?: string;
  hideOnMobile?: boolean;
  render: (row: T) => ReactNode;
}

export interface TableProps<T> {
  data: T[];
  columns: TableColumn<T>[];
  getRowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  loading?: boolean;
  emptyIcon?: LucideIcon;
  emptyTitle?: string;
  emptyMessage?: string;
  emptyAction?: ReactNode;
  mobileTitle?: (row: T) => ReactNode;
  mobileBadge?: (row: T) => ReactNode;
  mobileActions?: (row: T) => ReactNode;
}

export function Table<T>({
  data,
  columns,
  getRowKey,
  onRowClick,
  loading = false,
  emptyIcon,
  emptyTitle = 'No records found',
  emptyMessage = 'Try adjusting your search or filter criteria, or add a new record.',
  emptyAction,
  mobileTitle,
  mobileBadge,
  mobileActions,
}: TableProps<T>) {
  if (loading) {
    return <SkeletonTableRows rows={5} columns={Math.min(columns.length, 5)} />;
  }

  if (data.length === 0) {
    return (
      <EmptyState
        icon={emptyIcon}
        title={emptyTitle}
        message={emptyMessage}
        action={emptyAction}
      />
    );
  }

  return (
    <>
      {/* Desktop & Tablet Table View (>= 640px) */}
      <div className="hidden sm:block overflow-x-auto rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow)]">
        <table className="w-full border-collapse text-left text-[14px] text-[var(--text)]">
          <thead>
            <tr className="sticky top-0 z-10 bg-[var(--surface-2)]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  style={col.minWidth ? { minWidth: col.minWidth } : undefined}
                  className={`border-b border-[var(--border)] px-4 py-3 text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)] ${
                    col.align === 'right' ? 'text-right' : 'text-left'
                  }`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr
                key={getRowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`border-b border-[var(--border)] last:border-b-0 transition-colors duration-150 hover:bg-[var(--surface-2)] ${
                  onRowClick ? 'cursor-pointer' : ''
                }`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    style={col.minWidth ? { minWidth: col.minWidth } : undefined}
                    className={`max-w-[320px] px-4 py-3 align-middle text-[14px] font-normal text-[var(--text)] ${
                      col.align === 'right' ? 'text-right' : 'text-left'
                    } ${
                      col.wrap
                        ? 'whitespace-normal wrap-anywhere'
                        : 'overflow-hidden text-ellipsis whitespace-nowrap'
                    }`}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Card List (< 640px) */}
      <div className="flex flex-col gap-4 sm:hidden">
        {data.map((row) => {
          const key = getRowKey(row);
          const actionCol = columns.find((c) => c.key === 'actions');
          const detailCols = columns.filter((c) => c.key !== 'actions' && !c.hideOnMobile);

          return (
            <article
              key={key}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={`flex flex-col gap-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow)] ${
                onRowClick ? 'cursor-pointer hover:border-[var(--accent)]' : ''
              }`}
            >
              {(mobileTitle || mobileBadge) ? (
                <div className="flex items-start justify-between gap-2 border-b border-[var(--border)] pb-3">
                  <div className="min-w-0 flex-1 text-[16px] font-semibold text-[var(--text)] wrap-anywhere">
                    {mobileTitle ? mobileTitle(row) : null}
                  </div>
                  {mobileBadge ? <div className="shrink-0">{mobileBadge(row)}</div> : null}
                </div>
              ) : null}

              <dl className="m-0 flex flex-col gap-2">
                {detailCols.map((col) => (
                  <div key={col.key} className="flex items-start justify-between gap-3 text-[14px]">
                    <dt className="shrink-0 text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                      {col.header}
                    </dt>
                    <dd className="m-0 min-w-0 text-right text-[14px] text-[var(--text)] wrap-anywhere">
                      {col.render(row)}
                    </dd>
                  </div>
                ))}
              </dl>

              {(mobileActions || actionCol) ? (
                <div
                  className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--border)] pt-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  {mobileActions ? mobileActions(row) : actionCol?.render(row)}
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
    </>
  );
}
