import { useMemo, useState } from 'react';
import { IdCard, Plus, Search, UserCheck } from 'lucide-react';
import {
  getEntityPhoto,
  removeEntityPhoto,
  saveEntityPhoto,
} from '../../lib/mediaStorage';
import type {
  PrintDocumentPayload,
  SubstituteStatus,
  SubstituteTeacher,
} from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityAvatar } from '../EntityAvatar';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';
import { LovelyActionButton, TableRowActions } from '../TableActionButtons';

export interface SubstitutesViewProps {
  substitutes: SubstituteTeacher[];
  onAddSubstitute: (sub: SubstituteTeacher) => void;
  onUpdateSubstitute: (sub: SubstituteTeacher) => void;
  onDeleteSubstitute: (id: string, name: string) => void;
  onPrintDocument?: (payload: PrintDocumentPayload) => void;
}

type SubFormValues = {
  photo: string;
  name: string;
  phone: string;
  email: string;
  subjects: string[];
  dailyRate: number;
  credentials: string;
  status: SubstituteStatus;
  coveringFor: string;
  assignedRoom: string;
};

const SUB_FIELDS: Array<FieldConfig<SubFormValues>> = [
  {
    key: 'photo',
    label: 'Substitute Portrait',
    type: 'photo',
    required: false,
    placeholder: 'Photo appears on faculty rosters and temporary campus ID pass',
  },
  { key: 'name', label: 'Full Name', type: 'text', placeholder: 'e.g. Caroline Okafor' },
  { key: 'phone', label: 'Phone Number', type: 'text', placeholder: '(503) 555-0312' },
  { key: 'email', label: 'Email Address', type: 'text', placeholder: 'name@oakridge.edu' },
  {
    key: 'subjects',
    label: 'Certified Subjects (comma separated)',
    type: 'array',
    placeholder: 'AP Calculus BC, Algebra II',
  },
  { key: 'dailyRate', label: 'Daily Coverage Rate (USD)', type: 'number', min: 100, max: 2000 },
  {
    key: 'credentials',
    label: 'License / Credentials',
    type: 'text',
    placeholder: 'M.Ed. Secondary Math · Licensed',
  },
  {
    key: 'status',
    label: 'Availability Status',
    type: 'select',
    options: ['Available', 'Assigned', 'On Leave'],
  },
  {
    key: 'coveringFor',
    label: 'Covering For',
    type: 'text',
    placeholder: 'Faculty member name or On Standby',
  },
  {
    key: 'assignedRoom',
    label: 'Assigned Room',
    type: 'text',
    placeholder: 'Room B-204 or Unassigned',
  },
];

const EMPTY_FORM: SubFormValues = {
  photo: '',
  name: '',
  phone: '',
  email: '',
  subjects: [],
  dailyRate: 250,
  credentials: '',
  status: 'Available',
  coveringFor: 'On Standby',
  assignedRoom: 'Unassigned',
};

const STATUS_BADGE: Record<SubstituteStatus, string> = {
  Available:
    'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-600/25 dark:ring-emerald-500/30',
  Assigned:
    'bg-[rgba(var(--theme-primary-rgb),0.14)] text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)]',
  'On Leave':
    'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-600/25 dark:ring-amber-500/30',
};

export function SubstitutesView({
  substitutes,
  onAddSubstitute,
  onUpdateSubstitute,
  onDeleteSubstitute,
  onPrintDocument,
}: SubstitutesViewProps) {
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'All' | SubstituteStatus>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingSub, setEditingSub] = useState<SubstituteTeacher | null>(null);
  const [deletingSub, setDeletingSub] = useState<SubstituteTeacher | null>(null);

  const metrics = useMemo(() => {
    const availableCount = substitutes.filter((s) => s.status === 'Available').length;
    const assignedCount = substitutes.filter((s) => s.status === 'Assigned').length;
    const avgRate =
      substitutes.length > 0
        ? Math.round(substitutes.reduce((sum, s) => sum + s.dailyRate, 0) / substitutes.length)
        : 0;
    return { availableCount, assignedCount, avgRate };
  }, [substitutes]);

  const filteredSubs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return substitutes.filter((sub) => {
      const matchesStatus = statusFilter === 'All' || sub.status === statusFilter;
      const matchesSearch =
        q.length === 0 ||
        sub.name.toLowerCase().includes(q) ||
        sub.credentials.toLowerCase().includes(q) ||
        sub.coveringFor.toLowerCase().includes(q) ||
        sub.subjects.some((subj) => subj.toLowerCase().includes(q));
      return matchesStatus && matchesSearch;
    });
  }, [substitutes, search, statusFilter]);

  const initialValues: SubFormValues = editingSub
    ? {
        photo: getEntityPhoto(editingSub.id) ?? '',
        name: editingSub.name,
        phone: editingSub.phone,
        email: editingSub.email,
        subjects: editingSub.subjects,
        dailyRate: editingSub.dailyRate,
        credentials: editingSub.credentials,
        status: editingSub.status,
        coveringFor: editingSub.coveringFor,
        assignedRoom: editingSub.assignedRoom,
      }
    : EMPTY_FORM;

  const printSubId = (sub: SubstituteTeacher): void => {
    onPrintDocument?.({
      kind: 'id-card',
      roleLabel: 'Substitute',
      entityId: sub.id,
      personName: sub.name,
      codeOrId: sub.id.toUpperCase(),
      departmentOrGrade: `Substitute · ${sub.subjects[0] ?? 'General'}`,
      subtitle: sub.credentials,
      validThru: 'Jun 2027',
      secondaryLine: `${sub.phone} · ${sub.email}`,
      tertiaryLine:
        sub.status === 'Assigned'
          ? `Covering for ${sub.coveringFor} (${sub.assignedRoom})`
          : 'Cleared for immediate campus dispatch',
    });
  };

  return (
    <div className="space-y-5">
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4">
          <p className="text-xs text-[var(--theme-text-subtle)]">Ready for Dispatch</p>
          <p className="mt-1 font-display text-2xl font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">
            {metrics.availableCount}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4">
          <p className="text-xs text-[var(--theme-text-subtle)]">Active Coverage Assignments</p>
          <p className="mt-1 font-display text-2xl font-semibold text-[var(--theme-primary-text)] tabular-nums">
            {metrics.assignedCount}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4">
          <p className="text-xs text-[var(--theme-text-subtle)]">Mean Daily Stipend</p>
          <p className="mt-1 font-display text-2xl font-semibold text-[var(--theme-text)] tabular-nums">
            ${metrics.avgRate}/day
          </p>
        </div>
      </section>

      <section className="card-enter rounded-2xl theme-glass-panel p-4 sm:p-5 motion-reduce:animate-none">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--theme-text-subtle)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search substitute, subject, credential, or room..."
                aria-label="Search substitute teachers"
                className="h-11 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] pl-10 pr-4 text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-text-subtle)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
              />
            </div>

            <div className="shrink-0">
              <label htmlFor="sub-status-select" className="sr-only">
                Filter substitute status
              </label>
              <select
                id="sub-status-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'All' | SubstituteStatus)}
                className="theme-input h-11 w-full rounded-xl px-3.5 text-sm sm:w-44"
              >
                <option value="All">All Statuses</option>
                <option value="Available">Available</option>
                <option value="Assigned">Assigned</option>
                <option value="On Leave">On Leave</option>
              </select>
            </div>
          </div>

          <NeuronButton
            variant="cyan"
            size="sm"
            onClick={() => {
              setEditingSub(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Add Substitute</span>
          </NeuronButton>
        </div>
      </section>

      {filteredSubs.length === 0 ? (
        <div className="rounded-2xl theme-glass-panel p-10 text-center">
          <p className="font-display text-base font-semibold text-[var(--theme-text)]">
            No substitute teachers match filter
          </p>
          <p className="mt-1 text-xs text-[var(--theme-text-subtle)]">
            Change the availability dropdown or add an on-call educator.
          </p>
        </div>
      ) : (
        <>
          <div className="hidden md:block overflow-x-auto rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)]">
            <table className="w-full table-auto text-left text-sm text-[var(--theme-text-muted)]">
              <thead className="border-b border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-xs uppercase tracking-wider text-[var(--theme-text-subtle)]">
                <tr>
                  <th scope="col" className="px-4 py-3.5">Substitute Educator</th>
                  <th scope="col" className="px-4 py-3.5">Subjects</th>
                  <th scope="col" className="px-4 py-3.5">Coverage &amp; Room</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Daily Rate</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Status</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSubs.map((sub, index) => (
                  <tr
                    key={sub.id}
                    style={{ animationDelay: `${index * 30}ms` }}
                    className="border-b border-[var(--theme-border)] transition-colors duration-200 hover:bg-[var(--theme-surface-hover)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <EntityAvatar entityId={sub.id} name={sub.name} size="sm" tone="secondary" />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-[var(--theme-text)]">{sub.name}</p>
                          <p className="truncate text-xs text-[var(--theme-text-subtle)]">
                            {sub.credentials} · {sub.phone}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="max-w-[220px] px-4 py-3">
                      <p className="truncate text-xs font-medium text-[var(--theme-text)]">
                        {sub.subjects.join(' · ')}
                      </p>
                      <p className="truncate text-xs text-[var(--theme-text-subtle)]">{sub.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs font-medium text-[var(--theme-text)]">{sub.coveringFor}</p>
                      <p className="text-xs text-[var(--theme-text-subtle)]">{sub.assignedRoom}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-mono font-semibold text-[var(--theme-text)] tabular-nums">
                      ${sub.dailyRate}/day
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <span
                        className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[sub.status]}`}
                      >
                        {sub.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <TableRowActions
                        entityLabel={sub.name}
                        onPrint={onPrintDocument ? () => printSubId(sub) : undefined}
                        printKind="id"
                        printLabel="ID"
                        onEdit={() => {
                          setEditingSub(sub);
                          setFormOpen(true);
                        }}
                        onDelete={() => setDeletingSub(sub)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 md:hidden">
            {filteredSubs.map((sub, index) => (
              <article
                key={sub.id}
                style={{ animationDelay: `${index * 30}ms` }}
                className="flex flex-col gap-3 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <EntityAvatar entityId={sub.id} name={sub.name} size="md" tone="secondary" />
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-sm font-semibold text-[var(--theme-text)]">
                        {sub.name}
                      </h3>
                      <p className="truncate text-xs text-[var(--theme-text-subtle)]">
                        {sub.subjects.join(' · ')}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[sub.status]}`}
                  >
                    {sub.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 border-y border-[var(--theme-border)] py-2.5 text-xs">
                  <div>
                    <p className="text-[var(--theme-text-subtle)]">Covering</p>
                    <p className="truncate font-medium text-[var(--theme-text)]">{sub.coveringFor}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[var(--theme-text-subtle)]">Rate &amp; Room</p>
                    <p className="font-mono font-semibold text-[var(--theme-primary-text)] tabular-nums">
                      ${sub.dailyRate}/d · {sub.assignedRoom}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex min-w-0 items-center gap-1 truncate text-xs text-[var(--theme-text-subtle)]">
                    <UserCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{sub.credentials}</span>
                  </span>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {onPrintDocument ? (
                      <LovelyActionButton
                        onClick={() => printSubId(sub)}
                        ariaLabel={`Print ID for ${sub.name}`}
                        tone="secondary"
                        icon={IdCard}
                        label="ID"
                      />
                    ) : null}
                    <TableRowActions
                      entityLabel={sub.name}
                      onEdit={() => {
                        setEditingSub(sub);
                        setFormOpen(true);
                      }}
                      onDelete={() => setDeletingSub(sub)}
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      <EntityFormModal<SubFormValues>
        open={formOpen}
        title={editingSub ? 'Edit Substitute Educator' : 'Add Substitute Teacher'}
        subtitle="Manage substitute coverage, certified subjects, and daily stipend"
        submitLabel={editingSub ? 'Save Substitute' : 'Add Substitute'}
        fields={SUB_FIELDS}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingSub(null);
        }}
        onSubmit={(values) => {
          const subjects = values.subjects.length > 0 ? values.subjects : ['General Studies'];
          const nextId = editingSub ? editingSub.id : `sub-${Date.now()}`;
          if (values.photo) {
            saveEntityPhoto(nextId, values.photo);
          } else {
            removeEntityPhoto(nextId);
          }

          if (editingSub) {
            onUpdateSubstitute({
              ...editingSub,
              name: values.name.trim(),
              phone: values.phone.trim(),
              email: values.email.trim(),
              subjects,
              dailyRate: values.dailyRate,
              credentials: values.credentials.trim(),
              status: values.status,
              coveringFor: values.coveringFor.trim() || 'On Standby',
              assignedRoom: values.assignedRoom.trim() || 'Unassigned',
            });
          } else {
            onAddSubstitute({
              id: nextId,
              name: values.name.trim(),
              phone: values.phone.trim(),
              email: values.email.trim(),
              subjects,
              dailyRate: values.dailyRate,
              credentials: values.credentials.trim(),
              status: values.status,
              coveringFor: values.coveringFor.trim() || 'On Standby',
              assignedRoom: values.assignedRoom.trim() || 'Unassigned',
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingSub !== null}
        entityType="Substitute Teacher"
        itemLabel={deletingSub ? deletingSub.name : ''}
        onClose={() => setDeletingSub(null)}
        onConfirm={() => {
          if (deletingSub) {
            removeEntityPhoto(deletingSub.id);
            onDeleteSubstitute(deletingSub.id, deletingSub.name);
          }
        }}
      />
    </div>
  );
}
