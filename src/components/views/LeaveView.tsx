import { useMemo, useState } from 'react';
import { Check, Plus, Search, X } from 'lucide-react';
import type { LeaveRequest, LeaveStatus, LeaveType } from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';
import { LovelyActionButton, TableRowActions } from '../TableActionButtons';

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
            <div>
              <label htmlFor="leave-status-filter" className="sr-only">
                Filter leave requests by status
              </label>
              <select
                id="leave-status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'All' | LeaveStatus)}
                className="h-11 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3.5 text-sm text-[var(--theme-text-muted)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
              >
                {STATUS_FILTERS.map((st) => (
                  <option key={st} value={st}>
                    {st === 'All' ? 'All Requests' : st}
                  </option>
                ))}
              </select>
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
          <div className="hidden md:block overflow-x-auto rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)]">
            <table className="w-full table-auto text-left text-sm text-[var(--theme-text-muted)]">
              <thead className="border-b border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-[11px] uppercase tracking-wider text-[var(--theme-text-subtle)]">
                <tr>
                  <th scope="col" className="px-4 py-3.5">Staff Member</th>
                  <th scope="col" className="px-4 py-3.5">Type &amp; Dates</th>
                  <th scope="col" className="px-4 py-3.5">Reason</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Status</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((req, index) => (
                  <tr
                    key={req.id}
                    style={{ animationDelay: `${index * 25}ms` }}
                    className="border-b border-[var(--theme-border)] last:border-b-0 transition-colors duration-200 hover:bg-[var(--theme-surface-hover)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium text-[var(--theme-text)]">{req.staffName}</p>
                      <p className="text-xs text-[var(--theme-text-subtle)]">{req.role}</p>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <p className="text-xs font-medium text-[var(--theme-text)]">{req.leaveType}</p>
                      <p className="font-mono text-xs text-[var(--theme-primary-text)] tabular-nums">
                        {req.startDate} &rarr; {req.endDate}
                      </p>
                    </td>
                    <td className="max-w-xs px-4 py-3">
                      <p className="line-clamp-1 text-xs text-[var(--theme-text-muted)]">{req.reason}</p>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span
                        className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[req.status]}`}
                      >
                        {req.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        {req.status === 'Pending' ? (
                          <>
                            <LovelyActionButton
                              onClick={() => onUpdateRequest({ ...req, status: 'Approved' })}
                              ariaLabel={`Approve leave for ${req.staffName}`}
                              tone="emerald"
                              icon={Check}
                              label="Approve"
                            />
                            <LovelyActionButton
                              onClick={() => onUpdateRequest({ ...req, status: 'Declined' })}
                              ariaLabel={`Decline leave for ${req.staffName}`}
                              tone="danger"
                              icon={X}
                              label="Decline"
                            />
                          </>
                        ) : null}
                        <TableRowActions
                          compact
                          entityLabel={req.staffName}
                          onEdit={() => {
                            setEditingReq(req);
                            setFormOpen(true);
                          }}
                          onDelete={() => setDeletingReq(req)}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 md:hidden">
            {filteredRequests.map((req, index) => (
              <article
                key={req.id}
                style={{ animationDelay: `${index * 25}ms` }}
                className="flex flex-col gap-2.5 rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-semibold text-[var(--theme-text)]">
                      {req.staffName}
                    </p>
                    <p className="truncate text-xs text-[var(--theme-text-subtle)]">
                      {req.role} · {req.leaveType}
                    </p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[req.status]}`}
                  >
                    {req.status}
                  </span>
                </div>

                <p className="font-mono text-xs font-medium text-[var(--theme-primary-text)] tabular-nums">
                  {req.startDate} &rarr; {req.endDate}
                </p>

                <p className="line-clamp-2 text-xs leading-relaxed text-[var(--theme-text-muted)]">{req.reason}</p>

                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--theme-border)] pt-3">
                  {req.status === 'Pending' ? (
                    <>
                      <LovelyActionButton
                        onClick={() => onUpdateRequest({ ...req, status: 'Approved' })}
                        ariaLabel={`Approve leave for ${req.staffName}`}
                        tone="emerald"
                        icon={Check}
                        label="Approve"
                      />
                      <LovelyActionButton
                        onClick={() => onUpdateRequest({ ...req, status: 'Declined' })}
                        ariaLabel={`Decline leave for ${req.staffName}`}
                        tone="danger"
                        icon={X}
                        label="Decline"
                      />
                    </>
                  ) : null}
                  <TableRowActions
                    entityLabel={req.staffName}
                    onEdit={() => {
                      setEditingReq(req);
                      setFormOpen(true);
                    }}
                    onDelete={() => setDeletingReq(req)}
                  />
                </div>
              </article>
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
