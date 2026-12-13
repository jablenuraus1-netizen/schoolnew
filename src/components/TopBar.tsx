import { useMemo, useRef, useState } from 'react';
import { Bell, LogIn, LogOut, Menu, Palette, Search, SlidersHorizontal, UserPlus } from 'lucide-react';
import type { UiTheme } from '../data/themes';
import type { Student, ViewKey } from '../types/school';
import { NeuronButton } from './NeuronButton';

export interface TopBarProps {
  activeView: ViewKey;
  activeTheme: UiTheme;
  userName?: string | null;
  students?: Student[];
  unreadCount?: number;
  onNavigate: (view: ViewKey) => void;
  onSelectStudent?: (student: Student) => void;
  onOpenThemes: () => void;
  onOpenMobileMenu: () => void;
  onOpenAddStudent: () => void;
  authReady?: boolean;
  userEmail?: string | null;
  onSignIn?: () => void;
  onSignOut?: () => void;
}

const VIEW_META: Record<ViewKey, { title: string; subtitle: string }> = {
  overview: {
    title: 'Campus Overview',
    subtitle: 'Fall Semester · Enrollment, attendance, and daily operations',
  },
  students: {
    title: 'Student Directory',
    subtitle: 'Search rosters, inspect transcripts, and enroll learners',
  },
  faculty: {
    title: 'Faculty & Load',
    subtitle: 'Department assignments, rooms, and weekly teaching periods',
  },
  assignments: {
    title: 'Subject Assignments',
    subtitle: 'Map faculty instructors to subjects, grade bands, and classrooms',
  },
  attendance: {
    title: 'Daily Attendance',
    subtitle: 'Live homeroom check-in and participation scoring',
  },
  courses: {
    title: 'Courses & Curriculum',
    subtitle: 'Manage academic course catalog, credit hours, and instructors',
  },
  exams: {
    title: 'Exams & Grading',
    subtitle: 'Schedule assessments, practicals, and grading rooms',
  },
  timetable: {
    title: 'Timetable & Scheduling',
    subtitle: 'Coordinate daily period blocks, faculty assignments, and rooms',
  },
  homework: {
    title: 'Homework & Assignments',
    subtitle: 'LMS daily coursework, due dates, and submission status',
  },
  reports: {
    title: 'Report Cards & Transcripts',
    subtitle: 'Aggregated term GPA standings, class rank, and faculty remarks',
  },
  finance: {
    title: 'Finance & Billing',
    subtitle: 'Track tuition invoices, activity fees, and payment settlement',
  },
  hr: {
    title: 'Staff HR & Payroll',
    subtitle: 'Manage faculty & operational contracts, pay tiers, and roles',
  },
  admissions: {
    title: 'Admissions & Enrollment',
    subtitle: 'Review prospective applicants, waitlists, and enrollment status',
  },
  leave: {
    title: 'Staff Leave & Absence',
    subtitle: 'Track faculty time-off requests, coverage notes, and approvals',
  },
  library: {
    title: 'Library Management',
    subtitle: 'Catalog academic holdings, ISBN records, and circulation status',
  },
  transport: {
    title: 'Transport & Logistics',
    subtitle: 'Coordinate morning bus routes, drivers, and rider capacity',
  },
  hostel: {
    title: 'Hostel & Dorms',
    subtitle: 'Monitor residential halls, room occupancy, and dorm wardens',
  },
  cafeteria: {
    title: 'Cafeteria Menus',
    subtitle: 'Plan daily breakfast & lunch service with allergen tracking',
  },
  inventory: {
    title: 'Inventory & Assets',
    subtitle: 'Track classroom hardware, lab instruments, and facility equipment',
  },
  medical: {
    title: 'Health & Medical',
    subtitle: 'Maintain student allergy alerts, care notes, and emergency contacts',
  },
  clubs: {
    title: 'Clubs & Activities',
    subtitle: 'Coordinate student organizations, advisors, and weekly meetings',
  },
  behavior: {
    title: 'Behavior & Discipline',
    subtitle: 'Log positive recognitions and conduct advisories',
  },
  events: {
    title: 'Events & Calendar',
    subtitle: 'Manage academic symposiums, sports days, and school holidays',
  },
  announcements: {
    title: 'Campus Announcements',
    subtitle: 'Broadcast urgent alerts and operational updates across campus',
  },
  parents: {
    title: 'Parent & Guardian Directory',
    subtitle: 'Manage family profiles linked to enrolled students and preferences',
  },
};

const QUICK_MODULES: Array<{ key: ViewKey; label: string; group: string }> = (
  Object.keys(VIEW_META) as ViewKey[]
).map((key) => ({
  key,
  label: VIEW_META[key].title,
  group: VIEW_META[key].subtitle,
}));

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) {
    return 'Good morning,';
  }
  if (hour < 17) {
    return 'Good afternoon,';
  }
  return 'Good evening,';
}

export function TopBar({
  activeView,
  activeTheme,
  userName,
  students = [],
  unreadCount = 0,
  onNavigate,
  onSelectStudent,
  onOpenThemes,
  onOpenMobileMenu,
  onOpenAddStudent,
  authReady = true,
  userEmail = null,
  onSignIn,
  onSignOut,
}: TopBarProps) {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchFocused, setSearchFocused] = useState<boolean>(false);
  const searchContainerRef = useRef<HTMLDivElement | null>(null);

  const meta = VIEW_META[activeView];
  const displayName = userName && userName.trim().length > 0 ? userName : 'DR. RACHEL KIM';

  const quickResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return { modules: QUICK_MODULES.slice(0, 5), students: [] as Student[] };
    }
    const modules = QUICK_MODULES.filter(
      (m) => m.label.toLowerCase().includes(q) || m.group.toLowerCase().includes(q)
    ).slice(0, 5);
    const matchingStudents = students
      .filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.studentCode.toLowerCase().includes(q) ||
          s.homeroom.toLowerCase().includes(q)
      )
      .slice(0, 4);
    return { modules, students: matchingStudents };
  }, [searchQuery, students]);

  return (
    <header className="sticky top-0 z-20 border-b border-[var(--theme-border)] bg-[var(--theme-surface-glass)] px-4 py-3 backdrop-blur-xl sm:px-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-text-muted)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] lg:hidden motion-reduce:transition-none"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          {activeView === 'overview' ? (
            <div className="min-w-0">
              <h1 className="truncate font-display text-base tracking-tight sm:text-lg">
                <span className="font-normal text-[var(--theme-text-subtle)]">
                  {getTimeGreeting()}{' '}
                </span>
                <span className="font-semibold text-[var(--theme-text)]">{displayName}</span>
              </h1>
            </div>
          ) : (
            <div className="min-w-0">
              <h1 className="truncate font-display text-base font-semibold tracking-tight text-[var(--theme-text)] sm:text-lg">
                {meta.title}
              </h1>
              <p className="hidden truncate text-xs text-[var(--theme-text-subtle)] sm:block">
                {meta.subtitle}
              </p>
            </div>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div ref={searchContainerRef} className="relative hidden md:block">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--theme-text-subtle)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => {
                window.setTimeout(() => setSearchFocused(false), 160);
              }}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search modules, students..."
              aria-label="Quick search across campus modules and students"
              className="theme-input h-9 w-56 rounded-full pl-9 pr-9 text-xs transition-[width] duration-200 focus:w-64"
            />
            <button
              type="button"
              onClick={onOpenThemes}
              title="Open Colored UI Themes"
              aria-label="Filter or customize workspace"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-[var(--theme-text-subtle)] hover:text-[var(--theme-text)]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            {searchFocused &&
            (quickResults.modules.length > 0 || quickResults.students.length > 0) ? (
              <div className="theme-surface-card absolute right-0 top-11 z-40 w-72 rounded-2xl p-2 shadow-2xl">
                {quickResults.modules.length > 0 ? (
                  <div>
                    <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--theme-text-subtle)]">
                      Modules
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
                        <span className="ml-2 shrink-0 text-[10px] text-[var(--theme-primary-text)]">
                          Open
                        </span>
                      </button>
                    ))}
                  </div>
                ) : null}

                {quickResults.students.length > 0 ? (
                  <div className="mt-1 border-t border-[var(--theme-border)] pt-1">
                    <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--theme-text-subtle)]">
                      Students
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
                        <span className="truncate font-medium">{stu.name}</span>
                        <span className="ml-2 shrink-0 font-mono text-[10px] text-[var(--theme-text-subtle)]">
                          Gr {stu.grade}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onOpenThemes}
            aria-label={`Open Colored UI Themes (${activeTheme.name})`}
            title={`Theme: ${activeTheme.name} — Browse 16 UI Themes`}
            className="inline-flex h-9 items-center gap-2 rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3 text-xs font-medium text-[var(--theme-text-muted)] transition-all hover:border-[var(--theme-border-strong)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none"
          >
            <Palette
              className="h-3.5 w-3.5 shrink-0"
              style={{ color: activeTheme.primaryText }}
              aria-hidden="true"
            />
            <span className="hidden max-w-[110px] truncate lg:inline">{activeTheme.name}</span>
            <span className="flex items-center gap-1" aria-hidden="true">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: activeTheme.primary }}
              />
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: activeTheme.secondary }}
              />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('announcements')}
            aria-label="Campus Announcements"
            title="Campus Announcements"
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-text-muted)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)]"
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
                {unreadCount}
              </span>
            ) : null}
          </button>

          {authReady && onSignIn && onSignOut ? (
            userEmail ? (
              <button
                type="button"
                onClick={onSignOut}
                title={`Signed in as ${userEmail} — Click to sign out`}
                className="hidden h-9 items-center gap-2 rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3 text-xs font-medium text-[var(--theme-text-muted)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] sm:inline-flex motion-reduce:transition-none"
              >
                <span className="max-w-[120px] truncate">{userEmail}</span>
                <LogOut className="h-3.5 w-3.5 text-[var(--theme-text-subtle)]" aria-hidden="true" />
              </button>
            ) : (
              <NeuronButton
                variant="violet"
                size="sm"
                onClick={onSignIn}
                aria-label="Sign in with Google"
              >
                <LogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Sign in</span>
              </NeuronButton>
            )
          ) : null}

          <NeuronButton
            variant="cyan"
            size="sm"
            onClick={onOpenAddStudent}
            aria-label="Enroll new student"
          >
            <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Enroll</span>
          </NeuronButton>
        </div>
      </div>
    </header>
  );
}
