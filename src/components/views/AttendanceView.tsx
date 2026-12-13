import { useMemo, useState } from 'react';
import { Edit2, Minus, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { GradeBand, Student } from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';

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
  {
    key: 'attendanceRate',
    label: 'Term Attendance Rate (%)',
    type: 'number',
    min: 0,
    max: 100,
  },
  {
    key: 'participationScore',
    label: 'Participation Score (%)',
    type: 'number',
    min: 0,
    max: 100,
  },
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
  {
    key: 'participationScore',
    label: 'Participation Score (%)',
    type: 'number',
    min: 0,
    max: 100,
  },
];

interface CohortPoint {
  grade: string;
  presentRate: number;
  participation: number;
}

interface CohortTooltipEntry {
  name?: string | number;
  value?: number | string;
}

interface CohortTooltipProps {
  active?: boolean;
  payload?: CohortTooltipEntry[];
  label?: string | number;
}

function CohortTooltip({ active, payload, label }: CohortTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  return (
    <div className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-glass)] px-3 py-2 text-xs shadow-xl backdrop-blur-xl">
      <p className="mb-1 font-medium text-[var(--theme-text)]">{String(label)}</p>
      {payload.map((entry, idx) => (
        <div key={`${String(entry.name)}-${idx}`} className="flex items-center justify-between gap-4">
          <span className="text-[var(--theme-text-muted)]">{String(entry.name)}</span>
          <span className="font-mono text-[var(--theme-text)] tabular-nums">{entry.value}%</span>
        </div>
      ))}
    </div>
  );
}

const GRADES: GradeBand[] = [6, 7, 8, 9, 10, 11, 12];

function toGradeBand(num: number): GradeBand {
  if (
    num === 6 ||
    num === 7 ||
    num === 8 ||
    num === 9 ||
    num === 10 ||
    num === 11 ||
    num === 12
  ) {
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
  const [search, setSearch] = useState<string>('');
  const [presenceFilter, setPresenceFilter] = useState<'All' | 'Present' | 'Absent'>('All');
  const [addOpen, setAddOpen] = useState<boolean>(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);

  const summary = useMemo(() => {
    const total = students.length;
    const presentCount = students.filter((s) => s.presentToday).length;
    const livePresenceRate = total > 0 ? (presentCount / total) * 100 : 0;
    const avgParticipation =
      total > 0
        ? students.reduce((sum, s) => sum + s.participationScore, 0) / total
        : 0;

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
      const matchesSearch =
        q.length === 0 ||
        student.name.toLowerCase().includes(q) ||
        student.homeroom.toLowerCase().includes(q);
      return matchesPresence && matchesSearch;
    });
  }, [students, search, presenceFilter]);

  const cohortChartData: CohortPoint[] = useMemo(() => {
    return GRADES.map((grade) => {
      const group = students.filter((s) => s.grade === grade);
      if (group.length === 0) {
        return {
          grade: `Gr ${grade}`,
          presentRate: 0,
          participation: 0,
        };
      }
      const presentRate = Math.round(
        (group.filter((s) => s.presentToday).length / group.length) * 100
      );
      const participation = Math.round(
        group.reduce((sum, s) => sum + s.participationScore, 0) / group.length
      );
      return {
        grade: `Gr ${grade}`,
        presentRate,
        participation,
      };
    });
  }, [students]);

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

  return (
    <div className="space-y-5">
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div
          style={{ animationDelay: '0ms' }}
          className="card-enter flex flex-col justify-between rounded-2xl theme-glass-panel p-5 xl:col-span-5 motion-reduce:animate-none"
        >
          <div>
            <h2 className="font-display text-base font-semibold text-[var(--theme-text)]">
              Live Roll Call Summary
            </h2>
            <p className="mt-0.5 text-xs text-[var(--theme-text-subtle)]">
              Changes below recalculate campus averages and grade curves immediately
            </p>

            <div className="mt-5 grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-[var(--theme-surface)] p-3.5 ring-1 ring-slate-800/80">
                <p className="text-xs text-[var(--theme-text-subtle)]">Present Today</p>
                <p className="mt-1 font-display text-xl font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">
                  {summary.presentCount}/{summary.total}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--theme-surface)] p-3.5 ring-1 ring-slate-800/80">
                <p className="text-xs text-[var(--theme-text-subtle)]">Presence Rate</p>
                <p className="mt-1 font-display text-xl font-semibold text-[var(--theme-primary-text)] tabular-nums">
                  {summary.livePresenceRate.toFixed(1)}%
                </p>
              </div>
              <div className="rounded-xl bg-[var(--theme-surface)] p-3.5 ring-1 ring-slate-800/80">
                <p className="text-xs text-[var(--theme-text-subtle)]">Participation</p>
                <p className="mt-1 font-display text-xl font-semibold text-[var(--theme-secondary-text)] tabular-nums">
                  {summary.avgParticipation.toFixed(1)}%
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--theme-border)] pt-4">
            <span className="text-xs text-[var(--theme-text-subtle)] tabular-nums">
              {summary.absentCount} absent requiring follow-up
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <NeuronButton variant="violet" size="sm" onClick={onResetSampleData}>
                <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Reset sample data</span>
              </NeuronButton>
              <NeuronButton variant="cyan" size="sm" onClick={() => setAddOpen(true)}>
                <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Add Entry</span>
              </NeuronButton>
            </div>
          </div>
        </div>

        <div
          style={{ animationDelay: '60ms' }}
          className="card-enter rounded-2xl theme-glass-panel p-5 xl:col-span-7 motion-reduce:animate-none"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-[var(--theme-text)]">
                Grade Cohort Live Snapshot
              </h2>
              <p className="text-xs text-[var(--theme-text-subtle)]">
                Live presence vs participation score across grades 6–12
              </p>
            </div>
          </div>

          <div className="min-h-[220px] w-full">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart
                data={cohortChartData}
                margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="livePresenceGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--theme-primary)" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="var(--theme-primary)" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="livePartGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--theme-secondary)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--theme-secondary)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--theme-chart-grid)" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="grade"
                  stroke="var(--theme-text-subtle)"
                  tick={{ fill: 'var(--theme-text-subtle)', fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  stroke="var(--theme-text-subtle)"
                  tick={{ fill: 'var(--theme-text-subtle)', fontSize: 12, className: 'tabular-nums font-mono' }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val: number) => `${val}%`}
                />
                <Tooltip content={<CohortTooltip />} />
                <Area
                  type="monotone"
                  dataKey="presentRate"
                  name="Present Today"
                  stroke="var(--theme-primary)"
                  strokeWidth={2}
                  fill="url(#livePresenceGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="participation"
                  name="Participation"
                  stroke="var(--theme-secondary)"
                  strokeWidth={2}
                  fill="url(#livePartGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section
        style={{ animationDelay: '120ms' }}
        aria-label="Student Attendance Roster"
        className="card-enter rounded-2xl theme-glass-panel p-4 sm:p-5 motion-reduce:animate-none"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-[var(--theme-text)]">
              Student Check-In &amp; Participation Controls
            </h2>
            <p className="mt-0.5 text-xs text-[var(--theme-text-subtle)]">
              Toggle today’s check-in status or adjust classroom participation score
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-52">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--theme-text-subtle)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter student or room..."
                aria-label="Filter attendance roster"
                className="h-10 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] pl-9 pr-3 text-xs text-[var(--theme-text)] placeholder:text-[var(--theme-text-subtle)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
              />
            </div>

            <div
              role="group"
              aria-label="Filter attendance by status"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-1"
            >
              {(['All', 'Present', 'Absent'] as const).map((status) => {
                const active = presenceFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setPresenceFilter(status)}
                    aria-pressed={active}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'theme-segment-active'
                        : 'text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]'
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-4 hidden md:block overflow-x-auto rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)]">
          <table className="w-full text-left text-sm text-[var(--theme-text-muted)]">
            <thead className="border-b border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-xs uppercase tracking-wider text-[var(--theme-text-subtle)]">
              <tr>
                <th scope="col" className="px-5 py-3.5">Student</th>
                <th scope="col" className="px-4 py-3.5">Grade &amp; Room</th>
                <th scope="col" className="px-4 py-3.5">Check-In</th>
                <th scope="col" className="px-4 py-3.5">Participation</th>
                <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((student, index) => (
                <tr
                  key={student.id}
                  style={{ animationDelay: `${index * 30}ms` }}
                  className="group border-b border-[var(--theme-border)] transition-colors duration-200 hover:bg-[var(--theme-surface-hover)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none"
                >
                  <td className="px-5 py-3.5 font-medium text-[var(--theme-text)]">{student.name}</td>
                  <td className="px-4 py-3.5 font-mono text-xs text-[var(--theme-text-subtle)] tabular-nums">
                    Grade {student.grade} · {student.homeroom}
                  </td>
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => onTogglePresent(student.id)}
                      aria-pressed={student.presentToday}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none ${
                        student.presentToday
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-600/30 dark:ring-emerald-500/35 hover:bg-emerald-500/25'
                          : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-600/30 dark:ring-rose-500/35 hover:bg-rose-500/25'
                      }`}
                    >
                      {student.presentToday ? 'Present' : 'Absent'}
                    </button>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={`Decrease participation for ${student.name}`}
                        onClick={() =>
                          onUpdateParticipation(
                            student.id,
                            Math.max(0, student.participationScore - 5)
                          )
                        }
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-[var(--theme-text-muted)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={student.participationScore}
                        aria-label={`Participation slider for ${student.name}`}
                        onChange={(e) =>
                          onUpdateParticipation(student.id, Number(e.target.value))
                        }
                        className="h-1.5 w-28 cursor-pointer appearance-none rounded-lg bg-[var(--theme-chart-grid)] accent-[var(--theme-primary)]"
                      />
                      <button
                        type="button"
                        aria-label={`Increase participation for ${student.name}`}
                        onClick={() =>
                          onUpdateParticipation(
                            student.id,
                            Math.min(100, student.participationScore + 5)
                          )
                        }
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-[var(--theme-text-muted)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span className="w-11 text-right font-mono text-xs font-semibold text-[var(--theme-primary-text)] tabular-nums">
                        {student.participationScore}%
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center justify-end gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 motion-reduce:transition-none">
                      <button
                        type="button"
                        onClick={() => setEditingStudent(student)}
                        aria-label={`Edit attendance for ${student.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-primary-text)]"
                      >
                        <Edit2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingStudent(student)}
                        aria-label={`Remove ${student.name} from roll call`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--theme-text-subtle)] hover:bg-rose-500/15 hover:text-rose-700 dark:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-col gap-3 md:hidden">
          {filteredStudents.map((student, index) => (
            <div
              key={student.id}
              style={{ animationDelay: `${index * 30}ms` }}
              className="flex flex-col gap-2 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 shadow-lg animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100"
            >
              <div className="flex items-start justify-between gap-2 pb-1">
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-semibold text-[var(--theme-text)]">
                    {student.name}
                  </p>
                  <p className="truncate font-mono text-xs text-[var(--theme-text-subtle)] tabular-nums">
                    Grade {student.grade} · {student.homeroom}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onTogglePresent(student.id)}
                  aria-pressed={student.presentToday}
                  className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    student.presentToday
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-600/30 dark:ring-emerald-500/35'
                      : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-600/30 dark:ring-rose-500/35'
                  }`}
                >
                  {student.presentToday ? 'Present' : 'Absent'}
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="shrink-0 text-[var(--theme-text-subtle)]">Participation</span>
                <span className="font-mono font-medium text-[var(--theme-primary-text)] tabular-nums">
                  {student.participationScore}%
                </span>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  aria-label={`Decrease participation for ${student.name}`}
                  onClick={() =>
                    onUpdateParticipation(
                      student.id,
                      Math.max(0, student.participationScore - 5)
                    )
                  }
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-[var(--theme-text-muted)]"
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={student.participationScore}
                  aria-label={`Participation slider for ${student.name}`}
                  onChange={(e) =>
                    onUpdateParticipation(student.id, Number(e.target.value))
                  }
                  className="h-1.5 min-w-0 flex-1 cursor-pointer appearance-none rounded-lg bg-[var(--theme-chart-grid)] accent-[var(--theme-primary)]"
                />
                <button
                  type="button"
                  aria-label={`Increase participation for ${student.name}`}
                  onClick={() =>
                    onUpdateParticipation(
                      student.id,
                      Math.min(100, student.participationScore + 5)
                    )
                  }
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-[var(--theme-text-muted)]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-2 flex items-center justify-end gap-2 border-t border-[var(--theme-border)] pt-3">
                <button
                  type="button"
                  onClick={() => setEditingStudent(student)}
                  aria-label={`Edit attendance for ${student.name}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/15 px-2.5 py-1.5 text-xs font-medium text-[var(--theme-primary-text)] ring-1 ring-cyan-400/30 hover:bg-[rgba(var(--theme-primary-rgb),0.24)]"
                >
                  <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeletingStudent(student)}
                  aria-label={`Remove ${student.name} from roll call`}
                  className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2.5 py-1.5 text-xs font-medium text-rose-700 dark:text-rose-300 ring-1 ring-rose-600/25 dark:ring-rose-500/30 hover:bg-rose-500/25"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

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
            homeroom: values.homeroom.trim(),
            status: 'Active',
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
          if (!editingStudent) {
            return;
          }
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
    </div>
  );
}
