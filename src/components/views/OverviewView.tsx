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
import { useLanguage } from '../../context/LanguageContext';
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
import { NeuralKpiGrid, StatCard } from '../StatCard';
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

const EMPTY_NOTICE: NoticeFormValues = {
  title: '',
  summary: '',
  audience: 'All',
  status: 'Upcoming',
  postedBy: 'Principal Office',
  location: 'Academic Building B',
};

const AUDIENCE_FILTERS: NoticeAudience[] = ['All', 'Grades 6-8', 'Grades 9-12', 'Faculty'];

const NOTICE_STATUS_CLASSES: Record<NoticeStatus, string> = {
  Live: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  Upcoming: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 ring-1 ring-sky-500/30',
  Urgent: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-500/30',
};

function getDhakaHour(): number {
  try {
    const str = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Dhaka',
      hour: 'numeric',
      hour12: false,
    }).format(new Date());
    return Number(str) || new Date().getHours();
  } catch {
    return new Date().getHours();
  }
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
  const {
    isBangla,
    t,
    b,
    n,
    formatCurrency,
    formatPercent,
    formatGPA,
    formatGrade,
    formatSession,
    formatDhakaDate,
    formatBengaliCalendar,
    localizeValue,
  } = useLanguage();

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

  const noticeFields = useMemo<Array<FieldConfig<NoticeFormValues>>>(
    () => [
      {
        key: 'title',
        label: b('Notice Title', 'বিজ্ঞপ্তির শিরোনাম'),
        type: 'text',
        placeholder: b('e.g. Library Study Extension', 'যেমন: গ্রন্থাগার পাঠসময় বৃদ্ধি'),
      },
      {
        key: 'audience',
        label: b('Audience', 'উদ্দিষ্ট গোষ্ঠী'),
        type: 'select',
        options: ['All', 'Grades 6-8', 'Grades 9-12', 'Faculty'],
      },
      {
        key: 'status',
        label: b('Status', 'অবস্থা'),
        type: 'select',
        options: ['Live', 'Upcoming', 'Urgent'],
      },
      {
        key: 'postedBy',
        label: b('Posted By', 'প্রচারকারী দপ্তর'),
        type: 'text',
        placeholder: b('Principal Office', 'অধ্যক্ষের কার্যালয়'),
      },
      {
        key: 'location',
        label: b('Location', 'স্থান'),
        type: 'text',
        placeholder: b('e.g. Academic Building B', 'যেমন: একাডেমিক ভবন খ'),
      },
      {
        key: 'summary',
        label: b('Summary', 'সারসংক্ষেপ'),
        type: 'textarea',
        placeholder: b(
          'Concise details for students or faculty...',
          'শিক্ষার্থী বা শিক্ষকদের জন্য সংক্ষিপ্ত বিবরণ লিখুন...'
        ),
      },
    ],
    [b]
  );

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
      (a, bVal) => bVal.enrolledSeats - a.enrolledSeats || bVal.weeklyPeriods - a.weeklyPeriods
    );
  }, [faculty, courses]);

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
          label: b(`Gr ${grade}`, `${n(grade)}ম`),
          current: presentPct,
          baseline: termAvg,
          detail: b(
            `${present}/${cohort.length} present · ${termAvg}% term avg`,
            `${n(present)}/${n(cohort.length)} উপস্থিত · সাময়িক গড় ${formatPercent(termAvg)}`
          ),
          targetView: 'attendance',
          gradeFilter: grade,
        };
      });
    }

    if (metricTab === 'hours') {
      return departmentMetrics.map((d) => ({
        label: localizeValue(d.department),
        current: d.weeklyPeriods,
        baseline: Math.round(d.facultyCount * 18),
        detail: b(
          `${d.facultyCount} educators · ${d.courseCount} courses (${d.enrolledSeats} enrolled)`,
          `${n(d.facultyCount)} জন শিক্ষক · ${n(d.courseCount)}টি কোর্স (${n(d.enrolledSeats)} আসন)`
        ),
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
          label: localizeValue(status),
          current: Math.round(totalAmt / 100) / 10,
          baseline: Math.round(avgTarget / 100) / 10,
          detail: b(
            `${rows.length} invoice${rows.length === 1 ? '' : 's'} · ${formatCurrency(totalAmt)}`,
            `${n(rows.length)}টি রসিদ · ${formatCurrency(totalAmt)}`
          ),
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
      const gradesList = Array.from(new Set(apps.map((a) => formatGrade(a.gradeApplied)))).join(', ');
      return {
        label: localizeValue(stage),
        current: apps.length,
        baseline: Math.max(1, Math.round(admissions.length / 4)),
        detail:
          apps.length > 0
            ? `${b('Target grades', 'আবেদিত শ্রেণি')}: ${gradesList}`
            : b('No records in stage', 'এই ধাপে কোনো আবেদন নেই'),
        targetView: 'admissions',
      };
    });
  }, [
    metricTab,
    students,
    departmentMetrics,
    invoices,
    admissions,
    stats.totalTuition,
    b,
    n,
    formatPercent,
    formatCurrency,
    formatGrade,
    localizeValue,
  ]);

  const chartUnit =
    metricTab === 'attendance'
      ? '%'
      : metricTab === 'hours'
        ? b('h', 'ঘ')
        : metricTab === 'revenue'
          ? b('K', 'হাঃ')
          : '';

  const chartTitleMap: Record<MetricTabKey, string> = {
    attendance: b('Live Presence by Grade', 'শ্রেণিভিত্তিক সরাসরি উপস্থিতি'),
    hours: b('Teaching Load by Department', 'বিভাগভিত্তিক সাপ্তাহিক পাঠদান'),
    revenue: b('Fee Ledger Breakdown (BDT K)', 'বেতন ও ফি খতিয়ান (হাজার টাকা)'),
    admissions: b('Admissions Funnel Stages', 'ভর্তি আবেদন ধাপসমূহ'),
  };

  const chartSeriesLabels = useMemo(() => {
    if (metricTab === 'attendance') {
      return {
        current: b('Live Presence %', 'আজকের উপস্থিতি %'),
        baseline: b('Term Attendance Avg %', 'সাময়িক গড় উপস্থিতি %'),
      };
    }
    if (metricTab === 'hours') {
      return {
        current: b('Scheduled Weekly Hours', 'নির্ধারিত সাপ্তাহিক ঘণ্টা'),
        baseline: b('Target Load (18h/faculty)', 'লক্ষ্যমাত্রা (১৮ ঘণ্টা/শিক্ষক)'),
      };
    }
    if (metricTab === 'revenue') {
      return {
        current: b('Ledger Total (BDT K)', 'মোট খতিয়ান (হাজার ৳)'),
        baseline: b('Allocation Benchmark (BDT K)', 'নির্ধারিত লক্ষ্য (হাজার ৳)'),
      };
    }
    return {
      current: b('Applicants', 'আবেদনকারী'),
      baseline: b('Stage Benchmark', 'ধাপ ভিত্তিক লক্ষ্য'),
    };
  }, [metricTab, b]);

  const subKpis: Array<{ key: MetricTabKey; label: string; value: string; delta: string }> = [
    {
      key: 'attendance',
      label: b('Attendance', 'উপস্থিতি'),
      value: formatPercent(stats.avgAttendance, 1),
      delta: b(`${stats.presentToday}/${stats.totalStudents} live`, `${n(stats.presentToday)}/${n(stats.totalStudents)} সক্রিয়`),
    },
    {
      key: 'hours',
      label: b('Teaching hrs', 'পাঠদান ঘণ্টা'),
      value: `${n(stats.weeklyHours)}${b('h', ' ঘণ্টা')}`,
      delta: b(`${faculty.length} faculty`, `${n(faculty.length)} জন শিক্ষক`),
    },
    {
      key: 'revenue',
      label: b('Fee ledger', 'বেতন খতিয়ান'),
      value: formatCurrency(stats.totalTuition, { compact: true }),
      delta: b(`${stats.paidInvoices}/${invoices.length} paid`, `${n(stats.paidInvoices)}/${n(invoices.length)} পরিশোধিত`),
    },
    {
      key: 'admissions',
      label: b('Admissions', 'ভর্তি আবেদন'),
      value: n(admissions.length),
      delta: b(`${stats.enrolledAdmissions} enrolled`, `${n(stats.enrolledAdmissions)} জন ভর্তিকৃত`),
    },
  ];

  const clockData = useMemo(() => {
    const slots = Array.from({ length: 48 }, (_, idx) => {
      const slotStart = idx * 30;
      const slotEnd = slotStart + 30;
      const matchingSessions = timetable.filter((session) => {
        const isWeekend =
          session.day.toLowerCase().includes('fri') || session.day.toLowerCase().includes('sat');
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
        label: b(`Gr ${grade}`, `${n(grade)}ম`),
        presence: presentPct,
        engagement: participationPct,
        count: group.length,
      };
    });
  }, [students, b, n]);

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
    if (rosterSort === 'attendance') copy.sort((a, bVal) => bVal.attendanceRate - a.attendanceRate);
    else if (rosterSort === 'gpa') copy.sort((a, bVal) => bVal.gpa - a.gpa);
    else if (rosterSort === 'participation') copy.sort((a, bVal) => bVal.participationScore - a.participationScore);
    else copy.sort((a, bVal) => bVal.grade - a.grade);

    return copy.slice(0, 8);
  }, [students, gradeFilter, standingFilter, divisionFilter, rosterSort]);

  const hasRosterFilters =
    gradeFilter !== 'All' || standingFilter !== null || divisionFilter !== null;

  const resetRosterFilters = (): void => {
    setGradeFilter('All');
    setStandingFilter(null);
    setDivisionFilter(null);
  };

  const realAdmissionsLineData = useMemo(() => {
    const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const total = students.length;
    return months.map((m, idx) => {
      const fraction = (idx + 1) / months.length;
      const enrolled = Math.max(1, Math.round(total * fraction));
      const target = Math.round(total * 1.15 * fraction);
      return { month: localizeValue(m), current: enrolled, target };
    });
  }, [students, localizeValue]);

  const realDeptGrowthData = useMemo(() => {
    return departmentMetrics.map((d) => ({
      dept: localizeValue(d.department),
      growth: Math.round((d.enrolledSeats / Math.max(1, students.length)) * 100),
      seats: d.enrolledSeats,
    }));
  }, [departmentMetrics, students.length, localizeValue]);

  const realFeeDistributionData = useMemo(() => {
    const catMap = new Map<string, number>();
    for (const inv of invoices) {
      const cat = inv.category || 'Tuition Fee';
      catMap.set(cat, (catMap.get(cat) || 0) + (inv.amount || 0));
    }
    const colors = [
      'var(--theme-primary)',
      'var(--theme-secondary)',
      'var(--theme-tertiary)',
      '#f59e0b',
      '#a855f7',
    ];
    let cIdx = 0;
    const list = Array.from(catMap.entries()).map(([name, val]) => ({
      name: localizeValue(name),
      value: Math.round(val / 1000) || 1,
      color: colors[cIdx++ % colors.length],
    }));
    return list.length > 0
      ? list
      : [
          { name: localizeValue('Monthly Tuition Fee'), value: 65, color: 'var(--theme-primary)' },
          { name: b('Admission Fee', 'ভর্তি ফি'), value: 20, color: 'var(--theme-secondary)' },
          { name: b('Lab & ICT', 'ল্যাব ও আইসিটি'), value: 15, color: 'var(--theme-tertiary)' },
        ];
  }, [invoices, localizeValue, b]);

  const realSparklineData = useMemo(() => {
    const presencePct = stats.presencePct;
    const paidCount = stats.paidInvoices;
    return [
      { time: n('08:00'), attendance: Math.max(70, presencePct - 8), gateway: Math.max(10, paidCount * 2) },
      { time: n('09:00'), attendance: Math.max(75, presencePct - 4), gateway: Math.max(20, paidCount * 4) },
      { time: n('10:00'), attendance: presencePct, gateway: Math.max(30, paidCount * 6) },
      { time: n('11:00'), attendance: Math.max(75, presencePct - 2), gateway: Math.max(25, paidCount * 5) },
      { time: n('12:00'), attendance: Math.max(70, presencePct - 5), gateway: Math.max(35, paidCount * 7) },
      { time: n('13:00'), attendance: presencePct, gateway: Math.max(40, paidCount * 8) },
      { time: n('14:00'), attendance: presencePct, gateway: Math.max(30, paidCount * 6) },
    ];
  }, [stats.presencePct, stats.paidInvoices, n]);

  const realTrafficWaveData = useMemo(() => {
    const totalRiders = routes.reduce((sum, r) => sum + r.assignedStudents, 0);
    const walkers = Math.max(10, students.length - totalRiders);
    return [
      { period: n('07:30'), bus: Math.round(totalRiders * 0.25), pedestrian: Math.round(walkers * 0.15) },
      { period: n('08:00'), bus: Math.round(totalRiders * 0.65), pedestrian: Math.round(walkers * 0.45) },
      { period: n('08:30'), bus: totalRiders, pedestrian: walkers },
      { period: n('09:00'), bus: Math.round(totalRiders * 0.4), pedestrian: Math.round(walkers * 0.25) },
      { period: n('09:30'), bus: Math.round(totalRiders * 0.1), pedestrian: Math.round(walkers * 0.05) },
    ];
  }, [routes, students.length, n]);

  const realMilestonesData = useMemo(() => {
    const totalStudents = students.length;
    const targetStudents = 150;
    const admissionPct = Math.min(100, Math.round((totalStudents / targetStudents) * 100));
    const feePct =
      stats.totalTuition > 0
        ? Math.min(100, Math.round((stats.paidAmount / stats.totalTuition) * 100))
        : 80;
    const attendancePct = Math.round(stats.avgAttendance) || 92;
    const facultyLoadPct =
      faculty.length > 0
        ? Math.min(100, Math.round((stats.weeklyHours / (faculty.length * 20)) * 100))
        : 85;

    return [
      {
        label: b('Learner Enrollment', 'শিক্ষার্থী ভর্তি'),
        pct: admissionPct,
        color: 'var(--theme-primary)',
        current: `${n(totalStudents)} / ${n(targetStudents)}`,
      },
      {
        label: b('Fee Collection BDT', 'বেতন ও ফি আদায়'),
        pct: feePct,
        color: 'var(--theme-secondary)',
        current: `${formatCurrency(stats.paidAmount, { compact: true })} / ${formatCurrency(stats.totalTuition, { compact: true })}`,
      },
      {
        label: b('Average Attendance', 'গড় উপস্থিতি'),
        pct: attendancePct,
        color: 'var(--theme-tertiary)',
        current: `${formatPercent(attendancePct)} ${b('Term Avg', 'সাময়িক গড়')}`,
      },
      {
        label: b('Faculty Teaching Load', 'শিক্ষকদের পাঠদান ভার'),
        pct: facultyLoadPct,
        color: 'var(--theme-primary-text)',
        current: `${n(stats.weeklyHours)}${b('h', 'ঘ')} / ${n(faculty.length * 20)}${b('h', 'ঘ')}`,
      },
    ];
  }, [students.length, stats, faculty.length, b, n, formatCurrency, formatPercent]);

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
        grade: formatGrade(g),
        paid: val.paid > 0 ? val.paid : 45,
        partial: val.partial > 0 ? val.partial : 8,
        due: val.due > 0 ? val.due : 4,
      };
    });
  }, [invoices, students, formatGrade]);

  const realScatterData = useMemo(() => {
    return students.slice(0, 12).map((s) => ({
      x: s.attendanceRate,
      y: s.gpa,
      z: s.participationScore * 2,
      name: `${s.name} (${localizeValue(s.homeroom)})`,
    }));
  }, [students, localizeValue]);

  const realHealthData = useMemo(() => {
    return [
      { metric: b('Uptime', 'সক্রিয়তা'), value: 99.9, status: b('Healthy', 'সচল') },
      { metric: b('Active Learners', 'সক্রিয় শিক্ষার্থী'), value: stats.totalStudents, status: b('Connected', 'সংযুক্ত') },
      { metric: b('Collections Processed', 'সম্পন্ন রসিদ'), value: stats.paidInvoices, status: b('Active', 'চলমান') },
    ];
  }, [stats.totalStudents, stats.paidInvoices, b]);

  const realClassRankingsData = useMemo(() => {
    const cohortMap = new Map<string, { gpaSum: number; count: number; attendanceSum: number }>();
    for (const s of students) {
      const key = `${formatGrade(s.grade)} - ${b(`Section ${s.section || 'A'}`, `শাখা ${localizeValue(s.section || 'A')}`)}`;
      const cur = cohortMap.get(key) ?? { gpaSum: 0, count: 0, attendanceSum: 0 };
      cur.gpaSum += s.gpa;
      cur.attendanceSum += s.attendanceRate;
      cur.count += 1;
      cohortMap.set(key, cur);
    }
    const list = Array.from(cohortMap.entries())
      .map(([cohort, data]) => {
        const avgGpa = Number((data.gpaSum / data.count).toFixed(2));
        const avgAttendance = Math.round(data.attendanceSum / data.count);
        return {
          cohort,
          gpa: b(`${avgGpa} GPA`, `জিপিএ ${formatGPA(avgGpa)}`),
          mastery: avgAttendance,
          students: data.count,
        };
      })
      .sort((a, bVal) => bVal.mastery - a.mastery);

    return list.slice(0, 5).map((item, idx) => ({
      rank: idx + 1,
      ...item,
    }));
  }, [students, formatGrade, formatGPA, b, localizeValue]);

  const filteredNotices = useMemo(() => {
    if (audienceFilter === 'All') return notices;
    return notices.filter((item) => item.audience === audienceFilter || item.audience === 'All');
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

  const dhakaHour = getDhakaHour();
  const greeting =
    dhakaHour < 12
      ? t('overview.greetingMorning')
      : dhakaHour < 17
        ? t('overview.greetingAfternoon')
        : t('overview.greetingEvening');

  const displayOwner =
    userName && userName.trim().length > 0
      ? localizeValue(userName)
      : localizeValue('Dr. Mahbubur Rahman');

  const todayFormatted = isBangla
    ? `${formatDhakaDate(new Date(), { includeWeekday: true, includeYear: false })} (${formatBengaliCalendar()})`
    : formatDhakaDate(new Date(), { includeWeekday: true, includeYear: false });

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
      header: b('Student', 'শিক্ষার্থী'),
      minWidth: '210px',
      sortable: true,
      sortValue: (s) => s.name,
      render: (student) => (
        <div className="flex items-center gap-3">
          <EntityAvatar entityId={student.id} name={student.name} size="sm" />
          <div className="min-w-0">
            <p className="m-0 font-semibold text-[var(--text)] wrap-anywhere">{student.name}</p>
            <p className="m-0 font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
              {formatGrade(student.grade)} · {n(student.studentCode)}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'homeroom',
      header: b('Homeroom', 'শ্রেণিকক্ষ'),
      sortable: true,
      sortValue: (s) => s.homeroom,
      render: (student) => (
        <span className="text-[var(--text-muted)]">{localizeValue(student.homeroom)}</span>
      ),
    },
    {
      key: 'attendance',
      header: b('Attendance', 'উপস্থিতি'),
      minWidth: '150px',
      sortable: true,
      sortValue: (s) => s.attendanceRate,
      render: (student) => (
        <div className="flex items-center gap-2">
          <div className="w-24">
            <AnimatedProgressBar
              value={student.attendanceRate}
              color="var(--accent)"
              ariaLabel={`${student.name} ${b('attendance rate', 'উপস্থিতির হার')}`}
            />
          </div>
          <span className="font-mono text-[12px] font-semibold text-[var(--text)] tabular-nums">
            {formatPercent(student.attendanceRate)}
          </span>
        </div>
      ),
    },
    {
      key: 'gpa',
      header: b('GPA', 'জিপিএ'),
      align: 'right',
      sortable: true,
      sortValue: (s) => s.gpa,
      render: (student) => (
        <span className="font-mono font-semibold text-[var(--text)] tabular-nums">
          {formatGPA(student.gpa)}
        </span>
      ),
    },
    {
      key: 'status',
      header: b('Standing', 'অবস্থা'),
      align: 'right',
      sortable: true,
      sortValue: (s) => s.status,
      render: (student) => (
        <span className="inline-flex items-center rounded-[var(--radius-sm)] bg-[var(--surface-2)] px-2 py-1 text-[12px] font-semibold text-[var(--accent-text)]">
          {localizeValue(student.status)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: b('Actions', 'কার্যক্রম'),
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
                    departmentOrGrade: formatGrade(student.grade),
                    subtitle: localizeValue(student.homeroom),
                    validThru: 'Jun 2027',
                    secondaryLine: `${b('Guardian', 'অভিভাবক')}: ${student.guardianName}`,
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
        title={`${greeting}, ${displayOwner}`}
        subtitle={`${todayFormatted} · ${localizeValue(schoolProfile.name)} · ${n(stats.totalStudents)} ${b('learners', 'শিক্ষার্থী')} · ${n(timetable.length)} ${b('scheduled blocks', 'নির্ধারিত ক্লাস')} · ${n(stats.activeExams)} ${b('upcoming exams', 'আসন্ন পরীক্ষা')}`}
        actions={
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <select
              value={dashboardFocus}
              onChange={(e) => setDashboardFocus(e.target.value as DashboardFocus)}
              aria-label={b('Select dashboard module focus', 'ড্যাশবোর্ডের মূল অংশ নির্বাচন করুন')}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 flex-1 sm:flex-initial rounded-[var(--radius-sm)] px-3 text-base sm:text-[12px] font-medium"
            >
              <option value="all">{b('View: All Campus Modules', 'সবগুলো মডিউল দেখুন')}</option>
              <option value="academics">{b('Focus: Academics & Mastery', 'শিক্ষা ও দক্ষতা')}</option>
              <option value="operations">{b('Focus: Fleet, Staffing & Ops', 'যানবাহন, জনবল ও কার্যক্রম')}</option>
              <option value="finance">{b('Focus: Finance & Payroll', 'অর্থ ও বেতন-ভাতা')}</option>
            </select>

            <button
              type="button"
              onClick={() => onNavigate('documents')}
              className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 text-[12px] font-medium text-[var(--text)] hover:bg-[var(--surface-2)]"
            >
              <IdCard className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t('overview.printCenter')}</span>
            </button>

            {onOpenSchoolSettings ? (
              <button
                type="button"
                onClick={onOpenSchoolSettings}
                aria-label={b('Edit School Identity', 'প্রতিষ্ঠানের তথ্য সম্পাদনা')}
                className="inline-flex min-h-[48px] min-w-[48px] sm:h-10 sm:w-10 sm:min-h-0 sm:min-w-0 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-2)]"
              >
                <Building2 className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => (onOpenThemes ? onOpenThemes() : onNavigate('reports'))}
              aria-label={b('Switch UI Theme', 'থিম ও ভাষা পরিবর্তন')}
              className="inline-flex min-h-[48px] min-w-[48px] sm:h-10 sm:w-10 sm:min-h-0 sm:min-w-0 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] text-[var(--accent-text)] hover:bg-[var(--surface-2)]"
            >
              <Palette className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => (onOpenAddStudent ? onOpenAddStudent() : onNavigate('students'))}
              className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
            >
              <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t('overview.enroll')}</span>
            </button>
          </div>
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
                  {localizeValue(schoolProfile.name)}
                </h2>
                <span className="rounded-[var(--radius-sm)] bg-[var(--surface-2)] px-2 py-0.5 font-mono text-[12px] font-medium text-[var(--accent-text)]">
                  {formatSession(schoolProfile.academicYear)}
                </span>
                <span className="rounded-[var(--radius-sm)] bg-[var(--surface-2)] px-2 py-0.5 font-mono text-[12px] text-[var(--text-muted)]">
                  {n(schoolProfile.schoolCode)}
                </span>
              </div>
              <p className="m-0 mt-1 text-[14px] text-[var(--text-muted)] wrap-anywhere">
                {localizeValue(schoolProfile.tagline)} · {b('Head', 'প্রধান')}:{' '}
                {localizeValue(schoolProfile.principalName)}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-[12px] text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1.5 wrap-anywhere">
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{localizeValue(schoolProfile.address)}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono">
                  <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{n(schoolProfile.phone)}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('transport')}
              className="inline-flex min-h-[48px] sm:min-h-[40px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
            >
              <Bus className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
              <span>
                {b('Routes', 'পরিবহন রুট')} ({n(routes.length)})
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('hr')}
              className="inline-flex min-h-[48px] sm:min-h-[40px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
            >
              <Wallet className="h-4 w-4 text-[var(--success)]" aria-hidden="true" />
              <span className="tabular-nums">
                {b('Payroll', 'বেতন-ভাতা')} ({formatCurrency(stats.netPayrollTotal)})
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('substitutes')}
              className="inline-flex min-h-[48px] sm:min-h-[40px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
            >
              <UserCog className="h-4 w-4 text-[var(--warning)]" aria-hidden="true" />
              <span>
                {b('Substitutes', 'বদলি শিক্ষক')} ({n(stats.availableSubsCount)})
              </span>
            </button>
            {onOpenDriveBackup ? (
              <button
                type="button"
                onClick={onOpenDriveBackup}
                className="inline-flex min-h-[48px] sm:min-h-[40px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
              >
                <Cloud
                  className={`h-4 w-4 ${driveConnected ? 'text-[var(--success)]' : 'text-[var(--accent-text)]'}`}
                  aria-hidden="true"
                />
                <span>
                  {driveConnected
                    ? b('Save to Drive (Connected)', 'গুগল ড্রাইভ (সংযুক্ত)')
                    : b('Save to Drive', 'ড্রাইভে সংরক্ষণ')}
                </span>
              </button>
            ) : null}
            {onOpenSchoolSettings ? (
              <button
                type="button"
                onClick={onOpenSchoolSettings}
                className="inline-flex min-h-[48px] sm:min-h-[40px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-semibold text-[var(--accent-text)] hover:opacity-90"
              >
                <Settings2 className="h-4 w-4" aria-hidden="true" />
                <span>{t('overview.schoolProfile')}</span>
              </button>
            ) : null}
          </div>
        </div>
      </Card>

      {/* Primary KPI Row */}
      <NeuralKpiGrid
        title={t('neural.gridTitle')}
        subtitle={t('neural.gridSubtitle')}
        totalNeurons={4}
      >
        <StatCard
          neuronNumber={1}
          label={b('Attending Today', 'আজকের উপস্থিতি')}
          value={`${n(stats.presentToday)}/${n(stats.totalStudents)}`}
          line1={b(`${stats.presencePct}% live`, `${formatPercent(stats.presencePct)} সরাসরি`)}
          line2={b('Checked in now', 'এই মুহূর্তে উপস্থিত')}
          delta={b(`${stats.presencePct}% live`, `${formatPercent(stats.presencePct)} সক্রিয়`)}
          deltaPositive={stats.presencePct >= 75}
          caption={b('Checked in now', 'উপস্থিত')}
          icon={UserCheck}
          tone="teal"
          onClick={() => onNavigate('attendance')}
        />
        <StatCard
          neuronNumber={2}
          label={b('Enrolled Learners', 'ভর্তিকৃত শিক্ষার্থী')}
          value={stats.totalStudents}
          line1={b(`${courses.length} courses`, `${n(courses.length)}টি কোর্স`)}
          line2={b(
            `${stats.activeCount} active · ${stats.probationCount} probation`,
            `${n(stats.activeCount)} নিয়মিত · ${n(stats.probationCount)} শিক্ষানবিশ`
          )}
          delta={b(`${courses.length} courses`, `${n(courses.length)}টি কোর্স`)}
          deltaPositive
          caption={b(`${stats.activeCount} active`, `${n(stats.activeCount)} জন নিয়মিত`)}
          icon={GraduationCap}
          tone="teal"
          onClick={() => onNavigate('students')}
        />
        <StatCard
          neuronNumber={3}
          label={b('Fee Collection', 'বেতন ও ফি আদায়')}
          value={formatCurrency(stats.paidAmount, { compact: true })}
          line1={b(`${stats.paidInvoices}/${invoices.length} paid`, `${n(stats.paidInvoices)}/${n(invoices.length)} পরিশোধিত`)}
          line2={b(
            `Of ${formatCurrency(stats.totalTuition, { compact: true })} total ledger`,
            `মোট ${formatCurrency(stats.totalTuition, { compact: true })} খতিয়ানের মধ্যে`
          )}
          delta={b(`${stats.paidInvoices}/${invoices.length} paid`, `${n(stats.paidInvoices)}/${n(invoices.length)} পরিশোধিত`)}
          deltaPositive={stats.paidInvoices >= Math.ceil(invoices.length / 2)}
          caption={b('Total tuition ledger', 'মোট ফি খতিয়ান')}
          icon={Wallet}
          tone="gold"
          onClick={() => onNavigate('finance')}
        />
        <StatCard
          neuronNumber={4}
          label={b('Instructional Hours', 'পাঠদান ঘণ্টা')}
          value={`${n(stats.weeklyHours)}${b('h', ' ঘণ্টা')}`}
          line1={b(`${faculty.length} faculty`, `${n(faculty.length)} জন শিক্ষক`)}
          line2={b(`${stats.openHomework} open assignments`, `${n(stats.openHomework)}টি চলমান বাড়ির কাজ`)}
          delta={b(`${faculty.length} faculty`, `${n(faculty.length)} শিক্ষক`)}
          deltaPositive
          caption={b(`${stats.openHomework} open`, `${n(stats.openHomework)} চলমান`)}
          icon={Activity}
          tone="violet"
          onClick={() => onNavigate('faculty')}
        />
      </NeuralKpiGrid>

      {/* 10 Interactive Charts Center */}
      <section
        id="dashboard"
        aria-label={t('overview.interactiveAnalytics')}
        className="my-6 space-y-4 rounded-3xl border border-[var(--theme-border)] bg-[var(--theme-surface)]/90 p-3 sm:p-5 shadow-[var(--shadow-2)] backdrop-blur-2xl ring-1 ring-[var(--theme-primary)]/20"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--theme-border)] pb-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--theme-primary)] ring-1 ring-[var(--theme-primary)]/30 shadow-[0_0_12px_var(--theme-primary)]">
                <Zap className="h-4 w-4" />
              </span>
              <h2 className="text-sm sm:text-lg font-bold uppercase tracking-wider text-[var(--theme-text)]">
                {t('overview.interactiveAnalytics')}
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-0.5 text-xs font-semibold text-[var(--theme-primary)] ring-1 ring-[var(--theme-primary)]/30">
                <span className="h-2 w-2 rounded-full bg-[var(--theme-primary)] animate-ping" />
                {t('overview.liveTelemetry')}
              </span>
            </div>
            <p className="mt-1 text-xs text-[var(--theme-text-muted)]">
              {t('overview.interactiveSubtitle')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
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
          aria-label={b('Campus Telemetry and Schedule Clock', 'ক্যাম্পাস টেলিমেট্রি ও সময়সূচি ঘড়ি')}
          className="grid grid-cols-1 gap-4 xl:grid-cols-12"
        >
          <div className="xl:col-span-8">
            <Card
              title={chartTitleMap[metricTab]}
              subtitle={b(
                'Live metrics computed from campus records · Click points or legend items to inspect',
                'ক্যাম্পাস তথ্য থেকে সরাসরি সংকলিত পরিসংখ্যান · বিস্তারিত দেখতে বিন্দু বা সূচকে ক্লিক করুন'
              )}
              action={
                <div className="flex flex-wrap items-center gap-1.5">
                  <div
                    role="group"
                    aria-label={b('Chart visual type', 'চার্টের ধরন')}
                    className="inline-flex rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] p-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => setChartVisual('area')}
                      aria-pressed={chartVisual === 'area'}
                      className={`inline-flex min-h-[44px] sm:min-h-0 sm:h-8 items-center gap-1 rounded-[calc(var(--radius-sm)-2px)] px-3 text-[12px] font-medium transition-colors ${
                        chartVisual === 'area'
                          ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                          : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{b('Area', 'ক্ষেত্র')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setChartVisual('bar')}
                      aria-pressed={chartVisual === 'bar'}
                      className={`inline-flex min-h-[44px] sm:min-h-0 sm:h-8 items-center gap-1 rounded-[calc(var(--radius-sm)-2px)] px-3 text-[12px] font-medium transition-colors ${
                        chartVisual === 'bar'
                          ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                          : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{b('Bars', 'স্তম্ভ')}</span>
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
                      className={`min-h-[48px] rounded-[var(--radius-sm)] border p-3 text-left transition-colors ${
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
                    {b('Syncing cloud records...', 'তথ্য সিঙ্ক হচ্ছে...')}
                  </span>
                ) : null}
              </div>

              {telemetryData.length === 0 ? (
                <ChartEmptyState
                  title={b('No records available for telemetry', 'পরিসংখ্যানের জন্য কোনো তথ্য নেই')}
                  message={b(
                    'Add campus records in this module to populate the live chart.',
                    'চার্ট সক্রিয় করতে এই মডিউলে তথ্য যুক্ত করুন।'
                  )}
                />
              ) : (
                <div className="h-[235px] min-w-0 w-full pt-2">
                  <ResponsiveContainer width="100%" height={235}>
                    {chartVisual === 'area' ? (
                      <AreaChart
                        data={telemetryData}
                        margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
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
                          tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          width={44}
                          stroke="var(--text-muted)"
                          tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(val: number) => `${n(val)}${chartUnit}`}
                        />
                        <Tooltip
                          content={
                            <InteractiveChartTooltip
                              valueFormatter={(val) => `${n(val)}${chartUnit}`}
                              subtitle={(p) => (typeof p.detail === 'string' ? p.detail : undefined)}
                              hint={b('Click point to inspect or filter dashboard', 'বিস্তারিত দেখতে ক্লিক করুন')}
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
                        margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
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
                          tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          width={44}
                          stroke="var(--text-muted)"
                          tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(val: number) => `${n(val)}${chartUnit}`}
                        />
                        <Tooltip
                          cursor={{ fill: 'var(--accent-soft)' }}
                          content={
                            <InteractiveChartTooltip
                              valueFormatter={(val) => `${n(val)}${chartUnit}`}
                              subtitle={(p) => (typeof p.detail === 'string' ? p.detail : undefined)}
                              hint={b('Click bar to inspect or filter dashboard', 'বিস্তারিত দেখতে ক্লিক করুন')}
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
                      className="inline-flex min-h-[40px] items-center gap-1 rounded-[var(--radius-sm)] bg-[var(--accent)] px-3 py-1 text-[11px] font-semibold text-[var(--on-accent)] hover:opacity-95"
                    >
                      <span>{b('Open Module', 'মডিউল খুলুন')}</span>
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </button>
                  }
                />
              ) : null}
            </Card>
          </div>

          <div className="xl:col-span-4">
            <Card
              title={b('Campus Activity Clock', 'ক্যাম্পাস কার্যক্রম ঘড়ি')}
              subtitle={b(
                'Derived from timetable & shuttle departures',
                'ক্লাস রুটিন ও বাস ছাড়ার সময় অনুযায়ী'
              )}
              action={
                <select
                  value={clockMode}
                  onChange={(e) => {
                    setClockMode(e.target.value as ClockMode);
                    setPinnedSlot(null);
                  }}
                  aria-label={b('Clock day mode', 'দিনের ধরন')}
                  className="theme-input min-h-[44px] sm:h-9 sm:min-h-0 rounded-[var(--radius-sm)] px-3 text-base sm:text-[12px]"
                >
                  <option value="Weekdays">{b('Weekdays', 'কার্যদিবস')}</option>
                  <option value="Weekends">{b('Weekends', 'সাপ্তাহিক ছুটি')}</option>
                </select>
              }
              footer={
                <div className="flex w-full flex-col gap-2">
                  <div className="flex w-full flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
                    <div className="flex flex-wrap items-center gap-3">
                      <span>{b('Off-peak', 'অফ-পিক')}</span>
                      <span className="font-medium text-[var(--accent-text)]">
                        {b('School hrs', 'বিদ্যালয় সময়')}
                      </span>
                      <span className="font-medium text-[var(--success)]">
                        {b('After-hours', 'অতিরিক্ত সময়')}
                      </span>
                    </div>
                    {pinnedSlot !== null ? (
                      <button
                        type="button"
                        onClick={() => setPinnedSlot(null)}
                        className="min-h-[36px] text-[11px] font-semibold text-[var(--accent-text)] hover:underline"
                      >
                        {b('Unpin', 'আনপিন')} {n(formatSlotTime(pinnedSlot))}
                      </button>
                    ) : null}
                  </div>
                  {activeSlotInfo &&
                  (activeSlotInfo.sessions.length > 0 || activeSlotInfo.routes.length > 0) ? (
                    <p className="m-0 text-[11px] text-[var(--text)] wrap-anywhere">
                      {activeSlotInfo.sessions.length > 0
                        ? `${b('Classes', 'ক্লাস')}: ${activeSlotInfo.sessions.map((s) => localizeValue(s.subject)).join(', ')}`
                        : null}
                      {activeSlotInfo.sessions.length > 0 && activeSlotInfo.routes.length > 0
                        ? ' · '
                        : null}
                      {activeSlotInfo.routes.length > 0
                        ? `${b('Buses', 'বাস')}: ${activeSlotInfo.routes.map((r) => localizeValue(r.routeName)).join(', ')}`
                        : null}
                    </p>
                  ) : (
                    <p className="m-0 text-[11px] text-[var(--text-muted)]">
                      {b(
                        'Click any spoke to pin a 30-min campus window.',
                        'যেকোনো সময়রেখায় ক্লিক করে ৩০ মিনিটের স্লট দেখুন।'
                      )}
                    </p>
                  )}
                </div>
              }
            >
              <div className="relative mx-auto flex h-56 w-56 max-w-full items-center justify-center">
                <svg
                  viewBox="0 0 220 220"
                  className="h-full w-full"
                  role="img"
                  aria-label={b('Campus 24-hour activity clock', 'ক্যাম্পাস ২৪ ঘণ্টার কার্যক্রম ঘড়ি')}
                >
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
                      ? b('Pinned', 'নির্বাচিত')
                      : hoveredSlot !== null
                        ? b('Slot', 'সময়')
                        : b('Peak', 'ব্যস্ততম')}
                  </span>
                  <span className="font-display text-[18px] font-bold text-[var(--text)] tabular-nums">
                    {n(formatSlotTime(activeClockSlot))}
                  </span>
                  <span className="font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
                    {n(activeClockHeadcount)} {b('active', 'সক্রিয়')}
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
          aria-label={b('Live Operations and Divisions', 'চলমান কার্যক্রম ও বিভাগসমূহ')}
          className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-12"
        >
          <div className="xl:col-span-5">
            <Card
              title={b('Cohort Engagement Pulse', 'শ্রেণিভিত্তিক অংশগ্রহণ প্রবাহ')}
              subtitle={b(
                'Live presence & participation by grade · Click bar to filter roster',
                'শ্রেণি অনুযায়ী উপস্থিতি ও অংশগ্রহণ · তালিকা ছাঁকতে স্তম্ভে ক্লিক করুন'
              )}
              action={
                <button
                  type="button"
                  onClick={() => onNavigate('attendance')}
                  className="inline-flex min-h-[44px] sm:min-h-[34px] items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-[12px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
                >
                  <span>{b('Roll call', 'হাজিরা')}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              }
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="m-0 font-display text-[24px] font-bold text-[var(--success)] tabular-nums">
                  {formatPercent(avgEngagement)} {b('avg engagement', 'গড় অংশগ্রহণ')}
                </p>
                {gradeFilter !== 'All' ? (
                  <button
                    type="button"
                    onClick={() => setGradeFilter('All')}
                    className="min-h-[36px] text-[12px] font-semibold text-[var(--accent-text)] hover:underline"
                  >
                    {b('Filter', 'ফিল্টার')}: {formatGrade(gradeFilter)} ×
                  </button>
                ) : null}
              </div>
              <div className="h-[140px] min-w-0 w-full pt-1">
                <ResponsiveContainer width="100%" height={140}>
                  <BarChart
                    data={cohortPulseData}
                    margin={{ top: 6, right: 4, left: 0, bottom: 0 }}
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
                      width={34}
                      domain={[0, 100]}
                      stroke="var(--text-muted)"
                      tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v: number) => n(v)}
                    />
                    <Tooltip
                      cursor={{ fill: 'var(--accent-soft)' }}
                      content={
                        <InteractiveChartTooltip
                          valueFormatter={(val) => formatPercent(Number(val))}
                          subtitle={(p) => `${n(String(p.count ?? 0))} ${b('learners', 'জন শিক্ষার্থী')}`}
                          hint={b('Click bar to filter Top Student Mastery', 'তালিকা ছাঁকতে ক্লিক করুন')}
                        />
                      }
                    />
                    <Bar
                      dataKey="engagement"
                      name={b('Engagement', 'অংশগ্রহণ')}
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
              title={b('Top Divisions', 'শীর্ষ বিভাগসমূহ')}
              subtitle={b(
                'Live course seats by department · Click to filter roster',
                'বিভাগভিত্তিক কোর্স ও আসন সংখ্যা · তালিকা ছাঁকতে ক্লিক করুন'
              )}
              action={
                <button
                  type="button"
                  onClick={() => onNavigate('courses')}
                  className="min-h-[40px] text-[12px] font-medium text-[var(--accent-text)] hover:underline"
                >
                  {b('All courses', 'সকল কোর্স')}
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
                      className={`min-h-[48px] rounded-[var(--radius-sm)] border p-2.5 text-left transition-colors ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                          : 'border-transparent hover:border-[var(--border)] hover:bg-[var(--surface-2)]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="font-medium text-[var(--text)]">
                          {localizeValue(dept.department)}
                        </span>
                        <span className="font-mono text-[var(--text-muted)] tabular-nums">
                          {n(dept.enrolledSeats)} {b('seats', 'আসন')} · {n(dept.facultyCount)} {b('faculty', 'শিক্ষক')}
                        </span>
                      </div>
                      <div className="mt-1">
                        <AnimatedProgressBar
                          value={pct}
                          color={active ? 'var(--success)' : 'var(--accent)'}
                          ariaLabel={`${localizeValue(dept.department)} ${b('seat share', 'আসনের অনুপাত')}`}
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
              title={b('Academic Standing', 'শিক্ষার্থীদের একাডেমিক অবস্থা')}
              subtitle={b('Click status to filter roster', 'তালিকা ছাঁকতে অবস্থার উপর ক্লিক করুন')}
              action={
                <button
                  type="button"
                  onClick={() => onNavigate('students')}
                  className="min-h-[40px] text-[12px] font-medium text-[var(--accent-text)] hover:underline"
                >
                  {b('Roster', 'তালিকা')}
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
                      className={`min-h-[48px] rounded-[var(--radius-sm)] border p-2.5 text-left transition-colors ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                          : 'border-transparent hover:border-[var(--border)] hover:bg-[var(--surface-2)]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="font-medium text-[var(--text)]">
                          {localizeValue(item.label)}
                        </span>
                        <span className="font-mono font-semibold text-[var(--text)] tabular-nums">
                          {n(item.count)} ({formatPercent(pct)})
                        </span>
                      </div>
                      <div className="mt-1">
                        <AnimatedProgressBar
                          value={pct}
                          color={item.color}
                          ariaLabel={`${localizeValue(item.label)} ${b('student percentage', 'শিক্ষার্থীর হার')}`}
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
        <section aria-label={b('Top Student Mastery', 'শীর্ষ শিক্ষার্থীদের পারদর্শিতা')} className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <h2 className="m-0 text-[18px] font-semibold text-[var(--text)]">
                {b('Top Student Mastery', 'শীর্ষ শিক্ষার্থীদের কৃতিত্ব')}
              </h2>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[13px] text-[var(--text-muted)]">
                <span>
                  {b(
                    `Showing ${filteredAndSortedRoster.length} of ${students.length} learners · Click row or headers to inspect & sort`,
                    `${n(students.length)} জনের মধ্যে ${n(filteredAndSortedRoster.length)} জন প্রদর্শিত · বিস্তারিত দেখতে সারিতে ক্লিক করুন`
                  )}
                </span>
                {gradeFilter !== 'All' ? (
                  <span className="rounded-[var(--radius-sm)] bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-text)]">
                    {formatGrade(gradeFilter)}
                  </span>
                ) : null}
                {divisionFilter ? (
                  <span className="rounded-[var(--radius-sm)] bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-text)]">
                    {localizeValue(divisionFilter)}
                  </span>
                ) : null}
                {standingFilter ? (
                  <span className="rounded-[var(--radius-sm)] bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-text)]">
                    {localizeValue(standingFilter)}
                  </span>
                ) : null}
                {hasRosterFilters ? (
                  <button
                    type="button"
                    onClick={resetRosterFilters}
                    className="inline-flex min-h-[36px] items-center gap-1 text-[12px] font-semibold text-[var(--accent-text)] hover:underline"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span>{b('Reset filters', 'ফিল্টার মুছুন')}</span>
                  </button>
                ) : null}
              </div>
            </div>

            <select
              value={rosterSort}
              onChange={(e) => setRosterSort(e.target.value as RosterSortMode)}
              aria-label={b('Sort student snapshot', 'শিক্ষার্থী তালিকা সাজান')}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full sm:w-auto rounded-[var(--radius-sm)] px-3 text-base sm:text-[12px] font-medium"
            >
              <option value="attendance">{b('Sort: Attendance', 'ক্রম: উপস্থিতির হার')}</option>
              <option value="gpa">{b('Sort: Top GPA', 'ক্রম: সর্বোচ্চ জিপিএ')}</option>
              <option value="participation">{b('Sort: Engagement', 'ক্রম: শ্রেণিকক্ষ অংশগ্রহণ')}</option>
              <option value="senior">{b('Sort: Upper Grade', 'ক্রম: উচ্চতর শ্রেণি')}</option>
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
            emptyTitle={b('No learners match active filters', 'কোনো শিক্ষার্থী পাওয়া যায়নি')}
            emptyMessage={b(
              'Try clearing your grade, division, or standing filter.',
              'শ্রেণি, বিভাগ বা অবস্থার ফিল্টার পরিবর্তন করে চেষ্টা করুন।'
            )}
            emptyAction={
              hasRosterFilters ? (
                <button
                  type="button"
                  onClick={resetRosterFilters}
                  className="inline-flex min-h-[48px] sm:min-h-[38px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[13px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{b('Reset Roster Filters', 'তালিকার ফিল্টার মুছুন')}</span>
                </button>
              ) : undefined
            }
            mobileTitle={(s) => s.name}
            mobileBadge={(s) => (
              <span className="rounded-[var(--radius-sm)] bg-[var(--surface-2)] px-2 py-0.5 text-[12px] font-semibold text-[var(--accent-text)]">
                {localizeValue(s.status)}
              </span>
            )}
          />
        </section>
      ) : null}

      {/* Campus Notices + Live Timetable */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-6">
          <Card
            title={b('Campus Notices', 'ক্যাম্পাস বিজ্ঞপ্তি')}
            subtitle={b(
              'Operational bulletins filtered by campus group',
              'বিভাগ ও শ্রেণিভিত্তিক চলমান বিজ্ঞপ্তিসমূহ'
            )}
            action={
              <button
                type="button"
                onClick={() => {
                  setEditingNotice(null);
                  setFormOpen(true);
                }}
                className="inline-flex min-h-[44px] sm:h-9 sm:min-h-0 items-center gap-1.5 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-3 text-[12px] font-semibold text-[var(--on-accent)] hover:opacity-95"
              >
                <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{b('Add Notice', 'নতুন বিজ্ঞপ্তি')}</span>
              </button>
            }
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <select
                value={audienceFilter}
                onChange={(e) => setAudienceFilter(e.target.value as NoticeAudience)}
                aria-label={b('Filter notices by audience', 'গোষ্ঠী অনুযায়ী বিজ্ঞপ্তি ছাঁকুন')}
                className="theme-input min-h-[48px] sm:h-9 sm:min-h-0 w-full sm:w-auto rounded-[var(--radius-sm)] px-3 text-base sm:text-[12px]"
              >
                {AUDIENCE_FILTERS.map((audience) => (
                  <option key={audience} value={audience}>
                    {audience === 'All' ? b('All Audiences', 'সকল গোষ্ঠী') : localizeValue(audience)}
                  </option>
                ))}
              </select>
              {audienceFilter !== 'All' ? (
                <button
                  type="button"
                  onClick={() => setAudienceFilter('All')}
                  className="min-h-[36px] text-[12px] font-medium text-[var(--accent-text)] hover:underline"
                >
                  {b('Show all', 'সব দেখুন')} ({n(notices.length)})
                </button>
              ) : null}
            </div>

            {filteredNotices.length === 0 ? (
              <EmptyState
                title={b('No notices for this audience', 'এই গোষ্ঠীর জন্য কোনো বিজ্ঞপ্তি নেই')}
                message={b(
                  'Try selecting All Audiences or publish a new campus bulletin.',
                  'সকল গোষ্ঠী নির্বাচন করুন অথবা নতুন একটি বিজ্ঞপ্তি প্রকাশ করুন।'
                )}
                action={
                  audienceFilter !== 'All' ? (
                    <button
                      type="button"
                      onClick={() => setAudienceFilter('All')}
                      className="min-h-[44px] sm:min-h-[34px] rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-[12px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
                    >
                      {b('Reset Filter', 'ফিল্টার মুছুন')}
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
                        {localizeValue(notice.title)}
                      </h3>
                      <div className="flex shrink-0 items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${NOTICE_STATUS_CLASSES[notice.status]}`}
                        >
                          {localizeValue(notice.status)}
                        </span>
                        <TableRowActions
                          compact
                          entityLabel={localizeValue(notice.title)}
                          onEdit={() => {
                            setEditingNotice(notice);
                            setFormOpen(true);
                          }}
                          onDelete={() => setDeletingNotice(notice)}
                        />
                      </div>
                    </div>
                    <p className="m-0 mt-1 text-[14px] text-[var(--text-muted)] wrap-anywhere">
                      {localizeValue(notice.summary)}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-[12px] text-[var(--text-muted)]">
                      <span>{localizeValue(notice.postedBy)}</span>
                      <span>·</span>
                      <span>{localizeValue(notice.timestamp)}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{localizeValue(notice.location)}</span>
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
            title={b('Live Timetable', 'চলমান ক্লাস সময়সূচি')}
            subtitle={b(
              'Active and upcoming instructional blocks from master schedule',
              'মূল রুটিন থেকে নির্ধারিত চলমান ও আসন্ন ক্লাসসমূহ'
            )}
            action={
              <button
                type="button"
                onClick={() => onNavigate('timetable')}
                className="inline-flex min-h-[40px] items-center gap-1 text-[12px] font-medium text-[var(--accent-text)] hover:underline"
              >
                <span>{b('Full Schedule', 'সম্পূর্ণ সময়সূচি')}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            }
          >
            {timetable.length === 0 ? (
              <EmptyState
                icon={CalendarClock}
                title={b('No scheduled sessions', 'কোনো নির্ধারিত ক্লাস নেই')}
                message={b(
                  'Add instructional blocks in the Timetable module to inspect them here.',
                  'এখানে দেখতে সময়সূচি মডিউলে নতুন ক্লাস যুক্ত করুন।'
                )}
              />
            ) : (
              <div className="space-y-1.5">
                {timetable.slice(0, 6).map((session) => (
                  <button
                    key={session.id}
                    type="button"
                    onClick={() => onNavigate('timetable')}
                    className="ui-list-item flex min-h-[48px] w-full flex-col gap-2 px-2.5 py-2.5 text-left sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="m-0 text-[14px] font-semibold text-[var(--text)] wrap-anywhere">
                          {localizeValue(session.subject)}
                        </p>
                        <span className="rounded-[var(--radius-sm)] bg-[var(--surface-2)] px-2 py-0.5 text-[12px] font-medium text-[var(--accent-text)]">
                          {localizeValue(session.day)}
                        </span>
                      </div>
                      <p className="m-0 mt-1 text-[12px] text-[var(--text-muted)] wrap-anywhere">
                        {localizeValue(session.teacher)} · {localizeValue(session.period)} ({localizeValue(session.department)}) · {localizeValue(session.room)}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5 font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
                      <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{localizeValue(session.time)}</span>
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
        title={
          editingNotice
            ? b('Edit Campus Notice', 'ক্যাম্পাস বিজ্ঞপ্তি সম্পাদনা')
            : b('Post Campus Notice', 'নতুন ক্যাম্পাস বিজ্ঞপ্তি')
        }
        subtitle={b(
          'Operational bulletin for overview dashboard',
          'প্রধান ড্যাশবোর্ডে প্রদর্শনের জন্য জরুরি বিজ্ঞপ্তি'
        )}
        submitLabel={editingNotice ? b('Save Notice', 'সংরক্ষণ করুন') : b('Post Notice', 'প্রকাশ করুন')}
        fields={noticeFields}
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
              timestamp: b('Just now', 'এইমাত্র'),
              location: values.location.trim(),
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingNotice !== null}
        entityType={b('Notice', 'বিজ্ঞপ্তি')}
        itemLabel={deletingNotice ? localizeValue(deletingNotice.title) : ''}
        onClose={() => setDeletingNotice(null)}
        onConfirm={() => {
          if (deletingNotice) {
            onDeleteNotice(deletingNotice.id, localizeValue(deletingNotice.title));
          }
        }}
      />
    </PageLayout>
  );
}
