import { useMemo, useState } from 'react';
import { Search, UserPlus } from 'lucide-react';
import type { GradeBand, PrintDocumentPayload, Student, StudentStatus } from '../../types/school';
import {
  getEntityPhoto,
  guardianPhotoKey,
  removeEntityPhoto,
  saveEntityPhoto,
} from '../../lib/mediaStorage';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityAvatar } from '../EntityAvatar';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';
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
  Active: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-600/25 dark:ring-emerald-500/30',
  Probation: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-600/25 dark:ring-rose-500/30',
  Graduated: 'bg-[rgba(var(--theme-secondary-rgb),0.14)] text-[var(--theme-secondary-text)] ring-1 ring-[rgba(var(--theme-secondary-rgb),0.32)]',
};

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

export function StudentsView({
  students,
  onSelectStudent,
  onOpenAddModal,
  onUpdateStudent,
  onDeleteStudent,
  onPrintDocument,
}: StudentsViewProps) {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [gradeFilter, setGradeFilter] = useState<GradeFilter>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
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
    const parsed = Number(rawValue);
    if (
      parsed === 6 ||
      parsed === 7 ||
      parsed === 8 ||
      parsed === 9 ||
      parsed === 10 ||
      parsed === 11 ||
      parsed === 12
    ) {
      setGradeFilter(parsed);
    }
  };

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

  return (
    <div className="space-y-5">
      <section
        style={{ animationDelay: '0ms' }}
        className="card-enter rounded-2xl theme-glass-panel p-4 sm:p-5 motion-reduce:animate-none"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--theme-text-subtle)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search student, ID, homeroom, or guardian..."
                aria-label="Search students"
                className="h-11 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] pl-10 pr-4 text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-text-subtle)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
              />
            </div>

            <div className="shrink-0">
              <label htmlFor="grade-filter-select" className="sr-only">
                Filter by grade level
              </label>
              <select
                id="grade-filter-select"
                value={gradeFilter === 'All' ? 'All' : String(gradeFilter)}
                onChange={(e) => handleGradeChange(e.target.value)}
                className="h-11 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3.5 text-sm text-[var(--theme-text-muted)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)] sm:w-40"
              >
                <option value="All">All Grades</option>
                {GRADE_OPTIONS.map((grade) => (
                  <option key={grade} value={String(grade)}>
                    Grade {grade}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="shrink-0">
              <label htmlFor="student-status-filter-select" className="sr-only">
                Filter by student status
              </label>
              <select
                id="student-status-filter-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                className="h-11 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3.5 text-sm text-[var(--theme-text-muted)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status === 'All' ? 'All Statuses' : status}
                  </option>
                ))}
              </select>
            </div>

            <NeuronButton variant="cyan" size="sm" onClick={onOpenAddModal}>
              <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add Student</span>
            </NeuronButton>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-[var(--theme-text-subtle)]">
          <span className="tabular-nums">
            Showing {filteredStudents.length} of {students.length} students
          </span>
          {(searchQuery || gradeFilter !== 'All' || statusFilter !== 'All') ? (
            <button
              type="button"
              onClick={handleResetFilters}
              className="font-medium text-[var(--theme-primary-text)] hover:text-[var(--theme-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)]"
            >
              Reset filters
            </button>
          ) : null}
        </div>
      </section>

      {filteredStudents.length === 0 ? (
        <div
          style={{ animationDelay: '60ms' }}
          className="card-enter flex flex-col items-center justify-center rounded-2xl theme-glass-panel px-6 py-12 text-center motion-reduce:animate-none"
        >
          <p className="font-display text-base font-semibold text-[var(--theme-text)]">
            No matching student records
          </p>
          <p className="mt-1 max-w-sm text-xs text-[var(--theme-text-subtle)]">
            Adjust the search term, grade band, or enrollment status filter to view student records.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 rounded-xl bg-[var(--theme-surface-hover)] px-4 py-2 text-xs font-medium text-[var(--theme-text)] transition-colors hover:bg-[var(--theme-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <>
          <div className="hidden md:block overflow-x-auto rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)]">
            <table className="w-full table-auto text-left text-sm text-[var(--theme-text-muted)]">
              <thead className="border-b border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-[11px] uppercase tracking-wider text-[var(--theme-text-subtle)]">
                <tr>
                  <th scope="col" className="px-4 py-3.5">Student</th>
                  <th scope="col" className="px-4 py-3.5">Placement</th>
                  <th scope="col" className="px-4 py-3.5">Guardian</th>
                  <th scope="col" className="px-4 py-3.5 text-right">GPA / Att.</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Status</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student, index) => (
                  <tr
                    key={student.id}
                    onClick={() => onSelectStudent(student)}
                    style={{ animationDelay: `${index * 25}ms` }}
                    className="group cursor-pointer border-b border-[var(--theme-border)] last:border-b-0 transition-colors duration-200 hover:bg-[var(--theme-surface-hover)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <EntityAvatar entityId={student.id} name={student.name} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-[var(--theme-text)]">{student.name}</p>
                          <p className="font-mono text-xs text-[var(--theme-text-subtle)] tabular-nums">
                            {student.studentCode}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <p className="font-medium text-[var(--theme-text)] tabular-nums">Grade {student.grade}</p>
                      <p className="text-xs text-[var(--theme-text-subtle)]">{student.homeroom}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <EntityAvatar
                          entityId={guardianPhotoKey(student.id)}
                          name={student.guardianName}
                          size="xs"
                          tone="emerald"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-[var(--theme-text)]">{student.guardianName}</p>
                          <p className="font-mono text-xs text-[var(--theme-text-subtle)] tabular-nums">
                            {student.guardianPhone}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap tabular-nums">
                      <p className="font-mono font-semibold text-[var(--theme-text)]">
                        {student.gpa.toFixed(2)} GPA
                      </p>
                      <p className="font-mono text-xs text-[var(--theme-primary-text)]">
                        {student.attendanceRate}% present
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span
                        className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[student.status]}`}
                      >
                        {student.status}
                      </span>
                    </td>
                    <td
                      className="px-4 py-3 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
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
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 md:hidden">
            {filteredStudents.map((student, index) => (
              <article
                key={student.id}
                style={{ animationDelay: `${index * 25}ms` }}
                className="flex flex-col gap-3 rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100"
              >
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectStudent(student)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)]"
                  >
                    <EntityAvatar entityId={student.id} name={student.name} size="md" />
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-semibold text-[var(--theme-text)]">
                        {student.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--theme-text-subtle)] tabular-nums">
                        {student.studentCode} · Grade {student.grade} · {student.homeroom}
                      </p>
                    </div>
                  </button>
                  <span
                    className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[student.status]}`}
                  >
                    {student.status}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--theme-text-muted)]">
                  <div className="flex items-center gap-2 min-w-0">
                    <EntityAvatar
                      entityId={guardianPhotoKey(student.id)}
                      name={student.guardianName}
                      size="xs"
                      tone="emerald"
                    />
                    <span className="truncate">{student.guardianName}</span>
                  </div>
                  <span className="font-mono font-medium text-[var(--theme-primary-text)] tabular-nums">
                    {student.gpa.toFixed(2)} GPA · {student.attendanceRate}%
                  </span>
                </div>

                <div className="flex items-center justify-end border-t border-[var(--theme-border)] pt-3">
                  <TableRowActions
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
                    printLabel="ID"
                    onEdit={() => setEditingStudent(student)}
                    onDelete={() => setDeletingStudent(student)}
                  />
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      <EntityFormModal<StudentEditForm>
        open={editingStudent !== null}
        title="Edit Student Record"
        subtitle={editingStudent ? `${editingStudent.studentCode}` : undefined}
        submitLabel="Save Changes"
        fields={EDIT_FIELDS}
        initialValues={editInitialValues}
        onClose={() => setEditingStudent(null)}
        onSubmit={(values) => {
          if (!editingStudent) {
            return;
          }
          if (values.photo) {
            saveEntityPhoto(editingStudent.id, values.photo);
          } else {
            removeEntityPhoto(editingStudent.id);
          }
          const gKey = guardianPhotoKey(editingStudent.id);
          if (values.guardianPhoto) {
            saveEntityPhoto(gKey, values.guardianPhoto);
          } else {
            removeEntityPhoto(gKey);
          }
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
    </div>
  );
}
