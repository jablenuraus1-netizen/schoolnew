import { useMemo, useState } from 'react';
import { CalendarCheck, Check, Clock, ClipboardList, Plus, RotateCcw, Search, X } from 'lucide-react';
import { PageLayout } from '../../layouts/PageLayout';
import type { LeaveRequest, LeaveStatus, LeaveType } from '../../types/school';
import { Card } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { StatCard } from '../StatCard';
import { Table } from '../Table';
import type { TableColumn } from '../Table';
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
  Pending: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/30',
  Approved: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  Declined: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-500/30',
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

  const counts = useMemo(
    () => ({
      total: requests.length,
      pending: requests.filter((r) => r.status === 'Pending').length,
      approved: requests.filter((r) => r.status === 'Approved').length,
    }),
    [requests]
  );

  const hasFilters = search.trim().length > 0 || statusFilter !== 'All';
  const resetFilters = (): void => {
    setSearch('');
    setStatusFilter('All');
  };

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

  const columns: Array<TableColumn<LeaveRequest>> = [
    {
      key: 'staff',
      header: 'Staff Member',
      minWidth: '180px',
      sortable: true,
      sortValue: (req) => req.staffName,
      render: (req) => (
        <div>
          <p className="m-0 font-semibold text-[var(--text)] wrap-anywhere">{req.staffName}</p>
          <p className="m-0 text-[12px] text-[var(--text-muted)] wrap-anywhere">{req.role}</p>
        </div>
      ),
    },
    {
      key: 'dates',
      header: 'Type & Dates',
      minWidth: '190px',
      sortable: true,
      sortValue: (req) => req.startDate,
      render: (req) => (
        <div>
          <p className="m-0 text-[14px] font-medium text-[var(--text)]">{req.leaveType}</p>
          <p className="m-0 font-mono text-[12px] text-[var(--accent-text)] tabular-nums">
            {req.startDate} &rarr; {req.endDate}
          </p>
        </div>
      ),
    },
    {
      key: 'reason',
      header: 'Reason',
      minWidth: '200px',
      wrap: true,
      render: (req) => <span className="text-[var(--text-muted)] wrap-anywhere">{req.reason}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      align: 'right',
      sortable: true,
      sortValue: (req) => req.status,
      render: (req) => (
        <span
          className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[req.status]}`}
        >
          {req.status}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (req) => (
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
      ),
    },
  ];

  return (
    <PageLayout>
      <PageHeader
        title="Staff Leave Requests"
        subtitle="Approve time-off windows and coordinate substitute teaching coverage"
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingReq(null);
              setFormOpen(true);
            }}
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Request Leave</span>
          </button>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Pending Approvals"
          value={counts.pending}
          icon={Clock}
          tone="warning"
          active={statusFilter === 'Pending'}
          onClick={() => setStatusFilter((prev) => (prev === 'Pending' ? 'All' : 'Pending'))}
        />
        <StatCard
          label="Approved Leaves"
          value={counts.approved}
          icon={CalendarCheck}
          tone="success"
          active={statusFilter === 'Approved'}
          onClick={() => setStatusFilter((prev) => (prev === 'Approved' ? 'All' : 'Approved'))}
        />
        <StatCard
          label="Total Requests"
          value={counts.total}
          icon={ClipboardList}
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
              placeholder="Search staff member, role, leave type, or reason..."
              aria-label="Search leave requests"
              className="theme-input h-10 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-[14px]"
            />
          </div>

          <select
            id="leave-status-filter"
            aria-label="Filter leave requests by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | LeaveStatus)}
            className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
          >
            {STATUS_FILTERS.map((st) => (
              <option key={st} value={st}>
                {st === 'All' ? 'All Requests' : st}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            Showing {filteredRequests.length} of {requests.length} requests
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
        data={filteredRequests}
        columns={columns}
        getRowKey={(req) => req.id}
        emptyTitle="No leave requests found"
        emptyMessage="Adjust filters or log a new staff time-off request."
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
        mobileTitle={(req) => req.staffName}
        mobileBadge={(req) => (
          <span
            className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[req.status]}`}
          >
            {req.status}
          </span>
        )}
      />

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
    </PageLayout>
  );
}
