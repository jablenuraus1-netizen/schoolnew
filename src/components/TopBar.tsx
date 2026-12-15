import { useMemo, useState } from 'react';
import {
  Bell,
  Cloud,
  Languages,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Palette,
  Pause,
  Play,
  Search,
  Sun,
  UserPlus,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useNeural } from '../context/NeuralContext';
import type { UiTheme } from '../data/themes';
import type { TranslationKey } from '../i18n/translations';
import type { Student, ViewKey } from '../types/school';

export interface TopBarProps {
  activeView: ViewKey;
  activeTheme: UiTheme;
  schoolName?: string;
  userName?: string | null;
  students?: Student[];
  scheduledBlocksCount?: number;
  upcomingExamsCount?: number;
  unreadCount?: number;
  onNavigate: (view: ViewKey) => void;
  onSelectStudent?: (student: Student) => void;
  onOpenThemes: () => void;
  onOpenMobileMenu: () => void;
  onOpenAddStudent: () => void;
  onOpenDriveBackup?: () => void;
  driveConnected?: boolean;
  authReady?: boolean;
  userEmail?: string | null;
  onSignIn?: () => void;
  onSignOut?: () => void;
}

const VIEW_KEYS: ViewKey[] = [
  'overview',
  'students',
  'faculty',
  'assignments',
  'attendance',
  'courses',
  'exams',
  'timetable',
  'homework',
  'reports',
  'finance',
  'hr',
  'admissions',
  'leave',
  'library',
  'transport',
  'hostel',
  'cafeteria',
  'inventory',
  'medical',
  'clubs',
  'behavior',
  'events',
  'announcements',
  'parents',
  'substitutes',
  'documents',
];

export function TopBar({
  activeView,
  activeTheme,
  schoolName = 'GemRus Academy',
  students = [],
  scheduledBlocksCount = 4,
  upcomingExamsCount = 1,
  unreadCount = 0,
  onNavigate,
  onSelectStudent,
  onOpenThemes,
  onOpenMobileMenu,
  onOpenAddStudent,
  onOpenDriveBackup,
  driveConnected = false,
  authReady = true,
  userEmail = null,
  onSignIn,
  onSignOut,
}: TopBarProps) {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchFocused, setSearchFocused] = useState<boolean>(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState<boolean>(false);

  const { neuronsPaused, toggleNeuronsPaused, pulseCount, isDarkMode, toggleDarkMode } = useNeural();
  const {
    lang,
    isBangla,
    setLanguage,
    t,
    b,
    n,
    formatDhakaDate,
    formatBengaliCalendar,
    formatGrade,
    localizeValue,
  } = useLanguage();

  const viewTitleKey = `nav.${activeView}` as TranslationKey;
  const viewSubKey = `nav.${activeView}.sub` as TranslationKey;
  const activeTitle = t(viewTitleKey);
  const activeSubtitle = t(viewSubKey);

  const displaySchool =
    schoolName === 'Oakridge Academy' || schoolName === 'GemRus Academy'
      ? b('GemRus Academy', 'জেমরাস একাডেমি')
      : localizeValue(schoolName);

  const dhakaBannerDate = useMemo(
    () =>
      formatDhakaDate(new Date(), {
        includeWeekday: true,
        includeYear: false,
      }),
    [formatDhakaDate]
  );

  const bengaliCalText = useMemo(
    () => (isBangla ? formatBengaliCalendar(new Date()) : ''),
    [isBangla, formatBengaliCalendar]
  );

  const quickModules = useMemo(
    () =>
      VIEW_KEYS.map((key) => ({
        key,
        label: t(`nav.${key}` as TranslationKey),
        group: t(`nav.${key}.sub` as TranslationKey),
      })),
    [t]
  );

  const quickResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return { modules: quickModules.slice(0, 5), students: [] as Student[] };
    }
    const modules = quickModules
      .filter(
        (m) => m.label.toLowerCase().includes(q) || m.group.toLowerCase().includes(q)
      )
      .slice(0, 5);
    const matchingStudents = students
      .filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.studentCode.toLowerCase().includes(q) ||
          s.homeroom.toLowerCase().includes(q) ||
          localizeValue(s.name).toLowerCase().includes(q)
      )
      .slice(0, 4);
    return { modules, students: matchingStudents };
  }, [searchQuery, students, quickModules, localizeValue]);

  return (
    <header className="sticky top-0 z-20 w-full max-w-full border-b border-[var(--theme-border)] bg-[var(--theme-surface-glass)] backdrop-blur-xl transition-colors">
      {/* Top Banner: Campus Pulse */}
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-b border-[var(--theme-border)] bg-[var(--bg)] px-3 py-1.5 font-mono text-[11px] tracking-tight text-[var(--text-muted)] sm:px-6">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <span className="font-semibold text-[var(--text)]">
            {isBangla ? `${dhakaBannerDate} · ${bengaliCalText}` : dhakaBannerDate.toUpperCase()}
          </span>
          <span className="opacity-40" aria-hidden="true">·</span>
          <span className="font-semibold text-[var(--accent-text)]">{t('pulse.bannerTag')}</span>
          <span className="hidden opacity-40 sm:inline" aria-hidden="true">/</span>
          <span className="hidden text-[var(--text)] sm:inline">{t('pulse.greeting')}</span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden text-[var(--text-muted)] md:inline tabular-nums">
            {t('pulse.summary', {
              students: n(students.length),
              blocks: n(scheduledBlocksCount),
              exams: n(upcomingExamsCount),
            })}
          </span>
          <span className="hidden opacity-40 md:inline" aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--accent-text)]">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                neuronsPaused ? 'bg-slate-500' : 'animate-nucleus bg-[var(--theme-primary)]'
              }`}
            />
            <span className="tabular-nums">{t('pulse.pill', { count: n(pulseCount) })}</span>
          </span>
        </div>
      </div>

      {/* Main Neural Header (Mobile-safe wrapping at 320px/375px + >=48px touch targets) */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 sm:flex-nowrap sm:gap-2.5 sm:px-6 sm:py-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label={t('topbar.openMenu')}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-text-muted)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] sm:h-10 sm:w-10 lg:hidden motion-reduce:transition-none"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs">
              <button
                type="button"
                onClick={() => onNavigate('overview')}
                className="min-h-[44px] sm:min-h-0 truncate text-left font-display text-sm font-bold tracking-tight text-[var(--text)] transition-colors hover:text-[var(--accent-text)] sm:text-base"
              >
                {displaySchool}
              </button>
              <span className="hidden font-mono text-[var(--text-muted)] opacity-50 min-[480px]:inline" aria-hidden="true">
                /
              </span>
              <span className="hidden truncate font-mono text-xs font-semibold tracking-wider text-[var(--accent-text)] min-[480px]:inline">
                {t('topbar.neuralTag')}
              </span>
              <span className="hidden items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--text)] xl:inline-flex">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    neuronsPaused ? 'bg-slate-500' : 'animate-pulse bg-[var(--theme-primary)]'
                  }`}
                />
                <span>{neuronsPaused ? t('topbar.synapsesPaused') : t('topbar.synapsesLive')}</span>
              </span>
            </div>
            {activeView !== 'overview' ? (
              <p className="truncate text-[11px] text-[var(--text-muted)] sm:text-xs">
                {activeTitle}
                <span className="hidden lg:inline"> · {activeSubtitle}</span>
              </p>
            ) : null}
          </div>
        </div>

        {/* Action Controls & Toggles */}
        <div className="flex w-full shrink-0 flex-wrap items-center justify-between gap-1.5 sm:w-auto sm:flex-nowrap sm:justify-end sm:gap-2">
          {/* Visible Language Switcher (EN / বাংলা) on EVERY screen including 320px */}
          <div
            role="group"
            aria-label={t('lang.label')}
            className="inline-flex min-h-[48px] sm:min-h-[36px] shrink-0 items-center rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface)] p-0.5 shadow-sm"
          >
            <Languages className="ml-2 hidden h-3.5 w-3.5 text-[var(--theme-text-subtle)] min-[360px]:block" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setLanguage('en')}
              aria-pressed={lang === 'en'}
              title="English"
              className={`min-h-[42px] sm:min-h-[30px] rounded-full px-2.5 text-xs font-semibold transition-all whitespace-nowrap ${
                lang === 'en'
                  ? 'theme-segment-active shadow-sm'
                  : 'text-[var(--theme-text-subtle)] hover:text-[var(--theme-text)]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('bn')}
              aria-pressed={lang === 'bn'}
              title="বাংলা"
              className={`min-h-[42px] sm:min-h-[30px] rounded-full px-2.5 text-xs font-semibold transition-all whitespace-nowrap ${
                lang === 'bn'
                  ? 'theme-segment-active shadow-sm'
                  : 'text-[var(--theme-text-subtle)] hover:text-[var(--theme-text)]'
              }`}
            >
              বাংলা
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-1.5 sm:flex-nowrap sm:gap-2">
            {/* Pause Neurons Button */}
            <button
              type="button"
              onClick={toggleNeuronsPaused}
              title={neuronsPaused ? t('topbar.resumeNeuronsTitle') : t('topbar.pauseNeuronsTitle')}
              aria-label={neuronsPaused ? t('topbar.resumeNeurons') : t('topbar.pauseNeurons')}
              className={`flex min-h-[48px] min-w-[48px] sm:min-h-[36px] sm:min-w-0 items-center justify-center gap-1.5 rounded-full border px-2.5 sm:px-3 text-xs font-semibold transition-all whitespace-nowrap ${
                neuronsPaused
                  ? 'border-amber-500/45 bg-amber-500/15 text-amber-600 dark:text-amber-300'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--theme-primary)]/50 hover:bg-[var(--surface-2)]'
              }`}
            >
              {neuronsPaused ? (
                <Play className="h-4 w-4 sm:h-3.5 sm:w-3.5 shrink-0 text-amber-500" aria-hidden="true" />
              ) : (
                <Pause className="h-4 w-4 sm:h-3.5 sm:w-3.5 shrink-0 text-[var(--theme-primary-text)]" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {neuronsPaused ? t('topbar.resumeNeurons') : t('topbar.pauseNeurons')}
              </span>
            </button>

            {/* Dark / Light Toggle */}
            <button
              type="button"
              onClick={toggleDarkMode}
              title={isDarkMode ? t('topbar.switchToLight') : t('topbar.switchToDark')}
              aria-label={isDarkMode ? t('topbar.switchToLight') : t('topbar.switchToDark')}
              className="flex h-12 w-12 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-text-muted)] transition-colors hover:border-[var(--theme-border-strong)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]"
            >
              {isDarkMode ? (
                <Sun className="h-4 w-4 text-[#F5C518]" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-[#7C3AED]" aria-hidden="true" />
              )}
            </button>

            {/* Desktop/Tablet Inline Search */}
            <div className="relative hidden md:block">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--theme-text-subtle)]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => {
                  window.setTimeout(() => setSearchFocused(false), 160);
                }}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('topbar.searchPlaceholder')}
                aria-label={t('topbar.searchAria')}
                className="theme-input h-9 w-40 rounded-full pl-8 pr-7 text-xs transition-[width] duration-200 focus:w-56 lg:w-48"
              />
              {searchQuery.length > 0 ? (
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setSearchQuery('');
                  }}
                  aria-label={t('topbar.clearSearch')}
                  className="absolute right-2 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              ) : null}

              {searchFocused &&
              (quickResults.modules.length > 0 || quickResults.students.length > 0) ? (
                <div className="ui-no-lift theme-surface-card absolute right-0 top-11 z-40 w-72 rounded-2xl p-2 shadow-2xl">
                  {quickResults.modules.length > 0 ? (
                    <div>
                      <p className="px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--theme-text-subtle)]">
                        {t('topbar.modulesGroup')}
                      </p>
                      {quickResults.modules.map((mod) => (
                        <button
                          key={mod.key}
                          type="button"
                          onMouseDown={() => {
                            onNavigate(mod.key);
                            setSearchQuery('');
                            setSearchFocused(false);
                          }}
                          className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs text-[var(--theme-text)] hover:bg-[var(--theme-surface-hover)]"
                        >
                          <span className="truncate font-medium">{mod.label}</span>
                          <span className="ml-2 shrink-0 text-xs text-[var(--theme-primary-text)]">
                            {t('topbar.open')}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : null}

                  {quickResults.students.length > 0 ? (
                    <div className="mt-1 border-t border-[var(--theme-border)] pt-1">
                      <p className="px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--theme-text-subtle)]">
                        {t('topbar.studentsGroup')}
                      </p>
                      {quickResults.students.map((stu) => (
                        <button
                          key={stu.id}
                          type="button"
                          onMouseDown={() => {
                            if (onSelectStudent) {
                              onSelectStudent(stu);
                            } else {
                              onNavigate('students');
                            }
                            setSearchQuery('');
                            setSearchFocused(false);
                          }}
                          className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs text-[var(--theme-text)] hover:bg-[var(--theme-surface-hover)]"
                        >
                          <span className="truncate font-medium">{localizeValue(stu.name)}</span>
                          <span className="ml-2 shrink-0 font-mono text-xs text-[var(--theme-text-subtle)]">
                            {formatGrade(stu.grade)}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>

            {/* Mobile Search Toggle Icon */}
            <button
              type="button"
              onClick={() => setMobileSearchOpen((prev) => !prev)}
              aria-label={mobileSearchOpen ? t('common.close') : t('topbar.searchAria')}
              title={t('common.search')}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-text-muted)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] md:hidden"
            >
              {mobileSearchOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Search className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            {/* Theme & Preferences Icon Button (Visible on all screens including mobile!) */}
            <button
              type="button"
              onClick={onOpenThemes}
              aria-label={t('prefs.title')}
              title={t('prefs.title')}
              className="relative flex h-12 w-12 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-text-muted)] transition-all hover:border-[var(--theme-border-strong)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]"
            >
              <Palette className="h-4 w-4" style={{ color: activeTheme.primaryText }} aria-hidden="true" />
            </button>

            {/* Drive Backup Icon Button */}
            {onOpenDriveBackup ? (
              <button
                type="button"
                onClick={onOpenDriveBackup}
                aria-label={t('topbar.driveBackup')}
                title={driveConnected ? t('topbar.driveConnected') : t('topbar.driveBackup')}
                className="relative hidden h-9 w-9 items-center justify-center rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-text-muted)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] sm:flex"
              >
                <Cloud className="h-4 w-4" aria-hidden="true" />
                {driveConnected ? (
                  <span className="absolute bottom-1 right-1 h-2 w-2 rounded-full bg-[var(--theme-primary)] ring-1 ring-[var(--theme-surface)]" />
                ) : null}
              </button>
            ) : null}

            {/* Notifications Bell Icon Button */}
            <button
              type="button"
              onClick={() => onNavigate('announcements')}
              aria-label={t('topbar.announcementsCount', { count: n(unreadCount) })}
              title={t('topbar.announcementsCount', { count: n(unreadCount) })}
              className="relative flex h-12 w-12 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-text-muted)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)]"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {unreadCount > 0 ? (
                <span
                  className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 font-mono text-[10px] font-bold"
                  style={{
                    backgroundColor: activeTheme.primary,
                    color: activeTheme.onPrimary,
                  }}
                >
                  {n(unreadCount)}
                </span>
              ) : null}
            </button>

            {/* Sign In / Sign Out Icon Button */}
            {authReady && onSignIn && onSignOut ? (
              userEmail ? (
                <button
                  type="button"
                  onClick={onSignOut}
                  title={`${userEmail} — ${t('topbar.signOut')}`}
                  aria-label={`${t('topbar.signOut')} (${userEmail})`}
                  className="hidden h-9 w-9 items-center justify-center rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-text-muted)] transition-colors hover:bg-rose-500/12 hover:text-rose-500 sm:flex"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  title={t('topbar.signInGoogle')}
                  aria-label={t('topbar.signInGoogle')}
                  className="hidden h-9 w-9 items-center justify-center rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-text-muted)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] sm:flex"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                </button>
              )
            ) : null}

            {/* Avatar RK */}
            <div
              className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white shadow-md ring-2 ring-[var(--theme-primary)]/50 transition-all select-none sm:flex"
              style={{
                background: 'linear-gradient(135deg, var(--theme-primary) 0%, var(--theme-secondary) 55%, var(--theme-tertiary) 100%)',
              }}
              title={t('topbar.avatarTitle')}
              aria-label={t('topbar.avatarTitle')}
            >
              {isBangla ? 'র‍্যা.কি' : 'RK'}
            </div>

            {/* Enroll Student Icon Button */}
            <button
              type="button"
              onClick={onOpenAddStudent}
              title={t('topbar.enrollStudent')}
              aria-label={t('topbar.enrollStudent')}
              className="flex h-12 w-12 sm:h-9 sm:w-9 items-center justify-center rounded-full shadow-sm transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none"
              style={{
                backgroundColor: activeTheme.primary,
                color: activeTheme.onPrimary,
              }}
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Mobile Search Strip */}
      {mobileSearchOpen ? (
        <div className="border-t border-[var(--theme-border)] px-3 py-2.5 md:hidden">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--theme-text-subtle)]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('topbar.searchMobilePlaceholder')}
              aria-label={t('topbar.searchAria')}
              className="theme-input min-h-[48px] w-full rounded-full pl-10 pr-12 text-base sm:text-xs"
            />
            {searchQuery.length > 0 ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={t('topbar.clearSearch')}
                className="absolute right-1.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>
          {searchQuery.trim().length > 0 &&
          (quickResults.modules.length > 0 || quickResults.students.length > 0) ? (
            <div className="ui-no-lift theme-surface-card mt-2 rounded-2xl p-2 shadow-xl">
              {quickResults.modules.map((mod) => (
                <button
                  key={mod.key}
                  type="button"
                  onClick={() => {
                    onNavigate(mod.key);
                    setSearchQuery('');
                    setMobileSearchOpen(false);
                  }}
                  className="flex min-h-[48px] w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm text-[var(--theme-text)] hover:bg-[var(--theme-surface-hover)]"
                >
                  <span className="truncate font-medium">{mod.label}</span>
                  <span className="ml-2 shrink-0 text-xs text-[var(--theme-primary-text)]">
                    {t('topbar.open')}
                  </span>
                </button>
              ))}
              {quickResults.students.map((stu) => (
                <button
                  key={stu.id}
                  type="button"
                  onClick={() => {
                    if (onSelectStudent) {
                      onSelectStudent(stu);
                    } else {
                      onNavigate('students');
                    }
                    setSearchQuery('');
                    setMobileSearchOpen(false);
                  }}
                  className="flex min-h-[48px] w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm text-[var(--theme-text)] hover:bg-[var(--theme-surface-hover)]"
                >
                  <span className="truncate font-medium">{localizeValue(stu.name)}</span>
                  <span className="ml-2 shrink-0 font-mono text-xs text-[var(--theme-text-subtle)]">
                    {formatGrade(stu.grade)}
                  </span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </header>
  );
}
