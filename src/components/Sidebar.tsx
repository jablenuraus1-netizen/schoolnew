import { useEffect } from 'react';
import {
  Award,
  BookOpen,
  Box,
  Briefcase,
  Bus,
  Calendar,
  CalendarCheck,
  CalendarOff,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Coffee,
  CreditCard,
  Clock,
  FileText,
  GraduationCap,
  HeartPulse,
  Home,
  LayoutDashboard,
  Library,
  Link,
  LogOut,
  Megaphone,
  Palette,
  Plus,
  Settings,
  ShieldAlert,
  Trophy,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { UiTheme } from '../data/themes';
import type { ViewKey } from '../types/school';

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
  onOpenThemes: () => void;
  onOpenAddStudent: () => void;
  userName?: string | null;
  userRoleLabel?: string;
  isSignedIn?: boolean;
  onOpenSettings: () => void;
  onSignOut: () => void;
}

const SECTIONS: SidebarSection[] = [
  'Workspace',
  'Academics',
  'Finance',
  'Operations',
  'Community',
];

export function Sidebar({
  activeView,
  onNavigate,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  counts,
  activeTheme,
  onOpenThemes,
  onOpenAddStudent,
  userName,
  userRoleLabel = 'Dean of Academics',
  isSignedIn = false,
  onOpenSettings,
  onSignOut,
}: SidebarProps) {
  const navItems: NavItemConfig[] = [
    { key: 'overview', label: 'Overview', section: 'Workspace', icon: LayoutDashboard },
    {
      key: 'students',
      label: 'Student Directory',
      section: 'Academics',
      icon: GraduationCap,
      badge: counts.students,
    },
    {
      key: 'faculty',
      label: 'Faculty & Load',
      section: 'Academics',
      icon: Users,
      badge: counts.faculty,
    },
    {
      key: 'assignments',
      label: 'Subject Assignments',
      section: 'Academics',
      icon: Link,
      badge: counts.assignments,
    },
    {
      key: 'attendance',
      label: 'Attendance',
      section: 'Academics',
      icon: CalendarCheck,
      badge: counts.absent > 0 ? counts.absent : undefined,
    },
    {
      key: 'courses',
      label: 'Courses',
      section: 'Academics',
      icon: BookOpen,
      badge: counts.courses,
    },
    {
      key: 'exams',
      label: 'Exams & Grading',
      section: 'Academics',
      icon: FileText,
      badge: counts.exams,
    },
    {
      key: 'timetable',
      label: 'Timetable',
      section: 'Academics',
      icon: Clock,
      badge: counts.timetable,
    },
    {
      key: 'homework',
      label: 'Homework & LMS',
      section: 'Academics',
      icon: ClipboardList,
      badge: counts.homework,
    },
    {
      key: 'reports',
      label: 'Report Cards',
      section: 'Academics',
      icon: Award,
      badge: counts.reports,
    },
    {
      key: 'finance',
      label: 'Finance & Billing',
      section: 'Finance',
      icon: CreditCard,
      badge: counts.invoicesPending > 0 ? counts.invoicesPending : undefined,
    },
    {
      key: 'hr',
      label: 'Staff HR & Payroll',
      section: 'Finance',
      icon: Briefcase,
      badge: counts.staff,
    },
    {
      key: 'admissions',
      label: 'Admissions',
      section: 'Finance',
      icon: UserPlus,
      badge: counts.admissionsPending > 0 ? counts.admissionsPending : undefined,
    },
    {
      key: 'leave',
      label: 'Staff Leave',
      section: 'Finance',
      icon: CalendarOff,
      badge: counts.leavePending > 0 ? counts.leavePending : undefined,
    },
    {
      key: 'library',
      label: 'Library',
      section: 'Operations',
      icon: Library,
      badge: counts.books,
    },
    {
      key: 'transport',
      label: 'Transport',
      section: 'Operations',
      icon: Bus,
      badge: counts.routes,
    },
    {
      key: 'hostel',
      label: 'Hostel & Dorms',
      section: 'Operations',
      icon: Home,
      badge: counts.dormRooms,
    },
    {
      key: 'cafeteria',
      label: 'Cafeteria Menus',
      section: 'Operations',
      icon: Coffee,
      badge: counts.menus,
    },
    {
      key: 'inventory',
      label: 'Inventory & Assets',
      section: 'Operations',
      icon: Box,
      badge: counts.inventory,
    },
    {
      key: 'medical',
      label: 'Health & Medical',
      section: 'Operations',
      icon: HeartPulse,
      badge: counts.medical,
    },
    {
      key: 'clubs',
      label: 'Clubs & Activities',
      section: 'Community',
      icon: Trophy,
      badge: counts.clubs,
    },
    {
      key: 'behavior',
      label: 'Behavior & Discipline',
      section: 'Community',
      icon: ShieldAlert,
      badge: counts.incidents,
    },
    {
      key: 'events',
      label: 'Events & Calendar',
      section: 'Community',
      icon: Calendar,
      badge: counts.events,
    },
    {
      key: 'announcements',
      label: 'Announcements',
      section: 'Community',
      icon: Megaphone,
      badge: counts.announcements,
    },
    {
      key: 'parents',
      label: 'Parent Directory',
      section: 'Community',
      icon: UserCheck,
      badge: counts.parents,
    },
  ];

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
    onCloseMobile();
  };

  const renderNavContent = (isCompact: boolean, isMobileDrawer: boolean) => (
    <div className="relative flex h-full min-h-0 flex-col overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-10 -top-12 h-36 w-36 rounded-full blur-3xl opacity-30"
        style={{ backgroundColor: activeTheme.primary }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-12 -right-10 h-36 w-36 rounded-full blur-3xl opacity-25"
        style={{ backgroundColor: activeTheme.secondary }}
      />

      <div
        className={`relative z-10 flex shrink-0 items-center border-b border-[var(--theme-border)] px-3 py-3.5 ${
          isCompact ? 'justify-center' : 'justify-between'
        }`}
      >
        <div className="flex items-center gap-3 overflow-hidden">
          <button
            type="button"
            onClick={() => handleSelectView('overview')}
            title="Oakridge Academy Overview"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-display text-sm font-bold ring-1 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none"
            style={{
              backgroundColor: `rgba(${activeTheme.primaryRgb}, 0.16)`,
              color: activeTheme.primaryText,
              borderColor: `rgba(${activeTheme.primaryRgb}, 0.36)`,
              boxShadow: `0 0 20px -6px rgba(${activeTheme.primaryRgb}, 0.55)`,
            }}
          >
            OA
          </button>
          <div
            className={`min-w-0 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none ${
              isCompact ? 'hidden opacity-0' : 'opacity-100'
            }`}
          >
            <p className="truncate font-display text-sm font-semibold tracking-tight text-[var(--theme-text)]">
              Oakridge Academy
            </p>
            <p className="truncate text-xs text-[var(--theme-text-subtle)]">
              25-Module ERP
            </p>
          </div>
        </div>

        {isMobileDrawer ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation drawer"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--theme-text-subtle)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        ) : !isCompact ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar to icon rail"
            title="Collapse sidebar to icon rail"
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-[var(--theme-text-subtle)] transition-all duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-105 hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] lg:flex motion-reduce:transition-none"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {isCompact && !isMobileDrawer ? (
        <div className="relative z-10 flex shrink-0 justify-center border-b border-[var(--theme-border)] py-2">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar into frosted card"
            title="Expand sidebar into frosted card"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--theme-text-subtle)] transition-all duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-110 hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      <nav
        aria-label="Primary Navigation"
        className="relative z-10 flex-1 space-y-3.5 overflow-y-auto px-2 py-3"
      >
        {SECTIONS.map((section) => {
          const items = navItems.filter((item) => item.section === section);
          return (
            <div key={section} className="space-y-1">
              {!isCompact ? (
                <p className="px-3 pb-0.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--theme-text-subtle)]">
                  {section}
                </p>
              ) : (
                <div
                  className="mx-auto my-1.5 h-px w-7 bg-[var(--theme-border)]"
                  aria-hidden="true"
                />
              )}

              {items.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.key;

                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleSelectView(item.key)}
                    aria-current={isActive ? 'page' : undefined}
                    title={
                      isCompact
                        ? `${item.label}${item.badge !== undefined ? ` (${item.badge})` : ''}`
                        : undefined
                    }
                    className={`group/nav relative flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm transition-all duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none ${
                      isCompact ? 'justify-center px-2 py-2.5' : ''
                    } ${
                      isActive
                        ? 'theme-glass-pill-active font-semibold text-[var(--theme-text)]'
                        : 'border border-transparent text-[var(--theme-text-subtle)] hover:translate-x-0.5 hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] motion-reduce:hover:translate-x-0'
                    }`}
                  >
                    {isActive && !isCompact ? (
                      <span
                        aria-hidden="true"
                        className="absolute left-1 top-2 bottom-2 w-1 rounded-full"
                        style={{
                          backgroundColor: activeTheme.primary,
                          boxShadow: `0 0 12px ${activeTheme.primary}`,
                        }}
                      />
                    ) : null}

                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/nav:scale-125 group-active/nav:scale-95 motion-reduce:transition-none motion-reduce:group-hover/nav:scale-100 ${
                        isActive ? 'scale-110' : ''
                      }`}
                    >
                      <Icon
                        className="h-4 w-4 transition-colors duration-200"
                        style={
                          isActive
                            ? { color: activeTheme.primaryText }
                            : undefined
                        }
                        aria-hidden="true"
                      />
                    </span>

                    <span
                      className={`truncate whitespace-nowrap transition-opacity duration-200 motion-reduce:transition-none ${
                        isCompact ? 'sr-only opacity-0' : 'flex-1 text-left opacity-100'
                      }`}
                    >
                      {item.label}
                    </span>

                    {!isCompact && item.badge !== undefined ? (
                      <span
                        className={`tabular-nums rounded-md px-1.5 py-0.5 font-mono text-xs ${
                          isActive
                            ? 'font-semibold'
                            : 'bg-[var(--theme-surface-alt)] text-[var(--theme-text-subtle)]'
                        }`}
                        style={
                          isActive
                            ? {
                                backgroundColor: `rgba(${activeTheme.primaryRgb}, 0.18)`,
                                color: activeTheme.primaryText,
                              }
                            : undefined
                        }
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>

      <div className="relative z-10 shrink-0 border-t border-[var(--theme-border)] p-2.5">
        <button
          type="button"
          onClick={() => {
            onOpenAddStudent();
            onCloseMobile();
          }}
          title="Enroll New Student"
          aria-label="Enroll New Student"
          className={`mb-2.5 flex items-center justify-center gap-2 rounded-full font-medium shadow-lg transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none ${
            isCompact ? 'mx-auto h-10 w-10' : 'w-full px-3 py-2 text-xs'
          }`}
          style={{
            backgroundColor: activeTheme.primary,
            color: activeTheme.onPrimary,
            boxShadow: `0 8px 22px -6px rgba(${activeTheme.primaryRgb}, 0.6)`,
          }}
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!isCompact ? <span>Enroll Student</span> : null}
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenThemes();
            onCloseMobile();
          }}
          title={`UI Theme: ${activeTheme.name} (16 themes)`}
          className={`group/theme mb-2 flex w-full items-center gap-2.5 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] px-2.5 py-2 text-xs transition-all duration-200 hover:border-[var(--theme-border-strong)] hover:bg-[var(--theme-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none ${
            isCompact ? 'justify-center px-2' : 'justify-between'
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
                {activeTheme.name}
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

        {!isCompact ? (
          <div className="flex items-center gap-3 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] p-2">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-display text-xs font-semibold ring-1"
              style={{
                backgroundColor: `rgba(${activeTheme.secondaryRgb}, 0.18)`,
                color: activeTheme.secondaryText,
                borderColor: `rgba(${activeTheme.secondaryRgb}, 0.35)`,
              }}
            >
              {(userName && userName.trim().length > 0
                ? userName
                    .trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((p) => p[0]?.toUpperCase() ?? '')
                    .join('')
                : 'RK') || 'RK'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-[var(--theme-text)]">
                {userName && userName.trim().length > 0 ? userName : 'Dr. Rachel Kim'}
              </p>
              <p className="truncate text-xs text-[var(--theme-text-subtle)]">{userRoleLabel}</p>
            </div>
          </div>
        ) : null}

        <div
          className={`mt-1.5 flex items-center gap-1 ${
            isCompact ? 'flex-col' : 'justify-between'
          }`}
        >
          <button
            type="button"
            onClick={onOpenSettings}
            title="Workspace themes & preferences"
            className={`flex items-center justify-center gap-2 rounded-xl px-2 py-2 text-xs text-[var(--theme-text-subtle)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none ${
              isCompact ? 'w-full' : 'flex-1'
            }`}
          >
            <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!isCompact ? <span className="truncate">Preferences</span> : null}
          </button>
          <button
            type="button"
            onClick={onSignOut}
            title={isSignedIn ? 'Sign out' : 'Sign in with Google'}
            aria-label={isSignedIn ? 'Sign out' : 'Sign in with Google'}
            className="flex items-center justify-center gap-2 rounded-xl px-2 py-2 text-xs text-[var(--theme-text-subtle)] transition-colors hover:bg-rose-500/12 hover:text-rose-700 dark:hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 motion-reduce:transition-none"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!isCompact ? (
              <span className="truncate">{isSignedIn ? 'Sign out' : 'Account'}</span>
            ) : null}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside
        aria-label="Desktop Navigation"
        className={`theme-floating-rail m-2.5 mr-0 hidden shrink-0 flex-col rounded-2xl transition-[width,transform,box-shadow] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] lg:sticky lg:top-2.5 lg:flex lg:h-[calc(100vh-3.25rem)] motion-reduce:transition-none ${
          collapsed ? 'w-[72px]' : 'w-[252px]'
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
          aria-label="Mobile Navigation Drawer"
          className={`theme-floating-rail fixed inset-y-3 left-3 z-50 flex w-72 max-w-[calc(100vw-1.5rem)] flex-col rounded-2xl shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none ${
            mobileOpen ? 'translate-x-0' : '-translate-x-[115%]'
          }`}
        >
          {renderNavContent(false, true)}
        </aside>
      </div>
    </>
  );
}
