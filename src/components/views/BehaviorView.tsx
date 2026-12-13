import { useMemo, useState } from 'react';
import { Calendar, Edit2, Plus, Search, ShieldAlert, Trash2 } from 'lucide-react';
import type { IncidentRecord, IncidentType } from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';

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
  Positive: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-600/25 dark:ring-emerald-500/30',
  Warning: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-600/25 dark:ring-rose-500/30',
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
              placeholder="Search student, reporter, or notes..."
              aria-label="Search behavior logs"
              className="h-11 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] pl-10 pr-4 text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-text-subtle)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filter incidents by type"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-1"
            >
              {(['All', 'Positive', 'Warning'] as const).map((type) => {
                const active = typeFilter === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setTypeFilter(type)}
                    aria-pressed={active}
                    className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none ${
                      active
                        ? 'theme-segment-active'
                        : 'text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]'
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>

            <NeuronButton
              variant="cyan"
              size="sm"
              onClick={() => {
                setEditingIncident(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Log Record</span>
            </NeuronButton>
          </div>
        </div>
      </section>

      {filteredIncidents.length === 0 ? (
        <div className="animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 rounded-2xl theme-glass-panel p-10 text-center">
          <p className="font-display text-base font-semibold text-[var(--theme-text)]">No conduct records found</p>
          <p className="mt-1 text-xs text-[var(--theme-text-subtle)]">
            Adjust the filter or log a positive recognition or warning.
          </p>
        </div>
      ) : (
        <>
          <div className="hidden md:block overflow-x-auto rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)]">
            <table className="w-full text-left text-sm text-[var(--theme-text-muted)]">
              <thead className="border-b border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-xs uppercase tracking-wider text-[var(--theme-text-subtle)]">
                <tr>
                  <th scope="col" className="px-5 py-3.5">Student</th>
                  <th scope="col" className="px-4 py-3.5">Date</th>
                  <th scope="col" className="px-4 py-3.5">Reported By</th>
                  <th scope="col" className="px-4 py-3.5">Description</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Type</th>
                  <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredIncidents.map((item, index) => (
                  <tr
                    key={item.id}
                    style={{ animationDelay: `${index * 30}ms` }}
                    className="group border-b border-[var(--theme-border)] transition-colors duration-200 hover:bg-[var(--theme-surface-hover)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none"
                  >
                    <td className="px-5 py-3.5 font-medium text-[var(--theme-text)]">{item.studentName}</td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[var(--theme-text-muted)] tabular-nums">
                      {item.date}
                    </td>
                    <td className="px-4 py-3.5 text-[var(--theme-text-muted)]">{item.reportedBy}</td>
                    <td className="max-w-xs px-4 py-3.5">
                      <p className="line-clamp-1 text-xs text-[var(--theme-text-muted)]">{item.description}</p>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <span
                        className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ${TYPE_BADGE[item.type]}`}
                      >
                        {item.type}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 motion-reduce:transition-none">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingIncident(item);
                            setFormOpen(true);
                          }}
                          aria-label={`Edit record for ${item.studentName}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--theme-text-subtle)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)]"
                        >
                          <Edit2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingIncident(item)}
                          aria-label={`Delete record for ${item.studentName}`}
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
            {filteredIncidents.map((item, index) => (
              <div
                key={item.id}
                style={{ animationDelay: `${index * 30}ms` }}
                className="flex flex-col gap-2 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 shadow-lg animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100"
              >
                <div className="flex items-start justify-between gap-2 pb-1">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--theme-surface-alt)] text-[var(--theme-primary-text)] ring-1 ring-[var(--theme-border)]">
                      <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-semibold text-[var(--theme-text)]">
                        {item.studentName}
                      </p>
                      <p className="truncate text-xs text-[var(--theme-text-subtle)]">
                        Reported by {item.reportedBy}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${TYPE_BADGE[item.type]}`}
                  >
                    {item.type}
                  </span>
                </div>

                <p className="line-clamp-2 text-xs leading-relaxed text-[var(--theme-text-muted)]">
                  {item.description}
                </p>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="shrink-0 text-[var(--theme-text-subtle)]">Date</span>
                  <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[var(--theme-primary-text)] tabular-nums">
                    <Calendar className="h-3.5 w-3.5 text-[var(--theme-text-subtle)]" aria-hidden="true" />
                    <span>{item.date}</span>
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-end gap-2 border-t border-[var(--theme-border)] pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingIncident(item);
                      setFormOpen(true);
                    }}
                    aria-label={`Edit record for ${item.studentName}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-[rgba(var(--theme-primary-rgb),0.15)] px-2.5 py-1.5 text-xs font-medium text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)] hover:bg-[rgba(var(--theme-primary-rgb),0.24)]"
                  >
                    <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingIncident(item)}
                    aria-label={`Delete record for ${item.studentName}`}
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
    </div>
  );
}
