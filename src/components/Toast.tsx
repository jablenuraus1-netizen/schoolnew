import { AlertTriangle, CheckCircle2, Info, Trash2, X } from 'lucide-react';
import type { ToastMessage, ToastTone } from '../types/school';

export interface ToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

const TONE_STYLES: Record<ToastTone, string> = {
  success:
    'border-emerald-500/40 bg-[var(--theme-surface-glass)] text-emerald-700 dark:text-emerald-200',
  info: 'border-[rgba(var(--theme-primary-rgb),0.45)] bg-[var(--theme-surface-glass)] text-[var(--theme-primary-text)]',
  warning:
    'border-amber-500/40 bg-[var(--theme-surface-glass)] text-amber-800 dark:text-amber-200',
  danger:
    'border-rose-500/45 bg-[var(--theme-surface-glass)] text-rose-700 dark:text-rose-200',
};

function ToastIcon({ tone }: { tone: ToastTone }) {
  if (tone === 'success') {
    return <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />;
  }
  if (tone === 'warning') {
    return <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />;
  }
  if (tone === 'danger') {
    return <Trash2 className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />;
  }
  return <Info className="h-4 w-4 shrink-0 text-[var(--theme-primary-text)]" aria-hidden="true" />;
}

export function Toast({ toasts, onDismiss }: ToastProps) {
  if (toasts.length === 0) {
    return null;
  }

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={`animate-fade-in-up opacity-0 pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-2xl backdrop-blur-xl motion-reduce:animate-none motion-reduce:opacity-100 ${TONE_STYLES[toast.tone]}`}
        >
          <div className="mt-0.5">
            <ToastIcon tone={toast.tone} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-[var(--theme-text)]">{toast.title}</p>
            <p className="mt-0.5 text-xs text-[var(--theme-text-muted)]">{toast.description}</p>
          </div>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--theme-text-subtle)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
