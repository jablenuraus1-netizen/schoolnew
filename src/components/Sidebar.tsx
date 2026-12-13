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
  Settings,
  ShieldAlert,
  Trophy,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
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
    <div className="flex h-full min-h-0 flex-col">
      <div
        className={`flex shrink-0 items-center border-b border-slate-800/80 px-4 py-3.5 ${
          isCompact ? 'justify-center' : 'justify-between'
        }`}
      >
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-400/35">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </div>
          <div
            className={`min-w-0 transition-opacity duration-200 motion-reduce:transition-none ${
              isCompact ? 'hidden opacity-0' : 'opacity-100'
            }`}
          >
            <p className="truncate font-display text-sm font-semibold tracking-tight text-white">
              Oakridge Academy
            </p>
            <p className="truncate text-xs text-slate-400">25-Module ERP</p>
          </div>
        </div>

        {isMobileDrawer ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation drawer"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 motion-reduce:transition-none"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        ) : !isCompact ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-white/5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 lg:flex motion-reduce:transition-none"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {isCompact && !isMobileDrawer ? (
        <div className="flex shrink-0 justify-center border-b border-slate-800/60 py-2">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 motion-reduce:transition-none"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      <nav
        aria-label="Primary Navigation"
        className="flex-1 space-y-4 overflow-y-auto px-3 py-4"
      >
        {SECTIONS.map((section) => {
          const items = navItems.filter((item) => item.section === section);
          return (
            <div key={section} className="space-y-1">
              {!isCompact ? (
                <p className="px-3 pb-0.5 text-xs font-medium tracking-wide text-slate-500">
                  {section}
                </p>
              ) : (
                <div className="mx-auto my-2 h-px w-8 bg-slate-800/80" aria-hidden="true" />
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
                    className={`group/nav relative flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 motion-reduce:transition-none ${
                      isCompact ? 'justify-center px-2 py-2.5' : ''
                    } ${
                      isActive
                        ? 'bg-white/10 font-medium text-white backdrop-blur-md ring-1 ring-white/15 shadow-[0_0_24px_rgba(0,240,255,0.25)]'
                        : 'text-slate-400 hover:translate-x-0.5 hover:bg-white/5 hover:text-white motion-reduce:hover:translate-x-0'
                    }`}
                  >
                    {isActive ? (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r bg-cyan-400 shadow-[0_0_10px_#00f0ff]"
                      />
                    ) : null}

                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-cyan-400' : 'text-slate-400 group-hover/nav:text-white'
                      }`}
                      aria-hidden="true"
                    />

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
                            ? 'bg-cyan-400/15 text-cyan-200'
                            : 'bg-white/5 text-slate-400'
                        }`}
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

      <div className="shrink-0 border-t border-slate-800/80 p-3">
        <div
          className={`flex items-center gap-3 rounded-xl bg-white/5 p-2 ring-1 ring-white/10 ${
            isCompact ? 'justify-center' : ''
          }`}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-500/20 font-display text-xs font-semibold text-violet-200 ring-1 ring-violet-400/30">
            {(userName && userName.trim().length > 0
              ? userName
                  .trim()
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((p) => p[0]?.toUpperCase() ?? '')
                  .join('')
              : 'DR') || 'DR'}
          </div>
          {!isCompact ? (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">
                {userName && userName.trim().length > 0 ? userName : 'Dr. Rachel Kim'}
              </p>
              <p className="truncate text-xs text-slate-400">{userRoleLabel}</p>
            </div>
          ) : null}
        </div>

        <div
          className={`mt-2 flex items-center gap-1.5 ${
            isCompact ? 'flex-col' : 'justify-between'
          }`}
        >
          <button
            type="button"
            onClick={onOpenSettings}
            title="Workspace preferences"
            className={`flex items-center justify-center gap-2 rounded-xl px-2.5 py-2 text-xs text-slate-400 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 motion-reduce:transition-none ${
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
            className="flex items-center justify-center gap-2 rounded-xl px-2.5 py-2 text-xs text-slate-400 transition-colors hover:bg-rose-500/10 hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 motion-reduce:transition-none"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!isCompact ? <span className="truncate">{isSignedIn ? 'Sign out' : 'Account'}</span> : null}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside
        aria-label="Desktop Navigation"
        className={`fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-slate-800/80 bg-[#0d1322]/95 backdrop-blur-xl transition-all duration-300 ease-out lg:flex motion-reduce:transition-none ${
          collapsed ? 'w-20' : 'w-64'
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
          className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-slate-800/80 bg-[#0d1322] shadow-2xl transition-transform duration-300 ease-out motion-reduce:transition-none ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {renderNavContent(false, true)}
        </aside>
      </div>
    </>
  );
}
