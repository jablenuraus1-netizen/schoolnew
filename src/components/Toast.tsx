import { AlertTriangle, CheckCircle2, Info, Trash2, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { ToastMessage, ToastTone } from '../types/school';

export interface ToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

const DOT_TONES: Record<ToastTone, string> = {
  success: 'bg-emerald-400 text-emerald-300',
  info: 'bg-teal-300 text-teal-200',
  warning: 'bg-amber-400 text-amber-300',
  danger: 'bg-rose-400 text-rose-300',
};

function ToastIcon({ tone }: { tone: ToastTone }) {
  if (tone === 'success') {
    return <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />;
  }
  if (tone === 'warning') {
    return <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />;
  }
  if (tone === 'danger') {
    return <Trash2 className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />;
  }
  return <Info className="h-4 w-4 shrink-0 text-teal-300" aria-hidden="true" />;
}

export function Toast({ toasts, onDismiss }: ToastProps) {
  const { b } = useLanguage();
  if (toasts.length === 0) {
    return null;
  }

  return (
    <div
      aria-live="polite"
      aria-label={b('Notifications', 'বিজ্ঞপ্তি')}
      className="pointer-events-none fixed bottom-4 left-1/2 z-50 flex w-[calc(100vw-1.5rem)] max-w-md -translate-x-1/2 flex-col items-center gap-2 pb-[env(safe-area-inset-bottom)]"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className="clarvo-card-enter pointer-events-auto flex w-fit max-w-full items-center gap-2.5 rounded-2xl border border-white/15 bg-[#0c2f24] px-3.5 py-2 text-white shadow-2xl motion-reduce:animate-none"
        >
          <span
            aria-hidden="true"
            className={`h-2 w-2 shrink-0 rounded-full ${DOT_TONES[toast.tone].split(' ')[0]}`}
          />
          <ToastIcon tone={toast.tone} />
          <div className="line-clamp-2 min-w-0 flex-1 text-xs leading-snug sm:truncate">
            <span className="font-semibold text-white">{toast.title}</span>
            <span className="mx-1.5 text-white/40" aria-hidden="true">
              ·
            </span>
            <span className="text-white/85">{toast.description}</span>
          </div>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label={b('Dismiss notification', 'বার্তা বন্ধ করুন')}
            className="flex h-11 w-11 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full text-white/75 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 motion-reduce:transition-none"
          >
            <X className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
