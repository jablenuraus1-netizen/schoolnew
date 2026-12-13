import { useMemo, useState } from 'react';
import { BookOpenCheck, Edit2, Mail, MapPin, Plus, Trash2 } from 'lucide-react';
import type { Department, FacultyMember } from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';

export interface FacultyViewProps {
  faculty: FacultyMember[];
  onAddFaculty: (member: FacultyMember) => void;
  onUpdateFaculty: (member: FacultyMember) => void;
  onDeleteFaculty: (id: string, name: string) => void;
}

type DepartmentFilter = 'All' | Department;

type FacultyFormValues = {
  name: string;
  role: string;
  department: Department;
  email: string;
  room: string;
  subjects: string[];
  weeklyPeriods: number;
  maxWeeklyPeriods: number;
};

const FACULTY_FIELDS: Array<FieldConfig<FacultyFormValues>> = [
  { key: 'name', label: 'Faculty Name', type: 'text', placeholder: 'e.g. Dr. Maya Chen' },
  { key: 'role', label: 'Academic Title', type: 'text', placeholder: 'e.g. AP Physics Instructor' },
  {
    key: 'department',
    label: 'Department',
    type: 'select',
    options: ['STEM', 'Humanities', 'Arts', 'Athletics'],
  },
  { key: 'room', label: 'Assigned Room', type: 'text', placeholder: 'e.g. Lab S-210' },
  { key: 'email', label: 'Campus Email', type: 'text', placeholder: 'mchen@oakridge.edu' },
  {
    key: 'subjects',
    label: 'Assigned Subjects (comma separated)',
    type: 'array',
    placeholder: 'AP Physics, Honors Chemistry',
  },
  { key: 'weeklyPeriods', label: 'Weekly Periods', type: 'number', min: 1, max: 35 },
  { key: 'maxWeeklyPeriods', label: 'Max Weekly Capacity', type: 'number', min: 5, max: 40 },
];

const EMPTY_FORM: FacultyFormValues = {
  name: '',
  role: '',
  department: 'STEM',
  email: '',
  room: '',
  subjects: [],
  weeklyPeriods: 18,
  maxWeeklyPeriods: 24,
};

const DEPARTMENT_FILTERS: DepartmentFilter[] = [
  'All',
  'STEM',
  'Humanities',
  'Arts',
  'Athletics',
];

const DEPARTMENT_ACCENTS: Record<Department, string> = {
  STEM: 'bg-[rgba(var(--theme-primary-rgb),0.14)] text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)]',
  Humanities: 'bg-[rgba(var(--theme-secondary-rgb),0.14)] text-[var(--theme-secondary-text)] ring-1 ring-[rgba(var(--theme-secondary-rgb),0.32)]',
  Arts: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-400/30',
  Athletics: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-400/30',
};

export function FacultyView({
  faculty,
  onAddFaculty,
  onUpdateFaculty,
  onDeleteFaculty,
}: FacultyViewProps) {
  const [departmentFilter, setDepartmentFilter] = useState<DepartmentFilter>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingMember, setEditingMember] = useState<FacultyMember | null>(null);
  const [deletingMember, setDeletingMember] = useState<FacultyMember | null>(null);

  const filteredFaculty = useMemo(() => {
    if (departmentFilter === 'All') {
      return faculty;
    }
    return faculty.filter((member) => member.department === departmentFilter);
  }, [faculty, departmentFilter]);

  const initialValues: FacultyFormValues = editingMember
    ? {
        name: editingMember.name,
        role: editingMember.role,
        department: editingMember.department,
        email: editingMember.email,
        room: editingMember.room,
        subjects: editingMember.subjects,
        weeklyPeriods: editingMember.weeklyPeriods,
        maxWeeklyPeriods: editingMember.maxWeeklyPeriods,
      }
    : EMPTY_FORM;

  return (
    <div className="space-y-5">
      <section
        style={{ animationDelay: '0ms' }}
        className="card-enter flex flex-col gap-3 rounded-2xl theme-glass-panel p-4 lg:flex-row lg:items-center lg:justify-between sm:p-5 motion-reduce:animate-none"
      >
        <div>
          <h2 className="font-display text-base font-semibold text-[var(--theme-text)]">
            Department Directory
          </h2>
          <p className="text-xs text-[var(--theme-text-subtle)]">
            Weekly teaching periods and homeroom advisory load
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Filter faculty by department"
            className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-1"
          >
            {DEPARTMENT_FILTERS.map((dept) => {
              const active = departmentFilter === dept;
              return (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setDepartmentFilter(dept)}
                  aria-pressed={active}
                  className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none ${
                    active
                      ? 'theme-segment-active'
                      : 'text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]'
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
              setEditingMember(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Add Faculty</span>
          </NeuronButton>
        </div>
      </section>

      {filteredFaculty.length === 0 ? (
        <div className="animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 rounded-2xl theme-glass-panel p-10 text-center">
          <p className="font-display text-base font-semibold text-[var(--theme-text)]">No faculty found</p>
          <p className="mt-1 text-xs text-[var(--theme-text-subtle)]">
            Adjust your department filter or add a new faculty member.
          </p>
        </div>
      ) : (
        <section
          aria-label="Faculty Members"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {filteredFaculty.map((member, index) => {
            const loadPct = Math.round(
              (member.weeklyPeriods / Math.max(1, member.maxWeeklyPeriods)) * 100
            );

            return (
              <article
                key={member.id}
                style={{ animationDelay: `${index * 30}ms` }}
                className="flex h-full flex-col justify-between rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[rgba(var(--theme-primary-rgb),0.55)] hover:shadow-[0_10px_28px_-8px_rgba(var(--theme-primary-rgb),0.22)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <div className="min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-display text-base font-semibold text-[var(--theme-text)]">
                        {member.name}
                      </h3>
                      <p className="mt-0.5 truncate text-xs text-[var(--theme-text-subtle)]">{member.role}</p>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${DEPARTMENT_ACCENTS[member.department]}`}
                    >
                      {member.department}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--theme-text-muted)]">
                    <span className="inline-flex min-w-0 items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--theme-text-subtle)]" aria-hidden="true" />
                      <span className="truncate">{member.room}</span>
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1.5">
                      <BookOpenCheck className="h-3.5 w-3.5 text-[var(--theme-text-subtle)]" aria-hidden="true" />
                      <span className="tabular-nums">{member.adviseeCount} advisees</span>
                    </span>
                  </div>

                  <div className="mt-4 border-t border-[var(--theme-border)] pt-3">
                    <p className="text-xs font-medium text-[var(--theme-text-subtle)]">Assigned Subjects</p>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--theme-text-muted)]">
                      {member.subjects.join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="mt-5 min-w-0">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate text-[var(--theme-text-subtle)]">Weekly Load</span>
                    <span className="shrink-0 font-mono text-[var(--theme-text)] tabular-nums">
                      {member.weeklyPeriods}/{member.maxWeeklyPeriods} ({loadPct}%)
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--theme-chart-grid)]">
                    <div
                      style={{ width: `${Math.min(loadPct, 100)}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-secondary)] to-emerald-500 transition-all duration-500 motion-reduce:transition-none"
                    />
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <a
                      href={`mailto:${member.email}`}
                      className="inline-flex min-w-0 flex-1 items-center gap-1.5 truncate text-xs text-[var(--theme-primary-text)] hover:text-[var(--theme-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)]"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{member.email}</span>
                    </a>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingMember(member);
                          setFormOpen(true);
                        }}
                        aria-label={`Edit ${member.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--theme-text-subtle)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none"
                      >
                        <Edit2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingMember(member)}
                        aria-label={`Delete ${member.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--theme-text-subtle)] transition-colors hover:bg-rose-500/15 hover:text-rose-700 dark:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 motion-reduce:transition-none"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      <EntityFormModal<FacultyFormValues>
        open={formOpen}
        title={editingMember ? 'Edit Faculty Assignment' : 'Add Faculty Member'}
        subtitle="Manage department roster and comma-separated subjects"
        submitLabel={editingMember ? 'Save Changes' : 'Add Faculty'}
        fields={FACULTY_FIELDS}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingMember(null);
        }}
        onSubmit={(values) => {
          const subjects = values.subjects.length > 0 ? values.subjects : ['Advisory'];

          if (editingMember) {
            onUpdateFaculty({
              ...editingMember,
              name: values.name.trim(),
              role: values.role.trim(),
              department: values.department,
              email: values.email.trim(),
              room: values.room.trim(),
              subjects,
              weeklyPeriods: values.weeklyPeriods,
              maxWeeklyPeriods: Math.max(values.weeklyPeriods, values.maxWeeklyPeriods),
            });
          } else {
            onAddFaculty({
              id: `fac-${Date.now()}`,
              name: values.name.trim(),
              role: values.role.trim(),
              department: values.department,
              email: values.email.trim(),
              room: values.room.trim(),
              subjects,
              weeklyPeriods: values.weeklyPeriods,
              maxWeeklyPeriods: Math.max(values.weeklyPeriods, values.maxWeeklyPeriods),
              adviseeCount: 14,
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingMember !== null}
        entityType="Faculty Member"
        itemLabel={deletingMember ? deletingMember.name : ''}
        onClose={() => setDeletingMember(null)}
        onConfirm={() => {
          if (deletingMember) {
            onDeleteFaculty(deletingMember.id, deletingMember.name);
          }
        }}
      />
    </div>
  );
}
