import { useMemo, useState } from 'react';
import { Link, MapPin, Plus, Search } from 'lucide-react';
import type { Department, FacultyMember, SubjectAssignment } from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';
import { TableRowActions } from '../TableActionButtons';

export interface SubjectAssignmentsViewProps {
  assignments: SubjectAssignment[];
  faculty: FacultyMember[];
  onAddAssignment: (assignment: SubjectAssignment) => void;
  onUpdateAssignment: (assignment: SubjectAssignment) => void;
  onDeleteAssignment: (id: string, label: string) => void;
}

type AssignmentFormValues = {
  teacherName: string;
  subject: string;
  gradeLevel: string;
  room: string;
  department: Department;
};

const GRADE_LEVEL_OPTIONS: string[] = [
  'Grade 6',
  'Grade 7',
  'Grade 8',
  'Grade 9',
  'Grade 10',
  'Grade 11',
  'Grade 12',
  'Grades 6–8',
  'Grades 9–12',
  'Grades 11–12',
];

const DEPARTMENTS: Array<'All' | Department> = [
  'All',
  'STEM',
  'Humanities',
  'Arts',
  'Athletics',
];

const DEPT_BADGE: Record<Department, string> = {
  STEM: 'bg-[rgba(var(--theme-primary-rgb),0.14)] text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)]',
  Humanities: 'bg-[rgba(var(--theme-secondary-rgb),0.14)] text-[var(--theme-secondary-text)] ring-1 ring-[rgba(var(--theme-secondary-rgb),0.32)]',
  Arts: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-400/30',
  Athletics: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-400/30',
};

export function SubjectAssignmentsView({
  assignments,
  faculty,
  onAddAssignment,
  onUpdateAssignment,
  onDeleteAssignment,
}: SubjectAssignmentsViewProps) {
  const [search, setSearch] = useState<string>('');
  const [departmentFilter, setDepartmentFilter] = useState<'All' | Department>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingAssignment, setEditingAssignment] = useState<SubjectAssignment | null>(null);
  const [deletingAssignment, setDeletingAssignment] = useState<SubjectAssignment | null>(null);

  const teacherOptions = useMemo(() => {
    const names = Array.from(new Set(faculty.map((member) => member.name)));
    if (editingAssignment && !names.includes(editingAssignment.teacherName)) {
      names.unshift(editingAssignment.teacherName);
    }
    return names.length > 0 ? names : ['Dr. Elena Rostova', 'Marcus Vance', 'Claire Whitaker'];
  }, [faculty, editingAssignment]);

  const assignmentFields: Array<FieldConfig<AssignmentFormValues>> = useMemo(
    () => [
      {
        key: 'teacherName',
        label: 'Faculty Instructor',
        type: 'select',
        options: teacherOptions,
      },
      {
        key: 'subject',
        label: 'Assigned Subject',
        type: 'text',
        placeholder: 'e.g. AP Calculus BC',
      },
      {
        key: 'gradeLevel',
        label: 'Grade Level',
        type: 'select',
        options: GRADE_LEVEL_OPTIONS,
      },
      {
        key: 'room',
        label: 'Classroom / Lab',
        type: 'text',
        placeholder: 'e.g. Room B-204',
      },
      {
        key: 'department',
        label: 'Department',
        type: 'select',
        options: ['STEM', 'Humanities', 'Arts', 'Athletics'],
      },
    ],
    [teacherOptions]
  );

  const filteredAssignments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assignments.filter((item) => {
      const matchesDept = departmentFilter === 'All' || item.department === departmentFilter;
      const matchesSearch =
        q.length === 0 ||
        item.teacherName.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.gradeLevel.toLowerCase().includes(q) ||
        item.room.toLowerCase().includes(q);
      return matchesDept && matchesSearch;
    });
  }, [assignments, search, departmentFilter]);

  const initialValues: AssignmentFormValues = useMemo(
    () =>
      editingAssignment
        ? {
            teacherName: editingAssignment.teacherName,
            subject: editingAssignment.subject,
            gradeLevel: editingAssignment.gradeLevel,
            room: editingAssignment.room,
            department: editingAssignment.department,
          }
        : {
            teacherName: teacherOptions[0] ?? 'Dr. Elena Rostova',
            subject: '',
            gradeLevel: 'Grade 10',
            room: '',
            department: 'STEM',
          },
    [editingAssignment, teacherOptions]
  );

  return (
    <div className="space-y-5">
      <section className="card-enter rounded-2xl theme-glass-panel p-4 sm:p-5 motion-reduce:animate-none">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--theme-text-subtle)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search teacher, subject, grade level, or room..."
              aria-label="Search subject assignments"
              className="h-11 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] pl-10 pr-4 text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-text-subtle)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <label htmlFor="assignments-dept-filter" className="sr-only">
                Filter assignments by department
              </label>
              <select
                id="assignments-dept-filter"
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value as 'All' | Department)}
                className="h-11 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3.5 text-sm text-[var(--theme-text-muted)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept === 'All' ? 'All Departments' : dept}
                  </option>
                ))}
              </select>
            </div>

            <NeuronButton
              variant="cyan"
              size="sm"
              onClick={() => {
                setEditingAssignment(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Assign Subject</span>
            </NeuronButton>
          </div>
        </div>
      </section>

      {filteredAssignments.length === 0 ? (
        <div className="card-enter rounded-2xl theme-glass-panel p-10 text-center motion-reduce:animate-none">
          <p className="font-display text-base font-semibold text-[var(--theme-text)]">No assignments found</p>
          <p className="mt-1 text-xs text-[var(--theme-text-subtle)]">
            Adjust your filter or link a faculty member to a subject and classroom.
          </p>
        </div>
      ) : (
        <>
          <div className="hidden md:block overflow-x-auto rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)]">
            <table className="w-full table-auto text-left text-sm text-[var(--theme-text-muted)]">
              <thead className="border-b border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-[11px] uppercase tracking-wider text-[var(--theme-text-subtle)]">
                <tr>
                  <th scope="col" className="px-4 py-3.5">Instructor</th>
                  <th scope="col" className="px-4 py-3.5">Subject &amp; Grade</th>
                  <th scope="col" className="px-4 py-3.5">Room</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Department</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAssignments.map((item, index) => (
                  <tr
                    key={item.id}
                    style={{ animationDelay: `${index * 25}ms` }}
                    className="border-b border-[var(--theme-border)] last:border-b-0 transition-colors duration-200 hover:bg-[var(--theme-surface-hover)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[rgba(var(--theme-primary-rgb),0.14)] text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)]">
                          <Link className="h-3.5 w-3.5" aria-hidden="true" />
                        </div>
                        <span className="font-medium text-[var(--theme-text)]">{item.teacherName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[var(--theme-text)]">{item.subject}</p>
                      <p className="font-mono text-xs text-[var(--theme-primary-text)] tabular-nums">
                        {item.gradeLevel}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-[var(--theme-text-muted)]">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[var(--theme-text-subtle)]" aria-hidden="true" />
                        <span>{item.room}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${DEPT_BADGE[item.department]}`}
                      >
                        {item.department}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <TableRowActions
                        compact
                        entityLabel={item.subject}
                        onEdit={() => {
                          setEditingAssignment(item);
                          setFormOpen(true);
                        }}
                        onDelete={() => setDeletingAssignment(item)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 md:hidden">
            {filteredAssignments.map((item, index) => (
              <article
                key={item.id}
                style={{ animationDelay: `${index * 25}ms` }}
                className="flex flex-col gap-2.5 rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-semibold text-[var(--theme-text)]">{item.subject}</p>
                    <p className="mt-0.5 truncate text-xs text-[var(--theme-text-subtle)]">
                      {item.teacherName} · {item.gradeLevel} · {item.room}
                    </p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${DEPT_BADGE[item.department]}`}
                  >
                    {item.department}
                  </span>
                </div>

                <div className="flex items-center justify-end border-t border-[var(--theme-border)] pt-3">
                  <TableRowActions
                    entityLabel={item.subject}
                    onEdit={() => {
                      setEditingAssignment(item);
                      setFormOpen(true);
                    }}
                    onDelete={() => setDeletingAssignment(item)}
                  />
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      <EntityFormModal<AssignmentFormValues>
        open={formOpen}
        title={editingAssignment ? 'Edit Subject Assignment' : 'New Subject Assignment'}
        subtitle="Link a faculty instructor to a subject, grade band, and classroom"
        submitLabel={editingAssignment ? 'Save Assignment' : 'Assign Subject'}
        fields={assignmentFields}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingAssignment(null);
        }}
        onSubmit={(values) => {
          if (editingAssignment) {
            onUpdateAssignment({
              ...editingAssignment,
              teacherName: values.teacherName.trim(),
              subject: values.subject.trim(),
              gradeLevel: values.gradeLevel.trim(),
              room: values.room.trim(),
              department: values.department,
            });
          } else {
            onAddAssignment({
              id: `asg-${Date.now()}`,
              teacherName: values.teacherName.trim(),
              subject: values.subject.trim(),
              gradeLevel: values.gradeLevel.trim(),
              room: values.room.trim(),
              department: values.department,
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingAssignment !== null}
        entityType="Subject Assignment"
        itemLabel={
          deletingAssignment ? `${deletingAssignment.subject} (${deletingAssignment.teacherName})` : ''
        }
        onClose={() => setDeletingAssignment(null)}
        onConfirm={() => {
          if (deletingAssignment) {
            onDeleteAssignment(
              deletingAssignment.id,
              `${deletingAssignment.subject} · ${deletingAssignment.teacherName}`
            );
          }
        }}
      />
    </div>
  );
}
