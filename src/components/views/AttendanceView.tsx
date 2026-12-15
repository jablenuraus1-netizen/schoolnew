import { useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  Minus,
  Plus,
  RotateCcw,
  Search,
  TrendingUp,
  UserCheck,
  UserX,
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
import type { GradeBand, Student } from '../../types/school';
import { Card } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityAvatar } from '../EntityAvatar';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import {
  ChartDrilldownBanner,
  InteractiveChartTooltip,
  InteractiveLegend,
} from '../InteractiveChart';
import { PageHeader } from '../PageHeader';
import { NeuralKpiGrid, StatCard } from '../StatCard';
import { Table } from '../Table';
import type { TableColumn } from '../Table';
import { TableRowActions } from '../TableActionButtons';

export interface AttendanceViewProps {
  students: Student[];
  onTogglePresent: (studentId: string) => void;
  onUpdateParticipation: (studentId: string, score: number) => void;
  onAddRollCallStudent: (student: Student) => void;
  onEditAttendanceEntry: (
    studentId: string,
    updates: {
      presentToday: boolean;
      attendanceRate: number;
      participationScore: number;
      counselorNote: string;
    }
  ) => void;
  onRemoveAttendanceEntry: (studentId: string, name: string) => void;
  onResetSampleData: () => void;
}

type AttendanceEditForm = {
  presentStatus: 'Present' | 'Absent';
  attendanceRate: number;
  participationScore: number;
  counselorNote: string;
};

type NewAttendanceStudentForm = {
  name: string;
  grade: number;
  homeroom: string;
  presentStatus: 'Present' | 'Absent';
  participationScore: number;
};

interface CohortPoint {
  gradeNum: GradeBand;
  grade: string;
  presentRate: number;
  participation: number;
  detail: string;
}

const BASE_GRADES: GradeBand[] = [6, 7, 8, 9, 10, 11, 12];

function toGradeBand(num: number): GradeBand {
  if (num >= 1 && num <= 12) {
    return Math.round(num) as GradeBand;
  }
  return 9;
}

export function AttendanceView({
  students,
  onTogglePresent,
  onUpdateParticipation,
  onAddRollCallStudent,
  onEditAttendanceEntry,
  onRemoveAttendanceEntry,
  onResetSampleData,
}: AttendanceViewProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const { b, n, formatGrade, formatPercent, localizeValue } = useLanguage();

  const [search, setSearch] = useState<string>('');
  const [presenceFilter, setPresenceFilter] = useState<'All' | 'Present' | 'Absent'>('All');
  const [gradeFilter, setGradeFilter] = useState<'All' | GradeBand>('All');
  const [chartType, setChartType] = useState<'area' | 'bar'>('area');
  const [hiddenSeries, setHiddenSeries] = useState<Set<string>>(() => new Set());
  const [addOpen, setAddOpen] = useState<boolean>(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);

  const grades = useMemo<GradeBand[]>(() => {
    const set = new Set<GradeBand>(BASE_GRADES);
    for (const s of students) set.add(s.grade);
    return Array.from(set).sort((a, bVal) => a - bVal);
  }, [students]);

  const editFields = useMemo<Array<FieldConfig<AttendanceEditForm>>>(
    () => [
      {
        key: 'presentStatus',
        label: b('Today Check-In Status', 'আজকের উপস্থিতি অবস্থা'),
        type: 'select',
        options: ['Present', 'Absent'],
      },
      {
        key: 'attendanceRate',
        label: b('Term Attendance Rate (%)', 'সাময়িক উপস্থিতির হার (%)'),
        type: 'number',
        min: 0,
        max: 100,
      },
      {
        key: 'participationScore',
        label: b('Participation Score (%)', 'শ্রেণিকক্ষ অংশগ্রহণ (%)'),
        type: 'number',
        min: 0,
        max: 100,
      },
      {
        key: 'counselorNote',
        label: b('Attendance Note', 'উপস্থিতি সংক্রান্ত মন্তব্য'),
        type: 'textarea',
        placeholder: b(
          'Excused medical absence, late pass, or check-in note...',
          'চিকিৎসাজনিত অনুপস্থিতি, বিলম্ব অনুমতি বা মন্তব্য লিখুন...'
        ),
      },
    ],
    [b]
  );

  const addFields = useMemo<Array<FieldConfig<NewAttendanceStudentForm>>>(
    () => [
      {
        key: 'name',
        label: b('Student Name', 'শিক্ষার্থীর নাম'),
        type: 'text',
        placeholder: b('e.g. Nusrat Jahan', 'যেমন: নুসরাত জাহান'),
      },
      {
        key: 'grade',
        label: b('Grade (1–12)', 'শ্রেণি (১–১২)'),
        type: 'number',
        min: 1,
        max: 12,
      },
      {
        key: 'homeroom',
        label: b('Homeroom', 'শ্রেণিকক্ষ ও শাখা'),
        type: 'text',
        placeholder: b('e.g. Room B-205', 'যেমন: কক্ষ খ-২০৫'),
      },
      {
        key: 'presentStatus',
        label: b('Today Check-In', 'আজকের উপস্থিতি'),
        type: 'select',
        options: ['Present', 'Absent'],
      },
      {
        key: 'participationScore',
        label: b('Participation Score (%)', 'অংশগ্রহণের নম্বর (%)'),
        type: 'number',
        min: 0,
        max: 100,
      },
    ],
    [b]
  );

  const summary = useMemo(() => {
    const total = students.length;
    const presentCount = students.filter((s) => s.presentToday).length;
    const livePresenceRate = total > 0 ? (presentCount / total) * 100 : 0;
    const avgParticipation =
      total > 0 ? students.reduce((sum, s) => sum + s.participationScore, 0) / total : 0;

    return {
      total,
      presentCount,
      absentCount: total - presentCount,
      livePresenceRate,
      avgParticipation,
    };
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((student) => {
      const matchesPresence =
        presenceFilter === 'All' ||
        (presenceFilter === 'Present' ? student.presentToday : !student.presentToday);
      const matchesGrade = gradeFilter === 'All' || student.grade === gradeFilter;
      const matchesSearch =
        q.length === 0 ||
        student.name.toLowerCase().includes(q) ||
        student.homeroom.toLowerCase().includes(q);
      return matchesPresence && matchesGrade && matchesSearch;
    });
  }, [students, search, presenceFilter, gradeFilter]);

  const cohortChartData: CohortPoint[] = useMemo(() => {
    return grades.map((grade) => {
      const group = students.filter((s) => s.grade === grade);
      if (group.length === 0) {
        return {
          gradeNum: grade,
          grade: b(`Gr ${grade}`, `${n(grade)}ম`),
          presentRate: 0,
          participation: 0,
          detail: b('No students enrolled', 'কোনো শিক্ষার্থী ভর্তি নেই'),
        };
      }
      const presentCount = group.filter((s) => s.presentToday).length;
      const presentRate = Math.round((presentCount / group.length) * 100);
      const participation = Math.round(
        group.reduce((sum, s) => sum + s.participationScore, 0) / group.length
      );
      return {
        gradeNum: grade,
        grade: b(`Gr ${grade}`, `${n(grade)}ম`),
        presentRate,
        participation,
        detail: b(
          `${presentCount}/${group.length} checked in today`,
          `আজ ${n(presentCount)}/${n(group.length)} জন উপস্থিত`
        ),
      };
    });
  }, [students, grades, b, n]);

  const toggleSeries = (key: string): void => {
    setHiddenSeries((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else if (next.size < 1) next.add(key);
      return next;
    });
  };

  const resetFilters = (): void => {
    setSearch('');
    setPresenceFilter('All');
    setGradeFilter('All');
  };

  const hasActiveFilters =
    search.trim().length > 0 || presenceFilter !== 'All' || gradeFilter !== 'All';

  const selectedCohort = useMemo(
    () =>
      gradeFilter === 'All'
        ? null
        : cohortChartData.find((c) => c.gradeNum === gradeFilter) ?? null,
    [cohortChartData, gradeFilter]
  );

  const editInitialValues: AttendanceEditForm = editingStudent
    ? {
        presentStatus: editingStudent.presentToday ? 'Present' : 'Absent',
        attendanceRate: editingStudent.attendanceRate,
        participationScore: editingStudent.participationScore,
        counselorNote: editingStudent.counselorNote,
      }
    : {
        presentStatus: 'Present',
        attendanceRate: 95,
        participationScore: 90,
        counselorNote: '',
      };

  const columns: Array<TableColumn<Student>> = [
    {
      key: 'student',
      header: b('Student', 'শিক্ষার্থী'),
      minWidth: '200px',
      sortable: true,
      sortValue: (s) => s.name,
      render: (student) => (
        <div className="flex items-center gap-3">
          <EntityAvatar entityId={student.id} name={student.name} size="sm" />
          <div className="min-w-0">
            <p className="m-0 font-semibold text-[var(--text)] wrap-anywhere">{student.name}</p>
            <p className="m-0 font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
              {formatPercent(student.attendanceRate)} {b('term rate', 'সাময়িক হার')}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'placement',
      header: b('Placement', 'শ্রেণি ও শাখা'),
      sortable: true,
      sortValue: (s) => s.grade,
      render: (student) => (
        <span className="font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
          {formatGrade(student.grade)} · {localizeValue(student.homeroom)}
        </span>
      ),
    },
    {
      key: 'checkin',
      header: b('Check-In', 'হাজিরা'),
      sortable: true,
      sortValue: (s) => (s.presentToday ? 1 : 0),
      render: (student) => (
        <button
          type="button"
          onClick={() => onTogglePresent(student.id)}
          aria-pressed={student.presentToday}
          className={`min-h-[48px] sm:min-h-[36px] rounded-[var(--radius-sm)] px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
            student.presentToday
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30 hover:bg-emerald-500/25'
              : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-500/30 hover:bg-rose-500/25'
          }`}
        >
          {student.presentToday ? b('Present', 'উপস্থিত') : b('Absent', 'অনুপস্থিত')}
        </button>
      ),
    },
    {
      key: 'participation',
      header: b('Participation', 'অংশগ্রহণ'),
      minWidth: '240px',
      mobileFullWidth: true,
      sortable: true,
      sortValue: (s) => s.participationScore,
      render: (student) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={`${b('Decrease participation for', 'অংশগ্রহণ কমান')}: ${student.name}`}
            onClick={() =>
              onUpdateParticipation(student.id, Math.max(0, student.participationScore - 5))
            }
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-muted)] hover:text-[var(--text)] sm:h-9 sm:w-9"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>
          <input
            type="range"
            min={0}
            max={100}
            value={student.participationScore}
            aria-label={`${b('Participation slider for', 'অংশগ্রহণের মাত্রা')}: ${student.name}`}
            onChange={(e) => onUpdateParticipation(student.id, Number(e.target.value))}
            className="h-3 min-w-[76px] flex-1 cursor-pointer accent-[var(--accent)]"
          />
          <button
            type="button"
            aria-label={`${b('Increase participation for', 'অংশগ্রহণ বাড়ান')}: ${student.name}`}
            onClick={() =>
              onUpdateParticipation(student.id, Math.min(100, student.participationScore + 5))
            }
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-muted)] hover:text-[var(--text)] sm:h-9 sm:w-9"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="w-12 shrink-0 text-right font-mono text-[12px] font-semibold text-[var(--accent-text)] tabular-nums">
            {formatPercent(student.participationScore)}
          </span>
        </div>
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
          onEdit={() => setEditingStudent(student)}
          onDelete={() => setDeletingStudent(student)}
        />
      ),
    },
  ];

  return (
    <PageLayout>
      <PageHeader
        title={b('Attendance & Live Roll Call', 'দৈনিক উপস্থিতি ও হাজিরা')}
        subtitle={b(
          'Real-time daily check-in tracking, participation scoring, and grade cohort presence curves',
          'তাৎক্ষণিক দৈনিক হাজিরা গ্রহণ, শ্রেণিকক্ষ অংশগ্রহণ এবং শ্রেণিভিত্তিক উপস্থিতির হার পর্যবেক্ষণ'
        )}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onResetSampleData}
              className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 text-[14px] font-medium text-[var(--text)] hover:bg-[var(--surface-2)]"
            >
              <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{b('Reset Roll Call', 'হাজিরা রিসেট')}</span>
            </button>
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{b('Add Entry', 'নতুন এন্ট্রি')}</span>
            </button>
          </div>
        }
      />

      <NeuralKpiGrid totalNeurons={4}>
        <StatCard
          neuronNumber={1}
          label={b('Present Today', 'আজকের উপস্থিতি')}
          value={`${n(summary.presentCount)}/${n(summary.total)}`}
          line1={b(
            `${summary.livePresenceRate.toFixed(1)}% checked in`,
            `${formatPercent(summary.livePresenceRate, 1)} উপস্থিত`
          )}
          line2={b('Filter present learners', 'উপস্থিত শিক্ষার্থী দেখুন')}
          caption={b('Filter present', 'উপস্থিত')}
          icon={UserCheck}
          tone="teal"
          active={presenceFilter === 'Present'}
          onClick={() =>
            setPresenceFilter((prev) => (prev === 'Present' ? 'All' : 'Present'))
          }
        />
        <StatCard
          neuronNumber={2}
          label={b('Live Presence Rate', 'উপস্থিতির হার')}
          value={formatPercent(summary.livePresenceRate, 1)}
          line1={b('Homeroom pulse', 'শ্রেণিকক্ষ পর্যবেক্ষণ')}
          line2={b('Daily attendance ratio', 'দৈনিক উপস্থিতির অনুপাত')}
          icon={Activity}
          tone="teal"
        />
        <StatCard
          neuronNumber={3}
          label={b('Avg Participation', 'গড় অংশগ্রহণ')}
          value={formatPercent(summary.avgParticipation, 1)}
          line1={b('Classroom engagement', 'শ্রেণিকক্ষ সক্রিয়তা')}
          line2={b('Active term average', 'চলতি সাময়িকের গড়')}
          icon={Activity}
          tone="violet"
        />
        <StatCard
          neuronNumber={4}
          label={b('Absent Follow-Up', 'অনুপস্থিত শিক্ষার্থী')}
          value={summary.absentCount}
          line1={
            summary.absentCount > 0
              ? b('Requires check-in', 'খোঁজ নেওয়া প্রয়োজন')
              : b('Full attendance', 'শতভাগ উপস্থিত')
          }
          line2={b('Filter absent roster', 'অনুপস্থিত তালিকা দেখুন')}
          caption={b('Filter absent', 'অনুপস্থিত')}
          icon={UserX}
          tone={summary.absentCount > 0 ? 'gold' : 'teal'}
          active={presenceFilter === 'Absent'}
          onClick={() =>
            setPresenceFilter((prev) => (prev === 'Absent' ? 'All' : 'Absent'))
          }
        />
      </NeuralKpiGrid>

      <Card
        title={b('Grade Cohort Live Snapshot', 'শ্রেণিভিত্তিক উপস্থিতি ও অংশগ্রহণ')}
        subtitle={b(
          'Live presence vs participation across grades · Click any grade to filter roll call',
          'সকল শ্রেণির উপস্থিতি ও অংশগ্রহণের তুলনা · তালিকা ছাঁকতে শ্রেণিতে ক্লিক করুন'
        )}
        action={
          <div
            role="group"
            aria-label={b('Attendance chart type', 'চার্টের ধরন')}
            className="inline-flex rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] p-0.5"
          >
            <button
              type="button"
              onClick={() => setChartType('area')}
              aria-pressed={chartType === 'area'}
              className={`inline-flex min-h-[44px] sm:min-h-0 sm:h-8 items-center gap-1 rounded-[calc(var(--radius-sm)-2px)] px-3 text-[12px] font-medium transition-colors ${
                chartType === 'area'
                  ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{b('Area', 'ক্ষেত্র')}</span>
            </button>
            <button
              type="button"
              onClick={() => setChartType('bar')}
              aria-pressed={chartType === 'bar'}
              className={`inline-flex min-h-[44px] sm:min-h-0 sm:h-8 items-center gap-1 rounded-[calc(var(--radius-sm)-2px)] px-3 text-[12px] font-medium transition-colors ${
                chartType === 'bar'
                  ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{b('Bars', 'স্তম্ভ')}</span>
            </button>
          </div>
        }
      >
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <InteractiveLegend
            items={[
              { key: 'presentRate', label: b('Present Today %', 'আজকের উপস্থিতি %'), color: 'var(--accent)' },
              { key: 'participation', label: b('Participation %', 'অংশগ্রহণ %'), color: 'var(--success)' },
            ]}
            hiddenKeys={hiddenSeries}
            onToggle={toggleSeries}
          />
        </div>

        <div className="h-[235px] min-w-0 w-full">
          <ResponsiveContainer width="100%" height={235}>
            {chartType === 'area' ? (
              <AreaChart
                data={cohortChartData}
                margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
                onClick={(state) => {
                  const lbl = state?.activeLabel;
                  const match = cohortChartData.find((c) => c.grade === String(lbl ?? ''));
                  if (match) {
                    setGradeFilter((prev) =>
                      prev === match.gradeNum ? 'All' : match.gradeNum
                    );
                  }
                }}
              >
                <defs>
                  <linearGradient id="attPresenceGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="var(--accent)" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="attPartGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--success)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--success)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="grade"
                  stroke="var(--text-muted)"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  width={42}
                  domain={[0, 100]}
                  stroke="var(--text-muted)"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val: number) => formatPercent(val)}
                />
                <Tooltip
                  content={
                    <InteractiveChartTooltip
                      valueFormatter={(val) => formatPercent(Number(val))}
                      subtitle={(p) => (typeof p.detail === 'string' ? p.detail : undefined)}
                      hint={b('Click point to filter roster by grade', 'শ্রেণি অনুযায়ী ছাঁকতে ক্লিক করুন')}
                    />
                  }
                />
                {!hiddenSeries.has('presentRate') ? (
                  <Area
                    type="monotone"
                    dataKey="presentRate"
                    name={b('Present Today', 'আজকের উপস্থিতি')}
                    stroke="var(--accent)"
                    strokeWidth={2.2}
                    fill="url(#attPresenceGrad)"
                    activeDot={{ r: 6, strokeWidth: 2, stroke: 'var(--surface)' }}
                    isAnimationActive={!prefersReducedMotion}
                    animationDuration={450}
                  />
                ) : null}
                {!hiddenSeries.has('participation') ? (
                  <Area
                    type="monotone"
                    dataKey="participation"
                    name={b('Participation', 'অংশগ্রহণ')}
                    stroke="var(--success)"
                    strokeWidth={2.2}
                    fill="url(#attPartGrad)"
                    activeDot={{ r: 6, strokeWidth: 2, stroke: 'var(--surface)' }}
                    isAnimationActive={!prefersReducedMotion}
                    animationDuration={480}
                  />
                ) : null}
              </AreaChart>
            ) : (
              <BarChart
                data={cohortChartData}
                margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
                onClick={(state) => {
                  const lbl = state?.activeLabel;
                  const match = cohortChartData.find((c) => c.grade === String(lbl ?? ''));
                  if (match) {
                    setGradeFilter((prev) =>
                      prev === match.gradeNum ? 'All' : match.gradeNum
                    );
                  }
                }}
              >
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="grade"
                  stroke="var(--text-muted)"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  width={42}
                  domain={[0, 100]}
                  stroke="var(--text-muted)"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val: number) => formatPercent(val)}
                />
                <Tooltip
                  cursor={{ fill: 'var(--accent-soft)' }}
                  content={
                    <InteractiveChartTooltip
                      valueFormatter={(val) => formatPercent(Number(val))}
                      subtitle={(p) => (typeof p.detail === 'string' ? p.detail : undefined)}
                      hint={b('Click bar to filter roster by grade', 'শ্রেণি অনুযায়ী ছাঁকতে ক্লিক করুন')}
                    />
                  }
                />
                {!hiddenSeries.has('presentRate') ? (
                  <Bar
                    dataKey="presentRate"
                    name={b('Present Today', 'আজকের উপস্থিতি')}
                    radius={[5, 5, 0, 0]}
                    cursor="pointer"
                    isAnimationActive={!prefersReducedMotion}
                    animationDuration={440}
                  >
                    {cohortChartData.map((entry) => (
                      <Cell
                        key={entry.grade}
                        fill="var(--accent)"
                        fillOpacity={
                          gradeFilter !== 'All' && gradeFilter !== entry.gradeNum ? 0.38 : 0.95
                        }
                      />
                    ))}
                  </Bar>
                ) : null}
                {!hiddenSeries.has('participation') ? (
                  <Bar
                    dataKey="participation"
                    name={b('Participation', 'অংশগ্রহণ')}
                    radius={[5, 5, 0, 0]}
                    cursor="pointer"
                    isAnimationActive={!prefersReducedMotion}
                    animationDuration={480}
                  >
                    {cohortChartData.map((entry) => (
                      <Cell
                        key={entry.grade}
                        fill="var(--success)"
                        fillOpacity={
                          gradeFilter !== 'All' && gradeFilter !== entry.gradeNum ? 0.38 : 0.85
                        }
                      />
                    ))}
                  </Bar>
                ) : null}
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>

        {selectedCohort ? (
          <ChartDrilldownBanner
            label={formatGrade(selectedCohort.gradeNum)}
            detail={`${selectedCohort.detail} · ${formatPercent(selectedCohort.presentRate)} ${b('present', 'উপস্থিত')} · ${formatPercent(selectedCohort.participation)} ${b('participation', 'অংশগ্রহণ')}`}
            onClear={() => setGradeFilter('All')}
          />
        ) : null}
      </Card>

      <Card>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={b('Filter student or homeroom...', 'শিক্ষার্থী বা শ্রেণিকক্ষ খুঁজুন...')}
              aria-label={b('Filter attendance roster', 'উপস্থিতি তালিকা অনুসন্ধান')}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-base sm:text-[14px]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <select
              aria-label={b('Filter attendance by grade', 'শ্রেণি অনুযায়ী উপস্থিতি ছাঁকুন')}
              value={gradeFilter === 'All' ? 'All' : String(gradeFilter)}
              onChange={(e) =>
                setGradeFilter(e.target.value === 'All' ? 'All' : toGradeBand(Number(e.target.value)))
              }
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full sm:w-auto rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
            >
              <option value="All">{b('All Grades', 'সকল শ্রেণি')}</option>
              {grades.map((g) => (
                <option key={g} value={String(g)}>
                  {formatGrade(g)}
                </option>
              ))}
            </select>

            <select
              aria-label={b('Filter attendance by status', 'অবস্থা অনুযায়ী উপস্থিতি ছাঁকুন')}
              value={presenceFilter}
              onChange={(e) => setPresenceFilter(e.target.value as 'All' | 'Present' | 'Absent')}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full sm:w-auto rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
            >
              {(['All', 'Present', 'Absent'] as const).map((status) => (
                <option key={status} value={status}>
                  {status === 'All' ? b('All Students', 'সকল শিক্ষার্থী') : localizeValue(status)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span className="tabular-nums">
            {b(
              `Showing ${filteredStudents.length} of ${students.length} roll-call entries`,
              `${n(students.length)} জনের মধ্যে ${n(filteredStudents.length)}টি হাজিরা প্রদর্শিত`
            )}
          </span>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-[40px] items-center font-medium text-[var(--accent-text)] hover:underline"
            >
              {b('Reset filters', 'ফিল্টার মুছুন')}
            </button>
          ) : null}
        </div>
      </Card>

      <Table
        data={filteredStudents}
        columns={columns}
        getRowKey={(s) => s.id}
        emptyTitle={b('No matching students', 'কোনো শিক্ষার্থী পাওয়া যায়নি')}
        emptyMessage={b(
          'Adjust the search term, grade filter, or check-in status filter.',
          'অনুসন্ধান শব্দ, শ্রেণি বা উপস্থিতির ফিল্টার পরিবর্তন করুন।'
        )}
        emptyAction={
          hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[48px] sm:min-h-[38px] rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[14px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
            >
              {b('Clear Filters', 'সব ফিল্টার মুছুন')}
            </button>
          ) : undefined
        }
        mobileTitle={(s) => s.name}
        mobileBadge={(s) => (
          <button
            type="button"
            onClick={() => onTogglePresent(s.id)}
            className={`min-h-[40px] rounded-[var(--radius-sm)] px-3 py-1 text-[12px] font-semibold ${
              s.presentToday
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
            }`}
          >
            {s.presentToday ? b('Present', 'উপস্থিত') : b('Absent', 'অনুপস্থিত')}
          </button>
        )}
      />

      <EntityFormModal<NewAttendanceStudentForm>
        open={addOpen}
        title={b('Add Attendance Roll-Call Entry', 'নতুন হাজিরা এন্ট্রি যোগ করুন')}
        subtitle={b('Add a student directly to today’s attendance ledger', 'আজকের হাজিরা খাতায় শিক্ষার্থী যুক্ত করুন')}
        submitLabel={b('Add Entry', 'যোগ করুন')}
        fields={addFields}
        initialValues={{
          name: '',
          grade: 9,
          homeroom: 'Room B-205',
          presentStatus: 'Present',
          participationScore: 90,
        }}
        onClose={() => setAddOpen(false)}
        onSubmit={(values) => {
          const gradeBand = toGradeBand(values.grade);
          const randomCode = Math.floor(200 + Math.random() * 790);
          onAddRollCallStudent({
            id: `stu-${Date.now()}`,
            studentCode: `GEM-2026-${randomCode}`,
            name: values.name.trim(),
            grade: gradeBand,
            section: 'A',
            homeroom: values.homeroom.trim(),
            status: 'Active',
            district: 'Dhaka',
            version: 'Bangla',
            gpa: 4.5,
            attendanceRate: values.presentStatus === 'Present' ? 96 : 84,
            presentToday: values.presentStatus === 'Present',
            participationScore: values.participationScore,
            guardianName: b('Guardian on File', 'নিবন্ধিত অভিভাবক'),
            guardianPhone: '+880 1711-000140',
            guardianEmail: 'records@gemrus.edu.bd',
            counselorNote: b(
              'Added via daily attendance roll-call entry.',
              'দৈনিক হাজিরা তালিকা থেকে যুক্ত।'
            ),
            subjects: [
              {
                subject: 'Mathematics',
                department: 'STEM',
                teacher: 'Dr. Anisur Rahman',
                score: values.participationScore,
                letterGrade: 'A',
              },
            ],
          });
        }}
      />

      <EntityFormModal<AttendanceEditForm>
        open={editingStudent !== null}
        title={
          editingStudent
            ? `${b('Edit Check-In', 'হাজিরা সম্পাদনা')} · ${editingStudent.name}`
            : b('Edit Check-In', 'হাজিরা সম্পাদনা')
        }
        subtitle={b(
          'Update check-in status, term rate, and attendance note',
          'উপস্থিতি অবস্থা, হার এবং মন্তব্য হালনাগাদ করুন'
        )}
        submitLabel={b('Save Entry', 'সংরক্ষণ করুন')}
        fields={editFields}
        initialValues={editInitialValues}
        onClose={() => setEditingStudent(null)}
        onSubmit={(values) => {
          if (!editingStudent) return;
          onEditAttendanceEntry(editingStudent.id, {
            presentToday: values.presentStatus === 'Present',
            attendanceRate: values.attendanceRate,
            participationScore: values.participationScore,
            counselorNote: values.counselorNote.trim(),
          });
        }}
      />

      <DeleteConfirmModal
        open={deletingStudent !== null}
        entityType={b('Attendance Entry', 'হাজিরার তথ্য')}
        itemLabel={deletingStudent ? deletingStudent.name : ''}
        onClose={() => setDeletingStudent(null)}
        onConfirm={() => {
          if (deletingStudent) {
            onRemoveAttendanceEntry(deletingStudent.id, deletingStudent.name);
          }
        }}
      />
    </PageLayout>
  );
}
