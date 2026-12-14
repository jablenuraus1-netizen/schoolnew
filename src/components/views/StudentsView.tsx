import { useMemo, useState } from 'react';
import { GraduationCap, Search, UserCheck, UserPlus, Users } from 'lucide-react';
import {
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
import type { GradeBand, PrintDocumentPayload, Student, StudentStatus } from '../../types/school';
import {
  getEntityPhoto,
  guardianPhotoKey,
  removeEntityPhoto,
  saveEntityPhoto,
} from '../../lib/mediaStorage';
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

export interface StudentsViewProps {
  students: Student[];
  onSelectStudent: (student: Student) => void;
  onOpenAddModal: () => void;
  onUpdateStudent: (student: Student) => void;
  onDeleteStudent: (studentId: string, studentName: string) => void;
  onPrintDocument?: (payload: PrintDocumentPayload) => void;
}

type StatusFilter = 'All' | StudentStatus;
type GradeFilter = 'All' | GradeBand;

type StudentEditForm = {
  photo: string;
  guardianPhoto: string;
  name: string;
  grade: number;
  homeroom: string;
  status: StudentStatus;
  guardianName: string;
  guardianPhone: string;
};

const EDIT_FIELDS: Array<FieldConfig<StudentEditForm>> = [
  { key: 'photo', label: 'Student Portrait', type: 'photo', required: false },
  { key: 'guardianPhoto', label: 'Guardian Portrait', type: 'photo', required: false },
  { key: 'name', label: 'Student Name', type: 'text' },
  { key: 'grade', label: 'Grade Level (6–12)', type: 'number', min: 6, max: 12 },
  { key: 'homeroom', label: 'Homeroom', type: 'text' },
  {
    key: 'status',
    label: 'Enrollment Status',
    type: 'select',
    options: ['Active', 'Probation', 'Graduated'],
  },
  { key: 'guardianName', label: 'Guardian Name', type: 'text' },
  { key: 'guardianPhone', label: 'Guardian Phone', type: 'text' },
];

const STATUS_OPTIONS: StatusFilter[] = ['All', 'Active', 'Probation', 'Graduated'];
const GRADE_OPTIONS: GradeBand[] = [6, 7, 8, 9, 10, 11, 12];

const STATUS_BADGE: Record<StudentStatus, string> = {
  Active: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  Probation: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-500/30',
  Graduated: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 ring-1 ring-sky-500/30',
};

function toGradeBand(num: number): GradeBand {
  if (num === 6 || num === 7 || num === 8 || num === 9 || num === 10 || num === 11 || num === 12) {
    return num;
  }
  return 9;
}

export function StudentsView({
  students,
  onSelectStudent,
  onOpenAddModal,
  onUpdateStudent,
  onDeleteStudent,
  onPrintDocument,
}: StudentsViewProps) {
  const prefersReducedMotion = usePrefersReducedMotion();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [gradeFilter, setGradeFilter] = useState<GradeFilter>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [hiddenSeries, setHiddenSeries] = useState<Set<string>>(() => new Set());
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);

  const filteredStudents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return students.filter((student) => {
      const matchesGrade = gradeFilter === 'All' || student.grade === gradeFilter;
      const matchesStatus = statusFilter === 'All' || student.status === statusFilter;
      const matchesSearch =
        query.length === 0 ||
        student.name.toLowerCase().includes(query) ||
        student.studentCode.toLowerCase().includes(query) ||
        student.homeroom.toLowerCase().includes(query) ||
        student.guardianName.toLowerCase().includes(query);
      return matchesGrade && matchesStatus && matchesSearch;
    });
  }, [students, searchQuery, gradeFilter, statusFilter]);

  const stats = useMemo(() => {
    const active = students.filter((s) => s.status === 'Active').length;
    const probation = students.filter((s) => s.status === 'Probation').length;
    const avgGpa =
      students.length > 0
        ? students.reduce((sum, s) => sum + s.gpa, 0) / students.length
        : 0;
    return { total: students.length, active, probation, avgGpa };
  }, [students]);

  const cohortBreakdown = useMemo(() => {
    return GRADE_OPTIONS.map((grade) => {
      const group = students.filter((s) => s.grade === grade);
      const meanGpa =
        group.length > 0
          ? Number((group.reduce((sum, s) => sum + s.gpa, 0) / group.length).toFixed(2))
          : 0;
      const avgAttendance =
        group.length > 0
          ? Math.round(group.reduce((sum, s) => sum + s.attendanceRate, 0) / group.length)
          : 0;
      return {
        gradeNum: grade,
        grade: `Gr ${grade}`,
        enrolled: group.length,
        meanGpa,
        detail: `${group.length} learner${group.length === 1 ? '' : 's'} · ${meanGpa.toFixed(2)} GPA · ${avgAttendance}% attendance`,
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

  const handleResetFilters = (): void => {
    setSearchQuery('');
    setGradeFilter('All');
    setStatusFilter('All');
  };

  const handleGradeChange = (rawValue: string): void => {
    if (rawValue === 'All') {
      setGradeFilter('All');
      return;
    }
    setGradeFilter(toGradeBand(Number(rawValue)));
  };

  const selectedCohort = useMemo(
    () =>
      gradeFilter === 'All'
        ? null
        : cohortBreakdown.find((c) => c.gradeNum === gradeFilter) ?? null,
    [cohortBreakdown, gradeFilter]
  );

  const editInitialValues: StudentEditForm = editingStudent
    ? {
        photo: getEntityPhoto(editingStudent.id) ?? '',
        guardianPhoto: getEntityPhoto(guardianPhotoKey(editingStudent.id)) ?? '',
        name: editingStudent.name,
        grade: editingStudent.grade,
        homeroom: editingStudent.homeroom,
        status: editingStudent.status,
        guardianName: editingStudent.guardianName,
        guardianPhone: editingStudent.guardianPhone,
      }
    : {
        photo: '',
        guardianPhoto: '',
        name: '',
        grade: 9,
        homeroom: '',
        status: 'Active',
        guardianName: '',
        guardianPhone: '',
      };

  const columns: Array<TableColumn<Student>> = [
    {
      key: 'student',
      header: 'Student',
      minWidth: '220px',
      sortable: true,
      sortValue: (s) => s.name,
      render: (student) => (
        <div className="flex items-center gap-3">
          <EntityAvatar entityId={student.id} name={student.name} size="sm" />
          <div className="min-w-0">
            <p className="m-0 font-semibold text-[var(--text)] wrap-anywhere">{student.name}</p>
            <p className="m-0 font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
              {student.studentCode}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'placement',
      header: 'Placement',
      minWidth: '140px',
      sortable: true,
      sortValue: (s) => s.grade,
      render: (student) => (
        <div>
          <p className="m-0 font-medium text-[var(--text)] tabular-nums">Grade {student.grade}</p>
          <p className="m-0 text-[12px] text-[var(--text-muted)]">{student.homeroom}</p>
        </div>
      ),
    },
    {
      key: 'guardian',
      header: 'Guardian',
      minWidth: '190px',
      sortable: true,
      sortValue: (s) => s.guardianName,
      render: (student) => (
        <div className="flex items-center gap-2">
          <EntityAvatar
            entityId={guardianPhotoKey(student.id)}
            name={student.guardianName}
            size="xs"
            tone="emerald"
          />
          <div className="min-w-0">
            <p className="m-0 text-[var(--text)] wrap-anywhere">{student.guardianName}</p>
            <p className="m-0 font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
              {student.guardianPhone}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'performance',
      header: 'GPA / Attendance',
      align: 'right',
      sortable: true,
      sortValue: (s) => s.gpa,
      render: (student) => (
        <div className="tabular-nums">
          <p className="m-0 font-mono font-semibold text-[var(--text)]">{student.gpa.toFixed(2)} GPA</p>
          <p className="m-0 font-mono text-[12px] text-[var(--accent-text)]">
            {student.attendanceRate}% present
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      align: 'right',
      sortable: true,
      sortValue: (s) => s.status,
      render: (student) => (
        <span
          className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[student.status]}`}
        >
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
          onView={() => onSelectStudent(student)}
          onPrint={
            onPrintDocument
              ? () =>
                  onPrintDocument({
                    kind: 'id-card',
                    roleLabel: 'Student',
                    entityId: student.id,
                    guardianPhotoId: guardianPhotoKey(student.id),
                    personName: student.name,
                    codeOrId: student.studentCode,
                    departmentOrGrade: `Grade ${student.grade} · ${student.homeroom}`,
                    subtitle: `Guardian: ${student.guardianName}`,
                    validThru: '2027-06-30',
                    secondaryLine: `Guardian Phone: ${student.guardianPhone}`,
                    tertiaryLine: `Status: ${student.status}`,
                  })
              : undefined
          }
          printKind="id"
          printLabel="ID Card"
          onEdit={() => setEditingStudent(student)}
          onDelete={() => setDeletingStudent(student)}
        />
      ),
    },
  ];

  return (
    <PageLayout>
      <PageHeader
        title="Student Directory"
        subtitle="Manage learner enrollments, guardian contacts, photo portraits, and printable ID passes"
        actions={
          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Add Student</span>
          </button>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Enrolled"
          value={stats.total}
          caption="Show all students"
          icon={Users}
          tone="accent"
          active={statusFilter === 'All' && gradeFilter === 'All'}
          onClick={handleResetFilters}
        />
        <StatCard
          label="Active Standing"
          value={stats.active}
          caption={`${stats.probation} probation · Filter active`}
          icon={UserCheck}
          tone="success"
          active={statusFilter === 'Active'}
          onClick={() => setStatusFilter((prev) => (prev === 'Active' ? 'All' : 'Active'))}
        />
        <StatCard
          label="Campus Mean GPA"
          value={stats.avgGpa.toFixed(2)}
          caption="Filter probation"
          icon={GraduationCap}
          tone={stats.probation > 0 ? 'warning' : 'accent'}
          active={statusFilter === 'Probation'}
          onClick={() => setStatusFilter((prev) => (prev === 'Probation' ? 'All' : 'Probation'))}
        />
      </section>

      <Card
        title="Enrollment & Mean GPA by Grade"
        subtitle="Click any grade cohort bar to filter the directory table below"
        action={
          <InteractiveLegend
            items={[
              { key: 'enrolled', label: 'Enrolled Count', color: 'var(--accent)' },
              { key: 'meanGpa', label: 'Mean GPA', color: 'var(--success)' },
            ]}
            hiddenKeys={hiddenSeries}
            onToggle={toggleSeries}
          />
        }
      >
        <div className="h-[210px] w-full">
          <ResponsiveContainer width="100%" height={210}>
            <BarChart
              data={cohortBreakdown}
              margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
              onClick={(state) => {
                const match = cohortBreakdown.find((c) => c.grade === String(state?.activeLabel ?? ''));
                if (match) {
                  setGradeFilter((prev) => (prev === match.gradeNum ? 'All' : match.gradeNum));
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
                yAxisId="left"
                allowDecimals={false}
                stroke="var(--text-muted)"
                tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                domain={[0, 4.2]}
                hide={hiddenSeries.has('meanGpa')}
                stroke="var(--text-muted)"
                tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{ fill: 'var(--accent-soft)' }}
                content={
                  <InteractiveChartTooltip
                    valueFormatter={(val, item) =>
                      item.dataKey === 'meanGpa' ? `${Number(val).toFixed(2)} GPA` : `${val} students`
                    }
                    subtitle={(p) => (typeof p.detail === 'string' ? p.detail : undefined)}
                    hint="Click bar to filter Student Directory by grade"
                  />
                }
              />
              {!hiddenSeries.has('enrolled') ? (
                <Bar
                  yAxisId="left"
                  dataKey="enrolled"
                  name="Enrolled"
                  radius={[5, 5, 0, 0]}
                  cursor="pointer"
                  isAnimationActive={!prefersReducedMotion}
                  animationDuration={440}
                >
                  {cohortBreakdown.map((entry) => (
                    <Cell
                      key={entry.grade}
                      fill="var(--accent)"
                      fillOpacity={
                        gradeFilter !== 'All' && gradeFilter !== entry.gradeNum ? 0.35 : 0.95
                      }
                    />
                  ))}
                </Bar>
              ) : null}
              {!hiddenSeries.has('meanGpa') ? (
                <Bar
                  yAxisId="right"
                  dataKey="meanGpa"
                  name="Mean GPA"
                  radius={[5, 5, 0, 0]}
                  cursor="pointer"
                  isAnimationActive={!prefersReducedMotion}
                  animationDuration={480}
                >
                  {cohortBreakdown.map((entry) => (
                    <Cell
                      key={entry.grade}
                      fill="var(--success)"
                      fillOpacity={
                        gradeFilter !== 'All' && gradeFilter !== entry.gradeNum ? 0.35 : 0.85
                      }
                    />
                  ))}
                </Bar>
              ) : null}
            </BarChart>
          </ResponsiveContainer>
        </div>

        {selectedCohort ? (
          <ChartDrilldownBanner
            label={`Grade ${selectedCohort.gradeNum}`}
            detail={selectedCohort.detail}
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
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search student, ID, homeroom, or guardian..."
              aria-label="Search students"
              className="theme-input h-10 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-[14px]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by grade level"
              value={gradeFilter === 'All' ? 'All' : String(gradeFilter)}
              onChange={(e) => handleGradeChange(e.target.value)}
              className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
            >
              <option value="All">All Grades</option>
              {GRADE_OPTIONS.map((grade) => (
                <option key={grade} value={String(grade)}>
                  Grade {grade}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by student status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status === 'All' ? 'All Statuses' : status}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span className="tabular-nums">
            Showing {filteredStudents.length} of {students.length} students
          </span>
          {(searchQuery || gradeFilter !== 'All' || statusFilter !== 'All') ? (
            <button
              type="button"
              onClick={handleResetFilters}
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
        onRowClick={(student) => onSelectStudent(student)}
        emptyTitle="No matching student records"
        emptyMessage="Adjust your search term, grade band, or enrollment status filter."
        emptyAction={
          <button
            type="button"
            onClick={handleResetFilters}
            className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[14px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
          >
            Clear Filters
          </button>
        }
        mobileTitle={(s) => s.name}
        mobileBadge={(s) => (
          <span
            className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[s.status]}`}
          >
            {s.status}
          </span>
        )}
      />

      <EntityFormModal<StudentEditForm>
        open={editingStudent !== null}
        title="Edit Student Record"
        subtitle={editingStudent ? editingStudent.studentCode : undefined}
        submitLabel="Save Changes"
        fields={EDIT_FIELDS}
        initialValues={editInitialValues}
        onClose={() => setEditingStudent(null)}
        onSubmit={(values) => {
          if (!editingStudent) return;
          if (values.photo) saveEntityPhoto(editingStudent.id, values.photo);
          else removeEntityPhoto(editingStudent.id);

          const gKey = guardianPhotoKey(editingStudent.id);
          if (values.guardianPhoto) saveEntityPhoto(gKey, values.guardianPhoto);
          else removeEntityPhoto(gKey);

          onUpdateStudent({
            ...editingStudent,
            name: values.name.trim(),
            grade: toGradeBand(values.grade),
            homeroom: values.homeroom.trim(),
            status: values.status,
            guardianName: values.guardianName.trim(),
            guardianPhone: values.guardianPhone.trim(),
          });
        }}
      />

      <DeleteConfirmModal
        open={deletingStudent !== null}
        entityType="Student"
        itemLabel={deletingStudent ? `${deletingStudent.name} (${deletingStudent.studentCode})` : ''}
        onClose={() => setDeletingStudent(null)}
        onConfirm={() => {
          if (deletingStudent) {
            removeEntityPhoto(deletingStudent.id);
            removeEntityPhoto(guardianPhotoKey(deletingStudent.id));
            onDeleteStudent(deletingStudent.id, deletingStudent.name);
          }
        }}
      />
    </PageLayout>
  );
}
