import { LogIn, LogOut, Menu, UserPlus } from 'lucide-react';
import type { ViewKey } from '../types/school';
import { NeuronButton } from './NeuronButton';

export interface TopBarProps {
  activeView: ViewKey;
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

export function TopBar({
  activeView,
  onOpenMobileMenu,
  onOpenAddStudent,
  authReady = true,
  userEmail = null,
  onSignIn,
  onSignOut,
}: TopBarProps) {
  const meta = VIEW_META[activeView];

  return (
    <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-[#070b14]/85 px-4 py-3 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-800 bg-white/5 text-slate-200 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 lg:hidden motion-reduce:transition-none"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="min-w-0">
            <h1 className="truncate font-display text-lg font-semibold tracking-tight text-white sm:text-xl">
              {meta.title}
            </h1>
            <p className="hidden truncate text-xs text-slate-400 sm:block">
              {meta.subtitle}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          {authReady && onSignIn && onSignOut ? (
            userEmail ? (
              <button
                type="button"
                onClick={onSignOut}
                title={`Signed in as ${userEmail} — Click to sign out`}
                className="hidden h-9 items-center gap-2 rounded-xl border border-slate-800 bg-white/5 px-3 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 sm:inline-flex motion-reduce:transition-none"
              >
                <span className="max-w-[150px] truncate">{userEmail}</span>
                <LogOut className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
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
            <span className="hidden sm:inline">Enroll Student</span>
            <span className="sm:hidden">Enroll</span>
          </NeuronButton>
        </div>
      </div>
    </header>
  );
}
