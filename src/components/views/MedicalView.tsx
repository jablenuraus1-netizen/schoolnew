import { useMemo, useState } from 'react';
import { HeartPulse, Plus, RotateCcw, Search } from 'lucide-react';
import { PageLayout } from '../../layouts/PageLayout';
import type { MedicalRecord, MedicalSeverity } from '../../types/school';
import { Card } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { StatCard } from '../StatCard';
import { Table } from '../Table';
import type { TableColumn } from '../Table';
import { TableRowActions } from '../TableActionButtons';

export interface MedicalViewProps {
  records: MedicalRecord[];
  onAddRecord: (record: MedicalRecord) => void;
  onUpdateRecord: (record: MedicalRecord) => void;
  onDeleteRecord: (id: string, studentName: string) => void;
}

type MedicalFormValues = {
  studentName: string;
  condition: string;
  severity: MedicalSeverity;
  emergencyContact: string;
  notes: string;
};

const MEDICAL_FIELDS: Array<FieldConfig<MedicalFormValues>> = [
  { key: 'studentName', label: 'Student Name', type: 'text', placeholder: 'e.g. Ethan Brooks' },
  { key: 'condition', label: 'Medical Condition / Allergy', type: 'text', placeholder: 'e.g. Peanut Allergy' },
  {
    key: 'severity',
    label: 'Alert Severity',
    type: 'select',
    options: ['Low', 'Medium', 'High'],
  },
  { key: 'emergencyContact', label: 'Emergency Contact', type: 'text', placeholder: 'Name · (503) 555-0100' },
  {
    key: 'notes',
    label: 'Care Protocol & Notes',
    type: 'textarea',
    placeholder: 'Medication location, action plan, and nurse instructions...',
  },
];

const EMPTY_FORM: MedicalFormValues = {
  studentName: '',
  condition: '',
  severity: 'Low',
  emergencyContact: '',
  notes: '',
};

const SEVERITY_BADGE: Record<MedicalSeverity, string> = {
  Low: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  Medium: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/30',
  High: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-500/30',
};

export function MedicalView({
  records,
  onAddRecord,
  onUpdateRecord,
  onDeleteRecord,
}: MedicalViewProps) {
  const [search, setSearch] = useState<string>('');
  const [severityFilter, setSeverityFilter] = useState<'All' | MedicalSeverity>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingRecord, setEditingRecord] = useState<MedicalRecord | null>(null);
  const [deletingRecord, setDeletingRecord] = useState<MedicalRecord | null>(null);

  const counts = useMemo(() => {
    const high = records.filter((r) => r.severity === 'High').length;
    const medium = records.filter((r) => r.severity === 'Medium').length;
    return { total: records.length, high, medium };
  }, [records]);

  const hasFilters = search.trim().length > 0 || severityFilter !== 'All';
  const resetFilters = (): void => {
    setSearch('');
    setSeverityFilter('All');
  };

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((rec) => {
      const matchesSeverity = severityFilter === 'All' || rec.severity === severityFilter;
      const matchesSearch =
        q.length === 0 ||
        rec.studentName.toLowerCase().includes(q) ||
        rec.condition.toLowerCase().includes(q) ||
        rec.notes.toLowerCase().includes(q);
      return matchesSeverity && matchesSearch;
    });
  }, [records, search, severityFilter]);

  const initialValues: MedicalFormValues = editingRecord
    ? {
        studentName: editingRecord.studentName,
        condition: editingRecord.condition,
        severity: editingRecord.severity,
        emergencyContact: editingRecord.emergencyContact,
        notes: editingRecord.notes,
      }
    : EMPTY_FORM;

  const columns: Array<TableColumn<MedicalRecord>> = [
    {
      key: 'student',
      header: 'Student & Condition',
      minWidth: '180px',
      sortable: true,
      sortValue: (rec) => rec.studentName,
      render: (rec) => (
        <div>
          <p className="m-0 font-semibold text-[var(--text)] wrap-anywhere">{rec.studentName}</p>
          <p className="m-0 text-[12px] font-medium text-[var(--accent-text)] wrap-anywhere">
            {rec.condition}
          </p>
        </div>
      ),
    },
    {
      key: 'notes',
      header: 'Protocol & Notes',
      minWidth: '220px',
      wrap: true,
      render: (rec) => (
        <span className="text-[var(--text-muted)] wrap-anywhere">{rec.notes}</span>
      ),
    },
    {
      key: 'emergencyContact',
      header: 'Emergency Contact',
      minWidth: '170px',
      wrap: true,
      render: (rec) => (
        <span className="text-[12px] text-[var(--text-muted)] wrap-anywhere">
          {rec.emergencyContact}
        </span>
      ),
    },
    {
      key: 'severity',
      header: 'Severity',
      align: 'right',
      sortable: true,
      sortValue: (rec) => rec.severity,
      render: (rec) => (
        <span
          className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${SEVERITY_BADGE[rec.severity]}`}
        >
          {rec.severity}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (rec) => (
        <TableRowActions
          compact
          entityLabel={rec.studentName}
          onEdit={() => {
            setEditingRecord(rec);
            setFormOpen(true);
          }}
          onDelete={() => setDeletingRecord(rec)}
        />
      ),
    },
  ];

  return (
    <PageLayout>
      <PageHeader
        title="Health & Medical Clinic"
        subtitle="Maintain student allergy alerts, emergency contacts, and nurse care protocols"
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingRecord(null);
              setFormOpen(true);
            }}
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Add Medical Record</span>
          </button>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Active Health Files"
          value={counts.total}
          icon={HeartPulse}
          tone="accent"
          active={severityFilter === 'All'}
          onClick={() => setSeverityFilter('All')}
        />
        <StatCard
          label="High Priority Alerts"
          value={counts.high}
          icon={HeartPulse}
          tone="danger"
          active={severityFilter === 'High'}
          onClick={() => setSeverityFilter((prev) => (prev === 'High' ? 'All' : 'High'))}
        />
        <StatCard
          label="Medium Priority"
          value={counts.medium}
          icon={HeartPulse}
          tone="warning"
          active={severityFilter === 'Medium'}
          onClick={() => setSeverityFilter((prev) => (prev === 'Medium' ? 'All' : 'Medium'))}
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
              placeholder="Search student, condition, or medical notes..."
              aria-label="Search medical records"
              className="theme-input h-10 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-[14px]"
            />
          </div>

          <select
            id="medical-severity-filter"
            aria-label="Filter medical records by severity"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value as 'All' | MedicalSeverity)}
            className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
          >
            {(['All', 'Low', 'Medium', 'High'] as const).map((sev) => (
              <option key={sev} value={sev}>
                {sev === 'All' ? 'All Severities' : `${sev} Priority`}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            Showing {filteredRecords.length} of {records.length} health records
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
        data={filteredRecords}
        columns={columns}
        getRowKey={(rec) => rec.id}
        emptyIcon={HeartPulse}
        emptyTitle="No medical records found"
        emptyMessage="Adjust the severity filter or add a new student health alert."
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
        mobileTitle={(rec) => rec.studentName}
        mobileBadge={(rec) => (
          <span
            className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${SEVERITY_BADGE[rec.severity]}`}
          >
            {rec.severity}
          </span>
        )}
      />

      <EntityFormModal<MedicalFormValues>
        open={formOpen}
        title={editingRecord ? 'Edit Medical Record' : 'Add Medical Record'}
        subtitle="Student health alert, emergency contact, and care instructions"
        submitLabel={editingRecord ? 'Save Record' : 'Add Record'}
        fields={MEDICAL_FIELDS}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingRecord(null);
        }}
        onSubmit={(values) => {
          if (editingRecord) {
            onUpdateRecord({
              ...editingRecord,
              studentName: values.studentName.trim(),
              condition: values.condition.trim(),
              severity: values.severity,
              emergencyContact: values.emergencyContact.trim(),
              notes: values.notes.trim(),
            });
          } else {
            onAddRecord({
              id: `med-${Date.now()}`,
              studentName: values.studentName.trim(),
              condition: values.condition.trim(),
              severity: values.severity,
              emergencyContact: values.emergencyContact.trim(),
              notes: values.notes.trim(),
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingRecord !== null}
        entityType="Medical Record"
        itemLabel={
          deletingRecord ? `${deletingRecord.studentName} · ${deletingRecord.condition}` : ''
        }
        onClose={() => setDeletingRecord(null)}
        onConfirm={() => {
          if (deletingRecord) {
            onDeleteRecord(deletingRecord.id, deletingRecord.studentName);
          }
        }}
      />
    </PageLayout>
  );
}
