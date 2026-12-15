import { useEffect } from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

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
  const { b, t, localizeValue } = useLanguage();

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
      className="fixed inset-0 z-50 flex items-end justify-center p-2 sm:items-center sm:p-4"
    >
      <div
        onClick={onClose}
        className="ui-modal-backdrop fixed inset-0 bg-black/75 backdrop-blur-sm animate-fade-in motion-reduce:animate-none"
      />

      <div className="ui-modal-panel theme-surface-card relative z-10 max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl border-rose-500/40 p-4 shadow-2xl animate-fade-in-up sm:p-6 motion-reduce:animate-none">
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
                {b(`Remove ${entityType}?`, `${localizeValue(entityType)} মুছে ফেলবেন?`)}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--theme-text-subtle)]">
                {b(
                  'This action deletes the record from active campus state.',
                  'এই কাজটি সক্রিয় ক্যাম্পাস তালিকা থেকে তথ্যটি স্থায়ীভাবে মুছে ফেলবে।'
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.cancel')}
            className="flex h-12 w-12 sm:h-9 sm:w-9 items-center justify-center rounded-xl text-[var(--theme-text-subtle)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none"
          >
            <X className="h-5 w-5 sm:h-4 sm:w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] px-3.5 py-3 text-xs text-[var(--theme-text-muted)]">
          {b('Target record:', 'নির্বাচিত তথ্য:')}{' '}
          <span className="font-medium text-[var(--theme-text)]">{localizeValue(itemLabel)}</span>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] sm:min-h-[40px] rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] px-4 py-2 text-xs font-medium text-[var(--theme-text-muted)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none"
          >
            {b('Keep Record', 'রেখে দিন')}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="inline-flex min-h-[48px] sm:min-h-[40px] items-center gap-2 rounded-xl bg-rose-500/18 px-4 py-2 text-xs font-medium text-rose-700 ring-1 ring-rose-500/40 transition-colors hover:bg-rose-500/28 dark:text-rose-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 motion-reduce:transition-none"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{b(`Delete ${entityType}`, `${localizeValue(entityType)} মুছুন`)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
