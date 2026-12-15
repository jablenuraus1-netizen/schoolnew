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
import { useLanguage } from '../../context/LanguageContext';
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
import { NeuralKpiGrid, StatCard } from '../StatCard';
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

const STATUS_OPTIONS: StatusFilter[] = ['All', 'Active', 'Probation', 'Graduated'];
const BASE_GRADES: GradeBand[] = [6, 7, 8, 9, 10, 11, 12];

const STATUS_BADGE: Record<StudentStatus, string> = {
  Active: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  Probation: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-500/30',
  Graduated: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 ring-1 ring-sky-500/30',
};

function toGradeBand(num: number): GradeBand {
  if (num >= 1 && num <= 12) {
    return Math.round(num) as GradeBand;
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
  const { b, n, formatGrade, formatGPA, formatPercent, localizeValue } = useLanguage();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [gradeFilter, setGradeFilter] = useState<GradeFilter>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [hiddenSeries, setHiddenSeries] = useState<Set<string>>(() => new Set());
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);

  const gradeOptions = useMemo<GradeBand[]>(() => {
    const set = new Set<GradeBand>(BASE_GRADES);
    for (const s of students) set.add(s.grade);
    return Array.from(set).sort((a, bVal) => a - bVal);
  }, [students]);

  const editFields = useMemo<Array<FieldConfig<StudentEditForm>>>(
    () => [
      {
        key: 'photo',
        label: b('Student Portrait', 'শিক্ষার্থীর ছবি'),
        type: 'photo',
        required: false,
      },
      {
        key: 'guardianPhoto',
        label: b('Guardian Portrait', 'অভিভাবকের ছবি'),
        type: 'photo',
        required: false,
      },
      { key: 'name', label: b('Student Name', 'শিক্ষার্থীর নাম'), type: 'text' },
      {
        key: 'grade',
        label: b('Grade Level (1–12)', 'শ্রেণি (১–১২)'),
        type: 'number',
        min: 1,
        max: 12,
      },
      { key: 'homeroom', label: b('Homeroom / Section', 'শ্রেণিকক্ষ ও শাখা'), type: 'text' },
      {
        key: 'status',
        label: b('Enrollment Status', 'ভর্তি অবস্থা'),
        type: 'select',
        options: ['Active', 'Probation', 'Graduated'],
      },
      { key: 'guardianName', label: b('Guardian Name', 'অভিভাবকের নাম'), type: 'text' },
      { key: 'guardianPhone', label: b('Guardian Phone', 'অভিভাবকের মোবাইল নম্বর'), type: 'text' },
    ],
    [b]
  );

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
    return gradeOptions.map((grade) => {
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
        grade: b(`Gr ${grade}`, `${n(grade)}ম`),
        enrolled: group.length,
        meanGpa,
        detail: b(
          `${group.length} learner${group.length === 1 ? '' : 's'} · ${meanGpa.toFixed(2)} GPA · ${avgAttendance}% attendance`,
          `${n(group.length)} জন শিক্ষার্থী · জিপিএ ${formatGPA(meanGpa)} · উপস্থিতি ${formatPercent(avgAttendance)}`
        ),
      };
    });
  }, [students, gradeOptions, b, n, formatGPA, formatPercent]);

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
              {n(student.studentCode)}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'placement',
      header: b('Placement', 'শ্রেণি ও শাখা'),
      minWidth: '140px',
      sortable: true,
      sortValue: (s) => s.grade,
      render: (student) => (
        <div>
          <p className="m-0 font-medium text-[var(--text)] tabular-nums">
            {formatGrade(student.grade)}
          </p>
          <p className="m-0 text-[12px] text-[var(--text-muted)]">
            {localizeValue(student.homeroom)}
          </p>
        </div>
      ),
    },
    {
      key: 'guardian',
      header: b('Guardian', 'অভিভাবক'),
      minWidth: '185px',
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
              {n(student.guardianPhone)}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'performance',
      header: b('GPA / Attendance', 'জিপিএ ও উপস্থিতি'),
      align: 'right',
      sortable: true,
      sortValue: (s) => s.gpa,
      render: (student) => (
        <div className="tabular-nums">
          <p className="m-0 font-mono font-semibold text-[var(--text)]">
            {b(`${student.gpa.toFixed(2)} GPA`, `জিপিএ ${formatGPA(student.gpa)}`)}
          </p>
          <p className="m-0 font-mono text-[12px] text-[var(--accent-text)]">
            {formatPercent(student.attendanceRate)} {b('present', 'উপস্থিত')}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: b('Status', 'অবস্থা'),
      align: 'right',
      sortable: true,
      sortValue: (s) => s.status,
      render: (student) => (
        <span
          className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[student.status]}`}
        >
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
                    departmentOrGrade: `${formatGrade(student.grade)} · ${localizeValue(student.homeroom)}`,
                    subtitle: `${b('Guardian', 'অভিভাবক')}: ${student.guardianName}`,
                    validThru: '2027-06-30',
                    secondaryLine: `${b('Guardian Phone', 'অভিভাবকের ফোন')}: ${student.guardianPhone}`,
                    tertiaryLine: `${b('Status', 'অবস্থা')}: ${localizeValue(student.status)}`,
                  })
              : undefined
          }
          printKind="id"
          printLabel={b('ID Card', 'পরিচয়পত্র')}
          onEdit={() => setEditingStudent(student)}
          onDelete={() => setDeletingStudent(student)}
        />
      ),
    },
  ];

  return (
    <PageLayout>
      <PageHeader
        title={b('Student Directory', 'শিক্ষার্থী তালিকা')}
        subtitle={b(
          'Manage learner enrollments, guardian contacts, photo portraits, and printable ID passes',
          'শিক্ষার্থীর ভর্তি, অভিভাবকের যোগাযোগ, ছবি এবং মুদ্রণযোগ্য পরিচয়পত্র ব্যবস্থাপনা'
        )}
        actions={
          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{b('Add Student', 'নতুন শিক্ষার্থী')}</span>
          </button>
        }
      />

      <NeuralKpiGrid totalNeurons={3}>
        <StatCard
          neuronNumber={1}
          label={b('Total Enrolled', 'মোট ভর্তিকৃত')}
          value={stats.total}
          line1={b('Active roster', 'সক্রিয় তালিকা')}
          line2={b('Show all students', 'সকল শিক্ষার্থী দেখুন')}
          caption={b('Show all students', 'সকল শিক্ষার্থী দেখুন')}
          icon={Users}
          tone="teal"
          active={statusFilter === 'All' && gradeFilter === 'All'}
          onClick={handleResetFilters}
        />
        <StatCard
          neuronNumber={2}
          label={b('Active Standing', 'নিয়মিত শিক্ষার্থী')}
          value={stats.active}
          line1={b(`${stats.probation} probation`, `${n(stats.probation)} জন শিক্ষানবিশ`)}
          line2={b('Filter active cohort', 'নিয়মিতদের দেখুন')}
          caption={b(`${stats.probation} probation · Filter active`, `${n(stats.probation)} জন শিক্ষানবিশ`)}
          icon={UserCheck}
          tone="teal"
          active={statusFilter === 'Active'}
          onClick={() => setStatusFilter((prev) => (prev === 'Active' ? 'All' : 'Active'))}
        />
        <StatCard
          neuronNumber={3}
          label={b('Campus Mean GPA', 'গড় জিপিএ (৫.০০ স্কেল)')}
          value={formatGPA(stats.avgGpa)}
          line1={b(`${stats.probation} probation watch`, `${n(stats.probation)} জন পর্যবেক্ষণে`)}
          line2={b('Filter probation list', 'শিক্ষানবিশ তালিকা দেখুন')}
          caption={b('Filter probation', 'শিক্ষানবিশ দেখুন')}
          icon={GraduationCap}
          tone={stats.probation > 0 ? 'gold' : 'violet'}
          active={statusFilter === 'Probation'}
          onClick={() => setStatusFilter((prev) => (prev === 'Probation' ? 'All' : 'Probation'))}
        />
      </NeuralKpiGrid>

      <Card
        title={b('Enrollment & Mean GPA by Grade', 'শ্রেণিভিত্তিক ভর্তি ও গড় জিপিএ')}
        subtitle={b(
          'Click any grade cohort bar to filter the directory table below',
          'নিচের তালিকা ছাঁকতে যেকোনো শ্রেণির স্তম্ভে ক্লিক করুন'
        )}
        action={
          <InteractiveLegend
            items={[
              { key: 'enrolled', label: b('Enrolled Count', 'শিক্ষার্থী সংখ্যা'), color: 'var(--accent)' },
              { key: 'meanGpa', label: b('Mean GPA', 'গড় জিপিএ'), color: 'var(--success)' },
            ]}
            hiddenKeys={hiddenSeries}
            onToggle={toggleSeries}
          />
        }
      >
        <div className="h-[220px] min-w-0 w-full">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart
              data={cohortBreakdown}
              margin={{ top: 10, right: 6, left: 0, bottom: 0 }}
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
                tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                yAxisId="left"
                width={32}
                allowDecimals={false}
                stroke="var(--text-muted)"
                tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v: number) => n(v)}
              />
              <YAxis
                yAxisId="right"
                width={36}
                orientation="right"
                domain={[0, 5.2]}
                hide={hiddenSeries.has('meanGpa')}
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
                    valueFormatter={(val, item) =>
                      item.dataKey === 'meanGpa'
                        ? b(`${Number(val).toFixed(2)} GPA`, `জিপিএ ${formatGPA(Number(val))}`)
                        : b(`${val} students`, `${n(val)} জন শিক্ষার্থী`)
                    }
                    subtitle={(p) => (typeof p.detail === 'string' ? p.detail : undefined)}
                    hint={b(
                      'Click bar to filter Student Directory by grade',
                      'শ্রেণি অনুযায়ী তালিকা দেখতে ক্লিক করুন'
                    )}
                  />
                }
              />
              {!hiddenSeries.has('enrolled') ? (
                <Bar
                  yAxisId="left"
                  dataKey="enrolled"
                  name={b('Enrolled', 'ভর্তিকৃত')}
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
                  name={b('Mean GPA', 'গড় জিপিএ')}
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
            label={formatGrade(selectedCohort.gradeNum)}
            detail={selectedCohort.detail}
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
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={b(
                'Search student, ID, homeroom, or guardian...',
                'শিক্ষার্থীর নাম, কোড, কক্ষ বা অভিভাবক খুঁজুন...'
              )}
              aria-label={b('Search students', 'শিক্ষার্থী অনুসন্ধান')}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-base sm:text-[14px]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <select
              aria-label={b('Filter by grade level', 'শ্রেণি অনুযায়ী ছাঁকুন')}
              value={gradeFilter === 'All' ? 'All' : String(gradeFilter)}
              onChange={(e) => handleGradeChange(e.target.value)}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full sm:w-auto rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
            >
              <option value="All">{b('All Grades', 'সকল শ্রেণি')}</option>
              {gradeOptions.map((grade) => (
                <option key={grade} value={String(grade)}>
                  {formatGrade(grade)}
                </option>
              ))}
            </select>

            <select
              aria-label={b('Filter by student status', 'অবস্থা অনুযায়ী ছাঁকুন')}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full sm:w-auto rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status === 'All' ? b('All Statuses', 'সকল অবস্থা') : localizeValue(status)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span className="tabular-nums">
            {b(
              `Showing ${filteredStudents.length} of ${students.length} students`,
              `${n(students.length)} জনের মধ্যে ${n(filteredStudents.length)} জন শিক্ষার্থী প্রদর্শিত`
            )}
          </span>
          {(searchQuery || gradeFilter !== 'All' || statusFilter !== 'All') ? (
            <button
              type="button"
              onClick={handleResetFilters}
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
        onRowClick={(student) => onSelectStudent(student)}
        emptyTitle={b('No matching student records', 'কোনো শিক্ষার্থীর তথ্য পাওয়া যায়নি')}
        emptyMessage={b(
          'Adjust your search term, grade band, or enrollment status filter.',
          'অনুসন্ধান শব্দ, শ্রেণি অথবা অবস্থার ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।'
        )}
        emptyAction={
          <button
            type="button"
            onClick={handleResetFilters}
            className="min-h-[48px] sm:min-h-[38px] rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[14px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
          >
            {b('Clear Filters', 'সব ফিল্টার মুছুন')}
          </button>
        }
        mobileTitle={(s) => s.name}
        mobileBadge={(s) => (
          <span
            className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[s.status]}`}
          >
            {localizeValue(s.status)}
          </span>
        )}
      />

      <EntityFormModal<StudentEditForm>
        open={editingStudent !== null}
        title={b('Edit Student Record', 'শিক্ষার্থীর তথ্য সম্পাদনা')}
        subtitle={editingStudent ? n(editingStudent.studentCode) : undefined}
        submitLabel={b('Save Changes', 'পরিবর্তন সংরক্ষণ')}
        fields={editFields}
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
        entityType={b('Student', 'শিক্ষার্থী')}
        itemLabel={deletingStudent ? `${deletingStudent.name} (${n(deletingStudent.studentCode)})` : ''}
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
