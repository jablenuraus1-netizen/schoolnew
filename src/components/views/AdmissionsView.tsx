import { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { PageLayout } from '../../layouts/PageLayout';
import type {
  AdmissionApplication,
  AdmissionStatus,
  GradeBand,
} from '../../types/school';
import { Card } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { Table } from '../Table';
import type { TableColumn } from '../Table';
import { TableRowActions } from '../TableActionButtons';

export interface AdmissionsViewProps {
  admissions: AdmissionApplication[];
  onAddAdmission: (app: AdmissionApplication) => void;
  onUpdateAdmission: (app: AdmissionApplication) => void;
  onDeleteAdmission: (id: string, applicantName: string) => void;
}

type AdmissionFormValues = {
  applicantName: string;
  gradeApplied: number;
  guardianName: string;
  appliedDate: string;
  status: AdmissionStatus;
};

const ADMISSION_FIELDS: Array<FieldConfig<AdmissionFormValues>> = [
  { key: 'applicantName', label: 'Applicant Name', type: 'text', placeholder: 'e.g. Elena Rostova Jr.' },
  { key: 'gradeApplied', label: 'Grade Applied (6–12)', type: 'number', min: 6, max: 12 },
  { key: 'guardianName', label: 'Guardian Name', type: 'text', placeholder: 'e.g. Henrik Lindstrom' },
  { key: 'appliedDate', label: 'Application Date', type: 'date' },
  {
    key: 'status',
    label: 'Admission Status',
    type: 'select',
    options: ['Applied', 'Waitlisted', 'Enrolled', 'Rejected'],
  },
];

const EMPTY_FORM: AdmissionFormValues = {
  applicantName: '',
  gradeApplied: 9,
  guardianName: '',
  appliedDate: '2026-12-12',
  status: 'Applied',
};

const STATUS_BADGE: Record<AdmissionStatus, string> = {
  Applied: 'bg-sky-500/15 text-sky-600 dark:text-sky-300 ring-1 ring-sky-500/30',
  Waitlisted: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 ring-1 ring-amber-500/30',
  Enrolled: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  Rejected: 'bg-rose-500/15 text-rose-600 dark:text-rose-300 ring-1 ring-rose-500/30',
};

function toGradeBand(num: number): GradeBand {
  if (num === 6 || num === 7 || num === 8 || num === 9 || num === 10 || num === 11 || num === 12) {
    return num;
  }
  return 9;
}

export function AdmissionsView({
  admissions,
  onAddAdmission,
  onUpdateAdmission,
  onDeleteAdmission,
}: AdmissionsViewProps) {
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'All' | AdmissionStatus>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingApp, setEditingApp] = useState<AdmissionApplication | null>(null);
  const [deletingApp, setDeletingApp] = useState<AdmissionApplication | null>(null);

  const filteredApps = useMemo(() => {
    const q = search.trim().toLowerCase();
    return admissions.filter((app) => {
      const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
      const matchesSearch =
        q.length === 0 ||
        app.applicantName.toLowerCase().includes(q) ||
        app.guardianName.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [admissions, search, statusFilter]);

  const initialValues: AdmissionFormValues = editingApp
    ? {
        applicantName: editingApp.applicantName,
        gradeApplied: editingApp.gradeApplied,
        guardianName: editingApp.guardianName,
        appliedDate: editingApp.appliedDate,
        status: editingApp.status,
      }
    : EMPTY_FORM;

  const columns: Array<TableColumn<AdmissionApplication>> = [
    {
      key: 'applicant',
      header: 'Applicant',
      minWidth: '180px',
      render: (app) => (
        <span className="font-semibold text-[var(--text)] wrap-anywhere">{app.applicantName}</span>
      ),
    },
    {
      key: 'gradeApplied',
      header: 'Grade Applied',
      render: (app) => (
        <span className="text-[var(--text-muted)] tabular-nums">Grade {app.gradeApplied}</span>
      ),
    },
    {
      key: 'guardian',
      header: 'Guardian',
      render: (app) => <span className="text-[var(--text-muted)] wrap-anywhere">{app.guardianName}</span>,
    },
    {
      key: 'appliedDate',
      header: 'Applied Date',
      render: (app) => (
        <span className="font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
          {app.appliedDate}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      align: 'right',
      render: (app) => (
        <span
          className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[app.status]}`}
        >
          {app.status}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (app) => (
        <TableRowActions
          compact
          entityLabel={app.applicantName}
          onEdit={() => {
            setEditingApp(app);
            setFormOpen(true);
          }}
          onDelete={() => setDeletingApp(app)}
        />
      ),
    },
  ];

  return (
    <PageLayout>
      <PageHeader
        title="Admissions Pipeline"
        subtitle="Manage prospective learner applications, waitlists, and intake confirmations"
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingApp(null);
              setFormOpen(true);
            }}
            className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-white hover:opacity-95"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Applicant</span>
          </button>
        }
      />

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
              placeholder="Search applicant or guardian name..."
              aria-label="Search admissions applications"
              className="theme-input h-10 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-[14px]"
            />
          </div>

          <select
            id="admissions-status-filter"
            aria-label="Filter applications by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | AdmissionStatus)}
            className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
          >
            {(['All', 'Applied', 'Waitlisted', 'Enrolled', 'Rejected'] as const).map((status) => (
              <option key={status} value={status}>
                {status === 'All' ? 'All Applications' : status}
              </option>
            ))}
          </select>
        </div>
      </Card>

      <Table
        data={filteredApps}
        columns={columns}
        getRowKey={(app) => app.id}
        emptyTitle="No applications found"
        emptyMessage="Adjust the status filter or add a new prospective student application."
        mobileTitle={(app) => app.applicantName}
        mobileBadge={(app) => (
          <span
            className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[app.status]}`}
          >
            {app.status}
          </span>
        )}
      />

      <EntityFormModal<AdmissionFormValues>
        open={formOpen}
        title={editingApp ? 'Update Application' : 'New Admission Application'}
        subtitle="Prospective student intake and enrollment decision"
        submitLabel={editingApp ? 'Save Application' : 'Add Applicant'}
        fields={ADMISSION_FIELDS}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingApp(null);
        }}
        onSubmit={(values) => {
          if (editingApp) {
            onUpdateAdmission({
              ...editingApp,
              applicantName: values.applicantName.trim(),
              gradeApplied: toGradeBand(values.gradeApplied),
              guardianName: values.guardianName.trim(),
              appliedDate: values.appliedDate,
              status: values.status,
            });
          } else {
            onAddAdmission({
              id: `adm-${Date.now()}`,
              applicantName: values.applicantName.trim(),
              gradeApplied: toGradeBand(values.gradeApplied),
              guardianName: values.guardianName.trim(),
              appliedDate: values.appliedDate,
              status: values.status,
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingApp !== null}
        entityType="Application"
        itemLabel={
          deletingApp ? `${deletingApp.applicantName} (Grade ${deletingApp.gradeApplied})` : ''
        }
        onClose={() => setDeletingApp(null)}
        onConfirm={() => {
          if (deletingApp) {
            onDeleteAdmission(deletingApp.id, deletingApp.applicantName);
          }
        }}
      />
    </PageLayout>
  );
}
