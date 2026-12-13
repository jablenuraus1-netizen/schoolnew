import { useMemo, useState } from 'react';
import { ChevronRight, Edit2, Search, Trash2, UserPlus } from 'lucide-react';
import type { GradeBand, Student, StudentStatus } from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';

export interface StudentsViewProps {
  students: Student[];
  onSelectStudent: (student: Student) => void;
  onOpenAddModal: () => void;
  onUpdateStudent: (student: Student) => void;
  onDeleteStudent: (studentId: string, studentName: string) => void;
}

type StatusFilter = 'All' | StudentStatus;
type GradeFilter = 'All' | GradeBand;

type StudentEditForm = {
  name: string;
  grade: number;
  homeroom: string;
  status: StudentStatus;
  guardianName: string;
  guardianPhone: string;
};

const EDIT_FIELDS: Array<FieldConfig<StudentEditForm>> = [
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
  Active: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30',
  Probation: 'bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/30',
  Graduated: 'bg-violet-500/15 text-violet-300 ring-1 ring-violet-500/30',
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
        name: editingStudent.name,
        grade: editingStudent.grade,
        homeroom: editingStudent.homeroom,
        status: editingStudent.status,
        guardianName: editingStudent.guardianName,
        guardianPhone: editingStudent.guardianPhone,
      }
    : {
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
        className="card-enter rounded-2xl bg-white/5 p-4 backdrop-blur ring-1 ring-white/10 sm:p-5 motion-reduce:animate-none"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search student, ID, homeroom, or guardian..."
                aria-label="Search students"
                className="h-11 w-full rounded-xl border border-slate-800 bg-[#0d1322] pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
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
                className="h-11 w-full rounded-xl border border-slate-800 bg-[#0d1322] px-3.5 text-sm text-slate-200 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/25 sm:w-40"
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
            <div
              role="group"
              aria-label="Filter by student status"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-800 bg-[#0d1322] p-1"
            >
              {STATUS_OPTIONS.map((status) => {
                const active = statusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    aria-pressed={active}
                    className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 motion-reduce:transition-none ${
                      active
                        ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40'
                        : 'text-slate-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>

            <NeuronButton variant="cyan" size="sm" onClick={onOpenAddModal}>
              <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add Student</span>
            </NeuronButton>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
          <span className="tabular-nums">
            Showing {filteredStudents.length} of {students.length} students
          </span>
          {(searchQuery || gradeFilter !== 'All' || statusFilter !== 'All') ? (
            <button
              type="button"
              onClick={handleResetFilters}
              className="font-medium text-cyan-300 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              Reset filters
            </button>
          ) : null}
        </div>
      </section>

      {filteredStudents.length === 0 ? (
        <div
          style={{ animationDelay: '60ms' }}
          className="card-enter flex flex-col items-center justify-center rounded-2xl bg-white/5 px-6 py-12 text-center ring-1 ring-white/10 motion-reduce:animate-none"
        >
          <p className="font-display text-base font-semibold text-white">
            No matching student records
          </p>
          <p className="mt-1 max-w-sm text-xs text-slate-400">
            Adjust the search term, grade band, or enrollment status filter to view student records.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 rounded-xl bg-white/10 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 motion-reduce:transition-none"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <>
          <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-800 bg-[#0d1322]">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="border-b border-slate-800 bg-white/5 text-xs uppercase tracking-wider text-slate-400">
                <tr>
                  <th scope="col" className="px-5 py-3.5">Student</th>
                  <th scope="col" className="px-4 py-3.5">Grade</th>
                  <th scope="col" className="px-4 py-3.5">Homeroom</th>
                  <th scope="col" className="px-4 py-3.5">Guardian</th>
                  <th scope="col" className="px-4 py-3.5 text-right">GPA</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Attendance</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Status</th>
                  <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student, index) => (
                  <tr
                    key={student.id}
                    onClick={() => onSelectStudent(student)}
                    style={{ animationDelay: `${index * 30}ms` }}
                    className="group cursor-pointer border-b border-slate-800/50 transition-colors duration-200 hover:bg-white/5 animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-white">{student.name}</p>
                      <p className="font-mono text-xs text-slate-400 tabular-nums">
                        {student.studentCode}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-slate-300 tabular-nums">
                      Grade {student.grade}
                    </td>
                    <td className="px-4 py-3.5 text-slate-300">{student.homeroom}</td>
                    <td className="px-4 py-3.5 text-slate-300">{student.guardianName}</td>
                    <td className="px-4 py-3.5 text-right font-mono text-white tabular-nums">
                      {student.gpa.toFixed(2)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-cyan-200 tabular-nums">
                      {student.attendanceRate}%
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <span
                        className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[student.status]}`}
                      >
                        {student.status}
                      </span>
                    </td>
                    <td
                      className="px-5 py-3.5 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center justify-end gap-1.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 motion-reduce:transition-none">
                        <button
                          type="button"
                          onClick={() => setEditingStudent(student)}
                          aria-label={`Edit ${student.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 motion-reduce:transition-none"
                        >
                          <Edit2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingStudent(student)}
                          aria-label={`Delete ${student.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-500/15 hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 motion-reduce:transition-none"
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

          <div className="flex flex-col gap-3 md:hidden">
            {filteredStudents.map((student, index) => (
              <div
                key={student.id}
                style={{ animationDelay: `${index * 30}ms` }}
                className="flex flex-col gap-2 rounded-xl border border-slate-800 bg-[#0d1322] p-4 shadow-lg animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100"
              >
                <div className="flex items-start justify-between gap-2 pb-1">
                  <button
                    type="button"
                    onClick={() => onSelectStudent(student)}
                    className="min-w-0 flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                  >
                    <p className="truncate font-display text-sm font-semibold text-white">
                      {student.name}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-slate-400 tabular-nums">
                      {student.studentCode}
                    </p>
                  </button>
                  <span
                    className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[student.status]}`}
                  >
                    {student.status}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="shrink-0 text-slate-400">Grade &amp; Room</span>
                  <span className="min-w-0 truncate font-medium text-white tabular-nums">
                    Grade {student.grade} · {student.homeroom}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="shrink-0 text-slate-400">Guardian</span>
                  <span className="min-w-0 truncate font-medium text-white">
                    {student.guardianName}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="shrink-0 text-slate-400">GPA &amp; Attendance</span>
                  <span className="font-mono font-medium text-cyan-200 tabular-nums">
                    {student.gpa.toFixed(2)} · {student.attendanceRate}%
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-end gap-2 border-t border-slate-800 pt-3">
                  <button
                    type="button"
                    onClick={() => onSelectStudent(student)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10"
                  >
                    <span>Profile</span>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingStudent(student)}
                    aria-label={`Edit ${student.name}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/15 px-2.5 py-1.5 text-xs font-medium text-cyan-200 ring-1 ring-cyan-400/30 hover:bg-cyan-500/25"
                  >
                    <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingStudent(student)}
                    aria-label={`Delete ${student.name}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2.5 py-1.5 text-xs font-medium text-rose-300 ring-1 ring-rose-500/30 hover:bg-rose-500/25"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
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
            onDeleteStudent(deletingStudent.id, deletingStudent.name);
          }
        }}
      />
    </div>
  );
}
