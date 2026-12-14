import { useMemo, useState } from 'react';
import {
  Bell,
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
import { useNeural } from '../context/NeuralContext';
import type { UiTheme } from '../data/themes';
import type { Student, ViewKey } from '../types/school';

export interface TopBarProps {
  activeView: ViewKey;
  activeTheme: UiTheme;
  schoolName?: string;
  userName?: string | null;
  students?: Student[];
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

const VIEW_META: Record<ViewKey, { title: string; subtitle: string }> = {
  overview: {
    title: 'Overview',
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
  substitutes: {
    title: 'Substitute Teachers',
    subtitle: 'Manage substitute teacher pool, credentials, daily rates, and room coverage',
  },
  documents: {
    title: 'ID & Print Center',
    subtitle: 'Print or export PDF ID cards, fee receipts, payslips, transcripts, and route manifests',
  },
  academics: {
    title: 'Academics & Curriculum',
    subtitle: 'Academic programs, syllabi, and grade band progression',
  },
  accounts: {
    title: 'Accounts & Ledger',
    subtitle: 'General ledger, income-expense reports, and financial summaries',
  },
  fees: {
    title: 'Fee Collection & Dues',
    subtitle: 'Tuition fees, invoices, receipts, and MFS payment tracking',
  },
  communication: {
    title: 'Communication Hub',
    subtitle: 'SMS notices, email notifications, and parent-teacher messaging',
  },
  settings: {
    title: 'System Settings',
    subtitle: 'Configure school profile, academic year, and RBAC permissions',
  },
  teachers: {
    title: 'Teachers Directory',
    subtitle: 'Manage faculty roster, profiles, and teaching loads',
  },
};

const QUICK_MODULES: Array<{ key: ViewKey; label: string; group: string }> = (
  Object.keys(VIEW_META) as ViewKey[]
).map((key) => ({
  key,
  label: VIEW_META[key].title,
  group: VIEW_META[key].subtitle,
}));

export function TopBar({
  activeView,
  activeTheme,
  schoolName = 'GemRus Academy',
  students = [],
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
  const meta = VIEW_META[activeView] ?? { title: 'Overview', subtitle: 'Campus Management' };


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
    <header className="sticky top-0 z-20 border-b border-white/[0.08] bg-[#070A12]/95 backdrop-blur-xl transition-colors">
      {/* Top Banner: Campus Pulse */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] bg-[#070A12] px-4 py-1.5 text-[11px] font-mono tracking-tight text-[#9AA3B8] sm:px-6">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-semibold text-white">MONDAY, DEC 14</span>
          <span className="text-white/30">·</span>
          <span className="font-semibold text-[#00E5FF]">CAMPUS PULSE</span>
          <span className="text-white/30">/</span>
          <span className="text-white">Good evening, Dr. Rachel Kim</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden md:inline text-white/80">4 learners · 4 scheduled blocks / 1 upcoming exam</span>
          <span className="hidden md:inline text-white/30">·</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-semibold text-[#00E5FF] ring-1 ring-white/10">
            <span className={`h-1.5 w-1.5 rounded-full ${neuronsPaused ? 'bg-zinc-500' : 'bg-[#00E5FF] animate-nucleus'}`} />
            <span className="tabular-nums">Pulse #{pulseCount}</span>
          </span>
        </div>
      </div>

      {/* Main Neural Header */}
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#0E1322] text-[#9AA3B8] transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF] sm:h-9 sm:w-9 lg:hidden"
          >
            <Menu className="h-4.5 w-4.5" aria-hidden="true" />
          </button>

          {/* Neural Brand & Subtitle */}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => onNavigate('overview')}
                className="font-display text-base font-bold tracking-tight text-white hover:text-[#00E5FF] transition-colors truncate"
              >
                GemRus Academy
              </button>
              <span className="text-white/30 font-mono" aria-hidden="true">/</span>
              <span className="font-mono text-xs font-semibold tracking-wider text-[#00E5FF] truncate">
                GEM-BD-2026 · NEURAL OVERVIEW
              </span>
              <span className="hidden xl:inline-flex items-center gap-1.5 rounded-full bg-white/[0.04] px-2 py-0.5 text-[10px] font-mono text-emerald-300 ring-1 ring-white/10">
                <span className={`h-1.5 w-1.5 rounded-full ${neuronsPaused ? 'bg-zinc-500' : 'bg-emerald-400 animate-pulse'}`} />
                <span>{neuronsPaused ? 'Synapses paused · Static' : 'Synapses firing · Live'}</span>
              </span>
            </div>
            {activeView !== 'overview' ? (
              <p className="hidden truncate text-xs text-[#9AA3B8] lg:block mt-0.5">
                {meta.title} — {meta.subtitle}
              </p>
            ) : null}
          </div>
        </div>

        {/* Action Controls & Toggles */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Pause Neurons Button */}
          <button
            type="button"
            onClick={toggleNeuronsPaused}
            title={neuronsPaused ? 'Resume neural synapse animations' : 'Pause all neural animations'}
            aria-label={neuronsPaused ? 'Resume neurons' : 'Pause neurons'}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all shadow-sm ${
              neuronsPaused
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
                : 'bg-white/[0.06] text-white border border-white/10 hover:border-[#00E5FF]/40 hover:bg-white/10'
            }`}
          >
            {neuronsPaused ? (
              <Play className="h-3.5 w-3.5 text-amber-400 shrink-0" aria-hidden="true" />
            ) : (
              <Pause className="h-3.5 w-3.5 text-[#00E5FF] shrink-0" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{neuronsPaused ? 'Resume neurons' : 'Pause neurons'}</span>
          </button>

          {/* Dark / Light Toggle */}
          <button
            type="button"
            onClick={toggleDarkMode}
            title={isDarkMode ? 'Switch to Light mode' : 'Switch to Dark mode'}
            aria-label="Toggle theme mode"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#0E1322] text-[#9AA3B8] transition-colors hover:text-white hover:border-white/20 sm:h-9 sm:w-9"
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
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9AA3B8]"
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
              placeholder="Search modules, students..."
              aria-label="Quick search across campus modules and students"
              className="h-9 w-44 rounded-full border border-white/10 bg-[#0E1322] pl-8 pr-7 text-xs text-white placeholder-[#9AA3B8]/60 transition-[width] duration-200 focus:w-56 focus:border-[#00E5FF] focus:outline-none"
            />
            {searchQuery.length > 0 ? (
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  setSearchQuery('');
                }}
                aria-label="Clear quick search"
                className="absolute right-2 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full text-[#9AA3B8] hover:text-white"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            ) : null}

            {searchFocused &&
            (quickResults.modules.length > 0 || quickResults.students.length > 0) ? (
              <div className="ui-no-lift absolute right-0 top-11 z-40 w-72 rounded-2xl border border-white/10 bg-[#0E1322] p-2 shadow-2xl">
                {quickResults.modules.length > 0 ? (
                  <div>
                    <p className="px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#9AA3B8]">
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
                        className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs text-white hover:bg-white/[0.06]"
                      >
                        <span className="truncate font-medium">{mod.label}</span>
                        <span className="ml-2 shrink-0 text-xs text-[#00E5FF]">
                          Open
                        </span>
                      </button>
                    ))}
                  </div>
                ) : null}

                {quickResults.students.length > 0 ? (
                  <div className="mt-1 border-t border-white/10 pt-1">
                    <p className="px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#9AA3B8]">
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
                        className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs text-white hover:bg-white/[0.06]"
                      >
                        <span className="truncate font-medium">{stu.name}</span>
                        <span className="ml-2 shrink-0 font-mono text-xs text-[#9AA3B8]">
                          Gr {stu.grade}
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
            aria-label={mobileSearchOpen ? 'Close search' : 'Search modules and students'}
            title="Search"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#0E1322] text-[#9AA3B8] transition-colors hover:text-white sm:h-9 sm:w-9 md:hidden"
          >
            {mobileSearchOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Search className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          {/* Theme Studio Icon Button */}
          <button
            type="button"
            onClick={onOpenThemes}
            aria-label={`Open Colored UI Themes (${activeTheme.name})`}
            title={`Theme: ${activeTheme.name}`}
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#0E1322] text-[#9AA3B8] transition-all hover:border-[#00E5FF]/40 hover:text-white sm:h-9 sm:w-9"
          >
            <Palette className="h-4 w-4 text-[#00E5FF]" aria-hidden="true" />
          </button>

          {/* Notifications Bell Icon Button */}
          <button
            type="button"
            onClick={() => onNavigate('announcements')}
            aria-label={`Campus Announcements (${unreadCount} unread)`}
            title={`Announcements (${unreadCount})`}
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#0E1322] text-[#9AA3B8] transition-colors hover:text-white sm:h-9 sm:w-9"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            {unreadCount > 0 ? (
              <span
                className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 font-mono text-[10px] font-bold bg-[#00E5FF] text-[#070A12]"
              >
                {unreadCount}
              </span>
            ) : null}
          </button>

          {/* Avatar RK */}
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-bold text-xs text-white shadow-md ring-2 ring-[#00E5FF]/40 hover:ring-[#F5C518] transition-all cursor-pointer select-none"
            style={{
              background: 'linear-gradient(135deg, #00E5FF 0%, #7C3AED 50%, #F5C518 100%)',
            }}
            title="Dr. Rachel Kim (RK) · Chief Academic Officer"
            aria-label="Avatar RK: Dr. Rachel Kim"
          >
            RK
          </div>

          {/* Enroll Student Icon Button */}
          <button
            type="button"
            onClick={onOpenAddStudent}
            title="Enroll new student"
            aria-label="Enroll new student"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#00E5FF] text-[#070A12] shadow-sm transition-transform duration-200 hover:scale-105 active:scale-95 sm:h-9 sm:w-9"
          >
            <UserPlus className="h-4 w-4 font-bold" aria-hidden="true" />
          </button>
        </div>
      </div>


      {/* Expandable Mobile Search Strip */}
      {mobileSearchOpen ? (
        <div className="mt-2.5 md:hidden">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--theme-text-subtle)]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search modules or students..."
              aria-label="Search modules or students"
              className="theme-input h-10 w-full rounded-full pl-9 pr-9 text-xs"
            />
            {searchQuery.length > 0 ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear mobile search"
                className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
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
                  className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs text-[var(--theme-text)] hover:bg-[var(--theme-surface-hover)]"
                >
                  <span className="truncate font-medium">{mod.label}</span>
                  <span className="ml-2 text-xs text-[var(--theme-primary-text)]">Open</span>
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
                  className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs text-[var(--theme-text)] hover:bg-[var(--theme-surface-hover)]"
                >
                  <span className="truncate font-medium">{stu.name}</span>
                  <span className="ml-2 font-mono text-xs text-[var(--theme-text-subtle)]">
                    Gr {stu.grade}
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
