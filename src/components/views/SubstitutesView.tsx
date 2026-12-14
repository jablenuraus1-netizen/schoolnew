import { useMemo, useState } from 'react';
import { Banknote, CalendarCheck, Plus, RotateCcw, Search, UserCheck } from 'lucide-react';
import { PageLayout } from '../../layouts/PageLayout';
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
import { Card } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityAvatar } from '../EntityAvatar';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { StatCard } from '../StatCard';
import { Table } from '../Table';
import type { TableColumn } from '../Table';
import { TableRowActions } from '../TableActionButtons';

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
  Available: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  Assigned: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 ring-1 ring-sky-500/30',
  'On Leave': 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/30',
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

  const hasFilters = search.trim().length > 0 || statusFilter !== 'All';
  const resetFilters = (): void => {
    setSearch('');
    setStatusFilter('All');
  };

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

  const columns: Array<TableColumn<SubstituteTeacher>> = [
    {
      key: 'educator',
      header: 'Substitute Educator',
      minWidth: '220px',
      sortable: true,
      sortValue: (sub) => sub.name,
      render: (sub) => (
        <div className="flex items-center gap-3">
          <EntityAvatar entityId={sub.id} name={sub.name} size="sm" tone="secondary" />
          <div className="min-w-0">
            <p className="m-0 font-semibold text-[var(--text)] wrap-anywhere">{sub.name}</p>
            <p className="m-0 text-[12px] text-[var(--text-muted)] wrap-anywhere">
              {sub.credentials} · {sub.phone}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'subjects',
      header: 'Subjects',
      minWidth: '180px',
      wrap: true,
      render: (sub) => (
        <div>
          <p className="m-0 text-[12px] font-medium text-[var(--text)] wrap-anywhere">
            {sub.subjects.join(' · ')}
          </p>
          <p className="m-0 text-[12px] text-[var(--text-muted)] wrap-anywhere">{sub.email}</p>
        </div>
      ),
    },
    {
      key: 'coverage',
      header: 'Coverage & Room',
      sortable: true,
      sortValue: (sub) => sub.coveringFor,
      render: (sub) => (
        <div>
          <p className="m-0 text-[14px] font-medium text-[var(--text)]">{sub.coveringFor}</p>
          <p className="m-0 text-[12px] text-[var(--text-muted)]">{sub.assignedRoom}</p>
        </div>
      ),
    },
    {
      key: 'rate',
      header: 'Daily Rate',
      align: 'right',
      sortable: true,
      sortValue: (sub) => sub.dailyRate,
      render: (sub) => (
        <span className="font-mono font-semibold text-[var(--text)] tabular-nums">
          ${sub.dailyRate}/day
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      align: 'right',
      sortable: true,
      sortValue: (sub) => sub.status,
      render: (sub) => (
        <span
          className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[sub.status]}`}
        >
          {sub.status}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (sub) => (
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
      ),
    },
  ];

  return (
    <PageLayout>
      <PageHeader
        title="Substitute Educators Pool"
        subtitle="Track on-call educators, subject certifications, room dispatch assignments, and temporary campus ID passes"
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingSub(null);
              setFormOpen(true);
            }}
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Add Substitute</span>
          </button>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Ready for Dispatch"
          value={metrics.availableCount}
          icon={UserCheck}
          tone="success"
          active={statusFilter === 'Available'}
          onClick={() => setStatusFilter((prev) => (prev === 'Available' ? 'All' : 'Available'))}
        />
        <StatCard
          label="Active Assignments"
          value={metrics.assignedCount}
          icon={CalendarCheck}
          tone="accent"
          active={statusFilter === 'Assigned'}
          onClick={() => setStatusFilter((prev) => (prev === 'Assigned' ? 'All' : 'Assigned'))}
        />
        <StatCard
          label="Mean Daily Stipend"
          value={`$${metrics.avgRate}/day`}
          icon={Banknote}
          tone="accent"
          active={statusFilter === 'All'}
          onClick={() => setStatusFilter('All')}
        />
      </section>

      <Card>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search substitute, subject, credential, or room..."
              aria-label="Search substitute teachers"
              className="theme-input h-10 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-[14px]"
            />
          </div>

          <select
            id="sub-status-select"
            aria-label="Filter substitute status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | SubstituteStatus)}
            className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
          >
            <option value="All">All Statuses</option>
            <option value="Available">Available</option>
            <option value="Assigned">Assigned</option>
            <option value="On Leave">On Leave</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            Showing {filteredSubs.length} of {substitutes.length} substitutes
          </span>
          {hasFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 font-medium text-[var(--accent-text)] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          ) : null}
        </div>
      </Card>

      <Table
        data={filteredSubs}
        columns={columns}
        getRowKey={(sub) => sub.id}
        emptyTitle="No substitute teachers match filter"
        emptyMessage="Change the availability dropdown or add an on-call educator."
        emptyAction={
          hasFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[13px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
            >
              Reset Filters
            </button>
          ) : undefined
        }
        mobileTitle={(sub) => sub.name}
        mobileBadge={(sub) => (
          <span
            className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[sub.status]}`}
          >
            {sub.status}
          </span>
        )}
      />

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
          if (values.photo) saveEntityPhoto(nextId, values.photo);
          else removeEntityPhoto(nextId);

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
    </PageLayout>
  );
}
