import { useMemo, useState } from 'react';
import { Plus, Search, ShieldCheck } from 'lucide-react';
import { PageLayout } from '../../layouts/PageLayout';
import type { IncidentRecord, IncidentType } from '../../types/school';
import { Card } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { StatCard } from '../StatCard';
import { Table } from '../Table';
import type { TableColumn } from '../Table';
import { TableRowActions } from '../TableActionButtons';

export interface BehaviorViewProps {
  incidents: IncidentRecord[];
  onAddIncident: (incident: IncidentRecord) => void;
  onUpdateIncident: (incident: IncidentRecord) => void;
  onDeleteIncident: (id: string, studentName: string) => void;
}

type IncidentFormValues = {
  date: string;
  studentName: string;
  type: IncidentType;
  reportedBy: string;
  description: string;
};

const INCIDENT_FIELDS: Array<FieldConfig<IncidentFormValues>> = [
  { key: 'date', label: 'Incident Date', type: 'date' },
  { key: 'studentName', label: 'Student Name', type: 'text', placeholder: 'e.g. Chloe Bennett' },
  {
    key: 'type',
    label: 'Record Type',
    type: 'select',
    options: ['Positive', 'Warning'],
  },
  { key: 'reportedBy', label: 'Reported By', type: 'text', placeholder: 'e.g. Samuel Boateng' },
  {
    key: 'description',
    label: 'Description',
    type: 'textarea',
    placeholder: 'Describe student conduct, commendation, or follow-up plan...',
  },
];

const EMPTY_FORM: IncidentFormValues = {
  date: '2026-12-12',
  studentName: '',
  type: 'Positive',
  reportedBy: '',
  description: '',
};

const TYPE_BADGE: Record<IncidentType, string> = {
  Positive: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  Warning: 'bg-rose-500/15 text-rose-600 dark:text-rose-300 ring-1 ring-rose-500/30',
};

export function BehaviorView({
  incidents,
  onAddIncident,
  onUpdateIncident,
  onDeleteIncident,
}: BehaviorViewProps) {
  const [search, setSearch] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<'All' | IncidentType>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingIncident, setEditingIncident] = useState<IncidentRecord | null>(null);
  const [deletingIncident, setDeletingIncident] = useState<IncidentRecord | null>(null);

  const counts = useMemo(() => {
    const positive = incidents.filter((i) => i.type === 'Positive').length;
    const warning = incidents.filter((i) => i.type === 'Warning').length;
    return { total: incidents.length, positive, warning };
  }, [incidents]);

  const filteredIncidents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return incidents.filter((item) => {
      const matchesType = typeFilter === 'All' || item.type === typeFilter;
      const matchesSearch =
        q.length === 0 ||
        item.studentName.toLowerCase().includes(q) ||
        item.reportedBy.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchesType && matchesSearch;
    });
  }, [incidents, search, typeFilter]);

  const initialValues: IncidentFormValues = editingIncident
    ? {
        date: editingIncident.date,
        studentName: editingIncident.studentName,
        type: editingIncident.type,
        reportedBy: editingIncident.reportedBy,
        description: editingIncident.description,
      }
    : EMPTY_FORM;

  const columns: Array<TableColumn<IncidentRecord>> = [
    {
      key: 'student',
      header: 'Student & Reporter',
      minWidth: '180px',
      render: (item) => (
        <div>
          <p className="m-0 font-semibold text-[var(--text)] wrap-anywhere">{item.studentName}</p>
          <p className="m-0 text-[12px] text-[var(--text-muted)] wrap-anywhere">
            By {item.reportedBy}
          </p>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Date',
      render: (item) => (
        <span className="font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
          {item.date}
        </span>
      ),
    },
    {
      key: 'description',
      header: 'Description',
      minWidth: '220px',
      wrap: true,
      render: (item) => (
        <span className="text-[var(--text-muted)] wrap-anywhere">{item.description}</span>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      align: 'right',
      render: (item) => (
        <span
          className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${TYPE_BADGE[item.type]}`}
        >
          {item.type}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (item) => (
        <TableRowActions
          compact
          entityLabel={item.studentName}
          onEdit={() => {
            setEditingIncident(item);
            setFormOpen(true);
          }}
          onDelete={() => setDeletingIncident(item)}
        />
      ),
    },
  ];

  return (
    <PageLayout>
      <PageHeader
        title="Behavior & Student Conduct"
        subtitle="Record positive merit commendations, conduct advisories, and faculty follow-up notes"
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingIncident(null);
              setFormOpen(true);
            }}
            className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-white hover:opacity-95"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Log Record</span>
          </button>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Logged Entries" value={counts.total} icon={ShieldCheck} tone="accent" />
        <StatCard label="Positive Recognition" value={counts.positive} icon={ShieldCheck} tone="success" />
        <StatCard label="Conduct Warnings" value={counts.warning} icon={ShieldCheck} tone="danger" />
      </section>

      <Card>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student, reporter, or notes..."
              aria-label="Search behavior logs"
              className="theme-input h-10 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-[14px]"
            />
          </div>

          <select
            id="behavior-type-filter"
            aria-label="Filter incidents by type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'All' | IncidentType)}
            className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
          >
            {(['All', 'Positive', 'Warning'] as const).map((type) => (
              <option key={type} value={type}>
                {type === 'All' ? 'All Records' : type}
              </option>
            ))}
          </select>
        </div>
      </Card>

      <Table
        data={filteredIncidents}
        columns={columns}
        getRowKey={(item) => item.id}
        emptyIcon={ShieldCheck}
        emptyTitle="No conduct records found"
        emptyMessage="Adjust the filter or log a positive recognition or warning."
        mobileTitle={(item) => item.studentName}
        mobileBadge={(item) => (
          <span
            className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${TYPE_BADGE[item.type]}`}
          >
            {item.type}
          </span>
        )}
      />

      <EntityFormModal<IncidentFormValues>
        open={formOpen}
        title={editingIncident ? 'Edit Conduct Record' : 'Log Conduct Record'}
        subtitle="Positive student recognitions or behavioral warnings"
        submitLabel={editingIncident ? 'Save Record' : 'Log Record'}
        fields={INCIDENT_FIELDS}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingIncident(null);
        }}
        onSubmit={(values) => {
          if (editingIncident) {
            onUpdateIncident({
              ...editingIncident,
              date: values.date,
              studentName: values.studentName.trim(),
              type: values.type,
              reportedBy: values.reportedBy.trim(),
              description: values.description.trim(),
            });
          } else {
            onAddIncident({
              id: `inc-${Date.now()}`,
              date: values.date,
              studentName: values.studentName.trim(),
              type: values.type,
              reportedBy: values.reportedBy.trim(),
              description: values.description.trim(),
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingIncident !== null}
        entityType="Behavior Record"
        itemLabel={
          deletingIncident
            ? `${deletingIncident.studentName} (${deletingIncident.date})`
            : ''
        }
        onClose={() => setDeletingIncident(null)}
        onConfirm={() => {
          if (deletingIncident) {
            onDeleteIncident(deletingIncident.id, deletingIncident.studentName);
          }
        }}
      />
    </PageLayout>
  );
}
