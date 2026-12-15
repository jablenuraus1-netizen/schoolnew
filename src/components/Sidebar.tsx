import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Box,
  Briefcase,
  Bus,
  Calendar,
  CalendarCheck,
  CalendarOff,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Cloud,
  Coffee,
  CreditCard,
  Clock,
  FileText,
  Folder,
  FolderOpen,
  GraduationCap,
  HeartPulse,
  Home,
  IdCard,
  Languages,
  LayoutDashboard,
  Library,
  Link,
  LogOut,
  Megaphone,
  Palette,
  Plus,
  Settings,
  ShieldAlert,
  Sparkles,
  Trophy,
  UserCheck,
  UserCog,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { UiTheme } from '../data/themes';
import type { TranslationKey } from '../i18n/translations';
import type { SchoolProfile, ViewKey } from '../types/school';
import { AnimatedProgressBar } from './ProgressBar';
import { SchoolLogoMark } from './SchoolLogoMark';
import { ROLE_LEVEL, isSchoolRole, type SchoolRole } from '../types/permissions';
import { PermissionGate } from './PermissionGate';

type SidebarSection =
  | 'Workspace'
  | 'Academics'
  | 'Finance'
  | 'Operations'
  | 'Community';

interface NavItemConfig {
  key: ViewKey;
  label: string;
  section: SidebarSection;
  icon: LucideIcon;
  badge?: number;
}

interface SectionMeta {
  id: Exclude<SidebarSection, 'Workspace'>;
  label: string;
  icon: LucideIcon;
}

export interface SidebarCounts {
  students: number;
  faculty: number;
  assignments: number;
  absent: number;
  courses: number;
  exams: number;
  timetable: number;
  homework: number;
  reports: number;
  invoicesPending: number;
  staff: number;
  substitutes: number;
  admissionsPending: number;
  leavePending: number;
  books: number;
  routes: number;
  dormRooms: number;
  menus: number;
  inventory: number;
  medical: number;
  clubs: number;
  incidents: number;
  events: number;
  announcements: number;
  parents: number;
}

export interface SidebarProps {
  activeView: ViewKey;
  onNavigate: (view: ViewKey) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  counts: SidebarCounts;
  activeTheme: UiTheme;
  schoolProfile: SchoolProfile;
  onOpenSchoolSettings?: () => void;
  onOpenThemes: () => void;
  onOpenAddStudent: () => void;
driveConnected?: boolean;
  userName?: string | null;
  userRoleLabel?: string;
  isSignedIn?: boolean;
  onOpenSettings: () => void;
  onSignOut: () => void;
  activeRole?: SchoolRole;
  activeRoleLevel?: number;
  onRoleChange?: (role: SchoolRole) => void;
}

export function Sidebar({
  activeView,
  onNavigate,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  counts,
  activeTheme,
  schoolProfile,
  onOpenSchoolSettings,
  onOpenThemes,
  onOpenAddStudent,
driveConnected = false,
  userName,
  userRoleLabel = 'Dean of Academics',
  isSignedIn = false,
  onOpenSettings,
  onSignOut,
  activeRole,
  activeRoleLevel,
  onRoleChange,
}: SidebarProps) {
  const currentRole: SchoolRole = activeRole ?? 'admin';
  const currentRoleLevel = activeRoleLevel ?? ROLE_LEVEL[currentRole];
  const { lang, isBangla, setLanguage, t, b, n, localizeValue } = useLanguage();

  const groupedSections: readonly SectionMeta[] = useMemo(
    () => [
      { id: 'Academics', label: t('nav.section.Academics'), icon: GraduationCap },
      { id: 'Finance', label: t('nav.section.Finance'), icon: Wallet },
      { id: 'Operations', label: t('nav.section.Operations'), icon: Box },
      { id: 'Community', label: t('nav.section.Community'), icon: Sparkles },
    ],
    [t]
  );

  const navItems: NavItemConfig[] = useMemo(
    () => [
      { key: 'overview', label: t('nav.overview'), section: 'Workspace', icon: LayoutDashboard },
      { key: 'students', label: t('nav.students'), section: 'Academics', icon: GraduationCap, badge: counts.students },
      { key: 'faculty', label: t('nav.faculty'), section: 'Academics', icon: Users, badge: counts.faculty },
      { key: 'assignments', label: t('nav.assignments'), section: 'Academics', icon: Link, badge: counts.assignments },
      { key: 'attendance', label: t('nav.attendance'), section: 'Academics', icon: CalendarCheck, badge: counts.absent > 0 ? counts.absent : undefined },
      { key: 'courses', label: t('nav.courses'), section: 'Academics', icon: BookOpen, badge: counts.courses },
      { key: 'exams', label: t('nav.exams'), section: 'Academics', icon: FileText, badge: counts.exams },
      { key: 'timetable', label: t('nav.timetable'), section: 'Academics', icon: Clock, badge: counts.timetable },
      { key: 'homework', label: t('nav.homework'), section: 'Academics', icon: ClipboardList, badge: counts.homework },
      { key: 'reports', label: t('nav.reports'), section: 'Academics', icon: Award, badge: counts.reports },
      { key: 'gradebook_transcripts', label: b('Gradebook & Transcripts', 'নম্বরপত্র ও ট্রান্সক্রিপ্ট'), section: 'Academics', icon: Award },
      { key: 'finance', label: t('nav.finance'), section: 'Finance', icon: CreditCard, badge: counts.invoicesPending > 0 ? counts.invoicesPending : undefined },
      { key: 'fee_ledger_scholarships', label: b('Fee Ledger & Waivers', 'ফি লেজার ও বৃত্তি'), section: 'Finance', icon: CreditCard },
      { key: 'hr', label: t('nav.hr'), section: 'Finance', icon: Briefcase, badge: counts.staff },
      { key: 'substitutes', label: t('nav.substitutes'), section: 'Finance', icon: UserCog, badge: counts.substitutes },
      { key: 'admissions', label: t('nav.admissions'), section: 'Finance', icon: UserPlus, badge: counts.admissionsPending > 0 ? counts.admissionsPending : undefined },
      { key: 'leave', label: t('nav.leave'), section: 'Finance', icon: CalendarOff, badge: counts.leavePending > 0 ? counts.leavePending : undefined },
      { key: 'documents', label: t('nav.documents'), section: 'Finance', icon: IdCard },
      { key: 'library', label: t('nav.library'), section: 'Operations', icon: Library, badge: counts.books },
      { key: 'transport', label: t('nav.transport'), section: 'Operations', icon: Bus, badge: counts.routes },
      { key: 'hostel', label: t('nav.hostel'), section: 'Operations', icon: Home, badge: counts.dormRooms },
      { key: 'cafeteria', label: t('nav.cafeteria'), section: 'Operations', icon: Coffee, badge: counts.menus },
      { key: 'inventory', label: t('nav.inventory'), section: 'Operations', icon: Box, badge: counts.inventory },
      { key: 'medical', label: t('nav.medical'), section: 'Operations', icon: HeartPulse, badge: counts.medical },
      { key: 'clubs', label: t('nav.clubs'), section: 'Community', icon: Trophy, badge: counts.clubs },
      { key: 'behavior', label: t('nav.behavior'), section: 'Community', icon: ShieldAlert, badge: counts.incidents },
      { key: 'events', label: t('nav.events'), section: 'Community', icon: Calendar, badge: counts.events },
      { key: 'announcements', label: t('nav.announcements'), section: 'Community', icon: Megaphone, badge: counts.announcements },
      { key: 'audit_log_center', label: b('Audit & Activity Log', 'অডিট ও কার্যক্রম লগ'), section: 'Community', icon: ShieldAlert },
      { key: 'parents', label: t('nav.parents'), section: 'Community', icon: UserCheck, badge: counts.parents },
    ],
    [counts, t]
  );

  const activeSection = useMemo<Exclude<SidebarSection, 'Workspace'> | null>(() => {
    const match = navItems.find((item) => item.key === activeView);
    if (!match || match.section === 'Workspace') {
      return null;
    }
    return match.section;
  }, [activeView, navItems]);

  const [openAccordion, setOpenAccordion] = useState<Exclude<SidebarSection, 'Workspace'> | null>(
    activeSection ?? 'Academics'
  );
  const [flyoutSection, setFlyoutSection] = useState<Exclude<SidebarSection, 'Workspace'> | null>(
    null
  );
  const [pinnedFlyout, setPinnedFlyout] = useState<boolean>(false);
  const desktopAsideRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (activeSection) {
      setOpenAccordion(activeSection);
    }
  }, [activeSection]);

  useEffect(() => {
    if (!flyoutSection) {
      return;
    }

    const handlePointerDown = (event: MouseEvent): void => {
      if (desktopAsideRef.current && !desktopAsideRef.current.contains(event.target as Node)) {
        setFlyoutSection(null);
        setPinnedFlyout(false);
      }
    };

    const handleEscape = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        setFlyoutSection(null);
        setPinnedFlyout(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [flyoutSection]);

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        onCloseMobile();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen, onCloseMobile]);

  const handleSelectView = (view: ViewKey): void => {
    onNavigate(view);
    setFlyoutSection(null);
    setPinnedFlyout(false);
    onCloseMobile();
  };

  const userInitials = isBangla
    ? 'র‍্যা.কি'
    : (userName && userName.trim().length > 0
        ? userName
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((p) => p[0]?.toUpperCase() ?? '')
            .join('')
        : 'RK') || 'RK';

  const displaySchoolName =
    schoolProfile.name === 'GemRus Academy' || schoolProfile.name === 'GemRus Academy'
      ? b('GemRus Academy', 'জেমরাস একাডেমি')
      : localizeValue(schoolProfile.name);

  const overviewItem = navItems[0];

  const renderNavContent = (isCompact: boolean, isMobileDrawer: boolean) => (
    <div className="relative flex h-full min-h-0 flex-1 flex-col justify-between">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
      >
        <div
          className="absolute -left-10 -top-12 h-36 w-36 rounded-full opacity-30 blur-3xl"
          style={{ backgroundColor: activeTheme.primary }}
        />
        <div
          className="absolute -bottom-12 -right-10 h-36 w-36 rounded-full opacity-25 blur-3xl"
          style={{ backgroundColor: activeTheme.secondary }}
        />
      </div>

      {/* Top: Brand Header + Navigation */}
      <div className="relative z-10 flex min-h-0 flex-col">
        <div
          className={`flex shrink-0 items-center border-b border-[var(--theme-border)] px-3 py-3 ${
            isCompact ? 'flex-col justify-center gap-2' : 'justify-between'
          }`}
        >
          <div className="flex min-w-0 items-center gap-2.5 overflow-hidden">
            <button
              type="button"
              onClick={() => handleSelectView('overview')}
              title={`${displaySchoolName} ${t('nav.overview')}`}
              className="shrink-0 rounded-xl transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none"
            >
              <SchoolLogoMark profile={schoolProfile} size="sm" />
            </button>
            <div
              className={`min-w-0 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none ${
                isCompact ? 'hidden opacity-0' : 'opacity-100'
              }`}
            >
              <p className="truncate text-sm font-semibold tracking-tight text-[var(--theme-text)]">
                {displaySchoolName}
              </p>
              {onOpenSchoolSettings ? (
                <button
                  type="button"
                  onClick={onOpenSchoolSettings}
                  className={`block max-w-full truncate text-left text-xs text-[var(--theme-text-subtle)] transition-colors hover:text-[var(--theme-primary-text)] ${
                    isMobileDrawer ? 'min-h-[36px] py-1' : ''
                  }`}
                >
                  {n(schoolProfile.schoolCode)} · {t('sidebar.editLogo')}
                </button>
              ) : (
                <p className="truncate text-xs text-[var(--theme-text-subtle)]">
                  {b('27-Module ERP', '২৭-বিভাগ ব্যবস্থাপনা')}
                </p>
              )}
            </div>
          </div>

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label={t('topbar.closeMenu')}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-[var(--theme-text-subtle)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          ) : !isCompact ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={t('sidebar.collapse')}
              title={t('sidebar.collapse')}
              className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-[var(--theme-text-subtle)] transition-all duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-105 hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] lg:flex motion-reduce:transition-none"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setFlyoutSection(null);
                setPinnedFlyout(false);
                onToggleCollapse();
              }}
              aria-label={t('sidebar.expand')}
              title={t('sidebar.expand')}
              className="flex h-7 w-9 items-center justify-center rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-[var(--theme-text-subtle)] transition-all duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-110 hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none"
            >
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Mobile Drawer Language Quick Switcher */}
        {isMobileDrawer ? (
          <div className="border-b border-[var(--theme-border)] px-3 py-2.5">
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-1">
              <span className="flex items-center gap-1.5 pl-2 text-xs font-semibold text-[var(--theme-text-muted)]">
                <Languages className="h-4 w-4 text-[var(--theme-primary-text)]" aria-hidden="true" />
                {t('lang.label')}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  aria-pressed={lang === 'en'}
                  className={`min-h-[44px] rounded-lg px-3 text-xs font-semibold transition-all ${
                    lang === 'en'
                      ? 'theme-segment-active'
                      : 'text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)]'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('bn')}
                  aria-pressed={lang === 'bn'}
                  className={`min-h-[44px] rounded-lg px-3 text-xs font-semibold transition-all ${
                    lang === 'bn'
                      ? 'theme-segment-active'
                      : 'text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)]'
                  }`}
                >
                  বাংলা
                </button>
              </div>
            </div>
          </div>
        ) : null}

        <nav
          aria-label={b('Primary Navigation', 'প্রধান তালিকা')}
          className="relative z-10 min-h-0 flex-1 overflow-y-auto px-2 py-3"
        >
          {isCompact ? (
            <div className="flex flex-col items-center gap-2">
              {overviewItem ? (
                <button
                  type="button"
                  onClick={() => handleSelectView(overviewItem.key)}
                  aria-current={activeView === 'overview' ? 'page' : undefined}
                  title={overviewItem.label}
                  aria-label={overviewItem.label}
                  className={`group/nav relative flex h-10 w-11 items-center justify-center rounded-xl transition-all duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none ${
                    activeView === 'overview'
                      ? 'theme-glass-pill-active'
                      : 'border border-transparent text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]'
                  }`}
                >
                  <LayoutDashboard
                    className="h-[18px] w-[18px] transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/nav:scale-125 motion-reduce:transition-none"
                    style={activeView === 'overview' ? { color: activeTheme.onPrimary } : undefined}
                    aria-hidden="true"
                  />
                </button>
              ) : null}

              <div className="my-0.5 h-px w-6 bg-[var(--theme-border)]" aria-hidden="true" />

              {groupedSections.map((section, sectionIdx) => {
                const SectionIcon = section.icon;
                const items = navItems.filter((item) => item.section === section.id);
                const containsActive = items.some((item) => item.key === activeView);
                const isFlyoutOpen = flyoutSection === section.id;

                return (
                  <div
                    key={section.id}
                    className="relative flex w-full justify-center"
                    onMouseEnter={() => {
                      if (!pinnedFlyout) {
                        setFlyoutSection(section.id);
                      }
                    }}
                    onMouseLeave={() => {
                      if (!pinnedFlyout) {
                        setFlyoutSection(null);
                      }
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (flyoutSection === section.id && pinnedFlyout) {
                          setFlyoutSection(null);
                          setPinnedFlyout(false);
                        } else {
                          setFlyoutSection(section.id);
                          setPinnedFlyout(true);
                        }
                      }}
                      aria-expanded={isFlyoutOpen}
                      aria-haspopup="menu"
                      title={`${section.label} (${t('sidebar.modulesCount', { count: n(items.length) })})`}
                      aria-label={section.label}
                      className={`group/nav relative flex h-10 w-11 items-center justify-center rounded-xl transition-all duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none ${
                        containsActive || isFlyoutOpen
                          ? 'theme-glass-pill-active'
                          : 'border border-transparent text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]'
                      }`}
                    >
                      <SectionIcon
                        className="h-[18px] w-[18px] transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/nav:scale-125 motion-reduce:transition-none"
                        style={
                          containsActive || isFlyoutOpen
                            ? { color: activeTheme.onPrimary }
                            : undefined
                        }
                        aria-hidden="true"
                      />
                      {containsActive ? (
                        <span
                          aria-hidden="true"
                          className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: activeTheme.onPrimary }}
                        />
                      ) : null}
                    </button>

                    {isFlyoutOpen ? (
                      <div
                        className={`absolute left-full z-50 pl-2.5 ${
                          sectionIdx >= 2 ? 'bottom-0 top-auto' : 'top-0'
                        }`}
                      >
                        <div
                          role="menu"
                          aria-label={section.label}
                          className="theme-floating-rail max-h-[calc(100vh-2rem)] w-64 overflow-y-auto rounded-2xl p-2.5 shadow-2xl"
                        >
                          <div className="mb-2 flex items-center justify-between border-b border-[var(--theme-border)] px-2 pb-1.5">
                            <span className="font-display text-xs font-semibold uppercase tracking-wider text-[var(--theme-text-muted)]">
                              {section.label}
                            </span>
                            <span className="font-mono text-xs text-[var(--theme-text-subtle)]">
                              {t('sidebar.modulesCount', { count: n(items.length) })}
                            </span>
                          </div>
                          <div className="space-y-0.5">
                            {items.map((item) => {
                              const Icon = item.icon;
                              const isActive = activeView === item.key;

                              return (
                                <button
                                  key={item.key}
                                  type="button"
                                  role="menuitem"
                                  onClick={() => handleSelectView(item.key)}
                                  className={`group/item flex w-full items-center justify-between gap-2.5 rounded-xl px-2.5 py-1.5 text-left text-xs transition-all duration-150 ${
                                    isActive
                                      ? 'theme-glass-pill-active font-semibold'
                                      : 'text-[var(--theme-text-muted)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]'
                                  }`}
                                >
                                  <span className="flex min-w-0 items-center gap-2.5">
                                    <Icon
                                      className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover/item:scale-110"
                                      style={isActive ? { color: activeTheme.onPrimary } : undefined}
                                      aria-hidden="true"
                                    />
                                    <span className="truncate">{item.label}</span>
                                  </span>
                                  {item.badge !== undefined ? (
                                    <span
                                      className={`shrink-0 rounded-md px-1.5 py-0.5 text-xs tabular-nums ${
                                        isActive
                                          ? 'bg-black/15 dark:bg-white/20'
                                          : 'bg-[var(--theme-surface-alt)] text-[var(--theme-text-subtle)]'
                                      }`}
                                      style={isActive ? { color: activeTheme.onPrimary } : undefined}
                                    >
                                      {n(item.badge)}
                                    </span>
                                  ) : null}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2">
              {overviewItem ? (
                <button
                  type="button"
                  onClick={() => handleSelectView(overviewItem.key)}
                  aria-current={activeView === 'overview' ? 'page' : undefined}
                  className={`group/nav flex w-full items-center gap-2.5 rounded-2xl px-3 ${
                    isMobileDrawer ? 'min-h-[48px] py-2.5' : 'py-2'
                  } text-sm transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none ${
                    activeView === 'overview'
                      ? 'theme-glass-pill-active font-semibold'
                      : 'theme-folder-card text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]'
                  }`}
                >
                  <LayoutDashboard
                    className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover/nav:scale-110"
                    style={activeView === 'overview' ? { color: activeTheme.onPrimary } : undefined}
                    aria-hidden="true"
                  />
                  <span className="flex-1 truncate text-left">{overviewItem.label}</span>
                  <span
                    className={`font-mono text-xs ${
                      activeView === 'overview' ? 'opacity-85' : 'text-[var(--theme-text-subtle)]'
                    }`}
                  >
                    {t('sidebar.hub')}
                  </span>
                </button>
              ) : null}

              <div className="space-y-1.5" role="list" aria-label={b('Module Categories', 'বিভাগসমূহ')}>
                {groupedSections.map((section, sectionIdx) => {
                  const items = navItems.filter((item) => item.section === section.id);
                  const isOpen = openAccordion === section.id;
                  const containsActive = items.some((item) => item.key === activeView);
                  const FolderIcon = isOpen ? FolderOpen : Folder;

                  return (
                    <div
                      key={section.id}
                      role="listitem"
                      style={{ zIndex: groupedSections.length - sectionIdx }}
                      className={`ui-no-lift relative rounded-2xl transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen ? 'theme-folder-open' : 'theme-folder-card'
                      }`}
                    >
                      <div
                        aria-hidden="true"
                        className="mx-auto h-0.5 w-10 rounded-b-full transition-all duration-300"
                        style={{
                          backgroundColor: isOpen
                            ? activeTheme.primary
                            : containsActive
                              ? `rgba(${activeTheme.primaryRgb}, 0.45)`
                              : 'var(--theme-border)',
                          width: isOpen ? '3rem' : '2.25rem',
                        }}
                      />

                      <button
                        type="button"
                        onClick={() => setOpenAccordion(isOpen ? null : section.id)}
                        aria-expanded={isOpen}
                        aria-controls={`folder-panel-${section.id}`}
                        className={`flex w-full items-center justify-between gap-2 rounded-2xl px-3 ${
                          isMobileDrawer ? 'min-h-[48px] py-2.5' : 'py-2'
                        } text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)]`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <span
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg transition-colors duration-200"
                            style={{
                              backgroundColor:
                                isOpen || containsActive
                                  ? `rgba(${activeTheme.primaryRgb}, 0.16)`
                                  : 'var(--theme-surface)',
                              color:
                                isOpen || containsActive
                                  ? activeTheme.primaryText
                                  : 'var(--theme-text-subtle)',
                            }}
                          >
                            <FolderIcon className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                          <span
                            className={`truncate text-xs font-semibold tracking-tight transition-colors ${
                              isOpen || containsActive
                                ? 'text-[var(--theme-text)]'
                                : 'text-[var(--theme-text-muted)]'
                            }`}
                          >
                            {section.label}
                          </span>
                        </span>

                        <span className="flex shrink-0 items-center gap-1.5">
                          <span className="font-mono text-xs text-[var(--theme-text-subtle)] tabular-nums">
                            {n(items.length)}
                          </span>
                          <ChevronDown
                            className={`h-3.5 w-3.5 text-[var(--theme-text-subtle)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                              isOpen ? 'rotate-180 text-[var(--theme-text)]' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </span>
                      </button>

                      <div
                        id={`folder-panel-${section.id}`}
                        aria-hidden={!isOpen}
                        data-open={isOpen ? 'true' : 'false'}
                        className="accordion-folder-track"
                      >
                        <div className="accordion-folder-inner">
                          <div className="space-y-0.5 border-t border-[var(--theme-border)] px-2 pb-2 pt-1.5">
                            {items.map((item, itemIdx) => {
                              const Icon = item.icon;
                              const isActive = activeView === item.key;

                              return (
                                <button
                                  key={item.key}
                                  type="button"
                                  tabIndex={isOpen ? 0 : -1}
                                  onClick={() => handleSelectView(item.key)}
                                  aria-current={isActive ? 'page' : undefined}
                                  style={{
                                    transitionDelay: isOpen ? `${Math.min(itemIdx * 16, 96)}ms` : '0ms',
                                  }}
                                  className={`group/nav flex w-full items-center gap-2.5 rounded-xl px-2.5 ${
                                    isMobileDrawer ? 'min-h-[48px] py-2' : 'py-1'
                                  } text-[13px] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none ${
                                    isActive
                                      ? 'theme-glass-pill-active font-semibold'
                                      : 'border border-transparent text-[var(--theme-text-subtle)] hover:translate-x-0.5 hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] motion-reduce:hover:translate-x-0'
                                  }`}
                                >
                                  <span className="flex h-4 w-4 shrink-0 items-center justify-center transition-transform duration-200 group-hover/nav:scale-110">
                                    <Icon
                                      className="h-3.5 w-3.5"
                                      style={isActive ? { color: activeTheme.onPrimary } : undefined}
                                      aria-hidden="true"
                                    />
                                  </span>
                                  <span className="flex-1 truncate text-left">{item.label}</span>
                                  {item.badge !== undefined ? (
                                    <span
                                      className={`font-mono text-xs tabular-nums ${
                                        isActive ? 'opacity-90' : 'text-[var(--theme-text-subtle)]'
                                      }`}
                                    >
                                      {n(item.badge)}
                                    </span>
                                  ) : null}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </nav>
      </div>

      {/* Bottom Anchored Actions */}
      <div className="relative z-10 shrink-0 border-t border-[var(--theme-border)] p-2.5">
        {!isCompact ? (
          <div className="mb-2 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-2.5 py-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[var(--theme-text-subtle)]">
                {t('sidebar.enrollmentGoal')}
              </span>
              <span className="font-mono font-semibold text-[var(--theme-text)] tabular-nums">
                {n(counts.students)} / {n(25)}
              </span>
            </div>
            <AnimatedProgressBar
              value={(counts.students / 25) * 100}
              color={activeTheme.primary}
              trackClassName="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--theme-surface-alt)]"
              fillClassName="h-full rounded-full"
              ariaLabel={t('sidebar.enrollmentGoal')}
            />
          </div>
        ) : null}

        <button
          type="button"
          onClick={() => {
            onOpenAddStudent();
            onCloseMobile();
          }}
          title={t('sidebar.enrollStudent')}
          aria-label={t('sidebar.enrollStudent')}
          className={`mb-2 flex items-center justify-center gap-2 rounded-full font-medium shadow-lg transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none ${
            isCompact
              ? 'mx-auto h-10 w-10'
              : `w-full px-3 text-xs ${isMobileDrawer ? 'min-h-[48px] py-2.5' : 'py-1.5'}`
          }`}
          style={{
            backgroundColor: activeTheme.primary,
            color: activeTheme.onPrimary,
            boxShadow: `0 8px 22px -6px rgba(${activeTheme.primaryRgb}, 0.6)`,
          }}
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!isCompact ? <span>{t('sidebar.enrollStudent')}</span> : null}
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenThemes();
            onCloseMobile();
          }}
          title={t('prefs.title')}
          className={`group/theme mb-1.5 flex w-full items-center gap-2 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] px-2.5 text-xs transition-all duration-200 hover:border-[var(--theme-border-strong)] hover:bg-[var(--theme-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none ${
            isCompact
              ? 'justify-center px-2 py-2'
              : `justify-between ${isMobileDrawer ? 'min-h-[48px] py-2.5' : 'py-1.5'}`
          }`}
        >
          <span className="flex min-w-0 items-center gap-2">
            <Palette
              className="h-4 w-4 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/theme:scale-125 motion-reduce:transition-none"
              style={{ color: activeTheme.primaryText }}
              aria-hidden="true"
            />
            {!isCompact ? (
              <span className="truncate font-medium text-[var(--theme-text)]">
                {localizeValue(activeTheme.name)}
              </span>
            ) : null}
          </span>
          {!isCompact ? (
            <span className="flex shrink-0 items-center gap-1">
              <span
                className="h-2.5 w-2.5 rounded-full ring-1 ring-black/15 dark:ring-white/25"
                style={{ backgroundColor: activeTheme.primary }}
                aria-hidden="true"
              />
              <span
                className="h-2.5 w-2.5 rounded-full ring-1 ring-black/15 dark:ring-white/25"
                style={{ backgroundColor: activeTheme.secondary }}
                aria-hidden="true"
              />
            </span>
          ) : null}
        </button>

        <div
          className={`flex items-center gap-1 ${
            isCompact ? 'flex-col' : 'justify-between'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              onOpenSettings();
              onCloseMobile();
            }}
            title={t('prefs.title')}
            className={`flex items-center justify-center gap-1.5 rounded-xl px-2 text-xs text-[var(--theme-text-subtle)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none ${
              isCompact ? 'w-full py-1.5' : `flex-1 ${isMobileDrawer ? 'min-h-[48px] py-2.5' : 'py-1.5'}`
            }`}
          >
            <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!isCompact ? <span className="truncate">{t('sidebar.preferences')}</span> : null}
          </button>
          <button
            type="button"
            onClick={() => {
              onSignOut();
              onCloseMobile();
            }}
            title={`${userName && userName.trim().length > 0 ? localizeValue(userName) : isSignedIn ? b("Dr. Mahbubur Rahman", "ড. র‍্যাচেল কিম") : b("Guest / Preview mode", "অতিথি / প্রিভিউ মোড")} · ${localizeValue(userRoleLabel)}`}
            aria-label={isSignedIn ? t('sidebar.signOut') : t('topbar.signInGoogle')}
            className={`flex items-center justify-center gap-1.5 rounded-xl px-2 text-xs text-[var(--theme-text-subtle)] transition-colors hover:bg-rose-500/12 hover:text-rose-700 dark:hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 motion-reduce:transition-none ${
              isMobileDrawer ? 'min-h-[48px] py-2.5' : 'py-1.5'
            }`}
          >
            {!isCompact ? (
              <span
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-semibold ring-1"
                style={{
                  backgroundColor: `rgba(${activeTheme.secondaryRgb}, 0.16)`,
                  color: activeTheme.secondaryText,
                  borderColor: `rgba(${activeTheme.secondaryRgb}, 0.35)`,
                }}
              >
                {userInitials}
              </span>
            ) : null}
            <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {!isCompact ? (
              <span className="truncate">
                {isSignedIn ? t('sidebar.signOut') : t('sidebar.account')}
              </span>
            ) : null}
          </button>
        </div>
          <div
        data-role-hierarchy="school-levels"
        style={{
          padding: '0.5rem 0.75rem',
          marginTop: '0.5rem',
          borderTop: '1px solid rgba(148, 163, 184, 0.2)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.35rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <label htmlFor="sidebar-school-role-select" style={{ fontSize: '0.75rem', fontWeight: 600 }}>
            Role
          </label>
          <span data-role-level={currentRoleLevel} style={{ fontSize: '0.75rem', fontWeight: 700 }}>
            Lv {currentRoleLevel}
          </span>
        </div>
        {onRoleChange ? (
          <select
            id="sidebar-school-role-select"
            value={currentRole}
            onChange={(e) => {
              if (isSchoolRole(e.target.value)) {
                onRoleChange(e.target.value);
              }
            }}
            style={{ width: '100%', fontSize: '0.75rem' }}
          >
            <option value="admin">Admin (Lv 100)</option>
            <option value="principal">Principal (Lv 70)</option>
            <option value="teacher">Teacher (Lv 40)</option>
            <option value="student">Student (Lv 20)</option>
            <option value="parent">Parent (Lv 10)</option>
          </select>
        ) : (
          <div style={{ fontSize: '0.75rem' }}>
            {currentRole} (Lv {currentRoleLevel})
          </div>
        )}
        <PermissionGate role={currentRole} minRole="admin">
          <div data-admin-badge="true" style={{ fontSize: '0.7rem' }}>
            Admin Access (Lv 100)
          </div>
        </PermissionGate>
      </div>
      </div>
    </div>
  );

  return (
    <>
      <aside
        ref={desktopAsideRef}
        aria-label={b('Desktop Navigation', 'মূল মেনু')}
        className={`theme-floating-rail m-2.5 mr-0 hidden shrink-0 flex-col rounded-[22px] transition-[width,transform,box-shadow] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] lg:sticky lg:top-2.5 lg:z-30 lg:flex lg:max-h-[calc(100vh-1.5rem)] lg:min-h-[calc(100vh-3.25rem)] lg:self-start motion-reduce:transition-none ${
          collapsed ? 'w-[72px]' : 'w-[258px]'
        }`}
      >
        {renderNavContent(collapsed, false)}
      </aside>

      <div
        aria-hidden={!mobileOpen}
        className={`fixed inset-0 z-50 lg:hidden ${
          mobileOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <div
          onClick={onCloseMobile}
          className={`fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 motion-reduce:transition-none ${
            mobileOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <aside
          aria-label={b('Mobile Navigation Drawer', 'মোবাইল মেনু')}
          className={`theme-floating-rail fixed inset-y-2 left-2 z-50 flex w-[min(19rem,calc(100vw-1rem))] flex-col overflow-y-auto rounded-[22px] shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none ${
            mobileOpen ? 'translate-x-0' : '-translate-x-[115%]'
          }`}
        >
          {renderNavContent(false, true)}
                    </aside>
      </div>
    </>
  );
}
