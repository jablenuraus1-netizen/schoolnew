import { useMemo, useState } from 'react';
import { Edit2, Link, MapPin, Plus, Search, Trash2 } from 'lucide-react';
import type { Department, FacultyMember, SubjectAssignment } from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';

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
  STEM: 'bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-400/30',
  Humanities: 'bg-violet-500/15 text-violet-300 ring-1 ring-violet-400/30',
  Arts: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30',
  Athletics: 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/30',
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
      <section className="card-enter rounded-2xl bg-white/5 p-4 backdrop-blur ring-1 ring-white/10 sm:p-5 motion-reduce:animate-none">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search teacher, subject, grade level, or room..."
              aria-label="Search subject assignments"
              className="h-11 w-full rounded-xl border border-slate-800 bg-[#0d1322] pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filter assignments by department"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-800 bg-[#0d1322] p-1"
            >
              {DEPARTMENTS.map((dept) => {
                const active = departmentFilter === dept;
                return (
                  <button
                    key={dept}
                    type="button"
                    onClick={() => setDepartmentFilter(dept)}
                    aria-pressed={active}
                    className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 motion-reduce:transition-none ${
                      active
                        ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40'
                        : 'text-slate-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {dept}
                  </button>
                );
              })}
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
        <div className="card-enter rounded-2xl bg-white/5 p-10 text-center ring-1 ring-white/10 motion-reduce:animate-none">
          <p className="font-display text-base font-semibold text-white">No assignments found</p>
          <p className="mt-1 text-xs text-slate-400">
            Adjust your filter or link a faculty member to a subject and classroom.
          </p>
        </div>
      ) : (
        <>
          <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-800 bg-[#0d1322]">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="border-b border-slate-800 bg-white/5 text-xs uppercase tracking-wider text-slate-400">
                <tr>
                  <th scope="col" className="px-5 py-3.5">Instructor</th>
                  <th scope="col" className="px-4 py-3.5">Subject</th>
                  <th scope="col" className="px-4 py-3.5">Grade Level</th>
                  <th scope="col" className="px-4 py-3.5">Room</th>
                  <th scope="col" className="px-4 py-3.5">Department</th>
                  <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAssignments.map((item, index) => (
                  <tr
                    key={item.id}
                    style={{ animationDelay: `${index * 30}ms` }}
                    className="group border-b border-slate-800/50 transition-colors duration-200 hover:bg-white/5 animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-400/30">
                          <Link className="h-3.5 w-3.5" aria-hidden="true" />
                        </div>
                        <span className="font-medium text-white">{item.teacherName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-200">{item.subject}</td>
                    <td className="px-4 py-3.5 font-mono text-xs text-cyan-200 tabular-nums">
                      {item.gradeLevel}
                    </td>
                    <td className="px-4 py-3.5 text-slate-300">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        <span>{item.room}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${DEPT_BADGE[item.department]}`}
                      >
                        {item.department}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 motion-reduce:transition-none">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingAssignment(item);
                            setFormOpen(true);
                          }}
                          aria-label={`Edit ${item.subject}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-cyan-300"
                        >
                          <Edit2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingAssignment(item)}
                          aria-label={`Delete ${item.subject}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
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
            {filteredAssignments.map((item, index) => (
              <div
                key={item.id}
                style={{ animationDelay: `${index * 30}ms` }}
                className="flex flex-col gap-2 rounded-xl border border-slate-800 bg-[#0d1322] p-4 shadow-lg animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100"
              >
                <div className="flex items-start justify-between gap-2 pb-1">
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-semibold text-white">{item.subject}</p>
                    <p className="mt-0.5 truncate text-xs text-slate-400">{item.teacherName}</p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${DEPT_BADGE[item.department]}`}
                  >
                    {item.department}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="shrink-0 text-slate-400">Grade Level</span>
                  <span className="min-w-0 truncate font-mono font-medium text-cyan-200 tabular-nums">
                    {item.gradeLevel}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="shrink-0 text-slate-400">Room</span>
                  <span className="min-w-0 truncate font-medium text-white">{item.room}</span>
                </div>

                <div className="mt-2 flex items-center justify-end gap-2 border-t border-slate-800 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAssignment(item);
                      setFormOpen(true);
                    }}
                    aria-label={`Edit ${item.subject}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/15 px-2.5 py-1.5 text-xs font-medium text-cyan-200 ring-1 ring-cyan-400/30 hover:bg-cyan-500/25"
                  >
                    <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingAssignment(item)}
                    aria-label={`Delete ${item.subject}`}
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
