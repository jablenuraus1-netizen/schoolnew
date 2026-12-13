import { useMemo, useState } from 'react';
import { Edit2, HeartPulse, Phone, Plus, Search, Trash2 } from 'lucide-react';
import type { MedicalRecord, MedicalSeverity } from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';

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
  Low: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30',
  Medium: 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30',
  High: 'bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/30',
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
              placeholder="Search student, condition, or medical notes..."
              aria-label="Search medical records"
              className="h-11 w-full rounded-xl border border-slate-800 bg-[#0d1322] pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filter medical records by severity"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-800 bg-[#0d1322] p-1"
            >
              {(['All', 'Low', 'Medium', 'High'] as const).map((sev) => {
                const active = severityFilter === sev;
                return (
                  <button
                    key={sev}
                    type="button"
                    onClick={() => setSeverityFilter(sev)}
                    aria-pressed={active}
                    className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 motion-reduce:transition-none ${
                      active
                        ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40'
                        : 'text-slate-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {sev}
                  </button>
                );
              })}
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
        <div className="animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 rounded-2xl bg-white/5 p-10 text-center ring-1 ring-white/10">
          <p className="font-display text-base font-semibold text-white">No medical records found</p>
          <p className="mt-1 text-xs text-slate-400">
            Adjust the severity filter or add a new student health alert.
          </p>
        </div>
      ) : (
        <>
          <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-800 bg-[#0d1322]">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="border-b border-slate-800 bg-white/5 text-xs uppercase tracking-wider text-slate-400">
                <tr>
                  <th scope="col" className="px-5 py-3.5">Student</th>
                  <th scope="col" className="px-4 py-3.5">Condition</th>
                  <th scope="col" className="px-4 py-3.5">Protocol &amp; Notes</th>
                  <th scope="col" className="px-4 py-3.5">Emergency Contact</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Severity</th>
                  <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((rec, index) => (
                  <tr
                    key={rec.id}
                    style={{ animationDelay: `${index * 30}ms` }}
                    className="group border-b border-slate-800/50 transition-colors duration-200 hover:bg-white/5 animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none"
                  >
                    <td className="px-5 py-3.5 font-medium text-white">{rec.studentName}</td>
                    <td className="px-4 py-3.5 text-xs font-medium text-cyan-200">{rec.condition}</td>
                    <td className="max-w-xs px-4 py-3.5">
                      <p className="line-clamp-1 text-xs text-slate-300">{rec.notes}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-300">{rec.emergencyContact}</td>
                    <td className="px-4 py-3.5 text-right">
                      <span
                        className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ${SEVERITY_BADGE[rec.severity]}`}
                      >
                        {rec.severity}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 motion-reduce:transition-none">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingRecord(rec);
                            setFormOpen(true);
                          }}
                          aria-label={`Edit medical record for ${rec.studentName}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                        >
                          <Edit2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingRecord(rec)}
                          aria-label={`Delete medical record for ${rec.studentName}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-500/15 hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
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
            {filteredRecords.map((rec, index) => (
              <div
                key={rec.id}
                style={{ animationDelay: `${index * 30}ms` }}
                className="flex flex-col gap-2 rounded-xl border border-slate-800 bg-[#0d1322] p-4 shadow-lg animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100"
              >
                <div className="flex items-start justify-between gap-2 pb-1">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-300 ring-1 ring-rose-400/30">
                      <HeartPulse className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-semibold text-white">
                        {rec.studentName}
                      </p>
                      <p className="truncate text-xs font-medium text-cyan-200">{rec.condition}</p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${SEVERITY_BADGE[rec.severity]}`}
                  >
                    {rec.severity}
                  </span>
                </div>

                <p className="line-clamp-2 text-xs leading-relaxed text-slate-300">{rec.notes}</p>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="shrink-0 text-slate-400">Emergency</span>
                  <span className="inline-flex min-w-0 items-center gap-1 truncate text-xs font-medium text-slate-200">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                    <span className="truncate">{rec.emergencyContact}</span>
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-end gap-2 border-t border-slate-800 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingRecord(rec);
                      setFormOpen(true);
                    }}
                    aria-label={`Edit medical record for ${rec.studentName}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/15 px-2.5 py-1.5 text-xs font-medium text-cyan-200 ring-1 ring-cyan-400/30 hover:bg-cyan-500/25"
                  >
                    <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingRecord(rec)}
                    aria-label={`Delete medical record for ${rec.studentName}`}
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
