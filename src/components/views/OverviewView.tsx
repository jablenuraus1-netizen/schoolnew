import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Building2,
  Bus,
  CalendarClock,
  Cloud,
  GraduationCap,
  IdCard,
  MapPin,
  Palette,
  Phone,
  Plus,
  Settings2,
  TrendingUp,
  UserCheck,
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
import { PageLayout } from '../../layouts/PageLayout';
import { DEPARTMENT_METRICS, LIVE_TIMETABLE } from '../../data/mockSchoolData';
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
import { Card } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EmptyState } from '../EmptyState';
import { EntityAvatar } from '../EntityAvatar';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { AnimatedProgressBar } from '../ProgressBar';
import { SchoolLogoMark } from '../SchoolLogoMark';
import { StatCard } from '../StatCard';
import { Table } from '../Table';
import type { TableColumn } from '../Table';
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
  onOpenDriveBackup?: () => void;
  driveConnected?: boolean;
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
  Live: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  Upcoming: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 ring-1 ring-sky-500/30',
  Urgent: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-500/30',
};

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatSlotTime(slotIdx: number): string {
  const totalMins = slotIdx * 30;
  const hrs = Math.floor(totalMins / 60).toString().padStart(2, '0');
  const mins = (totalMins % 60).toString().padStart(2, '0');
  return `${hrs}:${mins}`;
}

interface AreaTooltipEntry {
  name?: string | number;
  value?: number | string;
}

function OverviewChartTooltip({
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
    <div className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[12px] shadow-[var(--shadow)]">
      <p className="m-0 mb-1 font-semibold text-[var(--text)]">{String(label ?? '')}</p>
      {payload.map((entry, idx) => (
        <div key={`${String(entry.name)}-${idx}`} className="flex items-center justify-between gap-4">
          <span className="text-[var(--text-muted)]">{String(entry.name ?? '')}</span>
          <span className="font-mono font-semibold text-[var(--text)] tabular-nums">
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
  onOpenDriveBackup,
  driveConnected = false,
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
    if (prefersReducedMotion) return;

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
    const paidInvoices = invoices.filter((i) => i.status === 'Paid').length;
    const activeCount = students.filter((s) => s.status === 'Active').length;
    const probationCount = students.filter((s) => s.status === 'Probation').length;
    const graduatedCount = students.filter((s) => s.status === 'Graduated').length;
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
      paidInvoices,
      activeCount,
      probationCount,
      graduatedCount,
      availableSubsCount,
      netPayrollTotal,
    };
  }, [students, faculty, invoices, substitutes, staff]);

  const chartSeries = CHART_SERIES[metricTab][chartRange];
  const chartUnit =
    metricTab === 'attendance' ? '%' : metricTab === 'hours' ? 'h' : metricTab === 'revenue' ? 'K' : '';

  const chartTitleMap: Record<MetricTabKey, string> = {
    attendance: 'Daily Attendance Trend',
    hours: 'Instructional Hours',
    revenue: 'Fee Ledger Trajectory',
    admissions: 'Admissions Pace',
  };

  const subKpis: Array<{ key: MetricTabKey; label: string; value: string; delta: string }> = [
    { key: 'attendance', label: 'Attendance', value: `${stats.avgAttendance.toFixed(1)}%`, delta: '+3.1%' },
    { key: 'hours', label: 'Teaching hrs', value: `${stats.weeklyHours}h`, delta: '+4.8%' },
    { key: 'revenue', label: 'Fee ledger', value: `$${(stats.totalTuition / 1000).toFixed(1)}K`, delta: '+8.2%' },
    { key: 'admissions', label: 'Enrolled', value: `${stats.totalStudents}`, delta: '+6.4%' },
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
    if (rosterSort === 'attendance') copy.sort((a, b) => b.attendanceRate - a.attendanceRate);
    else if (rosterSort === 'gpa') copy.sort((a, b) => b.gpa - a.gpa);
    else if (rosterSort === 'participation') copy.sort((a, b) => b.participationScore - a.participationScore);
    else copy.sort((a, b) => b.grade - a.grade);
    return copy.slice(0, 6);
  }, [students, rosterSort]);

  const filteredNotices = useMemo(() => {
    if (audienceFilter === 'All') return notices;
    return notices.filter((n) => n.audience === audienceFilter || n.audience === 'All');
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
  const showTelemetryBlock =
    dashboardFocus === 'all' || dashboardFocus === 'academics' || dashboardFocus === 'finance';

  const rosterColumns: Array<TableColumn<Student>> = [
    {
      key: 'student',
      header: 'Student',
      minWidth: '210px',
      render: (student) => (
        <div className="flex items-center gap-3">
          <EntityAvatar entityId={student.id} name={student.name} size="sm" />
          <div className="min-w-0">
            <p className="m-0 font-semibold text-[var(--text)] wrap-anywhere">{student.name}</p>
            <p className="m-0 font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
              Grade {student.grade} · {student.studentCode}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'homeroom',
      header: 'Homeroom',
      render: (student) => <span className="text-[var(--text-muted)]">{student.homeroom}</span>,
    },
    {
      key: 'attendance',
      header: 'Attendance',
      minWidth: '150px',
      render: (student) => (
        <div className="flex items-center gap-2">
          <div className="w-24">
            <AnimatedProgressBar
              value={student.attendanceRate}
              color="var(--accent)"
              ariaLabel={`${student.name} attendance rate`}
            />
          </div>
          <span className="font-mono text-[12px] font-semibold text-[var(--text)] tabular-nums">
            {student.attendanceRate}%
          </span>
        </div>
      ),
    },
    {
      key: 'gpa',
      header: 'GPA',
      align: 'right',
      render: (student) => (
        <span className="font-mono font-semibold text-[var(--text)] tabular-nums">
          {student.gpa.toFixed(2)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Standing',
      align: 'right',
      render: (student) => (
        <span className="inline-flex items-center rounded-[var(--radius-sm)] bg-[var(--surface-2)] px-2 py-1 text-[12px] font-semibold text-[var(--accent)]">
          {student.status}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (student) => (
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
      ),
    },
  ];

  return (
    <PageLayout>
      <PageHeader
        title={`${getTimeGreeting()}, ${displayOwner}`}
        subtitle={`${todayFormatted} · ${schoolProfile.name} · ${stats.totalStudents} learners · ${LIVE_TIMETABLE.length} active blocks`}
        actions={
          <>
            <select
              value={dashboardFocus}
              onChange={(e) => setDashboardFocus(e.target.value as DashboardFocus)}
              aria-label="Select dashboard module focus"
              className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[12px] font-medium"
            >
              <option value="all">View: All Campus Modules</option>
              <option value="academics">Focus: Academics &amp; Mastery</option>
              <option value="operations">Focus: Fleet, Staffing &amp; Ops</option>
              <option value="finance">Focus: Finance &amp; Payroll</option>
            </select>

            <button
              type="button"
              onClick={() => onNavigate('documents')}
              className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 text-[12px] font-medium text-[var(--text)] hover:bg-[var(--surface-2)]"
            >
              <IdCard className="h-4 w-4" aria-hidden="true" />
              <span>Print Center</span>
            </button>

            {onOpenSchoolSettings ? (
              <button
                type="button"
                onClick={onOpenSchoolSettings}
                aria-label="Edit School Identity"
                className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-2)]"
              >
                <Building2 className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => (onOpenThemes ? onOpenThemes() : onNavigate('reports'))}
              aria-label="Switch UI Theme"
              className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] text-[var(--accent)] hover:bg-[var(--surface-2)]"
            >
              <Palette className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => (onOpenAddStudent ? onOpenAddStudent() : onNavigate('students'))}
              className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-white hover:opacity-95"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>Enroll</span>
            </button>
          </>
        }
      />

      {/* School Profile Strip */}
      <Card>
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex min-w-0 items-start gap-4 sm:items-center">
            <SchoolLogoMark profile={schoolProfile} size="md" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="m-0 text-[18px] font-semibold text-[var(--text)] wrap-anywhere">
                  {schoolProfile.name}
                </h2>
                <span className="rounded-[var(--radius-sm)] bg-[var(--surface-2)] px-2 py-0.5 font-mono text-[12px] font-medium text-[var(--accent)]">
                  {schoolProfile.academicYear}
                </span>
                <span className="rounded-[var(--radius-sm)] bg-[var(--surface-2)] px-2 py-0.5 font-mono text-[12px] text-[var(--text-muted)]">
                  {schoolProfile.schoolCode}
                </span>
              </div>
              <p className="m-0 mt-1 text-[14px] text-[var(--text-muted)] wrap-anywhere">
                {schoolProfile.tagline} · Head: {schoolProfile.principalName}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-[12px] text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1.5 wrap-anywhere">
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{schoolProfile.address}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono">
                  <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{schoolProfile.phone}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('transport')}
              className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
            >
              <Bus className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <span>Routes ({routes.length})</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('hr')}
              className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
            >
              <Wallet className="h-4 w-4 text-[var(--success)]" aria-hidden="true" />
              <span>Payroll (${stats.netPayrollTotal.toLocaleString()})</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('substitutes')}
              className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
            >
              <UserCog className="h-4 w-4 text-[var(--warning)]" aria-hidden="true" />
              <span>Substitutes ({stats.availableSubsCount})</span>
            </button>
            {onOpenDriveBackup ? (
              <button
                type="button"
                onClick={onOpenDriveBackup}
                className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
              >
                <Cloud
                  className={`h-4 w-4 ${driveConnected ? 'text-[var(--success)]' : 'text-[var(--accent)]'}`}
                  aria-hidden="true"
                />
                <span>{driveConnected ? 'Drive Connected' : 'Drive Backup'}</span>
              </button>
            ) : null}
            {onOpenSchoolSettings ? (
              <button
                type="button"
                onClick={onOpenSchoolSettings}
                className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-semibold text-[var(--accent)] hover:opacity-90"
              >
                <Settings2 className="h-4 w-4" aria-hidden="true" />
                <span>School Profile</span>
              </button>
            ) : null}
          </div>
        </div>
      </Card>

      {/* Primary KPI Row */}
      <section aria-label="Campus KPIs" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Attending Today"
          value={`${stats.presentToday}/${stats.totalStudents}`}
          delta={`${stats.presencePct}% live`}
          deltaPositive
          caption="Checked in now"
          icon={UserCheck}
          tone="success"
          onClick={() => onNavigate('attendance')}
        />
        <StatCard
          label="Enrolled Learners"
          value={stats.totalStudents}
          delta="+6.4%"
          deltaPositive
          caption={`${stats.activeCount} active standing`}
          icon={GraduationCap}
          tone="accent"
          onClick={() => onNavigate('students')}
        />
        <StatCard
          label="Term Fee Ledger"
          value={`$${(stats.totalTuition / 1000).toFixed(1)}K`}
          delta="+8.2%"
          deltaPositive
          caption={`${stats.paidInvoices}/${invoices.length} settled`}
          icon={Wallet}
          tone="success"
          onClick={() => onNavigate('finance')}
        />
        <StatCard
          label="Instructional Hours"
          value={`${stats.weeklyHours}h`}
          delta={`${faculty.length} faculty`}
          deltaPositive
          caption={`${(stats.weeklyHours / 5).toFixed(1)} periods/day`}
          icon={Activity}
          tone="accent"
          onClick={() => onNavigate('faculty')}
        />
      </section>

      {/* Telemetry Chart & Polar Clock */}
      {showTelemetryBlock ? (
        <section aria-label="Campus Telemetry and Schedule Clock" className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <Card
              title={chartTitleMap[metricTab]}
              subtitle={`Current term compared against prior baseline (${chartRange})`}
              action={
                <select
                  value={chartRange}
                  onChange={(e) => setChartRange(e.target.value as ChartRange)}
                  aria-label="Chart range"
                  className="theme-input h-9 rounded-[var(--radius-sm)] px-3 font-mono text-[12px]"
                >
                  <option value="7D">Last 7D</option>
                  <option value="30D">Last 30D</option>
                  <option value="90D">Last 90D</option>
                  <option value="12M">Last 12M</option>
                </select>
              }
            >
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {subKpis.map((tab) => {
                  const active = metricTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setMetricTab(tab.key)}
                      aria-pressed={active}
                      className={`rounded-[var(--radius-sm)] border p-3 text-left transition-colors ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                          : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] hover:border-[var(--accent)]'
                      }`}
                    >
                      <p className={`m-0 text-[12px] font-medium ${active ? 'text-white/90' : 'text-[var(--text-muted)]'}`}>
                        {tab.label}
                      </p>
                      <p className="m-0 mt-1 font-display text-[18px] font-bold tabular-nums">
                        {tab.value}
                      </p>
                      <p className={`m-0 mt-1 inline-flex items-center gap-1 font-mono text-[12px] ${active ? 'text-white/90' : 'text-[var(--success)]'}`}>
                        <TrendingUp className="h-3 w-3" aria-hidden="true" />
                        <span>{tab.delta}</span>
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="h-[220px] w-full pt-2">
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={chartSeries} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="overviewGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="var(--accent)" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="date"
                      stroke="var(--text-muted)"
                      tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="var(--text-muted)"
                      tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip content={<OverviewChartTooltip unit={chartUnit} />} />
                    <Area
                      type="monotone"
                      dataKey="previous"
                      name="Prior Period"
                      stroke="var(--text-muted)"
                      strokeWidth={1.5}
                      strokeDasharray="4 4"
                      fill="none"
                    />
                    <Area
                      type="monotone"
                      dataKey="current"
                      name={chartTitleMap[metricTab]}
                      stroke="var(--accent)"
                      strokeWidth={2.2}
                      fillOpacity={1}
                      fill="url(#overviewGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          <div className="xl:col-span-4">
            <Card
              title="Campus Activity Clock"
              subtitle="Check-in density by half-hour"
              action={
                <select
                  value={clockMode}
                  onChange={(e) => setClockMode(e.target.value as ClockMode)}
                  aria-label="Clock day mode"
                  className="theme-input h-9 rounded-[var(--radius-sm)] px-3 text-[12px]"
                >
                  <option value="Weekdays">Weekdays</option>
                  <option value="Weekends">Weekends</option>
                </select>
              }
              footer={
                <div className="flex w-full items-center justify-center gap-4 text-[12px] text-[var(--text-muted)]">
                  <span>Night</span>
                  <span className="text-[var(--accent)]">Daytime</span>
                  <span className="text-[var(--success)]">Evening</span>
                </div>
              }
            >
              <div className="relative mx-auto flex h-56 w-56 items-center justify-center">
                <svg viewBox="0 0 220 220" className="h-full w-full">
                  <circle
                    cx="110"
                    cy="110"
                    r="48"
                    fill="var(--surface-2)"
                    stroke="var(--border)"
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
                      ? 'var(--accent)'
                      : isDaytime
                        ? 'var(--accent)'
                        : isEvening
                          ? 'var(--success)'
                          : 'var(--border)';

                    return (
                      <line
                        key={idx}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={strokeColor}
                        strokeOpacity={isActiveSlot ? 1 : 0.78}
                        strokeWidth={isActiveSlot ? 4.2 : 3}
                        strokeLinecap="round"
                        onMouseEnter={() => setHoveredSlot(idx)}
                        onMouseLeave={() => setHoveredSlot(null)}
                        className="cursor-pointer transition-all duration-200"
                      />
                    );
                  })}
                </svg>

                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                    {hoveredSlot !== null ? 'Slot' : 'Peak'}
                  </span>
                  <span className="font-display text-[18px] font-bold text-[var(--text)] tabular-nums">
                    {formatSlotTime(activeClockSlot)}
                  </span>
                  <span className="font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
                    {activeClockHeadcount} active
                  </span>
                </div>
              </div>
            </Card>
          </div>
        </section>
      ) : null}

      {/* Trio Section: Pulse + Divisions + Academic Standing */}
      {showOperationsBlock || dashboardFocus === 'finance' ? (
        <section aria-label="Live Operations and Divisions" className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-12">
          <div className="xl:col-span-5">
            <Card
              title="Campus Pulse Live"
              subtitle="Real-time attendance and facility check-ins"
              action={
                <button
                  type="button"
                  onClick={() => onNavigate('attendance')}
                  className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-[12px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
                >
                  <span>Roll call</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              }
            >
              <p className="m-0 font-display text-[24px] font-bold text-[var(--success)] tabular-nums">
                {pulseBars[pulseBars.length - 1] ?? 92}% active
              </p>
              <div className="flex h-24 items-end gap-1 pt-2">
                {pulseBars.map((val, idx) => (
                  <div
                    key={idx}
                    style={{
                      height: `${val}%`,
                      backgroundColor:
                        idx >= pulseBars.length - 4 ? 'var(--accent)' : 'var(--surface-2)',
                    }}
                    className="flex-1 rounded-t-[4px] transition-[height] duration-300"
                  />
                ))}
              </div>
            </Card>
          </div>

          <div className="xl:col-span-4">
            <Card
              title="Top Divisions"
              subtitle="Enrolled course seats by faculty group"
              action={
                <button
                  type="button"
                  onClick={() => onNavigate('courses')}
                  className="text-[12px] font-medium text-[var(--accent)] hover:underline"
                >
                  All courses
                </button>
              }
            >
              <div className="flex flex-col gap-3">
                {DEPARTMENT_METRICS.map((dept) => {
                  const pct = Math.round((dept.enrolledSeats / maxDeptSeats) * 100);
                  return (
                    <div key={dept.department}>
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="font-medium text-[var(--text)]">{dept.department}</span>
                        <span className="font-mono text-[var(--text-muted)] tabular-nums">
                          {dept.enrolledSeats} seats
                        </span>
                      </div>
                      <div className="mt-1">
                        <AnimatedProgressBar
                          value={pct}
                          color="var(--accent)"
                          ariaLabel={`${dept.department} seat share`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          <div className="md:col-span-2 xl:col-span-3">
            <Card
              title="Academic Standing"
              subtitle="Term learner status"
              action={
                <button
                  type="button"
                  onClick={() => onNavigate('students')}
                  className="text-[12px] font-medium text-[var(--accent)] hover:underline"
                >
                  Roster
                </button>
              }
            >
              <div className="flex flex-col gap-3">
                {[
                  { label: 'Active', count: stats.activeCount, color: 'var(--success)' },
                  { label: 'Probation', count: stats.probationCount, color: 'var(--warning)' },
                  { label: 'Graduated', count: stats.graduatedCount, color: 'var(--accent)' },
                ].map((item) => {
                  const pct =
                    stats.totalStudents > 0
                      ? Math.round((item.count / stats.totalStudents) * 100)
                      : 0;
                  return (
                    <div key={item.label}>
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="text-[var(--text-muted)]">{item.label}</span>
                        <span className="font-mono font-semibold text-[var(--text)] tabular-nums">
                          {item.count} ({pct}%)
                        </span>
                      </div>
                      <div className="mt-1">
                        <AnimatedProgressBar
                          value={pct}
                          color={item.color}
                          ariaLabel={`${item.label} student percentage`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        </section>
      ) : null}

      {/* Top Student Mastery Table */}
      {showAcademicsBlock ? (
        <section aria-label="Top Student Mastery" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="m-0 text-[18px] font-semibold text-[var(--text)]">Top Student Mastery</h2>
              <p className="m-0 text-[14px] text-[var(--text-muted)]">
                Inspect learner records or print photo ID cards
              </p>
            </div>

            <select
              value={rosterSort}
              onChange={(e) => setRosterSort(e.target.value as RosterSortMode)}
              aria-label="Sort student snapshot"
              className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[12px] font-medium"
            >
              <option value="attendance">Sort: Attendance</option>
              <option value="gpa">Sort: Top GPA</option>
              <option value="participation">Sort: Engagement</option>
              <option value="senior">Sort: Upper Grade</option>
            </select>
          </div>

          <Table
            data={sortedRoster}
            columns={rosterColumns}
            getRowKey={(s) => s.id}
            onRowClick={(student) =>
              onSelectStudent ? onSelectStudent(student) : onNavigate('students')
            }
            mobileTitle={(s) => s.name}
            mobileBadge={(s) => (
              <span className="rounded-[var(--radius-sm)] bg-[var(--surface-2)] px-2 py-0.5 text-[12px] font-semibold text-[var(--accent)]">
                {s.status}
              </span>
            )}
          />
        </section>
      ) : null}

      {/* Campus Notices + Live Timetable */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-6">
          <Card
            title="Campus Notices"
            subtitle="Operational bulletins filtered by campus group"
            action={
              <button
                type="button"
                onClick={() => {
                  setEditingNotice(null);
                  setFormOpen(true);
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--accent)] px-3 text-[12px] font-semibold text-white hover:opacity-95"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Notice</span>
              </button>
            }
          >
            <div className="mb-2">
              <select
                value={audienceFilter}
                onChange={(e) => setAudienceFilter(e.target.value as NoticeAudience)}
                aria-label="Filter notices by audience"
                className="theme-input h-9 rounded-[var(--radius-sm)] px-3 text-[12px]"
              >
                {AUDIENCE_FILTERS.map((audience) => (
                  <option key={audience} value={audience}>
                    {audience === 'All' ? 'All Audiences' : audience}
                  </option>
                ))}
              </select>
            </div>

            {filteredNotices.length === 0 ? (
              <EmptyState
                title="No notices for this audience"
                message="Try selecting All Audiences or publish a new campus bulletin."
              />
            ) : (
              <div className="space-y-1.5">
                {filteredNotices.map((notice) => (
                  <article key={notice.id} className="ui-list-item px-2.5 py-2.5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="m-0 min-w-0 flex-1 text-[16px] font-semibold text-[var(--text)] wrap-anywhere">
                        {notice.title}
                      </h3>
                      <div className="flex shrink-0 items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${NOTICE_STATUS_CLASSES[notice.status]}`}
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
                    <p className="m-0 mt-1 text-[14px] text-[var(--text-muted)] wrap-anywhere">
                      {notice.summary}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-[12px] text-[var(--text-muted)]">
                      <span>{notice.postedBy}</span>
                      <span>·</span>
                      <span>{notice.timestamp}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{notice.location}</span>
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="xl:col-span-6">
          <Card
            title="Live Timetable"
            subtitle="Active and upcoming instructional blocks"
            action={
              <button
                type="button"
                onClick={() => onNavigate('timetable')}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--accent)] hover:underline"
              >
                <span>Full Schedule</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            }
          >
            <div className="space-y-1.5">
              {LIVE_TIMETABLE.map((session) => (
                <div
                  key={session.id}
                  className="ui-list-item flex flex-col gap-2 px-2.5 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="m-0 text-[14px] font-semibold text-[var(--text)] wrap-anywhere">
                        {session.courseTitle}
                      </p>
                      <span className="rounded-[var(--radius-sm)] bg-[var(--surface-2)] px-2 py-0.5 text-[12px] font-medium text-[var(--accent)]">
                        {session.status}
                      </span>
                    </div>
                    <p className="m-0 mt-1 text-[12px] text-[var(--text-muted)] wrap-anywhere">
                      {session.instructor} · {session.gradeLabel} · {session.room}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5 font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
                    <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{session.timeRange}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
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
    </PageLayout>
  );
}
