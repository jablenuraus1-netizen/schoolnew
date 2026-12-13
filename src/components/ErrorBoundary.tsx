import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

function formatErrorMessage(raw: string): string {
  try {
    const parsed = JSON.parse(raw) as { error?: string; operationType?: string; path?: string };
    if (parsed.error) {
      return `Database operation (${parsed.operationType ?? 'unknown'}) on ${
        parsed.path ?? 'workspace'
      } failed: ${parsed.error}`;
    }
  } catch {
    // Plain error string
  }
  return raw || 'An unexpected error occurred in the workspace.';
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: formatErrorMessage(error.message),
    };
  }

  public override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Application ErrorBoundary caught error:', error, info);
  }

  public override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="bg-campus-canvas flex min-h-screen items-center justify-center p-6 text-[var(--theme-text)]">
          <div className="theme-surface-card w-full max-w-md rounded-2xl border-rose-500/35 p-6 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-700 dark:text-rose-300">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/15 ring-1 ring-rose-500/30">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </div>
              <h1 className="font-display text-lg font-semibold text-[var(--theme-text)]">
                Workspace Recovery
              </h1>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[var(--theme-text-muted)]">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="theme-segment-active mt-5 inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Return to Workspace</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
