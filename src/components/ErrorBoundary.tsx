import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { LANGUAGE_STORAGE_KEY } from '../context/LanguageContext';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

function getSafeLang(): 'en' | 'bn' {
  if (typeof window === 'undefined') return 'en';
  try {
    return window.localStorage.getItem(LANGUAGE_STORAGE_KEY) === 'bn' ? 'bn' : 'en';
  } catch {
    return 'en';
  }
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const lang = getSafeLang();
    return {
      hasError: true,
      message: error.message || TRANSLATIONS[lang]['error.fallback'],
    };
  }

  public override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Application ErrorBoundary caught error:', error, info);
  }

  public override render(): ReactNode {
    if (this.state.hasError) {
      const lang = getSafeLang();
      const dict = TRANSLATIONS[lang];
      return (
        <div className="flex min-h-screen items-center justify-center bg-[var(--theme-canvas)] p-4 sm:p-6 text-[var(--theme-text)]">
          <div className="w-full max-w-md rounded-2xl border border-rose-500/30 bg-[var(--theme-surface)] p-5 shadow-2xl sm:p-6">
            <div className="flex items-center gap-3 text-rose-700 dark:text-rose-300">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 ring-1 ring-rose-500/30">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </div>
              <h1 className="m-0 font-display text-lg font-semibold text-[var(--theme-text)]">
                {dict['error.title']}
              </h1>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[var(--theme-text-muted)] wrap-anywhere">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[rgba(var(--theme-primary-rgb),0.15)] px-4 py-2.5 text-sm font-medium text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.35)] transition-colors hover:bg-[rgba(var(--theme-primary-rgb),0.25)] sm:w-auto sm:min-h-[40px]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{dict['error.returnBtn']}</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
