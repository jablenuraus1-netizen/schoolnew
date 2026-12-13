import { AlertTriangle, CheckCircle2, Info, Trash2, X } from 'lucide-react';
import type { ToastMessage, ToastTone } from '../types/school';

export interface ToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

const TONE_STYLES: Record<ToastTone, string> = {
  success: 'border-emerald-500/35 bg-[#0d1322]/95 text-emerald-200',
  info: 'border-cyan-500/35 bg-[#0d1322]/95 text-cyan-200',
  warning: 'border-amber-500/35 bg-[#0d1322]/95 text-amber-200',
  danger: 'border-rose-500/40 bg-[#0d1322]/95 text-rose-200',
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
  return <Info className="h-4 w-4 shrink-0 text-cyan-400" aria-hidden="true" />;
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
            <p className="text-sm font-medium text-white">{toast.title}</p>
            <p className="mt-0.5 text-xs text-slate-300">{toast.description}</p>
          </div>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 motion-reduce:transition-none"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
