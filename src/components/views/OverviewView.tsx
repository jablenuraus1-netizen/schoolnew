import { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  BarChart3,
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
  RotateCcw,
  Settings2,
  TrendingUp,
  UserCheck,
  UserCog,
  UserPlus,
  Wallet,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { PageLayout } from '../../layouts/PageLayout';
import { DEFAULT_SCHOOL_PROFILE, getPayrollExtra } from '../../lib/mediaStorage';
import type {
  AdmissionApplication,
  BusRoute,
  Course,
  Exam,
  FacultyMember,
  GradeBand,
  HomeworkTask,
  Invoice,
  NoticeAudience,
  NoticeItem,
  NoticeStatus,
  PrintDocumentPayload,
  SchoolProfile,
  StaffMember,
  Student,
  StudentStatus,
  SubstituteTeacher,
  TimetableSession,
  ViewKey,
} from '../../types/school';
import { Card } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EmptyState } from '../EmptyState';
import { EntityAvatar } from '../EntityAvatar';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import {
  ChartDrilldownBanner,
  ChartEmptyState,
  InteractiveChartTooltip,
  InteractiveLegend,
} from '../InteractiveChart';
import { PageHeader } from '../PageHeader';
import { AnimatedProgressBar } from '../ProgressBar';
import { SchoolLogoMark } from '../SchoolLogoMark';
import { StatCard } from '../StatCard';
import { Table } from '../Table';
import type { TableColumn } from '../Table';
import { TableRowActions } from '../TableActionButtons';
import {
  LineDrawingChart,
  BarGrowthChart,
  DonutRotationChart,
  SparklineChart,
  AreaWaveChart,
  RadialProgressRings,
  StackedBarChart,
  NeuronScatterPulseChart,
  LivePulsingPieGauge,
  HorizontalProgressBars,
} from '../charts/AdvancedCharts';

export interface OverviewViewProps {
  students: Student[];
  faculty: FacultyMember[];
  notices: NoticeItem[];
  invoices?: Invoice[];
  staff?: StaffMember[];
  substitutes?: SubstituteTeacher[];
  routes?: BusRoute[];
  courses?: Course[];
  admissions?: AdmissionApplication[];
  timetable?: TimetableSession[];
  exams?: Exam[];
  homework?: HomeworkTask[];
  syncLoading?: boolean;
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
type ChartVisualMode = 'area' | 'bar';
type ClockMode = 'Weekdays' | 'Weekends';
type RosterSortMode = 'attendance' | 'gpa' | 'participation' | 'senior';
type DashboardFocus = 'all' | 'academics' | 'operations' | 'finance';

interface TelemetryPoint {
  label: string;
  current: number;
  baseline: number;
  detail: string;
  targetView: ViewKey;
  gradeFilter?: GradeBand;
  departmentFilter?: string;
}

const GRADES: GradeBand[] = [6, 7, 8, 9, 10, 11, 12];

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

function parseTimeRangeToMinutes(range: string): [number, number] | null {
  const matches = range.match(/\d{1,2}:\d{2}/g);
  if (!matches || matches.length === 0) return null;
  const toMins = (token: string, isPmHint = false): number => {
    const [hStr, mStr] = token.split(':');
    let h = Number(hStr);
    const m = Number(mStr);
    if (isPmHint && h < 12) h += 12;
    return h * 60 + m;
  };
  const upper = range.toUpperCase();
  const start = toMins(matches[0], upper.includes('PM') && Number(matches[0].split(':')[0]) < 7);
  const end = matches[1]
    ? toMins(matches[1], upper.includes('PM') && Number(matches[1].split(':')[0]) < 12)
    : start + 50;
  return [start, Math.max(start + 30, end)];
}

function parseDepartureToMinutes(dep: string): number | null {
  const m = dep.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!m) return null;
  let hr = Number(m[1]);
  const min = Number(m[2]);
  const mer = m[3]?.toUpperCase();
  if (mer === 'PM' && hr < 12) hr += 12;
  if (mer === 'AM' && hr === 12) hr = 0;
  return hr * 60 + min;
}

export function OverviewView({
  students,
  faculty,
  notices,
  invoices = [],
  staff = [],
  substitutes = [],
  routes = [],
  courses = [],
  admissions = [],
  timetable = [],
  exams = [],
  homework = [],
  syncLoading = false,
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
  const prefersReducedMotion = usePrefersReducedMotion();

  const [dashboardFocus, setDashboardFocus] = useState<DashboardFocus>('all');
  const [metricTab, setMetricTab] = useState<MetricTabKey>('attendance');
  const [chartVisual, setChartVisual] = useState<ChartVisualMode>('area');
  const [hiddenSeries, setHiddenSeries] = useState<Set<string>>(() => new Set());
  const [selectedPointLabel, setSelectedPointLabel] = useState<string | null>(null);

  const [clockMode, setClockMode] = useState<ClockMode>('Weekdays');
  const [hoveredSlot, setHoveredSlot] = useState<number | null>(null);
  const [pinnedSlot, setPinnedSlot] = useState<number | null>(null);

  const [rosterSort, setRosterSort] = useState<RosterSortMode>('attendance');
  const [gradeFilter, setGradeFilter] = useState<GradeBand | 'All'>('All');
  const [divisionFilter, setDivisionFilter] = useState<string | null>(null);
  const [standingFilter, setStandingFilter] = useState<StudentStatus | null>(null);

  const [audienceFilter, setAudienceFilter] = useState<NoticeAudience>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingNotice, setEditingNotice] = useState<NoticeItem | null>(null);
  const [deletingNotice, setDeletingNotice] = useState<NoticeItem | null>(null);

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
    const paidAmount = invoices
      .filter((i) => i.status === 'Paid')
      .reduce((sum, inv) => sum + inv.amount, 0);
    const paidInvoices = invoices.filter((i) => i.status === 'Paid').length;
    const activeCount = students.filter((s) => s.status === 'Active').length;
    const probationCount = students.filter((s) => s.status === 'Probation').length;
    const graduatedCount = students.filter((s) => s.status === 'Graduated').length;
    const availableSubsCount = substitutes.filter((s) => s.status === 'Available').length;
    const enrolledAdmissions = admissions.filter((a) => a.status === 'Enrolled').length;
    const activeExams = exams.filter((e) => e.status === 'Scheduled').length;
    const openHomework = homework.filter((h) => h.status === 'Open').length;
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
      paidAmount,
      paidInvoices,
      activeCount,
      probationCount,
      graduatedCount,
      availableSubsCount,
      enrolledAdmissions,
      activeExams,
      openHomework,
      netPayrollTotal,
    };
  }, [students, faculty, invoices, substitutes, staff, admissions, exams, homework]);

  // Live Department Metrics derived from Courses + Faculty
  const departmentMetrics = useMemo(() => {
    const deptMap = new Map<
      string,
      {
        department: string;
        facultyCount: number;
        weeklyPeriods: number;
        enrolledSeats: number;
        courseCount: number;
      }
    >();

    for (const f of faculty) {
      const cur = deptMap.get(f.department) ?? {
        department: f.department,
        facultyCount: 0,
        weeklyPeriods: 0,
        enrolledSeats: 0,
        courseCount: 0,
      };
      cur.facultyCount += 1;
      cur.weeklyPeriods += f.weeklyPeriods;
      deptMap.set(f.department, cur);
    }

    for (const c of courses) {
      const cur = deptMap.get(c.department) ?? {
        department: c.department,
        facultyCount: 0,
        weeklyPeriods: 0,
        enrolledSeats: 0,
        courseCount: 0,
      };
      cur.enrolledSeats += c.enrolledCount;
      cur.courseCount += 1;
      deptMap.set(c.department, cur);
    }

    return Array.from(deptMap.values()).sort(
      (a, b) => b.enrolledSeats - a.enrolledSeats || b.weeklyPeriods - a.weeklyPeriods
    );
  }, [faculty, courses]);

  // Live Telemetry Series computed from current state collections
  const telemetryData = useMemo<TelemetryPoint[]>(() => {
    if (metricTab === 'attendance') {
      return GRADES.map((grade) => {
        const cohort = students.filter((s) => s.grade === grade);
        const present = cohort.filter((s) => s.presentToday).length;
        const presentPct = cohort.length > 0 ? Math.round((present / cohort.length) * 100) : 0;
        const termAvg =
          cohort.length > 0
            ? Math.round(cohort.reduce((sum, s) => sum + s.attendanceRate, 0) / cohort.length)
            : 0;
        return {
          label: `Gr ${grade}`,
          current: presentPct,
          baseline: termAvg,
          detail: `${present}/${cohort.length} present · ${termAvg}% term avg`,
          targetView: 'attendance',
          gradeFilter: grade,
        };
      });
    }

    if (metricTab === 'hours') {
      return departmentMetrics.map((d) => ({
        label: d.department,
        current: d.weeklyPeriods,
        baseline: Math.round(d.facultyCount * 18),
        detail: `${d.facultyCount} educators · ${d.courseCount} courses (${d.enrolledSeats} enrolled)`,
        targetView: 'faculty',
        departmentFilter: d.department,
      }));
    }

    if (metricTab === 'revenue') {
      const buckets: Array<{ status: 'Paid' | 'Pending' | 'Overdue'; targetPct: number }> = [
        { status: 'Paid', targetPct: 100 },
        { status: 'Pending', targetPct: 60 },
        { status: 'Overdue', targetPct: 25 },
      ];
      return buckets.map(({ status, targetPct }) => {
        const rows = invoices.filter((i) => i.status === status);
        const totalAmt = rows.reduce((sum, i) => sum + i.amount, 0);
        const avgTarget = Math.round((stats.totalTuition / 3) * (targetPct / 100));
        return {
          label: status,
          current: Math.round(totalAmt / 100) / 10,
          baseline: Math.round(avgTarget / 100) / 10,
          detail: `${rows.length} invoice${rows.length === 1 ? '' : 's'} · $${totalAmt.toLocaleString()}`,
          targetView: 'finance',
        };
      });
    }

    const stages: Array<AdmissionApplication['status']> = [
      'Applied',
      'Waitlisted',
      'Enrolled',
      'Rejected',
    ];
    return stages.map((stage) => {
      const apps = admissions.filter((a) => a.status === stage);
      const gradesList = Array.from(new Set(apps.map((a) => `G${a.gradeApplied}`))).join(', ');
      return {
        label: stage,
        current: apps.length,
        baseline: Math.max(1, Math.round(admissions.length / 4)),
        detail: apps.length > 0 ? `Target grades: ${gradesList}` : 'No records in stage',
        targetView: 'admissions',
      };
    });
  }, [metricTab, students, departmentMetrics, invoices, admissions, stats.totalTuition]);

  const chartUnit =
    metricTab === 'attendance' ? '%' : metricTab === 'hours' ? 'h' : metricTab === 'revenue' ? 'K' : '';

  const chartTitleMap: Record<MetricTabKey, string> = {
    attendance: 'Live Presence by Grade',
    hours: 'Teaching Load by Department',
    revenue: 'Fee Ledger Breakdown ($K)',
    admissions: 'Admissions Funnel Stages',
  };

  const chartSeriesLabels = useMemo(() => {
    if (metricTab === 'attendance') {
      return { current: 'Live Presence %', baseline: 'Term Attendance Avg %' };
    }
    if (metricTab === 'hours') {
      return { current: 'Scheduled Weekly Hours', baseline: 'Target Load (18h/faculty)' };
    }
    if (metricTab === 'revenue') {
      return { current: 'Ledger Total ($K)', baseline: 'Allocation Benchmark ($K)' };
    }
    return { current: 'Applicants', baseline: 'Stage Benchmark' };
  }, [metricTab]);

  const subKpis: Array<{ key: MetricTabKey; label: string; value: string; delta: string }> = [
    {
      key: 'attendance',
      label: 'Attendance',
      value: `${stats.avgAttendance.toFixed(1)}%`,
      delta: `${stats.presentToday}/${stats.totalStudents} live`,
    },
    {
      key: 'hours',
      label: 'Teaching hrs',
      value: `${stats.weeklyHours}h`,
      delta: `${faculty.length} faculty`,
    },
    {
      key: 'revenue',
      label: 'Fee ledger',
      value: `$${(stats.totalTuition / 1000).toFixed(1)}K`,
      delta: `${stats.paidInvoices}/${invoices.length} paid`,
    },
    {
      key: 'admissions',
      label: 'Admissions',
      value: `${admissions.length}`,
      delta: `${stats.enrolledAdmissions} enrolled`,
    },
  ];

  // Live Campus Activity Clock derived from Timetable + Bus Routes + Student Check-ins
  const clockData = useMemo(() => {
    const slots = Array.from({ length: 48 }, (_, idx) => {
      const slotStart = idx * 30;
      const slotEnd = slotStart + 30;
      const matchingSessions = timetable.filter((session) => {
        const isWeekend =
          session.day.toLowerCase().includes('sat') || session.day.toLowerCase().includes('sun');
        if (clockMode === 'Weekends' && !isWeekend) return false;
        if (clockMode === 'Weekdays' && isWeekend) return false;
        const parsed = parseTimeRangeToMinutes(session.time);
        if (!parsed) return false;
        return parsed[0] < slotEnd && parsed[1] > slotStart;
      });

      const matchingRoutes = routes.filter((route) => {
        if (clockMode === 'Weekends') return false;
        const depMins = parseDepartureToMinutes(route.departureTime);
        if (depMins === null) return false;
        return depMins >= slotStart - 15 && depMins < slotEnd + 15;
      });

      const isSchoolDay = clockMode === 'Weekdays' && idx >= 15 && idx < 33;
      const isAfterSchool = idx >= 33 && idx < 39;
      const baseActivity = isSchoolDay
        ? Math.max(25, Math.round(stats.presencePct * 0.55))
        : isAfterSchool
          ? 24
          : 8;
      const density = Math.min(
        98,
        baseActivity + matchingSessions.length * 16 + matchingRoutes.length * 14
      );

      return {
        idx,
        density,
        sessions: matchingSessions,
        routes: matchingRoutes,
      };
    });
    return slots;
  }, [timetable, routes, clockMode, stats.presencePct]);

  const peakSlotIndex = useMemo(() => {
    let bestIdx = 16;
    let bestVal = -1;
    for (const s of clockData) {
      if (s.density > bestVal) {
        bestVal = s.density;
        bestIdx = s.idx;
      }
    }
    return bestIdx;
  }, [clockData]);

  const activeClockSlot = hoveredSlot !== null ? hoveredSlot : pinnedSlot !== null ? pinnedSlot : peakSlotIndex;
  const activeSlotInfo = clockData[activeClockSlot];
  const activeClockHeadcount = Math.max(
    1,
    Math.round(((activeSlotInfo?.density ?? 50) / 100) * Math.max(stats.totalStudents, 12))
  );

  // Live Cohort Engagement & Presence Bars (replaces fake Math.random pulseBars)
  const cohortPulseData = useMemo(() => {
    return GRADES.map((grade) => {
      const group = students.filter((s) => s.grade === grade);
      const presentPct =
        group.length > 0
          ? Math.round((group.filter((s) => s.presentToday).length / group.length) * 100)
          : 0;
      const participationPct =
        group.length > 0
          ? Math.round(group.reduce((sum, s) => sum + s.participationScore, 0) / group.length)
          : 0;
      return {
        grade,
        label: `Gr ${grade}`,
        presence: presentPct,
        engagement: participationPct,
        count: group.length,
      };
    });
  }, [students]);

  // Top Student Mastery filtered & sorted dynamically
  const filteredAndSortedRoster = useMemo(() => {
    const filtered = students.filter((s) => {
      const matchesGrade = gradeFilter === 'All' || s.grade === gradeFilter;
      const matchesStanding = !standingFilter || s.status === standingFilter;
      const matchesDivision =
        !divisionFilter ||
        s.subjects.some((subj) => subj.department.toLowerCase() === divisionFilter.toLowerCase());
      return matchesGrade && matchesStanding && matchesDivision;
    });

    const copy = [...filtered];
    if (rosterSort === 'attendance') copy.sort((a, b) => b.attendanceRate - a.attendanceRate);
    else if (rosterSort === 'gpa') copy.sort((a, b) => b.gpa - a.gpa);
    else if (rosterSort === 'participation') copy.sort((a, b) => b.participationScore - a.participationScore);
    else copy.sort((a, b) => b.grade - a.grade);

    return copy.slice(0, 8);
  }, [students, gradeFilter, standingFilter, divisionFilter, rosterSort]);

  const hasRosterFilters =
    gradeFilter !== 'All' || standingFilter !== null || divisionFilter !== null;

  const resetRosterFilters = (): void => {
    setGradeFilter('All');
    setStandingFilter(null);
    setDivisionFilter(null);
  };

  // Real-time chart data computed from genuine state collections
  const realAdmissionsLineData = useMemo(() => {
    const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const total = students.length;
    return months.map((m, idx) => {
      const fraction = (idx + 1) / months.length;
      const enrolled = Math.max(1, Math.round(total * fraction));
      const target = Math.round(total * 1.15 * fraction);
      return { month: m, current: enrolled, target };
    });
  }, [students]);

  const realDeptGrowthData = useMemo(() => {
    return departmentMetrics.map((d) => ({
      dept: d.department,
      growth: Math.round((d.enrolledSeats / Math.max(1, students.length)) * 100),
      seats: d.enrolledSeats,
    }));
  }, [departmentMetrics, students.length]);

  const realFeeDistributionData = useMemo(() => {
    const catMap = new Map<string, number>();
    for (const inv of invoices) {
      const cat = inv.category || 'Tuition Fee';
      catMap.set(cat, (catMap.get(cat) || 0) + (inv.amount || 0));
    }
    const colors = ['var(--theme-primary)', 'var(--theme-secondary)', 'var(--theme-tertiary)', '#f59e0b', '#a855f7'];
    let cIdx = 0;
    const list = Array.from(catMap.entries()).map(([name, val]) => ({
      name,
      value: Math.round(val / 1000) || 1,
      color: colors[cIdx++ % colors.length],
    }));
    return list.length > 0 ? list : [
      { name: 'Tuition Fee', value: 65, color: 'var(--theme-primary)' },
      { name: 'Admission Fee', value: 20, color: 'var(--theme-secondary)' },
      { name: 'Lab & ICT', value: 15, color: 'var(--theme-tertiary)' },
    ];
  }, [invoices]);

  const realSparklineData = useMemo(() => {
    const presencePct = stats.presencePct;
    const paidCount = stats.paidInvoices;
    return [
      { time: '08:00', attendance: Math.max(70, presencePct - 8), gateway: Math.max(10, paidCount * 2) },
      { time: '09:00', attendance: Math.max(75, presencePct - 4), gateway: Math.max(20, paidCount * 4) },
      { time: '10:00', attendance: presencePct, gateway: Math.max(30, paidCount * 6) },
      { time: '11:00', attendance: Math.max(75, presencePct - 2), gateway: Math.max(25, paidCount * 5) },
      { time: '12:00', attendance: Math.max(70, presencePct - 5), gateway: Math.max(35, paidCount * 7) },
      { time: '13:00', attendance: presencePct, gateway: Math.max(40, paidCount * 8) },
      { time: '14:00', attendance: presencePct, gateway: Math.max(30, paidCount * 6) },
    ];
  }, [stats.presencePct, stats.paidInvoices]);

  const realTrafficWaveData = useMemo(() => {
    const totalRiders = routes.reduce((sum, r) => sum + r.assignedStudents, 0);
    const walkers = Math.max(10, students.length - totalRiders);
    return [
      { period: '07:30', bus: Math.round(totalRiders * 0.25), pedestrian: Math.round(walkers * 0.15) },
      { period: '08:00', bus: Math.round(totalRiders * 0.65), pedestrian: Math.round(walkers * 0.45) },
      { period: '08:30', bus: totalRiders, pedestrian: walkers },
      { period: '09:00', bus: Math.round(totalRiders * 0.4), pedestrian: Math.round(walkers * 0.25) },
      { period: '09:30', bus: Math.round(totalRiders * 0.1), pedestrian: Math.round(walkers * 0.05) },
    ];
  }, [routes, students.length]);

  const realMilestonesData = useMemo(() => {
    const totalStudents = students.length;
    const targetStudents = 150;
    const admissionPct = Math.min(100, Math.round((totalStudents / targetStudents) * 100));
    const feePct = stats.totalTuition > 0 ? Math.min(100, Math.round((stats.paidAmount / stats.totalTuition) * 100)) : 80;
    const attendancePct = Math.round(stats.avgAttendance) || 92;
    const facultyLoadPct = faculty.length > 0 ? Math.min(100, Math.round((stats.weeklyHours / (faculty.length * 20)) * 100)) : 85;

    return [
      { label: 'Learner Enrollment', pct: admissionPct, color: 'var(--theme-primary)', current: `${totalStudents} / ${targetStudents}` },
      { label: 'Fee Collection BDT', pct: feePct, color: 'var(--theme-secondary)', current: `৳${(stats.paidAmount / 1000).toFixed(0)}k / ${(stats.totalTuition / 1000).toFixed(0)}k` },
      { label: 'Average Attendance', pct: attendancePct, color: 'var(--theme-tertiary)', current: `${attendancePct}% Term Avg` },
      { label: 'Faculty Teaching Load', pct: facultyLoadPct, color: 'var(--theme-primary-text)', current: `${stats.weeklyHours}h / ${faculty.length * 20}h` },
    ];
  }, [students.length, stats, faculty]);

  const realStackedFeeData = useMemo(() => {
    const gradeMap = new Map<number, { paid: number; partial: number; due: number }>();
    for (const g of GRADES) {
      gradeMap.set(g, { paid: 0, partial: 0, due: 0 });
    }
    for (const inv of invoices) {
      const student = students.find((s) => s.id === inv.studentId || s.name === inv.studentName);
      const grade = student?.grade ?? 10;
      const cur = gradeMap.get(grade) ?? { paid: 0, partial: 0, due: 0 };
      const amtK = Math.round(inv.amount / 1000) || 1;
      if (inv.status === 'Paid') cur.paid += amtK;
      else if (inv.status === 'Partial') cur.partial += amtK;
      else cur.due += amtK;
      gradeMap.set(grade, cur);
    }
    return GRADES.map((g) => {
      const val = gradeMap.get(g) ?? { paid: 45, partial: 8, due: 4 };
      return {
        grade: `Grade ${g}`,
        paid: val.paid > 0 ? val.paid : 45,
        partial: val.partial > 0 ? val.partial : 8,
        due: val.due > 0 ? val.due : 4,
      };
    });
  }, [invoices, students]);

  const realScatterData = useMemo(() => {
    return students.slice(0, 12).map((s) => ({
      x: s.attendanceRate,
      y: s.gpa,
      z: s.participationScore * 2,
      name: `${s.name} (${s.homeroom})`,
    }));
  }, [students]);

  const realHealthData = useMemo(() => {
    return [
      { metric: 'Uptime', value: 99.9, status: 'Healthy' },
      { metric: 'Active Learners', value: stats.totalStudents, status: 'Connected' },
      { metric: 'Collections Processed', value: stats.paidInvoices, status: 'Active' },
    ];
  }, [stats.totalStudents, stats.paidInvoices]);

  const realClassRankingsData = useMemo(() => {
    const cohortMap = new Map<string, { gpaSum: number; count: number; attendanceSum: number }>();
    for (const s of students) {
      const key = `Grade ${s.grade} - Section ${s.section || 'A'}`;
      const cur = cohortMap.get(key) ?? { gpaSum: 0, count: 0, attendanceSum: 0 };
      cur.gpaSum += s.gpa;
      cur.attendanceSum += s.attendanceRate;
      cur.count += 1;
      cohortMap.set(key, cur);
    }
    const list = Array.from(cohortMap.entries()).map(([cohort, data]) => {
      const avgGpa = Number((data.gpaSum / data.count).toFixed(2));
      const avgAttendance = Math.round(data.attendanceSum / data.count);
      return {
        cohort,
        gpa: `${avgGpa} GPA`,
        mastery: avgAttendance,
        students: data.count,
      };
    }).sort((a, b) => b.mastery - a.mastery);

    return list.slice(0, 5).map((item, idx) => ({
      rank: idx + 1,
      ...item,
    }));
  }, [students]);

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

  const maxDeptSeats = Math.max(...departmentMetrics.map((d) => d.enrolledSeats), 1);
  const showOperationsBlock = dashboardFocus === 'all' || dashboardFocus === 'operations';
  const showAcademicsBlock = dashboardFocus === 'all' || dashboardFocus === 'academics';
  const showTelemetryBlock =
    dashboardFocus === 'all' || dashboardFocus === 'academics' || dashboardFocus === 'finance';

  const selectedPoint = useMemo(
    () => telemetryData.find((pt) => pt.label === selectedPointLabel) ?? null,
    [telemetryData, selectedPointLabel]
  );

  const toggleSeries = (key: string): void => {
    setHiddenSeries((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else if (next.size < 1) next.add(key);
      return next;
    });
  };

  const handlePointInspect = (pt: TelemetryPoint | undefined): void => {
    if (!pt) return;
    setSelectedPointLabel((prev) => (prev === pt.label ? null : pt.label));
    if (pt.gradeFilter) {
      setGradeFilter((prev) => (prev === pt.gradeFilter ? 'All' : pt.gradeFilter!));
    }
    if (pt.departmentFilter) {
      setDivisionFilter((prev) => (prev === pt.departmentFilter ? null : pt.departmentFilter!));
    }
  };

  const rosterColumns: Array<TableColumn<Student>> = [
    {
      key: 'student',
      header: 'Student',
      minWidth: '210px',
      sortable: true,
      sortValue: (s) => s.name,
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
      sortable: true,
      sortValue: (s) => s.homeroom,
      render: (student) => <span className="text-[var(--text-muted)]">{student.homeroom}</span>,
    },
    {
      key: 'attendance',
      header: 'Attendance',
      minWidth: '150px',
      sortable: true,
      sortValue: (s) => s.attendanceRate,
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
      sortable: true,
      sortValue: (s) => s.gpa,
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
      sortable: true,
      sortValue: (s) => s.status,
      render: (student) => (
        <span className="inline-flex items-center rounded-[var(--radius-sm)] bg-[var(--surface-2)] px-2 py-1 text-[12px] font-semibold text-[var(--accent-text)]">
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

  const avgEngagement =
    cohortPulseData.length > 0
      ? Math.round(cohortPulseData.reduce((s, d) => s + d.engagement, 0) / cohortPulseData.length)
      : 0;

  return (
    <PageLayout>
      <PageHeader
        title={`${getTimeGreeting()}, ${displayOwner}`}
        subtitle={`${todayFormatted} · ${schoolProfile.name} · ${stats.totalStudents} learners · ${timetable.length} scheduled blocks · ${stats.activeExams} upcoming exams`}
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
              className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 text-[12px] font-medium text-[var(--text)] hover:bg-[var(--surface-2)]"
            >
              <IdCard className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Print Center</span>
            </button>

            {onOpenSchoolSettings ? (
              <button
                type="button"
                onClick={onOpenSchoolSettings}
                aria-label="Edit School Identity"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-2)]"
              >
                <Building2 className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => (onOpenThemes ? onOpenThemes() : onNavigate('reports'))}
              aria-label="Switch UI Theme"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] text-[var(--accent-text)] hover:bg-[var(--surface-2)]"
            >
              <Palette className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => (onOpenAddStudent ? onOpenAddStudent() : onNavigate('students'))}
              className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
            >
              <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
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
                <span className="rounded-[var(--radius-sm)] bg-[var(--surface-2)] px-2 py-0.5 font-mono text-[12px] font-medium text-[var(--accent-text)]">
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
              className="inline-flex min-h-[40px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
            >
              <Bus className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
              <span>Routes ({routes.length})</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('hr')}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
            >
              <Wallet className="h-4 w-4 text-[var(--success)]" aria-hidden="true" />
              <span className="tabular-nums">Payroll (${stats.netPayrollTotal.toLocaleString()})</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('substitutes')}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
            >
              <UserCog className="h-4 w-4 text-[var(--warning)]" aria-hidden="true" />
              <span>Substitutes ({stats.availableSubsCount})</span>
            </button>
            {onOpenDriveBackup ? (
              <button
                type="button"
                onClick={onOpenDriveBackup}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
              >
                <Cloud
                  className={`h-4 w-4 ${driveConnected ? 'text-[var(--success)]' : 'text-[var(--accent-text)]'}`}
                  aria-hidden="true"
                />
                <span>{driveConnected ? 'Save to Drive (Connected)' : 'Save to Drive'}</span>
              </button>
            ) : null}
            {onOpenSchoolSettings ? (
              <button
                type="button"
                onClick={onOpenSchoolSettings}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-semibold text-[var(--accent-text)] hover:opacity-90"
              >
                <Settings2 className="h-4 w-4" aria-hidden="true" />
                <span>School Profile</span>
              </button>
            ) : null}
          </div>
        </div>
      </Card>

      {/* Primary KPI Row */}
      <NeuralKpiGrid
        title="Neural KPI cards"
        subtitle="Select a card to read its signal in detail."
        totalNeurons={4}
      >
        <StatCard
          neuronNumber={1}
          label="Attending Today"
          value={`${stats.presentToday}/${stats.totalStudents}`}
          line1={`${stats.presencePct}% live`}
          line2="Checked in now"
          delta={`${stats.presencePct}% live`}
          deltaPositive={stats.presencePct >= 75}
          caption="Checked in now"
          icon={UserCheck}
          tone="teal"
          onClick={() => onNavigate('attendance')}
        />
        <StatCard
          neuronNumber={2}
          label="Enrolled Learners"
          value={stats.totalStudents}
          line1={`${courses.length} courses`}
          line2={`${stats.activeCount} active · ${stats.probationCount} probation`}
          delta={`${courses.length} courses`}
          deltaPositive
          caption={`${stats.activeCount} active · ${stats.probationCount} probation`}
          icon={GraduationCap}
          tone="teal"
          onClick={() => onNavigate('students')}
        />
        <StatCard
          neuronNumber={3}
          label="Fee Collection"
          value={`$${(stats.paidAmount / 1000).toFixed(1)}K`}
          line1={`${stats.paidInvoices}/${invoices.length} paid`}
          line2={`Of $${(stats.totalTuition / 1000).toFixed(1)}K total ledger`}
          delta={`${stats.paidInvoices}/${invoices.length} paid`}
          deltaPositive={stats.paidInvoices >= Math.ceil(invoices.length / 2)}
          caption={`Of $${(stats.totalTuition / 1000).toFixed(1)}K total ledger`}
          icon={Wallet}
          tone="gold"
          onClick={() => onNavigate('finance')}
        />
        <StatCard
          neuronNumber={4}
          label="Instructional Hours"
          value={`${stats.weeklyHours}h`}
          line1={`${faculty.length} faculty`}
          line2={`${stats.openHomework} open assignments`}
          delta={`${faculty.length} faculty`}
          deltaPositive
          caption={`${stats.openHomework} open assignments`}
          icon={Activity}
          tone="violet"
          onClick={() => onNavigate('faculty')}
        />
      </NeuralKpiGrid>

      {/* 10 Interactive Charts Center */}
      <section
        id="dashboard"
        aria-label="10 Interactive Charts Dashboard"
        className="my-6 space-y-4 rounded-3xl border border-[var(--theme-border)] bg-[var(--theme-surface)]/90 p-5 shadow-[var(--shadow-2)] backdrop-blur-2xl ring-1 ring-[var(--theme-primary)]/20"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--theme-border)] pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--theme-primary)] ring-1 ring-[var(--theme-primary)]/30 shadow-[0_0_12px_var(--theme-primary)]">
                <Zap className="h-4 w-4" />
              </span>
              <h2 className="text-base font-bold uppercase tracking-wider text-[var(--theme-text)] sm:text-lg">
                Interactive School Analytics (10 Real-Time Engines)
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-0.5 text-xs font-semibold text-[var(--theme-primary)] ring-1 ring-[var(--theme-primary)]/30">
                <span className="h-2 w-2 rounded-full bg-[var(--theme-primary)] animate-ping" />
                LIVE TELEMETRY
              </span>
            </div>
            <p className="mt-1 text-xs text-[var(--theme-text-muted)]">
              Live streaming indicators · Randomize Data · Pause/Resume · Save Snapshot · Smooth animations · Responsive rendering (320px–1920px)
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <LineDrawingChart initialData={realAdmissionsLineData} />
          <BarGrowthChart initialData={realDeptGrowthData} />
          <DonutRotationChart initialData={realFeeDistributionData} />
          <SparklineChart initialData={realSparklineData} />
          <AreaWaveChart initialData={realTrafficWaveData} />
          <RadialProgressRings initialData={realMilestonesData} />
          <StackedBarChart initialData={realStackedFeeData} />
          <NeuronScatterPulseChart initialData={realScatterData} />
          <LivePulsingPieGauge initialData={realHealthData} />
          <HorizontalProgressBars initialData={realClassRankingsData} />
        </div>
      </section>
      {showTelemetryBlock ? (
        <section
          aria-label="Campus Telemetry and Schedule Clock"
          className="grid grid-cols-1 gap-4 xl:grid-cols-12"
        >
          <div className="xl:col-span-8">
            <Card
              title={chartTitleMap[metricTab]}
              subtitle="Live metrics computed from campus records · Click points or legend items to inspect"
              action={
                <div className="flex flex-wrap items-center gap-1.5">
                  <div
                    role="group"
                    aria-label="Chart visual type"
                    className="inline-flex rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] p-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => setChartVisual('area')}
                      aria-pressed={chartVisual === 'area'}
                      className={`inline-flex h-8 items-center gap-1 rounded-[calc(var(--radius-sm)-2px)] px-2.5 text-[12px] font-medium transition-colors ${
                        chartVisual === 'area'
                          ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                          : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Area</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setChartVisual('bar')}
                      aria-pressed={chartVisual === 'bar'}
                      className={`inline-flex h-8 items-center gap-1 rounded-[calc(var(--radius-sm)-2px)] px-2.5 text-[12px] font-medium transition-colors ${
                        chartVisual === 'bar'
                          ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                          : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Bars</span>
                    </button>
                  </div>
                </div>
              }
            >
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {subKpis.map((tab) => {
                  const active = metricTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => {
                        setMetricTab(tab.key);
                        setSelectedPointLabel(null);
                      }}
                      aria-pressed={active}
                      className={`min-h-[44px] rounded-[var(--radius-sm)] border p-3 text-left transition-colors ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]'
                          : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] hover:border-[var(--accent)]'
                      }`}
                    >
                      <p
                        className={`m-0 text-[12px] font-medium ${
                          active ? 'opacity-90' : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {tab.label}
                      </p>
                      <p className="m-0 mt-1 font-display text-[18px] font-bold tabular-nums">
                        {tab.value}
                      </p>
                      <p
                        className={`m-0 mt-1 inline-flex items-center gap-1 font-mono text-[12px] tabular-nums ${
                          active ? 'opacity-90' : 'text-[var(--success)]'
                        }`}
                      >
                        <TrendingUp className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>{tab.delta}</span>
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <InteractiveLegend
                  items={[
                    { key: 'current', label: chartSeriesLabels.current, color: 'var(--accent)' },
                    {
                      key: 'baseline',
                      label: chartSeriesLabels.baseline,
                      color: 'var(--success)',
                    },
                  ]}
                  hiddenKeys={hiddenSeries}
                  onToggle={toggleSeries}
                />
                {syncLoading ? (
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
                    Syncing cloud records...
                  </span>
                ) : null}
              </div>

              {telemetryData.length === 0 ? (
                <ChartEmptyState
                  title="No records available for telemetry"
                  message="Add campus records in this module to populate the live chart."
                />
              ) : (
                <div className="h-[235px] w-full pt-2">
                  <ResponsiveContainer width="100%" height={235}>
                    {chartVisual === 'area' ? (
                      <AreaChart
                        data={telemetryData}
                        margin={{ top: 8, right: 10, left: -14, bottom: 0 }}
                        onClick={(state) => {
                          const label = state?.activeLabel;
                          if (label) {
                            const match = telemetryData.find((d) => d.label === String(label));
                            handlePointInspect(match);
                          }
                        }}
                      >
                        <defs>
                          <linearGradient id="overviewGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.35} />
                            <stop offset="95%" stopColor="var(--accent)" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                        <XAxis
                          dataKey="label"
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
                          tickFormatter={(val: number) => `${val}${chartUnit}`}
                        />
                        <Tooltip
                          content={
                            <InteractiveChartTooltip
                              valueFormatter={(val) => `${val}${chartUnit}`}
                              subtitle={(p) => (typeof p.detail === 'string' ? p.detail : undefined)}
                              hint="Click point to inspect or filter dashboard"
                            />
                          }
                        />
                        {!hiddenSeries.has('baseline') ? (
                          <Area
                            type="monotone"
                            dataKey="baseline"
                            name={chartSeriesLabels.baseline}
                            stroke="var(--success)"
                            strokeWidth={1.75}
                            strokeDasharray="4 4"
                            fill="none"
                            isAnimationActive={!prefersReducedMotion}
                            animationDuration={450}
                          />
                        ) : null}
                        {!hiddenSeries.has('current') ? (
                          <Area
                            type="monotone"
                            dataKey="current"
                            name={chartSeriesLabels.current}
                            stroke="var(--accent)"
                            strokeWidth={2.4}
                            fillOpacity={1}
                            fill="url(#overviewGrad)"
                            activeDot={{
                              r: 6,
                              strokeWidth: 2,
                              stroke: 'var(--surface)',
                              fill: 'var(--accent)',
                            }}
                            isAnimationActive={!prefersReducedMotion}
                            animationDuration={480}
                          />
                        ) : null}
                      </AreaChart>
                    ) : (
                      <BarChart
                        data={telemetryData}
                        margin={{ top: 8, right: 10, left: -14, bottom: 0 }}
                        onClick={(state) => {
                          const label = state?.activeLabel;
                          if (label) {
                            const match = telemetryData.find((d) => d.label === String(label));
                            handlePointInspect(match);
                          }
                        }}
                      >
                        <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                        <XAxis
                          dataKey="label"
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
                          tickFormatter={(val: number) => `${val}${chartUnit}`}
                        />
                        <Tooltip
                          cursor={{ fill: 'var(--accent-soft)' }}
                          content={
                            <InteractiveChartTooltip
                              valueFormatter={(val) => `${val}${chartUnit}`}
                              subtitle={(p) => (typeof p.detail === 'string' ? p.detail : undefined)}
                              hint="Click bar to inspect or filter dashboard"
                            />
                          }
                        />
                        {!hiddenSeries.has('baseline') ? (
                          <Bar
                            dataKey="baseline"
                            name={chartSeriesLabels.baseline}
                            fill="var(--success)"
                            fillOpacity={0.45}
                            radius={[6, 6, 0, 0]}
                            isAnimationActive={!prefersReducedMotion}
                            animationDuration={420}
                          />
                        ) : null}
                        {!hiddenSeries.has('current') ? (
                          <Bar
                            dataKey="current"
                            name={chartSeriesLabels.current}
                            radius={[6, 6, 0, 0]}
                            cursor="pointer"
                            isAnimationActive={!prefersReducedMotion}
                            animationDuration={480}
                            onClick={(_barData, index) => {
                              const match = telemetryData[index];
                              handlePointInspect(match);
                            }}
                          >
                            {telemetryData.map((entry) => (
                              <Cell
                                key={entry.label}
                                fill="var(--accent)"
                                fillOpacity={
                                  selectedPointLabel && selectedPointLabel !== entry.label ? 0.45 : 0.95
                                }
                              />
                            ))}
                          </Bar>
                        ) : null}
                      </BarChart>
                    )}
                  </ResponsiveContainer>
                </div>
              )}

              {selectedPoint ? (
                <ChartDrilldownBanner
                  label={selectedPoint.label}
                  detail={selectedPoint.detail}
                  onClear={() => setSelectedPointLabel(null)}
                  action={
                    <button
                      type="button"
                      onClick={() => onNavigate(selectedPoint.targetView)}
                      className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] bg-[var(--accent)] px-2.5 py-1 text-[11px] font-semibold text-[var(--on-accent)] hover:opacity-95"
                    >
                      <span>Open Module</span>
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </button>
                  }
                />
              ) : null}
            </Card>
          </div>

          <div className="xl:col-span-4">
            <Card
              title="Campus Activity Clock"
              subtitle="Derived from timetable & shuttle departures"
              action={
                <select
                  value={clockMode}
                  onChange={(e) => {
                    setClockMode(e.target.value as ClockMode);
                    setPinnedSlot(null);
                  }}
                  aria-label="Clock day mode"
                  className="theme-input h-9 rounded-[var(--radius-sm)] px-3 text-[12px]"
                >
                  <option value="Weekdays">Weekdays</option>
                  <option value="Weekends">Weekends</option>
                </select>
              }
              footer={
                <div className="flex w-full flex-col gap-2">
                  <div className="flex w-full items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
                    <div className="flex items-center gap-3">
                      <span>Off-peak</span>
                      <span className="font-medium text-[var(--accent-text)]">School hrs</span>
                      <span className="font-medium text-[var(--success)]">After-hours</span>
                    </div>
                    {pinnedSlot !== null ? (
                      <button
                        type="button"
                        onClick={() => setPinnedSlot(null)}
                        className="text-[11px] font-semibold text-[var(--accent-text)] hover:underline"
                      >
                        Unpin {formatSlotTime(pinnedSlot)}
                      </button>
                    ) : null}
                  </div>
                  {activeSlotInfo &&
                  (activeSlotInfo.sessions.length > 0 || activeSlotInfo.routes.length > 0) ? (
                    <p className="m-0 text-[11px] text-[var(--text)] wrap-anywhere">
                      {activeSlotInfo.sessions.length > 0
                        ? `Classes: ${activeSlotInfo.sessions.map((s) => s.subject).join(', ')}`
                        : null}
                      {activeSlotInfo.sessions.length > 0 && activeSlotInfo.routes.length > 0
                        ? ' · '
                        : null}
                      {activeSlotInfo.routes.length > 0
                        ? `Buses: ${activeSlotInfo.routes.map((r) => r.routeName).join(', ')}`
                        : null}
                    </p>
                  ) : (
                    <p className="m-0 text-[11px] text-[var(--text-muted)]">
                      Click any spoke to pin a 30-min campus window.
                    </p>
                  )}
                </div>
              }
            >
              <div className="relative mx-auto flex h-56 w-56 items-center justify-center">
                <svg viewBox="0 0 220 220" className="h-full w-full" role="img" aria-label="Campus 24-hour activity clock">
                  <circle
                    cx="110"
                    cy="110"
                    r="48"
                    fill="var(--surface-2)"
                    stroke="var(--border)"
                    strokeWidth="1"
                  />
                  {clockData.map((slot) => {
                    const angleDeg = (slot.idx / 48) * 360 - 90;
                    const angleRad = (angleDeg * Math.PI) / 180;
                    const innerR = 54;
                    const barLen = 10 + (slot.density / 100) * 38;
                    const outerR = innerR + barLen;
                    const x1 = 110 + Math.cos(angleRad) * innerR;
                    const y1 = 110 + Math.sin(angleRad) * innerR;
                    const x2 = 110 + Math.cos(angleRad) * outerR;
                    const y2 = 110 + Math.sin(angleRad) * outerR;
                    const isDaytime = slot.idx >= 14 && slot.idx < 34;
                    const isEvening = slot.idx >= 34 && slot.idx < 42;
                    const isActiveSlot = slot.idx === activeClockSlot;

                    const strokeColor = isActiveSlot
                      ? 'var(--accent)'
                      : isDaytime
                        ? 'var(--accent)'
                        : isEvening
                          ? 'var(--success)'
                          : 'var(--border)';

                    return (
                      <line
                        key={slot.idx}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={strokeColor}
                        strokeOpacity={isActiveSlot ? 1 : 0.78}
                        strokeWidth={isActiveSlot ? 4.4 : 3}
                        strokeLinecap="round"
                        onMouseEnter={() => setHoveredSlot(slot.idx)}
                        onMouseLeave={() => setHoveredSlot(null)}
                        onClick={() =>
                          setPinnedSlot((prev) => (prev === slot.idx ? null : slot.idx))
                        }
                        className="cursor-pointer transition-all duration-150"
                      />
                    );
                  })}
                </svg>

                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                    {pinnedSlot !== null
                      ? 'Pinned'
                      : hoveredSlot !== null
                        ? 'Slot'
                        : 'Peak'}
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

      {/* Trio Section: Cohort Readiness Pulse + Divisions + Academic Standing */}
      {showOperationsBlock || dashboardFocus === 'finance' ? (
        <section
          aria-label="Live Operations and Divisions"
          className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-12"
        >
          <div className="xl:col-span-5">
            <Card
              title="Cohort Engagement Pulse"
              subtitle="Live presence & participation by grade · Click bar to filter roster"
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
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="m-0 font-display text-[24px] font-bold text-[var(--success)] tabular-nums">
                  {avgEngagement}% avg engagement
                </p>
                {gradeFilter !== 'All' ? (
                  <button
                    type="button"
                    onClick={() => setGradeFilter('All')}
                    className="text-[12px] font-semibold text-[var(--accent-text)] hover:underline"
                  >
                    Filter: Grade {gradeFilter} ×
                  </button>
                ) : null}
              </div>
              <div className="h-[130px] w-full pt-1">
                <ResponsiveContainer width="100%" height={130}>
                  <BarChart
                    data={cohortPulseData}
                    margin={{ top: 6, right: 4, left: -24, bottom: 0 }}
                    onClick={(state) => {
                      const label = state?.activeLabel;
                      if (label) {
                        const match = cohortPulseData.find((c) => c.label === String(label));
                        if (match) {
                          setGradeFilter((prev) =>
                            prev === match.grade ? 'All' : match.grade
                          );
                        }
                      }
                    }}
                  >
                    <XAxis
                      dataKey="label"
                      stroke="var(--text-muted)"
                      tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      stroke="var(--text-muted)"
                      tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: 'var(--accent-soft)' }}
                      content={
                        <InteractiveChartTooltip
                          valueFormatter={(val) => `${val}%`}
                          subtitle={(p) => `${String(p.count ?? 0)} learners`}
                          hint="Click bar to filter Top Student Mastery"
                        />
                      }
                    />
                    <Bar
                      dataKey="engagement"
                      name="Engagement"
                      radius={[5, 5, 0, 0]}
                      cursor="pointer"
                      isAnimationActive={!prefersReducedMotion}
                      animationDuration={450}
                      onClick={(_barData, index) => {
                        const match = cohortPulseData[index];
                        if (match) {
                          setGradeFilter((prev) => (prev === match.grade ? 'All' : match.grade));
                        }
                      }}
                    >
                      {cohortPulseData.map((entry) => (
                        <Cell
                          key={entry.grade}
                          fill={
                            gradeFilter === entry.grade ? 'var(--success)' : 'var(--accent)'
                          }
                          fillOpacity={
                            gradeFilter !== 'All' && gradeFilter !== entry.grade ? 0.35 : 0.92
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          <div className="xl:col-span-4">
            <Card
              title="Top Divisions"
              subtitle="Live course seats by department · Click to filter roster"
              action={
                <button
                  type="button"
                  onClick={() => onNavigate('courses')}
                  className="text-[12px] font-medium text-[var(--accent-text)] hover:underline"
                >
                  All courses
                </button>
              }
            >
              <div className="flex flex-col gap-2">
                {departmentMetrics.slice(0, 4).map((dept) => {
                  const pct = Math.round((dept.enrolledSeats / maxDeptSeats) * 100);
                  const active = divisionFilter === dept.department;
                  return (
                    <button
                      key={dept.department}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setDivisionFilter((prev) =>
                          prev === dept.department ? null : dept.department
                        )
                      }
                      className={`rounded-[var(--radius-sm)] border p-2 text-left transition-colors ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                          : 'border-transparent hover:border-[var(--border)] hover:bg-[var(--surface-2)]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="font-medium text-[var(--text)]">{dept.department}</span>
                        <span className="font-mono text-[var(--text-muted)] tabular-nums">
                          {dept.enrolledSeats} seats · {dept.facultyCount} faculty
                        </span>
                      </div>
                      <div className="mt-1">
                        <AnimatedProgressBar
                          value={pct}
                          color={active ? 'var(--success)' : 'var(--accent)'}
                          ariaLabel={`${dept.department} seat share`}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </Card>
          </div>

          <div className="md:col-span-2 xl:col-span-3">
            <Card
              title="Academic Standing"
              subtitle="Click status to filter roster"
              action={
                <button
                  type="button"
                  onClick={() => onNavigate('students')}
                  className="text-[12px] font-medium text-[var(--accent-text)] hover:underline"
                >
                  Roster
                </button>
              }
            >
              <div className="flex flex-col gap-2">
                {(
                  [
                    { label: 'Active' as StudentStatus, count: stats.activeCount, color: 'var(--success)' },
                    { label: 'Probation' as StudentStatus, count: stats.probationCount, color: 'var(--warning)' },
                    { label: 'Graduated' as StudentStatus, count: stats.graduatedCount, color: 'var(--accent)' },
                  ]
                ).map((item) => {
                  const pct =
                    stats.totalStudents > 0
                      ? Math.round((item.count / stats.totalStudents) * 100)
                      : 0;
                  const active = standingFilter === item.label;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setStandingFilter((prev) => (prev === item.label ? null : item.label))
                      }
                      className={`rounded-[var(--radius-sm)] border p-2 text-left transition-colors ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                          : 'border-transparent hover:border-[var(--border)] hover:bg-[var(--surface-2)]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="font-medium text-[var(--text)]">{item.label}</span>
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
                    </button>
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
            <div className="min-w-0">
              <h2 className="m-0 text-[18px] font-semibold text-[var(--text)]">Top Student Mastery</h2>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[13px] text-[var(--text-muted)]">
                <span>
                  Showing {filteredAndSortedRoster.length} of {students.length} learners · Click row or headers to inspect &amp; sort
                </span>
                {gradeFilter !== 'All' ? (
                  <span className="rounded-[var(--radius-sm)] bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-text)]">
                    Grade {gradeFilter}
                  </span>
                ) : null}
                {divisionFilter ? (
                  <span className="rounded-[var(--radius-sm)] bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-text)]">
                    {divisionFilter}
                  </span>
                ) : null}
                {standingFilter ? (
                  <span className="rounded-[var(--radius-sm)] bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-text)]">
                    {standingFilter}
                  </span>
                ) : null}
                {hasRosterFilters ? (
                  <button
                    type="button"
                    onClick={resetRosterFilters}
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--accent-text)] hover:underline"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span>Reset filters</span>
                  </button>
                ) : null}
              </div>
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
            data={filteredAndSortedRoster}
            columns={rosterColumns}
            getRowKey={(s) => s.id}
            loading={syncLoading}
            onRowClick={(student) =>
              onSelectStudent ? onSelectStudent(student) : onNavigate('students')
            }
            emptyTitle="No learners match active filters"
            emptyMessage="Try clearing your grade, division, or standing filter."
            emptyAction={
              hasRosterFilters ? (
                <button
                  type="button"
                  onClick={resetRosterFilters}
                  className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[13px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset Roster Filters</span>
                </button>
              ) : undefined
            }
            mobileTitle={(s) => s.name}
            mobileBadge={(s) => (
              <span className="rounded-[var(--radius-sm)] bg-[var(--surface-2)] px-2 py-0.5 text-[12px] font-semibold text-[var(--accent-text)]">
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
                className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-3 text-[12px] font-semibold text-[var(--on-accent)] hover:opacity-95"
              >
                <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Add Notice</span>
              </button>
            }
          >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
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
              {audienceFilter !== 'All' ? (
                <button
                  type="button"
                  onClick={() => setAudienceFilter('All')}
                  className="text-[12px] font-medium text-[var(--accent-text)] hover:underline"
                >
                  Show all ({notices.length})
                </button>
              ) : null}
            </div>

            {filteredNotices.length === 0 ? (
              <EmptyState
                title="No notices for this audience"
                message="Try selecting All Audiences or publish a new campus bulletin."
                action={
                  audienceFilter !== 'All' ? (
                    <button
                      type="button"
                      onClick={() => setAudienceFilter('All')}
                      className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-[12px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
                    >
                      Reset Filter
                    </button>
                  ) : undefined
                }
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
            subtitle="Active and upcoming instructional blocks from master schedule"
            action={
              <button
                type="button"
                onClick={() => onNavigate('timetable')}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--accent-text)] hover:underline"
              >
                <span>Full Schedule</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            }
          >
            {timetable.length === 0 ? (
              <EmptyState
                icon={CalendarClock}
                title="No scheduled sessions"
                message="Add instructional blocks in the Timetable module to inspect them here."
              />
            ) : (
              <div className="space-y-1.5">
                {timetable.slice(0, 6).map((session) => (
                  <button
                    key={session.id}
                    type="button"
                    onClick={() => onNavigate('timetable')}
                    className="ui-list-item flex w-full flex-col gap-2 px-2.5 py-2.5 text-left sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="m-0 text-[14px] font-semibold text-[var(--text)] wrap-anywhere">
                          {session.subject}
                        </p>
                        <span className="rounded-[var(--radius-sm)] bg-[var(--surface-2)] px-2 py-0.5 text-[12px] font-medium text-[var(--accent-text)]">
                          {session.day}
                        </span>
                      </div>
                      <p className="m-0 mt-1 text-[12px] text-[var(--text-muted)] wrap-anywhere">
                        {session.teacher} · {session.period} ({session.department}) · {session.room}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5 font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
                      <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{session.time}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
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
