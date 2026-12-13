import { useEffect } from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';

export interface DeleteConfirmModalProps {
  open: boolean;
  itemLabel: string;
  entityType: string;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeleteConfirmModal({
  open,
  itemLabel,
  entityType,
  onClose,
  onConfirm,
}: DeleteConfirmModalProps) {
  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-confirm-title"
      className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-sm animate-fade-in motion-reduce:animate-none"
      />

      <div className="theme-surface-card relative z-10 max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border-rose-500/40 p-5 shadow-2xl animate-fade-in-up opacity-0 sm:p-6 motion-reduce:animate-none motion-reduce:opacity-100">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-700 ring-1 ring-rose-500/30 dark:text-rose-300">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="delete-confirm-title"
                className="font-display text-base font-semibold text-[var(--theme-text)]"
              >
                Remove {entityType}?
              </h2>
              <p className="mt-0.5 text-xs text-[var(--theme-text-subtle)]">
                This action deletes the record from active campus state.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cancel deletion"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--theme-text-subtle)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] px-3.5 py-3 text-xs text-[var(--theme-text-muted)]">
          Target record: <span className="font-medium text-[var(--theme-text)]">{itemLabel}</span>
        </div>

        <div className="mt-5 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] px-4 py-2 text-xs font-medium text-[var(--theme-text-muted)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none"
          >
            Keep Record
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-rose-500/18 px-4 py-2 text-xs font-medium text-rose-700 ring-1 ring-rose-500/40 transition-colors hover:bg-rose-500/28 dark:text-rose-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 motion-reduce:transition-none"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Delete {entityType}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
