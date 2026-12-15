import { useId, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { AlertTriangle, ArrowDown, ArrowUp, ArrowUpDown, RotateCcw } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { EmptyState } from './EmptyState';
import { SkeletonTableRows } from './Skeleton';

export interface TableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  wrap?: boolean;
  minWidth?: string;
  hideOnMobile?: boolean;
  mobileFullWidth?: boolean;
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  render: (row: T) => ReactNode;
}

export interface TableProps<T> {
  data: T[];
  columns: TableColumn<T>[];
  getRowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyIcon?: LucideIcon;
  emptyTitle?: string;
  emptyMessage?: string;
  emptyAction?: ReactNode;
  mobileTitle?: (row: T) => ReactNode;
  mobileBadge?: (row: T) => ReactNode;
  mobileActions?: (row: T) => ReactNode;
}

type SortDirection = 'asc' | 'desc';

export function Table<T>({
  data,
  columns,
  getRowKey,
  onRowClick,
  loading = false,
  error = null,
  onRetry,
  emptyIcon,
  emptyTitle,
  emptyMessage,
  emptyAction,
  mobileTitle,
  mobileBadge,
  mobileActions,
}: TableProps<T>) {
  const { t } = useLanguage();
  const mobileSortId = useId();
  const [sortState, setSortState] = useState<{
    key: string;
    direction: SortDirection;
  } | null>(null);

  const sortableColumns = useMemo(
    () => columns.filter((col) => col.sortable && typeof col.sortValue === 'function'),
    [columns]
  );

  const sortedData = useMemo(() => {
    if (!sortState) {
      return data;
    }
    const targetCol = columns.find(
      (col) => col.key === sortState.key && col.sortable && typeof col.sortValue === 'function'
    );
    if (!targetCol || !targetCol.sortValue) {
      return data;
    }
    const getSortVal = targetCol.sortValue;
    const multiplier = sortState.direction === 'asc' ? 1 : -1;

    return [...data].sort((a, b) => {
      const av = getSortVal(a);
      const bv = getSortVal(b);
      if (typeof av === 'number' && typeof bv === 'number') {
        return (av - bv) * multiplier;
      }
      return String(av).localeCompare(String(bv), undefined, { numeric: true }) * multiplier;
    });
  }, [data, columns, sortState]);

  const toggleSort = (columnKey: string): void => {
    setSortState((prev) => {
      if (!prev || prev.key !== columnKey) {
        return { key: columnKey, direction: 'asc' };
      }
      if (prev.direction === 'asc') {
        return { key: columnKey, direction: 'desc' };
      }
      return null;
    });
  };

  if (loading) {
    return <SkeletonTableRows rows={5} columns={Math.min(columns.length, 5)} />;
  }

  if (error) {
    return (
      <div
        role="alert"
        className="ui-empty-state flex flex-col items-center justify-center rounded-[var(--radius)] border border-rose-500/35 bg-[var(--surface)] p-6 text-center shadow-[var(--shadow)] sm:p-10"
      >
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)] bg-rose-500/15 text-rose-600 dark:text-rose-300">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </div>
        <h3 className="m-0 mb-1 text-[16px] font-semibold text-[var(--text)]">
          {t('common.unableLoad')}
        </h3>
        <p className="m-0 max-w-md text-[14px] text-[var(--text-muted)] wrap-anywhere">{error}</p>
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 inline-flex min-h-[48px] sm:min-h-[40px] items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 py-2 text-[13px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{t('common.retry')}</span>
          </button>
        ) : null}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <EmptyState
        icon={emptyIcon}
        title={emptyTitle ?? t('common.noRecords')}
        message={emptyMessage ?? t('common.noRecordsMsg')}
        action={emptyAction}
      />
    );
  }

  return (
    <>
      {/* Desktop & Tablet Table View (>= 640px) */}
      <div className="hidden overflow-x-auto rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow)] sm:block">
        <table className="w-full border-collapse text-left text-[14px] text-[var(--text)]">
          <thead>
            <tr className="sticky top-0 z-10 bg-[var(--surface-2)]">
              {columns.map((col) => {
                const isSortable = Boolean(col.sortable && col.sortValue);
                const isSorted = sortState?.key === col.key;
                const ariaSort = isSortable
                  ? isSorted
                    ? sortState?.direction === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : 'none'
                  : undefined;

                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={ariaSort}
                    style={col.minWidth ? { minWidth: col.minWidth } : undefined}
                    className={`border-b border-[var(--border)] px-4 py-3 text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)] ${
                      col.align === 'right' ? 'text-right' : 'text-left'
                    }`}
                  >
                    {isSortable ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(col.key)}
                        className={`inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] px-1 py-0.5 text-[12px] font-semibold uppercase tracking-[0.05em] transition-colors hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                          isSorted ? 'text-[var(--accent-text)]' : 'text-[var(--text-muted)]'
                        }`}
                      >
                        <span>{col.header}</span>
                        {isSorted ? (
                          sortState?.direction === 'asc' ? (
                            <ArrowUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          ) : (
                            <ArrowDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3 w-3 shrink-0 opacity-60" aria-hidden="true" />
                        )}
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {sortedData.map((row) => (
              <tr
                key={getRowKey(row)}
                tabIndex={onRowClick ? 0 : undefined}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                onKeyDown={
                  onRowClick
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onRowClick(row);
                        }
                      }
                    : undefined
                }
                className={`border-b border-[var(--border)] transition-colors duration-150 last:border-b-0 hover:bg-[var(--surface-2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent)] ${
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
        {sortableColumns.length > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2">
            <label
              htmlFor={mobileSortId}
              className="text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]"
            >
              {t('common.sortBy')}
            </label>
            <div className="flex min-w-0 flex-1 items-center justify-end gap-1.5">
              <select
                id={mobileSortId}
                aria-label={t('common.sortBy')}
                value={sortState ? `${sortState.key}:${sortState.direction}` : ''}
                onChange={(e) => {
                  const val = e.target.value;
                  if (!val) {
                    setSortState(null);
                    return;
                  }
                  const [key, dir] = val.split(':');
                  setSortState({ key, direction: dir === 'desc' ? 'desc' : 'asc' });
                }}
                className="theme-input min-h-[48px] max-w-full flex-1 rounded-[var(--radius-sm)] px-3 text-sm"
              >
                <option value="">{t('common.defaultOrder')}</option>
                {sortableColumns.map((col) => (
                  <optgroup key={col.key} label={col.header}>
                    <option value={`${col.key}:asc`}>
                      {col.header} ({t('common.asc')})
                    </option>
                    <option value={`${col.key}:desc`}>
                      {col.header} ({t('common.desc')})
                    </option>
                  </optgroup>
                ))}
              </select>
            </div>
          </div>
        ) : null}

        {sortedData.map((row) => {
          const key = getRowKey(row);
          const actionCol = columns.find((c) => c.key === 'actions');
          const detailCols = columns.filter((c) => c.key !== 'actions' && !c.hideOnMobile);

          return (
            <article
              key={key}
              tabIndex={onRowClick ? 0 : undefined}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              onKeyDown={
                onRowClick
                  ? (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onRowClick(row);
                      }
                    }
                  : undefined
              }
              className={`ui-card flex flex-col gap-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                onRowClick ? 'cursor-pointer' : ''
              }`}
            >
              {mobileTitle || mobileBadge ? (
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--border)] pb-3">
                  <div className="min-w-0 flex-1 text-[16px] font-semibold text-[var(--text)] wrap-anywhere">
                    {mobileTitle ? mobileTitle(row) : null}
                  </div>
                  {mobileBadge ? <div className="shrink-0">{mobileBadge(row)}</div> : null}
                </div>
              ) : null}

              <dl className="m-0 flex flex-col gap-2.5">
                {detailCols.map((col) => (
                  <div
                    key={col.key}
                    className={
                      col.mobileFullWidth
                        ? 'flex flex-col gap-1.5 text-[14px]'
                        : 'flex items-start justify-between gap-3 text-[14px]'
                    }
                  >
                    <dt className="shrink-0 text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                      {col.header}
                    </dt>
                    <dd
                      className={
                        col.mobileFullWidth
                          ? 'm-0 min-w-0 text-[14px] text-[var(--text)] wrap-anywhere'
                          : 'm-0 min-w-0 text-right text-[14px] text-[var(--text)] wrap-anywhere'
                      }
                    >
                      {col.render(row)}
                    </dd>
                  </div>
                ))}
              </dl>

              {mobileActions || actionCol ? (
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
