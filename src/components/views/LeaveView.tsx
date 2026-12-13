import { useMemo, useState } from 'react';
import { CalendarOff, Check, Edit2, Plus, Search, Trash2, X } from 'lucide-react';
import type { LeaveRequest, LeaveStatus, LeaveType } from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';

export interface LeaveViewProps {
  requests: LeaveRequest[];
  onAddRequest: (req: LeaveRequest) => void;
  onUpdateRequest: (req: LeaveRequest) => void;
  onDeleteRequest: (id: string, staffName: string) => void;
}

type LeaveFormValues = {
  staffName: string;
  role: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveStatus;
};

const LEAVE_FIELDS: Array<FieldConfig<LeaveFormValues>> = [
  { key: 'staffName', label: 'Staff Member', type: 'text', placeholder: 'e.g. Julian Mercer' },
  { key: 'role', label: 'Role / Title', type: 'text', placeholder: 'e.g. Music & Performing Arts' },
  {
    key: 'leaveType',
    label: 'Leave Category',
    type: 'select',
    options: ['Sick', 'Personal', 'Professional'],
  },
  { key: 'startDate', label: 'Start Date', type: 'date' },
  { key: 'endDate', label: 'End Date', type: 'date' },
  {
    key: 'status',
    label: 'Approval Status',
    type: 'select',
    options: ['Pending', 'Approved', 'Declined'],
  },
  {
    key: 'reason',
    label: 'Coverage & Reason',
    type: 'textarea',
    placeholder: 'Substitute arrangement or travel details...',
  },
];

const EMPTY_FORM: LeaveFormValues = {
  staffName: '',
  role: '',
  leaveType: 'Personal',
  startDate: '2026-12-20',
  endDate: '2026-12-21',
  reason: '',
  status: 'Pending',
};

const STATUS_FILTERS: Array<'All' | LeaveStatus> = ['All', 'Pending', 'Approved', 'Declined'];

const STATUS_BADGE: Record<LeaveStatus, string> = {
  Pending: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-400/30',
  Approved: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-400/30',
  Declined: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-400/30',
};

export function LeaveView({
  requests,
  onAddRequest,
  onUpdateRequest,
  onDeleteRequest,
}: LeaveViewProps) {
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'All' | LeaveStatus>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingReq, setEditingReq] = useState<LeaveRequest | null>(null);
  const [deletingReq, setDeletingReq] = useState<LeaveRequest | null>(null);

  const filteredRequests = useMemo(() => {
    const q = search.trim().toLowerCase();
    return requests.filter((req) => {
      const matchesStatus = statusFilter === 'All' || req.status === statusFilter;
      const matchesSearch =
        q.length === 0 ||
        req.staffName.toLowerCase().includes(q) ||
        req.role.toLowerCase().includes(q) ||
        req.leaveType.toLowerCase().includes(q) ||
        req.reason.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [requests, search, statusFilter]);

  const initialValues: LeaveFormValues = editingReq
    ? {
        staffName: editingReq.staffName,
        role: editingReq.role,
        leaveType: editingReq.leaveType,
        startDate: editingReq.startDate,
        endDate: editingReq.endDate,
        reason: editingReq.reason,
        status: editingReq.status,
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
              placeholder="Search staff member, role, leave type, or reason..."
              aria-label="Search leave requests"
              className="h-11 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] pl-10 pr-4 text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-text-subtle)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filter leave requests by status"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-1"
            >
              {STATUS_FILTERS.map((st) => {
                const active = statusFilter === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    aria-pressed={active}
                    className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none ${
                      active
                        ? 'theme-segment-active'
                        : 'text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]'
                    }`}
                  >
                    {st}
                  </button>
                );
              })}
            </div>

            <NeuronButton
              variant="cyan"
              size="sm"
              onClick={() => {
                setEditingReq(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Request Leave</span>
            </NeuronButton>
          </div>
        </div>
      </section>

      {filteredRequests.length === 0 ? (
        <div className="animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 rounded-2xl theme-glass-panel p-10 text-center">
          <p className="font-display text-base font-semibold text-[var(--theme-text)]">No leave requests found</p>
          <p className="mt-1 text-xs text-[var(--theme-text-subtle)]">
            Adjust filters or log a new staff time-off request.
          </p>
        </div>
      ) : (
        <>
          <div className="hidden md:block overflow-x-auto rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)]">
            <table className="w-full text-left text-sm text-[var(--theme-text-muted)]">
              <thead className="border-b border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-xs uppercase tracking-wider text-[var(--theme-text-subtle)]">
                <tr>
                  <th scope="col" className="px-5 py-3.5">Staff Member</th>
                  <th scope="col" className="px-4 py-3.5">Type</th>
                  <th scope="col" className="px-4 py-3.5">Dates</th>
                  <th scope="col" className="px-4 py-3.5">Reason</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Status</th>
                  <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((req, index) => (
                  <tr
                    key={req.id}
                    style={{ animationDelay: `${index * 30}ms` }}
                    className="group border-b border-[var(--theme-border)] transition-colors duration-200 hover:bg-[var(--theme-surface-hover)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-[var(--theme-text)]">{req.staffName}</p>
                      <p className="text-xs text-[var(--theme-text-subtle)]">{req.role}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-md bg-[var(--theme-surface-alt)] px-2 py-0.5 text-xs text-[var(--theme-text-muted)] ring-1 ring-[var(--theme-border)]">
                        {req.leaveType}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[var(--theme-primary-text)] tabular-nums whitespace-nowrap">
                      {req.startDate} &rarr; {req.endDate}
                    </td>
                    <td className="max-w-xs px-4 py-3.5">
                      <p className="line-clamp-1 text-xs text-[var(--theme-text-muted)]">{req.reason}</p>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <span
                        className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[req.status]}`}
                      >
                        {req.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        {req.status === 'Pending' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => onUpdateRequest({ ...req, status: 'Approved' })}
                              className="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-400/30 hover:bg-emerald-500/25"
                            >
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Approve</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onUpdateRequest({ ...req, status: 'Declined' })}
                              className="inline-flex h-8 items-center gap-1 rounded-lg bg-rose-500/15 px-2.5 text-xs font-medium text-rose-700 dark:text-rose-300 ring-1 ring-rose-400/30 hover:bg-rose-500/25"
                            >
                              <X className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Decline</span>
                            </button>
                          </>
                        ) : null}
                        <div className="inline-flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 motion-reduce:transition-none">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingReq(req);
                              setFormOpen(true);
                            }}
                            aria-label={`Edit leave request for ${req.staffName}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--theme-text-subtle)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)]"
                          >
                            <Edit2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingReq(req)}
                            aria-label={`Delete leave request for ${req.staffName}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--theme-text-subtle)] transition-colors hover:bg-rose-500/15 hover:text-rose-700 dark:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 md:hidden">
            {filteredRequests.map((req, index) => (
              <div
                key={req.id}
                style={{ animationDelay: `${index * 30}ms` }}
                className="flex flex-col gap-2 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 shadow-lg animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100"
              >
                <div className="flex items-start justify-between gap-2 pb-1">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[rgba(var(--theme-secondary-rgb),0.14)] text-[var(--theme-secondary-text)] ring-1 ring-[rgba(var(--theme-secondary-rgb),0.32)]">
                      <CalendarOff className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-semibold text-[var(--theme-text)]">
                        {req.staffName}
                      </p>
                      <p className="truncate text-xs text-[var(--theme-text-subtle)]">{req.role}</p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[req.status]}`}
                  >
                    {req.status}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="shrink-0 text-[var(--theme-text-subtle)]">Category</span>
                  <span className="rounded-md bg-[var(--theme-surface-alt)] px-2 py-0.5 text-xs text-[var(--theme-text-muted)] ring-1 ring-[var(--theme-border)]">
                    {req.leaveType}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="shrink-0 text-[var(--theme-text-subtle)]">Dates</span>
                  <span className="font-mono text-xs font-medium text-[var(--theme-primary-text)] tabular-nums">
                    {req.startDate} &rarr; {req.endDate}
                  </span>
                </div>

                <p className="line-clamp-2 text-xs leading-relaxed text-[var(--theme-text-muted)]">{req.reason}</p>

                <div className="mt-2 flex flex-wrap items-center justify-end gap-2 border-t border-[var(--theme-border)] pt-3">
                  {req.status === 'Pending' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onUpdateRequest({ ...req, status: 'Approved' })}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-400/30 hover:bg-emerald-500/25"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Approve</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateRequest({ ...req, status: 'Declined' })}
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2.5 py-1.5 text-xs font-medium text-rose-700 dark:text-rose-300 ring-1 ring-rose-400/30 hover:bg-rose-500/25"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Decline</span>
                      </button>
                    </>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => {
                      setEditingReq(req);
                      setFormOpen(true);
                    }}
                    aria-label={`Edit leave request for ${req.staffName}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-[rgba(var(--theme-primary-rgb),0.15)] px-2.5 py-1.5 text-xs font-medium text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)] hover:bg-[rgba(var(--theme-primary-rgb),0.24)]"
                  >
                    <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingReq(req)}
                    aria-label={`Delete leave request for ${req.staffName}`}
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

      <EntityFormModal<LeaveFormValues>
        open={formOpen}
        title={editingReq ? 'Edit Leave Request' : 'Submit Leave Request'}
        subtitle="Faculty & staff absence scheduling and approvals"
        submitLabel={editingReq ? 'Save Request' : 'Submit Request'}
        fields={LEAVE_FIELDS}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingReq(null);
        }}
        onSubmit={(values) => {
          if (editingReq) {
            onUpdateRequest({
              ...editingReq,
              staffName: values.staffName.trim(),
              role: values.role.trim(),
              leaveType: values.leaveType,
              startDate: values.startDate,
              endDate: values.endDate,
              reason: values.reason.trim(),
              status: values.status,
            });
          } else {
            onAddRequest({
              id: `lv-${Date.now()}`,
              staffName: values.staffName.trim(),
              role: values.role.trim(),
              leaveType: values.leaveType,
              startDate: values.startDate,
              endDate: values.endDate,
              reason: values.reason.trim(),
              status: values.status,
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingReq !== null}
        entityType="Leave Request"
        itemLabel={deletingReq ? `${deletingReq.staffName} (${deletingReq.startDate})` : ''}
        onClose={() => setDeletingReq(null)}
        onConfirm={() => {
          if (deletingReq) {
            onDeleteRequest(deletingReq.id, deletingReq.staffName);
          }
        }}
      />
    </div>
  );
}
