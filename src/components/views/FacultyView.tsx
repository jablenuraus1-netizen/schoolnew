import { useMemo, useState } from 'react';
import { BookOpenCheck, Mail, MapPin, Plus, Users } from 'lucide-react';
import { PageLayout } from '../../layouts/PageLayout';
import type { Department, FacultyMember, PrintDocumentPayload } from '../../types/school';
import { getEntityPhoto, removeEntityPhoto, saveEntityPhoto } from '../../lib/mediaStorage';
import { Card, CardGrid } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EmptyState } from '../EmptyState';
import { EntityAvatar } from '../EntityAvatar';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { StatCard } from '../StatCard';
import { TableRowActions } from '../TableActionButtons';

export interface FacultyViewProps {
  faculty: FacultyMember[];
  onAddFaculty: (member: FacultyMember) => void;
  onUpdateFaculty: (member: FacultyMember) => void;
  onDeleteFaculty: (id: string, name: string) => void;
  onPrintDocument?: (payload: PrintDocumentPayload) => void;
}

type DepartmentFilter = 'All' | Department;

type FacultyFormValues = {
  photo: string;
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
  { key: 'photo', label: 'Faculty Portrait', type: 'photo', required: false },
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
  photo: '',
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
  STEM: 'bg-sky-500/15 text-sky-600 dark:text-sky-300 ring-1 ring-sky-500/30',
  Humanities: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 ring-1 ring-indigo-500/30',
  Arts: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  Athletics: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 ring-1 ring-amber-500/30',
};

export function FacultyView({
  faculty,
  onAddFaculty,
  onUpdateFaculty,
  onDeleteFaculty,
  onPrintDocument,
}: FacultyViewProps) {
  const [departmentFilter, setDepartmentFilter] = useState<DepartmentFilter>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingMember, setEditingMember] = useState<FacultyMember | null>(null);
  const [deletingMember, setDeletingMember] = useState<FacultyMember | null>(null);

  const filteredFaculty = useMemo(() => {
    if (departmentFilter === 'All') return faculty;
    return faculty.filter((member) => member.department === departmentFilter);
  }, [faculty, departmentFilter]);

  const totalWeeklyPeriods = useMemo(
    () => faculty.reduce((sum, f) => sum + f.weeklyPeriods, 0),
    [faculty]
  );

  const initialValues: FacultyFormValues = editingMember
    ? {
        photo: getEntityPhoto(editingMember.id) ?? '',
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
    <PageLayout>
      <PageHeader
        title="Department Faculty"
        subtitle="Manage weekly teaching periods, homeroom advisory load, portraits, and ID badges"
        actions={
          <>
            <select
              id="faculty-dept-filter"
              aria-label="Filter faculty by department"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value as DepartmentFilter)}
              className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
            >
              {DEPARTMENT_FILTERS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept === 'All' ? 'All Departments' : dept}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                setEditingMember(null);
                setFormOpen(true);
              }}
              className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-white hover:opacity-95"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Faculty</span>
            </button>
          </>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Active Instructors" value={faculty.length} icon={Users} tone="accent" />
        <StatCard label="Weekly Teaching Load" value={`${totalWeeklyPeriods} periods`} icon={BookOpenCheck} tone="success" />
        <StatCard label="Filtered View" value={filteredFaculty.length} caption={departmentFilter} tone="accent" />
      </section>

      {filteredFaculty.length === 0 ? (
        <EmptyState
          title="No faculty members found"
          message="Adjust the department filter or enroll a new faculty instructor."
          action={
            <button
              type="button"
              onClick={() => setDepartmentFilter('All')}
              className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[14px] font-medium text-[var(--text)]"
            >
              Show All Departments
            </button>
          }
        />
      ) : (
        <CardGrid>
          {filteredFaculty.map((member) => {
            const loadPct = Math.round(
              (member.weeklyPeriods / Math.max(1, member.maxWeeklyPeriods)) * 100
            );

            return (
              <Card
                key={member.id}
                footer={
                  <div className="flex w-full items-center justify-between gap-2">
                    <a
                      href={`mailto:${member.email}`}
                      className="inline-flex min-w-0 flex-1 items-center gap-1.5 text-[12px] text-[var(--accent)] hover:underline wrap-anywhere"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{member.email}</span>
                    </a>
                    <TableRowActions
                      compact
                      entityLabel={member.name}
                      onPrint={
                        onPrintDocument
                          ? () =>
                              onPrintDocument({
                                kind: 'id-card',
                                roleLabel: 'Faculty',
                                entityId: member.id,
                                personName: member.name,
                                codeOrId: member.id.toUpperCase(),
                                departmentOrGrade: `${member.department} · ${member.room}`,
                                subtitle: member.role,
                                validThru: '2027-08-31',
                                secondaryLine: `Subjects: ${member.subjects.join(', ')}`,
                                tertiaryLine: member.email,
                              })
                          : undefined
                      }
                      printKind="id"
                      printLabel="ID Card"
                      onEdit={() => {
                        setEditingMember(member);
                        setFormOpen(true);
                      }}
                      onDelete={() => setDeletingMember(member)}
                    />
                  </div>
                }
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <EntityAvatar entityId={member.id} name={member.name} size="md" />
                    <div className="min-w-0 flex-1">
                      <h3 className="m-0 text-[16px] font-semibold text-[var(--text)] wrap-anywhere">
                        {member.name}
                      </h3>
                      <p className="m-0 mt-0.5 text-[12px] text-[var(--text-muted)] wrap-anywhere">
                        {member.role}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${DEPARTMENT_ACCENTS[member.department]}`}
                  >
                    {member.department}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{member.room}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <BookOpenCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{member.adviseeCount} advisees</span>
                  </span>
                </div>

                <div className="border-t border-[var(--border)] pt-3">
                  <p className="m-0 text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                    Assigned Subjects
                  </p>
                  <p className="m-0 mt-1 text-[14px] text-[var(--text)] wrap-anywhere">
                    {member.subjects.join(' · ')}
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 text-[12px]">
                    <span className="text-[var(--text-muted)]">Weekly Load</span>
                    <span className="font-mono font-semibold text-[var(--text)] tabular-nums">
                      {member.weeklyPeriods}/{member.maxWeeklyPeriods} ({loadPct}%)
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-[var(--radius-sm)] bg-[var(--surface-2)]">
                    <div
                      style={{ width: `${Math.min(loadPct, 100)}%`, backgroundColor: 'var(--accent)' }}
                      className="h-full rounded-[var(--radius-sm)]"
                    />
                  </div>
                </div>
              </Card>
            );
          })}
        </CardGrid>
      )}

      <EntityFormModal<FacultyFormValues>
        open={formOpen}
        title={editingMember ? 'Edit Faculty Assignment' : 'Add Faculty Member'}
        subtitle="Manage department roster, portrait, and comma-separated subjects"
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
            if (values.photo) saveEntityPhoto(editingMember.id, values.photo);
            else removeEntityPhoto(editingMember.id);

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
            const newId = `fac-${Date.now()}`;
            if (values.photo) saveEntityPhoto(newId, values.photo);

            onAddFaculty({
              id: newId,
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
            removeEntityPhoto(deletingMember.id);
            onDeleteFaculty(deletingMember.id, deletingMember.name);
          }
        }}
      />
    </PageLayout>
  );
}
