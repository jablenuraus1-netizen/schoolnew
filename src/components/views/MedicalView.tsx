import { useMemo, useState } from 'react';
import { Phone, Plus, Search } from 'lucide-react';
import type { MedicalRecord, MedicalSeverity } from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';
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
  Low: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-600/25 dark:ring-emerald-500/30',
  Medium: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-600/25 dark:ring-amber-500/30',
  High: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-600/25 dark:ring-rose-500/30',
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
              placeholder="Search student, condition, or medical notes..."
              aria-label="Search medical records"
              className="h-11 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] pl-10 pr-4 text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-text-subtle)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <label htmlFor="medical-severity-filter" className="sr-only">
                Filter medical records by severity
              </label>
              <select
                id="medical-severity-filter"
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value as 'All' | MedicalSeverity)}
                className="h-11 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3.5 text-sm text-[var(--theme-text-muted)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
              >
                {(['All', 'Low', 'Medium', 'High'] as const).map((sev) => (
                  <option key={sev} value={sev}>
                    {sev === 'All' ? 'All Severities' : `${sev} Priority`}
                  </option>
                ))}
              </select>
            </div>

            <NeuronButton
              variant="cyan"
              size="sm"
              onClick={() => {
                setEditingRecord(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add Medical Record</span>
            </NeuronButton>
          </div>
        </div>
      </section>

      {filteredRecords.length === 0 ? (
        <div className="animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 rounded-2xl theme-glass-panel p-10 text-center">
          <p className="font-display text-base font-semibold text-[var(--theme-text)]">No medical records found</p>
          <p className="mt-1 text-xs text-[var(--theme-text-subtle)]">
            Adjust the severity filter or add a new student health alert.
          </p>
        </div>
      ) : (
        <>
          <div className="hidden md:block overflow-x-auto rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)]">
            <table className="w-full table-auto text-left text-sm text-[var(--theme-text-muted)]">
              <thead className="border-b border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-[11px] uppercase tracking-wider text-[var(--theme-text-subtle)]">
                <tr>
                  <th scope="col" className="px-4 py-3.5">Student &amp; Condition</th>
                  <th scope="col" className="px-4 py-3.5">Protocol &amp; Notes</th>
                  <th scope="col" className="px-4 py-3.5">Emergency Contact</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Severity</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((rec, index) => (
                  <tr
                    key={rec.id}
                    style={{ animationDelay: `${index * 25}ms` }}
                    className="border-b border-[var(--theme-border)] last:border-b-0 transition-colors duration-200 hover:bg-[var(--theme-surface-hover)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium text-[var(--theme-text)]">{rec.studentName}</p>
                      <p className="text-xs font-medium text-[var(--theme-primary-text)]">{rec.condition}</p>
                    </td>
                    <td className="max-w-xs px-4 py-3">
                      <p className="line-clamp-1 text-xs text-[var(--theme-text-muted)]">{rec.notes}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-[var(--theme-text-muted)]">{rec.emergencyContact}</td>
                    <td className="px-4 py-3 text-right">
                      <span
                        className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ${SEVERITY_BADGE[rec.severity]}`}
                      >
                        {rec.severity}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <TableRowActions
                        compact
                        entityLabel={rec.studentName}
                        onEdit={() => {
                          setEditingRecord(rec);
                          setFormOpen(true);
                        }}
                        onDelete={() => setDeletingRecord(rec)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 md:hidden">
            {filteredRecords.map((rec, index) => (
              <article
                key={rec.id}
                style={{ animationDelay: `${index * 25}ms` }}
                className="flex flex-col gap-2.5 rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-semibold text-[var(--theme-text)]">
                      {rec.studentName}
                    </p>
                    <p className="truncate text-xs font-medium text-[var(--theme-primary-text)]">{rec.condition}</p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${SEVERITY_BADGE[rec.severity]}`}
                  >
                    {rec.severity}
                  </span>
                </div>

                <p className="line-clamp-2 text-xs leading-relaxed text-[var(--theme-text-muted)]">{rec.notes}</p>

                <div className="flex items-center justify-between gap-2 border-t border-[var(--theme-border)] pt-3">
                  <span className="inline-flex min-w-0 items-center gap-1 truncate text-xs text-[var(--theme-text-muted)]">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-[var(--theme-text-subtle)]" aria-hidden="true" />
                    <span className="truncate">{rec.emergencyContact}</span>
                  </span>
                  <TableRowActions
                    entityLabel={rec.studentName}
                    onEdit={() => {
                      setEditingRecord(rec);
                      setFormOpen(true);
                    }}
                    onDelete={() => setDeletingRecord(rec)}
                  />
                </div>
              </article>
            ))}
          </div>
        </>
      )}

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
    </div>
  );
}
