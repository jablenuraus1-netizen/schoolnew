import { useEffect, useMemo, useState } from 'react';
import { Check, Moon, Palette, Sun, X } from 'lucide-react';
import { UI_THEMES } from '../data/themes';
import type { ThemeId, ThemeMode, UiTheme } from '../data/themes';

export interface ThemePickerModalProps {
  open: boolean;
  activeThemeId: ThemeId;
  onSelectTheme: (themeId: ThemeId) => void;
  onClose: () => void;
}

type ThemeFilter = 'all' | ThemeMode;

export function ThemePickerModal({
  open,
  activeThemeId,
  onSelectTheme,
  onClose,
}: ThemePickerModalProps) {
  const [filter, setFilter] = useState<ThemeFilter>('all');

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

  const filteredThemes = useMemo(() => {
    if (filter === 'all') {
      return UI_THEMES;
    }
    return UI_THEMES.filter((theme) => theme.mode === filter);
  }, [filter]);

  const darkCount = useMemo(
    () => UI_THEMES.filter((theme) => theme.mode === 'dark').length,
    []
  );
  const lightCount = useMemo(
    () => UI_THEMES.filter((theme) => theme.mode === 'light').length,
    []
  );

  const activeTheme: UiTheme = useMemo(
    () => UI_THEMES.find((theme) => theme.id === activeThemeId) ?? UI_THEMES[0],
    [activeThemeId]
  );

  if (!open) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="theme-picker-title"
      className="fixed inset-0 z-50 flex items-end justify-center p-3 sm:items-center sm:p-5"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-sm animate-fade-in motion-reduce:animate-none"
      />

      <div className="theme-surface-card relative z-10 max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl p-5 shadow-2xl animate-fade-in-up opacity-0 sm:p-6 motion-reduce:animate-none motion-reduce:opacity-100">
        <div className="flex flex-col gap-4 border-b border-[var(--theme-border)] pb-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1"
                style={{
                  backgroundColor: `rgba(${activeTheme.primaryRgb}, 0.16)`,
                  color: activeTheme.primaryText,
                  borderColor: `rgba(${activeTheme.primaryRgb}, 0.35)`,
                }}
              >
                <Palette className="h-4 w-4" aria-hidden="true" />
              </div>
              <h2
                id="theme-picker-title"
                className="font-display text-lg font-semibold text-[var(--theme-text)]"
              >
                Colored UI Themes
              </h2>
              <span
                className="rounded-md px-2 py-0.5 font-mono text-xs font-semibold tabular-nums"
                style={{
                  backgroundColor: `rgba(${activeTheme.primaryRgb}, 0.16)`,
                  color: activeTheme.primaryText,
                }}
              >
                {filteredThemes.length} of {UI_THEMES.length}
              </span>
            </div>
            <p className="mt-1 text-xs text-[var(--theme-text-subtle)]">
              Select a curated dark or light studio palette with Floating Glass Pill accents.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close theme selector"
            className="flex h-10 w-10 shrink-0 items-center justify-center self-end rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-[var(--theme-text-subtle)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] sm:self-start motion-reduce:transition-none"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-3 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="group"
            aria-label="Filter themes by brightness mode"
            className="inline-flex w-fit flex-wrap items-center gap-1 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-1"
          >
            <button
              type="button"
              onClick={() => setFilter('all')}
              aria-pressed={filter === 'all'}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] ${
                filter === 'all'
                  ? 'theme-segment-active font-semibold'
                  : 'text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]'
              }`}
            >
              All ({UI_THEMES.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('dark')}
              aria-pressed={filter === 'dark'}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] ${
                filter === 'dark'
                  ? 'theme-segment-active font-semibold'
                  : 'text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]'
              }`}
            >
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Dark ({darkCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setFilter('light')}
              aria-pressed={filter === 'light'}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] ${
                filter === 'light'
                  ? 'theme-segment-active font-semibold'
                  : 'text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]'
              }`}
            >
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Light ({lightCount})</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-medium text-[var(--theme-text-subtle)]">Primary:</span>
              <span
                className="inline-flex h-4 w-4 rounded-md ring-1 ring-black/15 dark:ring-white/25"
                style={{ backgroundColor: activeTheme.primary }}
                aria-hidden="true"
              />
              <span className="font-mono font-semibold text-[var(--theme-text)]">
                {activeTheme.primary}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-medium text-[var(--theme-text-subtle)]">Secondary:</span>
              <span
                className="inline-flex h-4 w-4 rounded-md ring-1 ring-black/15 dark:ring-white/25"
                style={{ backgroundColor: activeTheme.secondary }}
                aria-hidden="true"
              />
              <span className="font-mono font-semibold text-[var(--theme-text)]">
                {activeTheme.secondary}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {filteredThemes.map((theme) => {
            const isSelected = theme.id === activeThemeId;

            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => onSelectTheme(theme.id)}
                aria-pressed={isSelected}
                className={`group relative flex flex-col justify-between rounded-2xl border p-3 text-left transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
                  isSelected
                    ? 'bg-[var(--theme-surface-alt)]'
                    : 'border-[var(--theme-border)] bg-[var(--theme-surface)] hover:border-[var(--theme-border-strong)]'
                }`}
                style={
                  isSelected
                    ? {
                        borderColor: theme.primary,
                        boxShadow: `0 0 0 1px ${theme.primary}, 0 12px 26px -12px rgba(${theme.primaryRgb}, 0.45)`,
                      }
                    : undefined
                }
              >
                <div
                  className="relative mb-3 h-20 w-full overflow-hidden rounded-xl border p-2.5"
                  style={{
                    backgroundColor: theme.canvas,
                    borderColor: theme.border,
                    backgroundImage: `radial-gradient(circle at 20% 20%, rgba(${theme.primaryRgb}, 0.22), transparent 55%), radial-gradient(circle at 85% 80%, rgba(${theme.secondaryRgb}, 0.22), transparent 55%)`,
                  }}
                >
                  <div className="flex h-full items-stretch gap-2">
                    <div
                      className="flex w-7 shrink-0 flex-col items-center justify-between rounded-lg border py-1.5 backdrop-blur-md"
                      style={{
                        backgroundColor: theme.surfaceGlass,
                        borderColor: theme.borderStrong,
                      }}
                    >
                      <span
                        className="h-2.5 w-4 rounded-md"
                        style={{
                          background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
                        }}
                      />
                      <span
                        className="h-1.5 w-3 rounded-full opacity-50"
                        style={{ backgroundColor: theme.textSubtle }}
                      />
                      <span
                        className="h-1.5 w-3 rounded-full opacity-40"
                        style={{ backgroundColor: theme.textSubtle }}
                      />
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-center justify-between gap-1.5">
                        <span
                          className="h-2 w-12 rounded-full opacity-85"
                          style={{ backgroundColor: theme.textPrimary }}
                        />
                        <span
                          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold"
                          style={{
                            backgroundColor: `rgba(${theme.primaryRgb}, 0.2)`,
                            color: theme.primaryText,
                          }}
                        >
                          {theme.mode === 'dark' ? 'Dark' : 'Light'}
                        </span>
                      </div>

                      <div
                        className="flex items-center justify-between rounded-lg border px-2 py-1.5"
                        style={{
                          backgroundColor: theme.surface,
                          borderColor: theme.border,
                        }}
                      >
                        <div className="flex items-center gap-1.5">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: theme.primary }}
                          />
                          <span
                            className="h-2 w-7 rounded-full opacity-75"
                            style={{ backgroundColor: theme.textMuted }}
                          />
                        </div>
                        <span
                          className="h-2 w-5 rounded-full"
                          style={{ backgroundColor: theme.secondary }}
                        />
                      </div>
                    </div>
                  </div>

                  {isSelected ? (
                    <span
                      className="absolute right-1.5 bottom-1.5 flex h-5 w-5 items-center justify-center rounded-full shadow"
                      style={{
                        backgroundColor: theme.primary,
                        color: theme.onPrimary,
                      }}
                    >
                      <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                    </span>
                  ) : null}
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate font-display text-sm font-semibold text-[var(--theme-text)]">
                      {theme.name}
                    </p>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2 text-[11px]">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span
                        className="h-3 w-3 shrink-0 rounded-full ring-1 ring-black/15 dark:ring-white/25"
                        style={{ backgroundColor: theme.primary }}
                        aria-hidden="true"
                      />
                      <span className="truncate text-[var(--theme-text-subtle)]">
                        Primary
                      </span>
                    </div>
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span
                        className="h-3 w-3 shrink-0 rounded-full ring-1 ring-black/15 dark:ring-white/25"
                        style={{ backgroundColor: theme.secondary }}
                        aria-hidden="true"
                      />
                      <span className="truncate text-[var(--theme-text-subtle)]">
                        Secondary
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
