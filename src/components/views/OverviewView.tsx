import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Bus,
  CalendarClock,
  ChevronRight,
  IdCard,
  MapPin,
  Palette,
  Phone,
  Plus,
  Settings2,
  TrendingUp,
  UserCog,
  UserPlus,
  Wallet,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DEPARTMENT_METRICS, LIVE_TIMETABLE } from '../../data/mockSchoolData';
import { useAnimatedNumber } from '../../hooks/useAnimatedNumber';
import { DEFAULT_SCHOOL_PROFILE, getPayrollExtra } from '../../lib/mediaStorage';
import type {
  BusRoute,
  FacultyMember,
  Invoice,
  NoticeAudience,
  NoticeItem,
  NoticeStatus,
  PrintDocumentPayload,
  SchoolProfile,
  StaffMember,
  Student,
  SubstituteTeacher,
  ViewKey,
} from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityAvatar } from '../EntityAvatar';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { SchoolLogoMark } from '../SchoolLogoMark';
import { TableRowActions } from '../TableActionButtons';

export interface OverviewViewProps {
  students: Student[];
  faculty: FacultyMember[];
  notices: NoticeItem[];
  invoices?: Invoice[];
  staff?: StaffMember[];
  substitutes?: SubstituteTeacher[];
  routes?: BusRoute[];
  schoolProfile?: SchoolProfile;
  userName?: string | null;
  onAddNotice: (notice: NoticeItem) => void;
  onUpdateNotice: (notice: NoticeItem) => void;
  onDeleteNotice: (id: string, title: string) => void;
  onSelectStudent?: (student: Student) => void;
  onOpenThemes?: () => void;
  onOpenAddStudent?: () => void;
  onOpenSchoolSettings?: () => void;
  onPrintDocument?: (payload: PrintDocumentPayload) => void;
  onNavigate: (view: ViewKey) => void;
}

type NoticeFormValues = {
  title: string;
  summary: string;
  audience: NoticeAudience;
  status: NoticeStatus;
  postedBy: string;
  location: string;
};

type MetricTabKey = 'attendance' | 'hours' | 'revenue' | 'admissions';
type ChartRange = '7D' | '30D' | '90D' | '12M';
type ClockMode = 'Weekdays' | 'Weekends';
type RosterSortMode = 'attendance' | 'gpa' | 'participation' | 'senior';
type DashboardFocus = 'all' | 'academics' | 'operations' | 'finance';

interface TrendPoint {
  date: string;
  current: number;
  previous: number;
}

const CHART_SERIES: Record<MetricTabKey, Record<ChartRange, TrendPoint[]>> = {
  attendance: {
    '7D': [
      { date: 'Mon', current: 91, previous: 87 },
      { date: 'Tue', current: 93, previous: 88 },
      { date: 'Wed', current: 95, previous: 90 },
      { date: 'Thu', current: 94, previous: 89 },
      { date: 'Fri', current: 92, previous: 88 },
      { date: 'Sat', current: 89, previous: 84 },
      { date: 'Sun', current: 94, previous: 89 },
    ],
    '30D': [
      { date: 'Nov 5', current: 86, previous: 81 },
      { date: 'Nov 10', current: 89, previous: 83 },
      { date: 'Nov 15', current: 92, previous: 86 },
      { date: 'Nov 20', current: 90, previous: 85 },
      { date: 'Nov 25', current: 94, previous: 88 },
      { date: 'Nov 30', current: 95, previous: 89 },
      { date: 'Dec 4', current: 96, previous: 90 },
    ],
    '90D': [
      { date: 'Sep 15', current: 84, previous: 79 },
      { date: 'Oct 1', current: 88, previous: 82 },
      { date: 'Oct 15', current: 90, previous: 85 },
      { date: 'Nov 1', current: 92, previous: 87 },
      { date: 'Nov 15', current: 94, previous: 88 },
      { date: 'Dec 1', current: 95, previous: 90 },
    ],
    '12M': [
      { date: 'Jan', current: 85, previous: 80 },
      { date: 'Mar', current: 88, previous: 83 },
      { date: 'May', current: 91, previous: 86 },
      { date: 'Jul', current: 87, previous: 82 },
      { date: 'Sep', current: 93, previous: 88 },
      { date: 'Nov', current: 95, previous: 90 },
    ],
  },
  hours: {
    '7D': [
      { date: 'Mon', current: 142, previous: 130 },
      { date: 'Tue', current: 158, previous: 142 },
      { date: 'Wed', current: 164, previous: 148 },
      { date: 'Thu', current: 160, previous: 146 },
      { date: 'Fri', current: 152, previous: 138 },
      { date: 'Sat', current: 74, previous: 62 },
      { date: 'Sun', current: 46, previous: 40 },
    ],
    '30D': [
      { date: 'Nov 5', current: 610, previous: 560 },
      { date: 'Nov 10', current: 642, previous: 585 },
      { date: 'Nov 15', current: 668, previous: 604 },
      { date: 'Nov 20', current: 655, previous: 598 },
      { date: 'Nov 25', current: 690, previous: 620 },
      { date: 'Nov 30', current: 715, previous: 645 },
      { date: 'Dec 4', current: 734, previous: 660 },
    ],
    '90D': [
      { date: 'Sep 15', current: 1840, previous: 1680 },
      { date: 'Oct 1', current: 1920, previous: 1740 },
      { date: 'Oct 15', current: 1980, previous: 1810 },
      { date: 'Nov 1', current: 2050, previous: 1860 },
      { date: 'Nov 15', current: 2120, previous: 1920 },
      { date: 'Dec 1', current: 2210, previous: 1990 },
    ],
    '12M': [
      { date: 'Jan', current: 7400, previous: 6800 },
      { date: 'Mar', current: 7850, previous: 7100 },
      { date: 'May', current: 8120, previous: 7420 },
      { date: 'Jul', current: 6100, previous: 5650 },
      { date: 'Sep', current: 8420, previous: 7690 },
      { date: 'Nov', current: 8790, previous: 8020 },
    ],
  },
  revenue: {
    '7D': [
      { date: 'Mon', current: 18, previous: 15 },
      { date: 'Tue', current: 24, previous: 20 },
      { date: 'Wed', current: 31, previous: 26 },
      { date: 'Thu', current: 29, previous: 24 },
      { date: 'Fri', current: 36, previous: 30 },
      { date: 'Sat', current: 22, previous: 19 },
      { date: 'Sun', current: 27, previous: 21 },
    ],
    '30D': [
      { date: 'Nov 5', current: 92, previous: 82 },
      { date: 'Nov 10', current: 108, previous: 94 },
      { date: 'Nov 15', current: 121, previous: 106 },
      { date: 'Nov 20', current: 134, previous: 118 },
      { date: 'Nov 25', current: 146, previous: 129 },
      { date: 'Nov 30', current: 158, previous: 138 },
      { date: 'Dec 4', current: 172, previous: 149 },
    ],
    '90D': [
      { date: 'Sep 15', current: 260, previous: 228 },
      { date: 'Oct 1', current: 310, previous: 274 },
      { date: 'Oct 15', current: 358, previous: 312 },
      { date: 'Nov 1', current: 412, previous: 355 },
      { date: 'Nov 15', current: 465, previous: 402 },
      { date: 'Dec 1', current: 518, previous: 446 },
    ],
    '12M': [
      { date: 'Jan', current: 1420, previous: 1280 },
      { date: 'Mar', current: 1580, previous: 1410 },
      { date: 'May', current: 1740, previous: 1540 },
      { date: 'Jul', current: 1620, previous: 1450 },
      { date: 'Sep', current: 1960, previous: 1710 },
      { date: 'Nov', current: 2180, previous: 1890 },
    ],
  },
  admissions: {
    '7D': [
      { date: 'Mon', current: 6, previous: 4 },
      { date: 'Tue', current: 9, previous: 6 },
      { date: 'Wed', current: 11, previous: 8 },
      { date: 'Thu', current: 8, previous: 7 },
      { date: 'Fri', current: 14, previous: 10 },
      { date: 'Sat', current: 10, previous: 7 },
      { date: 'Sun', current: 12, previous: 9 },
    ],
    '30D': [
      { date: 'Nov 5', current: 28, previous: 22 },
      { date: 'Nov 10', current: 35, previous: 28 },
      { date: 'Nov 15', current: 44, previous: 34 },
      { date: 'Nov 20', current: 52, previous: 40 },
      { date: 'Nov 25', current: 64, previous: 48 },
      { date: 'Nov 30', current: 76, previous: 58 },
      { date: 'Dec 4', current: 88, previous: 66 },
    ],
    '90D': [
      { date: 'Sep 15', current: 82, previous: 64 },
      { date: 'Oct 1', current: 108, previous: 85 },
      { date: 'Oct 15', current: 136, previous: 106 },
      { date: 'Nov 1', current: 168, previous: 132 },
      { date: 'Nov 15', current: 196, previous: 154 },
      { date: 'Dec 1', current: 228, previous: 178 },
    ],
    '12M': [
      { date: 'Jan', current: 140, previous: 112 },
      { date: 'Mar', current: 186, previous: 148 },
      { date: 'May', current: 230, previous: 182 },
      { date: 'Jul', current: 265, previous: 204 },
      { date: 'Sep', current: 312, previous: 245 },
      { date: 'Nov', current: 364, previous: 288 },
    ],
  },
};

const CLOCK_WEEKDAYS: readonly number[] = [
  14, 12, 10, 10, 12, 14, 18, 22, 28, 38, 52, 68,
  82, 91, 95, 97, 94, 88, 84, 86, 89, 85, 76, 68,
  62, 58, 54, 48, 42, 36, 30, 26, 22, 20, 18, 16,
  15, 14, 12, 12, 11, 10, 10, 11, 12, 13, 14, 15,
];

const CLOCK_WEEKENDS: readonly number[] = [
  16, 14, 12, 10, 10, 12, 14, 16, 20, 24, 30, 38,
  46, 54, 62, 68, 72, 75, 78, 74, 70, 66, 64, 62,
  58, 55, 52, 48, 44, 40, 36, 32, 30, 28, 26, 24,
  22, 20, 18, 17, 16, 15, 14, 14, 15, 16, 16, 17,
];

const INITIAL_PULSE_BARS: readonly number[] = [
  44, 52, 48, 58, 64, 60, 72, 68, 74, 70, 78, 84, 80, 88,
  82, 76, 85, 90, 86, 92, 88, 84, 94, 96,
];

const NOTICE_FIELDS: Array<FieldConfig<NoticeFormValues>> = [
  { key: 'title', label: 'Notice Title', type: 'text', placeholder: 'e.g. Library Study Extension' },
  {
    key: 'audience',
    label: 'Audience',
    type: 'select',
    options: ['All', 'Grades 6-8', 'Grades 9-12', 'Faculty'],
  },
  {
    key: 'status',
    label: 'Status',
    type: 'select',
    options: ['Live', 'Upcoming', 'Urgent'],
  },
  { key: 'postedBy', label: 'Posted By', type: 'text', placeholder: 'Office of Academic Affairs' },
  { key: 'location', label: 'Location', type: 'text', placeholder: 'e.g. East Atrium' },
  {
    key: 'summary',
    label: 'Summary',
    type: 'textarea',
    placeholder: 'Concise details for students or faculty...',
  },
];

const EMPTY_NOTICE: NoticeFormValues = {
  title: '',
  summary: '',
  audience: 'All',
  status: 'Upcoming',
  postedBy: 'Dean of Academics',
  location: 'Main Campus',
};

const AUDIENCE_FILTERS: NoticeAudience[] = ['All', 'Grades 6-8', 'Grades 9-12', 'Faculty'];

const NOTICE_STATUS_CLASSES: Record<NoticeStatus, string> = {
  Live: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-600/25 dark:ring-emerald-500/30',
  Upcoming:
    'bg-[rgba(var(--theme-primary-rgb),0.14)] text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)]',
  Urgent: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-600/25 dark:ring-rose-500/30',
};

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) {
    return 'Good morning';
  }
  if (hour < 17) {
    return 'Good afternoon';
  }
  return 'Good evening';
}

function formatSlotTime(slotIdx: number): string {
  const totalMins = slotIdx * 30;
  const hrs = Math.floor(totalMins / 60)
    .toString()
    .padStart(2, '0');
  const mins = (totalMins % 60).toString().padStart(2, '0');
  return `${hrs}:${mins}`;
}

interface AreaTooltipEntry {
  name?: string | number;
  value?: number | string;
  color?: string;
}

function ClarvoAreaTooltip({
  active,
  payload,
  label,
  unit,
}: {
  active?: boolean;
  payload?: AreaTooltipEntry[];
  label?: string | number;
  unit: string;
}) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }
  return (
    <div className="theme-glass-panel rounded-xl px-3 py-2 text-xs shadow-xl">
      <p className="mb-1 font-semibold text-[var(--theme-text)]">{String(label ?? '')}</p>
      {payload.map((entry, idx) => (
        <div key={`${String(entry.name)}-${idx}`} className="flex items-center justify-between gap-3">
          <span className="text-[var(--theme-text-muted)]">{String(entry.name ?? '')}</span>
          <span className="font-mono font-semibold text-[var(--theme-text)] tabular-nums">
            {entry.value}
            {unit}
          </span>
        </div>
      ))}
    </div>
  );
}

export function OverviewView({
  students,
  faculty,
  notices,
  invoices = [],
  staff = [],
  substitutes = [],
  routes = [],
  schoolProfile = DEFAULT_SCHOOL_PROFILE,
  userName,
  onAddNotice,
  onUpdateNotice,
  onDeleteNotice,
  onSelectStudent,
  onOpenThemes,
  onOpenAddStudent,
  onOpenSchoolSettings,
  onPrintDocument,
  onNavigate,
}: OverviewViewProps) {
  const [dashboardFocus, setDashboardFocus] = useState<DashboardFocus>('all');
  const [metricTab, setMetricTab] = useState<MetricTabKey>('attendance');
  const [chartRange, setChartRange] = useState<ChartRange>('30D');
  const [clockMode, setClockMode] = useState<ClockMode>('Weekdays');
  const [hoveredSlot, setHoveredSlot] = useState<number | null>(null);
  const [pulseBars, setPulseBars] = useState<number[]>([...INITIAL_PULSE_BARS]);
  const [rosterSort, setRosterSort] = useState<RosterSortMode>('attendance');
  const [audienceFilter, setAudienceFilter] = useState<NoticeAudience>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingNotice, setEditingNotice] = useState<NoticeItem | null>(null);
  const [deletingNotice, setDeletingNotice] = useState<NoticeItem | null>(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      return;
    }

    const interval = window.setInterval(() => {
      setPulseBars((prev) => {
        const tail = prev.slice(1);
        const last = prev[prev.length - 1] ?? 86;
        const delta = Math.round((Math.random() - 0.45) * 14);
        const nextVal = Math.min(Math.max(last + delta, 52), 98);
        return [...tail, nextVal];
      });
    }, 3200);

    return () => window.clearInterval(interval);
  }, []);

  const stats = useMemo(() => {
    const totalStudents = students.length;
    const presentToday = students.filter((s) => s.presentToday).length;
    const presencePct = totalStudents > 0 ? Math.round((presentToday / totalStudents) * 100) : 0;
    const avgAttendance =
      totalStudents > 0
        ? students.reduce((sum, s) => sum + s.attendanceRate, 0) / totalStudents
        : 0;
    const weeklyHours = faculty.reduce((sum, f) => sum + f.weeklyPeriods, 0);
    const totalTuition = invoices.reduce((sum, inv) => sum + inv.amount, 0);
    const activeCount = students.filter((s) => s.status === 'Active').length;
    const probationCount = students.filter((s) => s.status === 'Probation').length;
    const graduatedCount = students.filter((s) => s.status === 'Graduated').length;
    const activeRoutesCount = routes.filter((r) => r.status !== 'Maintenance').length;
    const busRidersCount = routes.reduce((sum, r) => sum + r.assignedStudents, 0);
    const availableSubsCount = substitutes.filter((s) => s.status === 'Available').length;
    const netPayrollTotal = staff.reduce((sum, member) => {
      const extra = getPayrollExtra(member.id, member.monthlySalary);
      return sum + member.monthlySalary + extra.allowance - extra.deduction;
    }, 0);

    return {
      totalStudents,
      presentToday,
      presencePct,
      avgAttendance,
      weeklyHours,
      totalTuition,
      activeCount,
      probationCount,
      graduatedCount,
      activeRoutesCount,
      busRidersCount,
      availableSubsCount,
      netPayrollTotal,
    };
  }, [students, faculty, invoices, routes, substitutes, staff]);

  const animPresent = useAnimatedNumber(stats.presentToday, 520);
  const animPct = useAnimatedNumber(stats.presencePct, 620);
  const animStudents = useAnimatedNumber(stats.totalStudents, 540);
  const animTuition = useAnimatedNumber(stats.totalTuition, 580);
  const animHours = useAnimatedNumber(stats.weeklyHours, 540);

  const ringRadius = 21;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc - (Math.min(Math.max(animPct, 0), 100) / 100) * ringCirc;

  const chartSeries = CHART_SERIES[metricTab][chartRange];
  const chartUnit =
    metricTab === 'attendance'
      ? '%'
      : metricTab === 'hours'
        ? 'h'
        : metricTab === 'revenue'
          ? 'K'
          : '';

  const chartTitleMap: Record<MetricTabKey, string> = {
    attendance: 'Daily attendance',
    hours: 'Instructional hours',
    revenue: 'Fee revenue',
    admissions: 'Admissions pace',
  };

  const subKpis: Array<{
    key: MetricTabKey;
    label: string;
    value: string;
    delta: string;
  }> = [
    {
      key: 'attendance',
      label: 'Attendance',
      value: `${stats.avgAttendance.toFixed(1)}%`,
      delta: '+3.1%',
    },
    {
      key: 'hours',
      label: 'Teaching hrs',
      value: `${stats.weeklyHours}h`,
      delta: '+4.8%',
    },
    {
      key: 'revenue',
      label: 'Fee ledger',
      value: `$${(stats.totalTuition / 1000).toFixed(1)}K`,
      delta: '+8.2%',
    },
    {
      key: 'admissions',
      label: 'Enrolled',
      value: `${stats.totalStudents}`,
      delta: '+6.4%',
    },
  ];

  const clockBars = clockMode === 'Weekdays' ? CLOCK_WEEKDAYS : CLOCK_WEEKENDS;
  const peakSlotIndex = useMemo(() => {
    let bestIdx = 0;
    let bestVal = -1;
    clockBars.forEach((v, idx) => {
      if (v > bestVal) {
        bestVal = v;
        bestIdx = idx;
      }
    });
    return bestIdx;
  }, [clockBars]);

  const activeClockSlot = hoveredSlot !== null ? hoveredSlot : peakSlotIndex;
  const activeClockPct = clockBars[activeClockSlot] ?? 88;
  const activeClockHeadcount = Math.max(
    1,
    Math.round((activeClockPct / 100) * Math.max(stats.totalStudents, 12))
  );

  const sortedRoster = useMemo(() => {
    const copy = [...students];
    if (rosterSort === 'attendance') {
      copy.sort((a, b) => b.attendanceRate - a.attendanceRate);
    } else if (rosterSort === 'gpa') {
      copy.sort((a, b) => b.gpa - a.gpa);
    } else if (rosterSort === 'participation') {
      copy.sort((a, b) => b.participationScore - a.participationScore);
    } else {
      copy.sort((a, b) => b.grade - a.grade);
    }
    return copy.slice(0, 6);
  }, [students, rosterSort]);

  const filteredNotices = useMemo(() => {
    if (audienceFilter === 'All') {
      return notices;
    }
    return notices.filter(
      (notice) => notice.audience === audienceFilter || notice.audience === 'All'
    );
  }, [notices, audienceFilter]);

  const initialValues: NoticeFormValues = editingNotice
    ? {
        title: editingNotice.title,
        summary: editingNotice.summary,
        audience: editingNotice.audience,
        status: editingNotice.status,
        postedBy: editingNotice.postedBy,
        location: editingNotice.location,
      }
    : EMPTY_NOTICE;

  const displayOwner =
    userName && userName.trim().length > 0 ? userName.split(' ')[0] : 'Dr. Rachel Kim';
  const todayFormatted = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(new Date());

  const maxDeptSeats = Math.max(...DEPARTMENT_METRICS.map((d) => d.enrolledSeats), 1);

  const showOperationsBlock = dashboardFocus === 'all' || dashboardFocus === 'operations';
  const showAcademicsBlock = dashboardFocus === 'all' || dashboardFocus === 'academics';
  const showTelemetryBlock = dashboardFocus === 'all' || dashboardFocus === 'academics' || dashboardFocus === 'finance';

  return (
    <div className="space-y-5">
      {/* Versatile Editorial Greeting & Focus Switcher */}
      <section className="clarvo-card-enter flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <h1 className="truncate font-display text-2xl font-bold tracking-tight text-[var(--theme-text)] sm:text-[28px]">
            {getTimeGreeting()}, {displayOwner}
          </h1>
          <p className="mt-1 text-xs text-[var(--theme-text-subtle)]">
            {todayFormatted} · {schoolProfile.name} · {stats.totalStudents} learners · {LIVE_TIMETABLE.length} live classes
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={dashboardFocus}
            onChange={(e) => setDashboardFocus(e.target.value as DashboardFocus)}
            aria-label="Select dashboard module focus"
            className="theme-input h-9 min-w-[180px] rounded-xl px-3 text-xs font-medium"
          >
            <option value="all">View: All Campus Modules</option>
            <option value="academics">Focus: Academics & Mastery</option>
            <option value="operations">Focus: Fleet, Staffing & Ops</option>
            <option value="finance">Focus: Finance & Payroll</option>
          </select>

          <button
            type="button"
            onClick={() => onNavigate('documents')}
            title="ID Cards, Receipts, Payslips & PDF Print Center"
            aria-label="Open ID & Print Center"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-text-muted)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]"
          >
            <IdCard className="h-4 w-4" aria-hidden="true" />
          </button>
          {onOpenSchoolSettings ? (
            <button
              type="button"
              onClick={onOpenSchoolSettings}
              title="Edit School Logo, Location & Info"
              aria-label="Edit School Identity"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-text-muted)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]"
            >
              <Building2 className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => (onOpenThemes ? onOpenThemes() : onNavigate('reports'))}
            title="Switch Colored UI Theme"
            aria-label="Switch Colored UI Theme"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-primary-text)] transition-colors hover:bg-[var(--theme-surface-hover)]"
          >
            <Palette className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => (onOpenAddStudent ? onOpenAddStudent() : onNavigate('students'))}
            title="Enroll new student"
            aria-label="Enroll new student"
            className="flex h-9 w-9 items-center justify-center rounded-full shadow-sm transition-transform duration-200 hover:scale-105 active:scale-95"
            style={{
              backgroundColor: 'var(--theme-primary)',
              color: 'var(--theme-on-primary)',
            }}
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* School Identity + Operations Quick-Launch Strip */}
      <section className="theme-surface-card clarvo-card-enter rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex min-w-0 items-start gap-3.5 sm:items-center">
            <SchoolLogoMark profile={schoolProfile} size="md" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate font-display text-base font-bold text-[var(--theme-text)]">
                  {schoolProfile.name}
                </h2>
                <span className="rounded-md bg-[rgba(var(--theme-primary-rgb),0.12)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--theme-primary-text)]">
                  {schoolProfile.academicYear}
                </span>
                <span className="rounded-md bg-[var(--theme-surface-alt)] px-2 py-0.5 font-mono text-[11px] text-[var(--theme-text-subtle)]">
                  {schoolProfile.schoolCode}
                </span>
              </div>
              <p className="mt-0.5 truncate text-xs text-[var(--theme-text-muted)]">
                {schoolProfile.tagline} · Head: {schoolProfile.principalName}
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-[var(--theme-text-subtle)]">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="truncate">{schoolProfile.address}</span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-mono">
                  <Phone className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{schoolProfile.phone}</span>
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('transport')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] px-3 py-2 text-xs font-medium text-[var(--theme-text)] transition-colors hover:border-[rgba(var(--theme-primary-rgb),0.45)]"
            >
              <Bus className="h-3.5 w-3.5 text-[var(--theme-primary-text)]" aria-hidden="true" />
              <span>Route Builder ({routes.length})</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('hr')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] px-3 py-2 text-xs font-medium text-[var(--theme-text)] transition-colors hover:border-[rgba(var(--theme-primary-rgb),0.45)]"
            >
              <Wallet className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <span>Payroll (${stats.netPayrollTotal.toLocaleString()})</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('substitutes')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] px-3 py-2 text-xs font-medium text-[var(--theme-text)] transition-colors hover:border-[rgba(var(--theme-primary-rgb),0.45)]"
            >
              <UserCog className="h-3.5 w-3.5 text-[var(--theme-secondary-text)]" aria-hidden="true" />
              <span>Substitutes ({stats.availableSubsCount} ready)</span>
            </button>
            {onOpenSchoolSettings ? (
              <button
                type="button"
                onClick={onOpenSchoolSettings}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[rgba(var(--theme-primary-rgb),0.3)] bg-[rgba(var(--theme-primary-rgb),0.1)] px-3 py-2 text-xs font-semibold text-[var(--theme-primary-text)] transition-colors hover:bg-[rgba(var(--theme-primary-rgb),0.18)]"
              >
                <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>School Profile</span>
              </button>
            ) : null}
          </div>
        </div>
      </section>

      {/* Row 1: 4 Clarvo KPI Cards (Dark Spotlight Card + 3 Metric Cards) */}
      <section aria-label="Campus KPIs" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {/* Card 1: Dark Evergreen Spotlight Card with Radial Ring */}
        <button
          type="button"
          onClick={() => onNavigate('attendance')}
          className="theme-spotlight-dark clarvo-card-enter flex items-center justify-between gap-3 rounded-2xl p-4 text-left transition-transform duration-200 hover:-translate-y-0.5"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-emerald-200/85">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
              <span>Attending now</span>
            </div>
            <p className="mt-2 font-display text-3xl font-bold tracking-tight text-white tabular-nums">
              {Math.round(animPresent)}
            </p>
            <p className="mt-1 text-[11px] text-emerald-100/70">
              {stats.presentToday} of {stats.totalStudents} checked in today
            </p>
          </div>

          <div className="relative h-14 w-14 shrink-0">
            <svg viewBox="0 0 54 54" className="h-14 w-14 -rotate-90" aria-hidden="true">
              <circle
                cx="27"
                cy="27"
                r={ringRadius}
                stroke="rgba(255,255,255,0.16)"
                strokeWidth="4.5"
                fill="none"
              />
              <circle
                cx="27"
                cy="27"
                r={ringRadius}
                stroke="#34d399"
                strokeWidth="4.5"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={ringCirc}
                strokeDashoffset={ringOffset}
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center font-mono text-xs font-bold text-white tabular-nums">
              {Math.round(animPct)}%
            </span>
          </div>
        </button>

        {/* Card 2: Enrolled Learners */}
        <button
          type="button"
          onClick={() => onNavigate('students')}
          style={{ animationDelay: '60ms' }}
          className="theme-surface-card clarvo-card-enter flex flex-col justify-between rounded-2xl p-4 text-left transition-transform duration-200 hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between text-xs text-[var(--theme-text-subtle)]">
            <span>Enrolled learners</span>
            <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
              +6.4%
            </span>
          </div>
          <p className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[var(--theme-text)] tabular-nums">
            {Math.round(animStudents)}
          </p>
          <div className="mt-2.5 flex items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--theme-surface-alt)]">
              <div
                style={{
                  width: `${Math.min(Math.round((stats.totalStudents / 25) * 100), 100)}%`,
                  backgroundColor: 'var(--theme-primary)',
                }}
                className="clarvo-bar-grow-x h-full rounded-full"
              />
            </div>
            <span className="font-mono text-[10px] text-[var(--theme-text-subtle)] tabular-nums">
              {stats.totalStudents}/25
            </span>
          </div>
        </button>

        {/* Card 3: Term Fee Collection */}
        <button
          type="button"
          onClick={() => onNavigate('finance')}
          style={{ animationDelay: '120ms' }}
          className="theme-surface-card clarvo-card-enter flex flex-col justify-between rounded-2xl p-4 text-left transition-transform duration-200 hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between text-xs text-[var(--theme-text-subtle)]">
            <span>Term fee ledger</span>
            <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
              +8.2%
            </span>
          </div>
          <p className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[var(--theme-text)] tabular-nums">
            ${(animTuition / 1000).toFixed(1)}K
          </p>
          <p className="mt-2 text-[11px] text-[var(--theme-text-subtle)] tabular-nums">
            {invoices.filter((i) => i.status === 'Paid').length} of {invoices.length} invoices settled
          </p>
        </button>

        {/* Card 4: Teaching Load */}
        <button
          type="button"
          onClick={() => onNavigate('faculty')}
          style={{ animationDelay: '180ms' }}
          className="theme-surface-card clarvo-card-enter flex flex-col justify-between rounded-2xl p-4 text-left transition-transform duration-200 hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between text-xs text-[var(--theme-text-subtle)]">
            <span>Instructional hours</span>
            <span className="font-mono text-[11px] text-[var(--theme-text-subtle)]">
              {faculty.length} faculty
            </span>
          </div>
          <p className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[var(--theme-text)] tabular-nums">
            {Math.round(animHours)}h
          </p>
          <p className="mt-2 text-[11px] text-[var(--theme-text-subtle)] tabular-nums">
            {(stats.weeklyHours / 5).toFixed(1)} teaching periods / day
          </p>
        </button>
      </section>

      {/* Row 2: 8-col Switchable Area Chart + 4-col Interactive 24-Hour Polar Campus Clock */}
      {showTelemetryBlock ? (
      <section aria-label="Campus Telemetry and Schedule Clock" className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div
          style={{ animationDelay: '140ms' }}
          className="theme-surface-card clarvo-card-enter min-w-0 rounded-2xl p-5 xl:col-span-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-[var(--theme-text)]">
                {chartTitleMap[metricTab]}
              </h2>
              <p className="text-xs text-[var(--theme-text-subtle)]">
                Current term compared against prior baseline ({chartRange})
              </p>
            </div>

            <select
              value={chartRange}
              onChange={(e) => setChartRange(e.target.value as ChartRange)}
              aria-label="Chart range"
              className="theme-input h-9 min-w-[120px] rounded-xl px-3 font-mono text-xs font-medium"
            >
              <option value="7D">Last 7D</option>
              <option value="30D">Last 30D</option>
              <option value="90D">Last 90D</option>
              <option value="12M">Last 12M</option>
            </select>
          </div>

          {/* 4 Clickable Clarvo Sub-KPI Selector Cards */}
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {subKpis.map((tab) => {
              const active = metricTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setMetricTab(tab.key)}
                  aria-pressed={active}
                  className={`rounded-xl border px-3 py-2.5 text-left transition-all duration-200 ${
                    active
                      ? 'theme-segment-active border-transparent'
                      : 'border-[var(--theme-border)] bg-[var(--theme-surface-alt)]/55 text-[var(--theme-text)] hover:border-[var(--theme-border-strong)]'
                  }`}
                >
                  <p
                    className={`text-[11px] font-medium ${
                      active ? 'opacity-85' : 'text-[var(--theme-text-subtle)]'
                    }`}
                  >
                    {tab.label}
                  </p>
                  <p className="mt-1 font-display text-lg font-bold tracking-tight tabular-nums">
                    {tab.value}
                  </p>
                  <p
                    className={`mt-0.5 inline-flex items-center gap-1 font-mono text-[10px] font-semibold ${
                      active ? 'opacity-90' : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    <TrendingUp className="h-2.5 w-2.5" aria-hidden="true" />
                    <span>{tab.delta}</span>
                  </p>
                </button>
              );
            })}
          </div>

          <div className="mt-4 h-[215px] w-full">
            <ResponsiveContainer width="100%" height={215}>
              <AreaChart data={chartSeries} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="clarvoCurrentGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--theme-primary)" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="var(--theme-primary)" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--theme-chart-grid)" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="date"
                  stroke="var(--theme-text-subtle)"
                  tick={{ fill: 'var(--theme-text-subtle)', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="var(--theme-text-subtle)"
                  tick={{ fill: 'var(--theme-text-subtle)', fontSize: 11, className: 'font-mono tabular-nums' }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<ClarvoAreaTooltip unit={chartUnit} />} />
                <Area
                  type="monotone"
                  dataKey="previous"
                  name="Period before"
                  stroke="var(--theme-text-subtle)"
                  strokeWidth={1.6}
                  strokeDasharray="4 4"
                  fill="none"
                  animationDuration={480}
                />
                <Area
                  type="monotone"
                  dataKey="current"
                  name={chartTitleMap[metricTab]}
                  stroke="var(--theme-primary)"
                  strokeWidth={2.4}
                  fillOpacity={1}
                  fill="url(#clarvoCurrentGrad)"
                  animationDuration={540}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right 4-col: Clarvo Interactive 24-Hour Polar Clock */}
        <div
          style={{ animationDelay: '200ms' }}
          className="theme-surface-card clarvo-card-enter flex flex-col justify-between rounded-2xl p-5 xl:col-span-4"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-[var(--theme-text)]">
                Campus clock
              </h2>
              <p className="text-xs text-[var(--theme-text-subtle)]">
                Activity by half-hour
              </p>
            </div>

            <select
              value={clockMode}
              onChange={(e) => setClockMode(e.target.value as ClockMode)}
              aria-label="Clock day mode"
              className="theme-input h-8 rounded-xl px-2.5 text-xs font-medium"
            >
              <option value="Weekdays">Weekdays</option>
              <option value="Weekends">Weekends</option>
            </select>
          </div>

          <div className="relative mx-auto my-2 flex h-56 w-56 items-center justify-center">
            <svg viewBox="0 0 220 220" className="h-full w-full">
              <circle
                cx="110"
                cy="110"
                r="48"
                fill="var(--theme-surface-alt)"
                stroke="var(--theme-border)"
                strokeWidth="1"
              />
              {clockBars.map((val, idx) => {
                const angleDeg = (idx / 48) * 360 - 90;
                const angleRad = (angleDeg * Math.PI) / 180;
                const innerR = 54;
                const barLen = 10 + (val / 100) * 38;
                const outerR = innerR + barLen;
                const x1 = 110 + Math.cos(angleRad) * innerR;
                const y1 = 110 + Math.sin(angleRad) * innerR;
                const x2 = 110 + Math.cos(angleRad) * outerR;
                const y2 = 110 + Math.sin(angleRad) * outerR;

                const isDaytime = idx >= 14 && idx < 34;
                const isEvening = idx >= 34 && idx < 42;
                const isActiveSlot = idx === activeClockSlot;

                const strokeColor = isActiveSlot
                  ? 'var(--theme-primary)'
                  : isDaytime
                    ? 'var(--theme-primary)'
                    : isEvening
                      ? 'var(--theme-secondary)'
                      : 'var(--theme-chart-grid)';

                return (
                  <line
                    key={idx}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={strokeColor}
                    strokeOpacity={isActiveSlot ? 1 : isDaytime ? 0.78 : isEvening ? 0.68 : 0.9}
                    strokeWidth={isActiveSlot ? 4.2 : 3}
                    strokeLinecap="round"
                    onMouseEnter={() => setHoveredSlot(idx)}
                    onMouseLeave={() => setHoveredSlot(null)}
                    className="cursor-pointer transition-all duration-300 motion-reduce:transition-none"
                  />
                );
              })}
            </svg>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[10px] font-medium uppercase tracking-wider text-[var(--theme-text-subtle)]">
                {hoveredSlot !== null ? 'Slot' : 'Peak'}
              </span>
              <span className="font-display text-xl font-bold text-[var(--theme-text)] tabular-nums">
                {formatSlotTime(activeClockSlot)}
              </span>
              <span className="font-mono text-[10px] text-[var(--theme-text-subtle)] tabular-nums">
                {activeClockHeadcount} active
              </span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4 text-[11px] text-[var(--theme-text-subtle)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[var(--theme-chart-grid)]" aria-hidden="true" />
              <span>Night</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[var(--theme-primary)]" aria-hidden="true" />
              <span>Day</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[var(--theme-secondary)]" aria-hidden="true" />
              <span>Evening</span>
            </span>
          </div>
        </div>
      </section>
      ) : null}

      {/* Row 3: Clarvo Trio — Live Campus Pulse + Standing + Dark Department Card */}
      {showOperationsBlock || dashboardFocus === 'finance' ? (
      <section aria-label="Live Operations and Divisions" className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-12">
        {/* Live Campus Pulse (00:21 real-time bars) */}
        <div
          style={{ animationDelay: '180ms' }}
          className="theme-surface-card clarvo-card-enter flex flex-col justify-between rounded-2xl p-5 xl:col-span-5"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
                <span>Campus pulse live</span>
              </div>
              <p className="mt-1 font-display text-2xl font-bold text-[var(--theme-text)] tabular-nums">
                {pulseBars[pulseBars.length - 1] ?? 92}% active
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('attendance')}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--theme-border)] px-2.5 py-1 text-xs font-medium text-[var(--theme-text-muted)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]"
            >
              <span>Roll call</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 flex h-24 items-end gap-1 pt-2">
            {pulseBars.map((val, idx) => (
              <div
                key={idx}
                style={{
                  height: `${val}%`,
                  backgroundColor:
                    idx >= pulseBars.length - 4
                      ? 'var(--theme-primary)'
                      : 'rgba(var(--theme-primary-rgb), 0.34)',
                }}
                className="flex-1 rounded-t-sm transition-[height,background-color] duration-500 ease-out motion-reduce:transition-none"
              />
            ))}
          </div>
        </div>

        {/* Dark Evergreen Card: Top Departments (00:09 style) */}
        <div
          style={{ animationDelay: '220ms' }}
          className="theme-spotlight-dark clarvo-card-enter flex flex-col justify-between rounded-2xl p-5 xl:col-span-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-sm font-semibold text-white">Top divisions</h2>
              <p className="text-xs text-emerald-100/70">Enrolled course seats</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('courses')}
              className="text-xs font-medium text-emerald-300 hover:text-emerald-200"
            >
              All courses
            </button>
          </div>

          <div className="mt-3 space-y-2.5">
            {DEPARTMENT_METRICS.map((dept, idx) => {
              const pct = Math.round((dept.enrolledSeats / maxDeptSeats) * 100);
              return (
                <div key={dept.department}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-white/90">{dept.department}</span>
                    <span className="font-mono text-emerald-200 tabular-nums">
                      {dept.enrolledSeats} seats
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/12">
                    <div
                      style={{
                        width: `${pct}%`,
                        animationDelay: `${idx * 70}ms`,
                      }}
                      className="clarvo-bar-grow-x h-full rounded-full bg-emerald-400"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Standing Summary Card */}
        <div
          style={{ animationDelay: '260ms' }}
          className="theme-surface-card clarvo-card-enter flex flex-col justify-between rounded-2xl p-5 md:col-span-2 xl:col-span-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-sm font-semibold text-[var(--theme-text)]">
                Academic standing
              </h2>
              <p className="text-xs text-[var(--theme-text-subtle)]">
                Current term distribution
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('students')}
              className="text-xs font-medium text-[var(--theme-primary-text)] hover:underline"
            >
              Roster
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {[
              {
                label: 'Active',
                count: stats.activeCount,
                colorClass: 'bg-emerald-500',
              },
              {
                label: 'Probation',
                count: stats.probationCount,
                colorClass: 'bg-amber-500',
              },
              {
                label: 'Graduated',
                count: stats.graduatedCount,
                colorClass: 'bg-sky-500',
              },
            ].map((item, idx) => {
              const pct =
                stats.totalStudents > 0 ? Math.round((item.count / stats.totalStudents) * 100) : 0;
              return (
                <div key={item.label}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--theme-text-muted)]">{item.label}</span>
                    <span className="font-mono font-semibold text-[var(--theme-text)] tabular-nums">
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--theme-surface-alt)]">
                    <div
                      style={{
                        width: `${pct}%`,
                        animationDelay: `${idx * 60}ms`,
                      }}
                      className={`clarvo-bar-grow-x h-full rounded-full ${item.colorClass}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      ) : null}

      {/* Row 4: Clarvo Roster Table with Avatars, Auto-Fit Columns & Tactile Actions */}
      {showAcademicsBlock ? (
      <section
        style={{ animationDelay: '240ms' }}
        className="theme-surface-card clarvo-card-enter rounded-2xl p-5"
      >
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-[var(--theme-text)]">
              Top student mastery
            </h2>
            <p className="text-xs text-[var(--theme-text-subtle)]">
              Click any learner to inspect transcript details or print a photo ID card
            </p>
          </div>

          <select
            value={rosterSort}
            onChange={(e) => setRosterSort(e.target.value as RosterSortMode)}
            aria-label="Sort student snapshot"
            className="theme-input h-9 min-w-[165px] rounded-xl px-3 text-xs font-medium"
          >
            <option value="attendance">Sort: Attendance</option>
            <option value="gpa">Sort: Top GPA</option>
            <option value="participation">Sort: Engagement</option>
            <option value="senior">Sort: Upper Grade</option>
          </select>
        </div>

        {/* Desktop Auto-Fit Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full table-auto border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--theme-border)] text-[var(--theme-text-subtle)]">
                <th className="pb-2.5 pr-3 font-medium">#</th>
                <th className="pb-2.5 pr-4 font-medium">Student</th>
                <th className="pb-2.5 pr-4 font-medium">Homeroom</th>
                <th className="pb-2.5 pr-4 font-medium">Attendance</th>
                <th className="pb-2.5 pr-4 text-right font-medium">GPA</th>
                <th className="pb-2.5 pr-4 text-right font-medium">Standing</th>
                <th className="pb-2.5 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--theme-border)]">
              {sortedRoster.map((student, idx) => (
                <tr
                  key={student.id}
                  onClick={() => (onSelectStudent ? onSelectStudent(student) : onNavigate('students'))}
                  className="group cursor-pointer transition-colors hover:bg-[var(--theme-surface-hover)]"
                >
                  <td className="py-3 pr-3 font-mono text-[var(--theme-text-subtle)] tabular-nums">
                    {idx + 1}
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2.5">
                      <EntityAvatar entityId={student.id} name={student.name} size="sm" />
                      <div className="min-w-0">
                        <p className="font-semibold text-[var(--theme-text)] group-hover:text-[var(--theme-primary-text)]">
                          {student.name}
                        </p>
                        <p className="text-[11px] text-[var(--theme-text-subtle)]">
                          Grade {student.grade} · {student.studentCode}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-[var(--theme-text-muted)]">{student.homeroom}</td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2.5">
                      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[var(--theme-surface-alt)]">
                        <div
                          style={{
                            width: `${student.attendanceRate}%`,
                            backgroundColor: 'var(--theme-primary)',
                            animationDelay: `${idx * 50}ms`,
                          }}
                          className="clarvo-bar-grow-x h-full rounded-full"
                        />
                      </div>
                      <span className="font-mono font-medium text-[var(--theme-text)] tabular-nums">
                        {student.attendanceRate}%
                      </span>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-right font-mono font-semibold text-[var(--theme-text)] tabular-nums">
                    {student.gpa.toFixed(2)}
                  </td>
                  <td className="py-3 pr-4 text-right font-medium text-[var(--theme-primary-text)]">
                    {student.status}
                  </td>
                  <td className="py-3 text-right">
                    <TableRowActions
                      compact
                      entityLabel={student.name}
                      onView={() => (onSelectStudent ? onSelectStudent(student) : onNavigate('students'))}
                      onPrint={
                        onPrintDocument
                          ? () =>
                              onPrintDocument({
                                kind: 'id-card',
                                roleLabel: 'Student',
                                entityId: student.id,
                                personName: student.name,
                                codeOrId: student.studentCode,
                                departmentOrGrade: `Grade ${student.grade}`,
                                subtitle: student.homeroom,
                                validThru: 'Jun 2027',
                                secondaryLine: `Guardian: ${student.guardianName}`,
                                tertiaryLine: student.guardianPhone,
                              })
                          : undefined
                      }
                      printKind="id"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Editorial Cards */}
        <div className="space-y-3 md:hidden">
          {sortedRoster.map((student) => (
            <article
              key={student.id}
              onClick={() => (onSelectStudent ? onSelectStudent(student) : onNavigate('students'))}
              className="cursor-pointer rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 transition-colors hover:border-[rgba(var(--theme-primary-rgb),0.45)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <EntityAvatar entityId={student.id} name={student.name} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--theme-text)]">
                      {student.name}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-[var(--theme-text-subtle)]">
                      Grade {student.grade} · {student.homeroom}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right font-mono tabular-nums">
                  <p className="text-xs font-bold text-[var(--theme-text)]">{student.attendanceRate}%</p>
                  <p className="text-[11px] text-[var(--theme-primary-text)]">
                    {student.gpa.toFixed(2)} GPA
                  </p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-[var(--theme-border)] pt-2.5 text-xs">
                <span className="font-medium text-[var(--theme-primary-text)]">{student.status}</span>
                <TableRowActions
                  compact
                  entityLabel={student.name}
                  onView={() => (onSelectStudent ? onSelectStudent(student) : onNavigate('students'))}
                  onPrint={
                    onPrintDocument
                      ? () =>
                          onPrintDocument({
                            kind: 'id-card',
                            roleLabel: 'Student',
                            entityId: student.id,
                            personName: student.name,
                            codeOrId: student.studentCode,
                            departmentOrGrade: `Grade ${student.grade}`,
                            subtitle: student.homeroom,
                            validThru: 'Jun 2027',
                            secondaryLine: `Guardian: ${student.guardianName}`,
                            tertiaryLine: student.guardianPhone,
                          })
                      : undefined
                  }
                  printKind="id"
                />
              </div>
            </article>
          ))}
        </div>
      </section>
      ) : null}

      {/* Row 5: Campus Notices (Full CRUD) + Live Timetable */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div
          style={{ animationDelay: '220ms' }}
          className="theme-surface-card clarvo-card-enter min-w-0 rounded-2xl p-5 xl:col-span-6"
        >
          <div className="mb-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="font-display text-base font-semibold text-[var(--theme-text)]">
                  Campus Notices
                </h2>
                <p className="truncate text-xs text-[var(--theme-text-subtle)]">
                  Operational bulletins filtered by campus group
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingNotice(null);
                  setFormOpen(true);
                }}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-transform hover:scale-105"
                style={{
                  backgroundColor: 'var(--theme-primary)',
                  color: 'var(--theme-on-primary)',
                }}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Notice</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <select
                value={audienceFilter}
                onChange={(e) => setAudienceFilter(e.target.value as NoticeAudience)}
                aria-label="Filter notices by audience"
                className="theme-input h-9 min-w-[160px] rounded-xl px-3 text-xs font-medium"
              >
                {AUDIENCE_FILTERS.map((audience) => (
                  <option key={audience} value={audience}>
                    {audience === 'All' ? 'All Audiences' : audience}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="divide-y divide-[var(--theme-border)]">
            {filteredNotices.map((notice) => (
              <article key={notice.id} className="py-3.5 first:pt-1 last:pb-1">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="min-w-0 flex-1 text-sm font-medium text-[var(--theme-text)]">
                    {notice.title}
                  </h3>
                  <div className="flex shrink-0 items-center gap-2">
                    <span
                      className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${NOTICE_STATUS_CLASSES[notice.status]}`}
                    >
                      {notice.status}
                    </span>
                    <TableRowActions
                      compact
                      entityLabel={notice.title}
                      onEdit={() => {
                        setEditingNotice(notice);
                        setFormOpen(true);
                      }}
                      onDelete={() => setDeletingNotice(notice)}
                    />
                  </div>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--theme-text-muted)]">
                  {notice.summary}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[var(--theme-text-subtle)]">
                  <span>{notice.postedBy}</span>
                  <span aria-hidden="true">·</span>
                  <span>{notice.timestamp}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                    <span>{notice.location}</span>
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div
          style={{ animationDelay: '260ms' }}
          className="theme-surface-card clarvo-card-enter min-w-0 rounded-2xl p-5 xl:col-span-6"
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-display text-base font-semibold text-[var(--theme-text)]">
                Live Timetable
              </h2>
              <p className="truncate text-xs text-[var(--theme-text-subtle)]">
                Active and upcoming instructional blocks
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('timetable')}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--theme-primary-text)] transition-colors hover:bg-[rgba(var(--theme-primary-rgb),0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none"
            >
              <span>Full Schedule</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="divide-y divide-[var(--theme-border)]">
            {LIVE_TIMETABLE.map((session) => (
              <div
                key={session.id}
                className="flex flex-col gap-2 py-3.5 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-medium text-[var(--theme-text)]">
                      {session.courseTitle}
                    </p>
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${
                        session.status === 'Live'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-600/25 dark:ring-emerald-500/30'
                          : 'bg-[rgba(var(--theme-primary-rgb),0.14)] text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)]'
                      }`}
                    >
                      {session.status}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-[var(--theme-text-subtle)]">
                    {session.instructor} · {session.gradeLabel} · {session.room}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5 font-mono text-xs text-[var(--theme-text-muted)] tabular-nums">
                  <CalendarClock className="h-3.5 w-3.5 text-[var(--theme-text-subtle)]" aria-hidden="true" />
                  <span>{session.timeRange}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <EntityFormModal<NoticeFormValues>
        open={formOpen}
        title={editingNotice ? 'Edit Campus Notice' : 'Post Campus Notice'}
        subtitle="Operational bulletin for overview dashboard"
        submitLabel={editingNotice ? 'Save Notice' : 'Post Notice'}
        fields={NOTICE_FIELDS}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingNotice(null);
        }}
        onSubmit={(values) => {
          if (editingNotice) {
            onUpdateNotice({
              ...editingNotice,
              title: values.title.trim(),
              summary: values.summary.trim(),
              audience: values.audience,
              status: values.status,
              postedBy: values.postedBy.trim(),
              location: values.location.trim(),
            });
          } else {
            onAddNotice({
              id: `not-${Date.now()}`,
              title: values.title.trim(),
              summary: values.summary.trim(),
              audience: values.audience,
              status: values.status,
              postedBy: values.postedBy.trim(),
              timestamp: 'Just now',
              location: values.location.trim(),
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingNotice !== null}
        entityType="Notice"
        itemLabel={deletingNotice ? deletingNotice.title : ''}
        onClose={() => setDeletingNotice(null)}
        onConfirm={() => {
          if (deletingNotice) {
            onDeleteNotice(deletingNotice.id, deletingNotice.title);
          }
        }}
      />
    </div>
  );
}
