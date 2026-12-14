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
import { StatCard } from '../StatCard';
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

const EDIT_FIELDS: Array<FieldConfig<AttendanceEditForm>> = [
  {
    key: 'presentStatus',
    label: 'Today Check-In Status',
    type: 'select',
    options: ['Present', 'Absent'],
  },
  { key: 'attendanceRate', label: 'Term Attendance Rate (%)', type: 'number', min: 0, max: 100 },
  { key: 'participationScore', label: 'Participation Score (%)', type: 'number', min: 0, max: 100 },
  {
    key: 'counselorNote',
    label: 'Attendance Note',
    type: 'textarea',
    placeholder: 'Excused medical absence, late pass, or check-in note...',
  },
];

const ADD_FIELDS: Array<FieldConfig<NewAttendanceStudentForm>> = [
  { key: 'name', label: 'Student Name', type: 'text', placeholder: 'e.g. Jordan Mercer' },
  { key: 'grade', label: 'Grade (6–12)', type: 'number', min: 6, max: 12 },
  { key: 'homeroom', label: 'Homeroom', type: 'text', placeholder: 'e.g. Room B-205' },
  {
    key: 'presentStatus',
    label: 'Today Check-In',
    type: 'select',
    options: ['Present', 'Absent'],
  },
  { key: 'participationScore', label: 'Participation Score (%)', type: 'number', min: 0, max: 100 },
];

interface CohortPoint {
  gradeNum: GradeBand;
  grade: string;
  presentRate: number;
  participation: number;
  detail: string;
}

const GRADES: GradeBand[] = [6, 7, 8, 9, 10, 11, 12];

function toGradeBand(num: number): GradeBand {
  if (num === 6 || num === 7 || num === 8 || num === 9 || num === 10 || num === 11 || num === 12) {
    return num;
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

  const [search, setSearch] = useState<string>('');
  const [presenceFilter, setPresenceFilter] = useState<'All' | 'Present' | 'Absent'>('All');
  const [gradeFilter, setGradeFilter] = useState<'All' | GradeBand>('All');
  const [chartType, setChartType] = useState<'area' | 'bar'>('area');
  const [hiddenSeries, setHiddenSeries] = useState<Set<string>>(() => new Set());
  const [addOpen, setAddOpen] = useState<boolean>(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);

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
    return GRADES.map((grade) => {
      const group = students.filter((s) => s.grade === grade);
      if (group.length === 0) {
        return {
          gradeNum: grade,
          grade: `Gr ${grade}`,
          presentRate: 0,
          participation: 0,
          detail: 'No students enrolled',
        };
      }
      const presentCount = group.filter((s) => s.presentToday).length;
      const presentRate = Math.round((presentCount / group.length) * 100);
      const participation = Math.round(
        group.reduce((sum, s) => sum + s.participationScore, 0) / group.length
      );
      return {
        gradeNum: grade,
        grade: `Gr ${grade}`,
        presentRate,
        participation,
        detail: `${presentCount}/${group.length} checked in today`,
      };
    });
  }, [students]);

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
      header: 'Student',
      minWidth: '200px',
      sortable: true,
      sortValue: (s) => s.name,
      render: (student) => (
        <div className="flex items-center gap-3">
          <EntityAvatar entityId={student.id} name={student.name} size="sm" />
          <div className="min-w-0">
            <p className="m-0 font-semibold text-[var(--text)] wrap-anywhere">{student.name}</p>
            <p className="m-0 font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
              {student.attendanceRate}% term rate
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'placement',
      header: 'Placement',
      sortable: true,
      sortValue: (s) => s.grade,
      render: (student) => (
        <span className="font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
          Grade {student.grade} · {student.homeroom}
        </span>
      ),
    },
    {
      key: 'checkin',
      header: 'Check-In',
      sortable: true,
      sortValue: (s) => (s.presentToday ? 1 : 0),
      render: (student) => (
        <button
          type="button"
          onClick={() => onTogglePresent(student.id)}
          aria-pressed={student.presentToday}
          className={`min-h-[34px] rounded-[var(--radius-sm)] px-3 py-1 text-[12px] font-semibold transition-colors ${
            student.presentToday
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30 hover:bg-emerald-500/25'
              : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-500/30 hover:bg-rose-500/25'
          }`}
        >
          {student.presentToday ? 'Present' : 'Absent'}
        </button>
      ),
    },
    {
      key: 'participation',
      header: 'Participation',
      minWidth: '240px',
      mobileFullWidth: true,
      sortable: true,
      sortValue: (s) => s.participationScore,
      render: (student) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={`Decrease participation for ${student.name}`}
            onClick={() =>
              onUpdateParticipation(student.id, Math.max(0, student.participationScore - 5))
            }
            className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-muted)] hover:text-[var(--text)] sm:h-[36px] sm:w-[36px]"
          >
            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <input
            type="range"
            min={0}
            max={100}
            value={student.participationScore}
            aria-label={`Participation slider for ${student.name}`}
            onChange={(e) => onUpdateParticipation(student.id, Number(e.target.value))}
            className="h-2 min-w-[76px] flex-1 cursor-pointer accent-[var(--accent)]"
          />
          <button
            type="button"
            aria-label={`Increase participation for ${student.name}`}
            onClick={() =>
              onUpdateParticipation(student.id, Math.min(100, student.participationScore + 5))
            }
            className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-muted)] hover:text-[var(--text)] sm:h-[36px] sm:w-[36px]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <span className="w-12 shrink-0 text-right font-mono text-[12px] font-semibold text-[var(--accent-text)] tabular-nums">
            {student.participationScore}%
          </span>
        </div>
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
          onEdit={() => setEditingStudent(student)}
          onDelete={() => setDeletingStudent(student)}
        />
      ),
    },
  ];

  return (
    <PageLayout>
      <PageHeader
        title="Attendance & Live Roll Call"
        subtitle="Real-time daily check-in tracking, participation scoring, and grade cohort presence curves"
        actions={
          <>
            <button
              type="button"
              onClick={onResetSampleData}
              className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 text-[14px] font-medium text-[var(--text)] hover:bg-[var(--surface-2)]"
            >
              <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Reset Roll Call</span>
            </button>
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add Entry</span>
            </button>
          </>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Present Today"
          value={`${summary.presentCount}/${summary.total}`}
          caption="Filter present"
          icon={UserCheck}
          tone="success"
          active={presenceFilter === 'Present'}
          onClick={() =>
            setPresenceFilter((prev) => (prev === 'Present' ? 'All' : 'Present'))
          }
        />
        <StatCard
          label="Live Presence Rate"
          value={`${summary.livePresenceRate.toFixed(1)}%`}
          icon={Activity}
          tone="accent"
        />
        <StatCard
          label="Avg Participation"
          value={`${summary.avgParticipation.toFixed(1)}%`}
          icon={Activity}
          tone="accent"
        />
        <StatCard
          label="Absent Follow-Up"
          value={summary.absentCount}
          caption="Filter absent"
          icon={UserX}
          tone={summary.absentCount > 0 ? 'warning' : 'success'}
          active={presenceFilter === 'Absent'}
          onClick={() =>
            setPresenceFilter((prev) => (prev === 'Absent' ? 'All' : 'Absent'))
          }
        />
      </section>

      <Card
        title="Grade Cohort Live Snapshot"
        subtitle="Live presence vs participation across grades 6–12 · Click any grade to filter roll call"
        action={
          <div
            role="group"
            aria-label="Attendance chart type"
            className="inline-flex rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] p-0.5"
          >
            <button
              type="button"
              onClick={() => setChartType('area')}
              aria-pressed={chartType === 'area'}
              className={`inline-flex h-8 items-center gap-1 rounded-[calc(var(--radius-sm)-2px)] px-2.5 text-[12px] font-medium transition-colors ${
                chartType === 'area'
                  ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Area</span>
            </button>
            <button
              type="button"
              onClick={() => setChartType('bar')}
              aria-pressed={chartType === 'bar'}
              className={`inline-flex h-8 items-center gap-1 rounded-[calc(var(--radius-sm)-2px)] px-2.5 text-[12px] font-medium transition-colors ${
                chartType === 'bar'
                  ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Bars</span>
            </button>
          </div>
        }
      >
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <InteractiveLegend
            items={[
              { key: 'presentRate', label: 'Present Today %', color: 'var(--accent)' },
              { key: 'participation', label: 'Participation %', color: 'var(--success)' },
            ]}
            hiddenKeys={hiddenSeries}
            onToggle={toggleSeries}
          />
        </div>

        <div className="h-[230px] w-full">
          <ResponsiveContainer width="100%" height={230}>
            {chartType === 'area' ? (
              <AreaChart
                data={cohortChartData}
                margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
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
                  tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  stroke="var(--text-muted)"
                  tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val: number) => `${val}%`}
                />
                <Tooltip
                  content={
                    <InteractiveChartTooltip
                      valueFormatter={(val) => `${val}%`}
                      subtitle={(p) => (typeof p.detail === 'string' ? p.detail : undefined)}
                      hint="Click point to filter roster by grade"
                    />
                  }
                />
                {!hiddenSeries.has('presentRate') ? (
                  <Area
                    type="monotone"
                    dataKey="presentRate"
                    name="Present Today"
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
                    name="Participation"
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
                margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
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
                  tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  stroke="var(--text-muted)"
                  tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val: number) => `${val}%`}
                />
                <Tooltip
                  cursor={{ fill: 'var(--accent-soft)' }}
                  content={
                    <InteractiveChartTooltip
                      valueFormatter={(val) => `${val}%`}
                      subtitle={(p) => (typeof p.detail === 'string' ? p.detail : undefined)}
                      hint="Click bar to filter roster by grade"
                    />
                  }
                />
                {!hiddenSeries.has('presentRate') ? (
                  <Bar
                    dataKey="presentRate"
                    name="Present Today"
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
                    name="Participation"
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
            label={`Grade ${selectedCohort.gradeNum}`}
            detail={`${selectedCohort.detail} · ${selectedCohort.presentRate}% present · ${selectedCohort.participation}% participation`}
            onClear={() => setGradeFilter('All')}
          />
        ) : null}
      </Card>

      <Card>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter student or homeroom..."
              aria-label="Filter attendance roster"
              className="theme-input h-10 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-[14px]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter attendance by grade"
              value={gradeFilter === 'All' ? 'All' : String(gradeFilter)}
              onChange={(e) =>
                setGradeFilter(e.target.value === 'All' ? 'All' : toGradeBand(Number(e.target.value)))
              }
              className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
            >
              <option value="All">All Grades</option>
              {GRADES.map((g) => (
                <option key={g} value={String(g)}>
                  Grade {g}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter attendance by status"
              value={presenceFilter}
              onChange={(e) => setPresenceFilter(e.target.value as 'All' | 'Present' | 'Absent')}
              className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
            >
              {(['All', 'Present', 'Absent'] as const).map((status) => (
                <option key={status} value={status}>
                  {status === 'All' ? 'All Students' : status}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span className="tabular-nums">
            Showing {filteredStudents.length} of {students.length} roll-call entries
          </span>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="font-medium text-[var(--accent-text)] hover:underline"
            >
              Reset filters
            </button>
          ) : null}
        </div>
      </Card>

      <Table
        data={filteredStudents}
        columns={columns}
        getRowKey={(s) => s.id}
        emptyTitle="No matching students"
        emptyMessage="Adjust the search term, grade filter, or check-in status filter."
        emptyAction={
          hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[14px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
            >
              Clear Filters
            </button>
          ) : undefined
        }
        mobileTitle={(s) => s.name}
        mobileBadge={(s) => (
          <button
            type="button"
            onClick={() => onTogglePresent(s.id)}
            className={`min-h-[32px] rounded-[var(--radius-sm)] px-2.5 py-0.5 text-[12px] font-semibold ${
              s.presentToday
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
            }`}
          >
            {s.presentToday ? 'Present' : 'Absent'}
          </button>
        )}
      />

      <EntityFormModal<NewAttendanceStudentForm>
        open={addOpen}
        title="Add Attendance Roll-Call Entry"
        subtitle="Add a student directly to today’s attendance ledger"
        submitLabel="Add Entry"
        fields={ADD_FIELDS}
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
            studentCode: `OAK-2026-${randomCode}`,
            name: values.name.trim(),
            grade: gradeBand,
            section: 'A',
            homeroom: values.homeroom.trim(),
            status: 'Active',
            district: 'Dhaka',
            version: 'English',
            gpa: 3.6,
            attendanceRate: values.presentStatus === 'Present' ? 96 : 84,
            presentToday: values.presentStatus === 'Present',
            participationScore: values.participationScore,
            guardianName: 'Guardian on File',
            guardianPhone: '(503) 555-0140',
            guardianEmail: 'records@oakridgefamilies.org',
            counselorNote: 'Added via daily attendance roll-call entry.',
            subjects: [
              {
                subject: 'Core Advisory',
                department: 'STEM',
                teacher: 'Dr. Elena Rostova',
                score: values.participationScore,
                letterGrade: 'A-',
              },
            ],
          });
        }}
      />

      <EntityFormModal<AttendanceEditForm>
        open={editingStudent !== null}
        title={editingStudent ? `Edit Check-In · ${editingStudent.name}` : 'Edit Check-In'}
        subtitle="Update check-in status, term rate, and attendance note"
        submitLabel="Save Entry"
        fields={EDIT_FIELDS}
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
        entityType="Attendance Entry"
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
