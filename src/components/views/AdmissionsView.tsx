import { useMemo, useState } from 'react';
import { Calendar, Edit2, Plus, Search, Trash2, UserPlus } from 'lucide-react';
import type {
  AdmissionApplication,
  AdmissionStatus,
  GradeBand,
} from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';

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
  Applied: 'bg-[rgba(var(--theme-primary-rgb),0.14)] text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)]',
  Waitlisted: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-600/25 dark:ring-amber-500/30',
  Enrolled: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-600/25 dark:ring-emerald-500/30',
  Rejected: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-600/25 dark:ring-rose-500/30',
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
              placeholder="Search applicant or guardian name..."
              aria-label="Search admissions applications"
              className="h-11 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] pl-10 pr-4 text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-text-subtle)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filter applications by status"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-1"
            >
              {(['All', 'Applied', 'Waitlisted', 'Enrolled', 'Rejected'] as const).map(
                (status) => {
                  const active = statusFilter === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStatusFilter(status)}
                      aria-pressed={active}
                      className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none ${
                        active
                          ? 'theme-segment-active'
                          : 'text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]'
                      }`}
                    >
                      {status}
                    </button>
                  );
                }
              )}
            </div>

            <NeuronButton
              variant="cyan"
              size="sm"
              onClick={() => {
                setEditingApp(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add Applicant</span>
            </NeuronButton>
          </div>
        </div>
      </section>

      {filteredApps.length === 0 ? (
        <div className="animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 rounded-2xl theme-glass-panel p-10 text-center">
          <p className="font-display text-base font-semibold text-[var(--theme-text)]">No applications found</p>
          <p className="mt-1 text-xs text-[var(--theme-text-subtle)]">
            Adjust the status filter or add a new prospective student application.
          </p>
        </div>
      ) : (
        <>
          <div className="hidden md:block overflow-x-auto rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)]">
            <table className="w-full text-left text-sm text-[var(--theme-text-muted)]">
              <thead className="border-b border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-xs uppercase tracking-wider text-[var(--theme-text-subtle)]">
                <tr>
                  <th scope="col" className="px-5 py-3.5">Applicant</th>
                  <th scope="col" className="px-4 py-3.5">Grade Applied</th>
                  <th scope="col" className="px-4 py-3.5">Guardian</th>
                  <th scope="col" className="px-4 py-3.5">Applied Date</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Status</th>
                  <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredApps.map((app, index) => (
                  <tr
                    key={app.id}
                    style={{ animationDelay: `${index * 30}ms` }}
                    className="group border-b border-[var(--theme-border)] transition-colors duration-200 hover:bg-[var(--theme-surface-hover)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none"
                  >
                    <td className="px-5 py-3.5 font-medium text-[var(--theme-text)]">{app.applicantName}</td>
                    <td className="px-4 py-3.5 text-[var(--theme-text-muted)] tabular-nums">
                      Grade {app.gradeApplied}
                    </td>
                    <td className="px-4 py-3.5 text-[var(--theme-text-muted)]">{app.guardianName}</td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[var(--theme-text-muted)] tabular-nums">
                      {app.appliedDate}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <span
                        className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[app.status]}`}
                      >
                        {app.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 motion-reduce:transition-none">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingApp(app);
                            setFormOpen(true);
                          }}
                          aria-label={`Edit ${app.applicantName}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--theme-text-subtle)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)]"
                        >
                          <Edit2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingApp(app)}
                          aria-label={`Delete ${app.applicantName}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--theme-text-subtle)] transition-colors hover:bg-rose-500/15 hover:text-rose-700 dark:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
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
            {filteredApps.map((app, index) => (
              <div
                key={app.id}
                style={{ animationDelay: `${index * 30}ms` }}
                className="flex flex-col gap-2 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 shadow-lg animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100"
              >
                <div className="flex items-start justify-between gap-2 pb-1">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[rgba(var(--theme-primary-rgb),0.14)] text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)]">
                      <UserPlus className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-semibold text-[var(--theme-text)]">
                        {app.applicantName}
                      </p>
                      <p className="text-xs text-[var(--theme-text-subtle)] tabular-nums">
                        Grade {app.gradeApplied} Applicant
                      </p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[app.status]}`}
                  >
                    {app.status}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="shrink-0 text-[var(--theme-text-subtle)]">Guardian</span>
                  <span className="min-w-0 truncate font-medium text-[var(--theme-text)]">
                    {app.guardianName}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="shrink-0 text-[var(--theme-text-subtle)]">Applied Date</span>
                  <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[var(--theme-primary-text)] tabular-nums">
                    <Calendar className="h-3.5 w-3.5 text-[var(--theme-text-subtle)]" aria-hidden="true" />
                    <span>{app.appliedDate}</span>
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-end gap-2 border-t border-[var(--theme-border)] pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingApp(app);
                      setFormOpen(true);
                    }}
                    aria-label={`Edit ${app.applicantName}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-[rgba(var(--theme-primary-rgb),0.15)] px-2.5 py-1.5 text-xs font-medium text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)] hover:bg-[rgba(var(--theme-primary-rgb),0.24)]"
                  >
                    <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingApp(app)}
                    aria-label={`Delete ${app.applicantName}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2.5 py-1.5 text-xs font-medium text-rose-700 dark:text-rose-300 ring-1 ring-rose-600/25 dark:ring-rose-500/30 hover:bg-rose-500/25"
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
    </div>
  );
}
