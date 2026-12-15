import { useMemo, useState } from 'react';
import { CalendarCheck, Check, Clock, ClipboardList, Plus, RotateCcw, Search, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { PageLayout } from '../../layouts/PageLayout';
import type { LeaveRequest, LeaveStatus, LeaveType } from '../../types/school';
import { Card } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { NeuralKpiGrid, StatCard } from '../StatCard';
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
  const { b, n, formatDhakaDate, localizeValue } = useLanguage();
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'All' | LeaveStatus>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingReq, setEditingReq] = useState<LeaveRequest | null>(null);
  const [deletingReq, setDeletingReq] = useState<LeaveRequest | null>(null);

  const leaveFields = useMemo<Array<FieldConfig<LeaveFormValues>>>(
    () => [
      {
        key: 'staffName',
        label: b('Staff Member', 'কর্মকর্তা / শিক্ষক'),
        type: 'text',
        placeholder: b('e.g. Farhana Sultana', 'যেমন: ফারহানা সুলতানা'),
      },
      {
        key: 'role',
        label: b('Role / Title', 'পদবি'),
        type: 'text',
        placeholder: b('e.g. Senior Teacher', 'যেমন: জ্যেষ্ঠ শিক্ষক'),
      },
      {
        key: 'leaveType',
        label: b('Leave Category', 'ছুটির ধরন'),
        type: 'select',
        options: ['Sick', 'Personal', 'Professional'],
      },
      { key: 'startDate', label: b('Start Date', 'শুরুর তারিখ'), type: 'date' },
      { key: 'endDate', label: b('End Date', 'শেষ তারিখ'), type: 'date' },
      {
        key: 'status',
        label: b('Approval Status', 'অনুমোদন অবস্থা'),
        type: 'select',
        options: ['Pending', 'Approved', 'Declined'],
      },
      {
        key: 'reason',
        label: b('Coverage & Reason', 'বদলি ব্যবস্থা ও ছুটির কারণ'),
        type: 'textarea',
        placeholder: b(
          'Substitute arrangement or travel details...',
          'বদলি শিক্ষকের ব্যবস্থা বা ছুটির কারণ লিখুন...'
        ),
      },
    ],
    [b]
  );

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
      header: b('Staff Member', 'কর্মী'),
      minWidth: '180px',
      sortable: true,
      sortValue: (req) => req.staffName,
      render: (req) => (
        <div>
          <p className="m-0 font-semibold text-[var(--text)] wrap-anywhere">{req.staffName}</p>
          <p className="m-0 text-[12px] text-[var(--text-muted)] wrap-anywhere">
            {localizeValue(req.role)}
          </p>
        </div>
      ),
    },
    {
      key: 'dates',
      header: b('Type & Dates', 'ধরন ও সময়কাল'),
      minWidth: '190px',
      sortable: true,
      sortValue: (req) => req.startDate,
      render: (req) => (
        <div>
          <p className="m-0 text-[14px] font-medium text-[var(--text)]">
            {localizeValue(req.leaveType)}
          </p>
          <p className="m-0 font-mono text-[12px] text-[var(--accent-text)] tabular-nums">
            {formatDhakaDate(req.startDate)} → {formatDhakaDate(req.endDate)}
          </p>
        </div>
      ),
    },
    {
      key: 'reason',
      header: b('Reason', 'কারণ'),
      minWidth: '200px',
      wrap: true,
      render: (req) => (
        <span className="text-[var(--text-muted)] wrap-anywhere">{localizeValue(req.reason)}</span>
      ),
    },
    {
      key: 'status',
      header: b('Status', 'অবস্থা'),
      align: 'right',
      sortable: true,
      sortValue: (req) => req.status,
      render: (req) => (
        <span
          className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[req.status]}`}
        >
          {localizeValue(req.status)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: b('Actions', 'কার্যক্রম'),
      align: 'right',
      render: (req) => (
        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
          {req.status === 'Pending' ? (
            <>
              <LovelyActionButton
                onClick={() => onUpdateRequest({ ...req, status: 'Approved' })}
                ariaLabel={`${b('Approve leave for', 'ছুটি অনুমোদন করুন:')} ${req.staffName}`}
                tone="emerald"
                icon={Check}
                label={b('Approve', 'অনুমোদন')}
              />
              <LovelyActionButton
                onClick={() => onUpdateRequest({ ...req, status: 'Declined' })}
                ariaLabel={`${b('Decline leave for', 'ছুটি প্রত্যাখ্যান করুন:')} ${req.staffName}`}
                tone="danger"
                icon={X}
                label={b('Decline', 'প্রত্যাখ্যান')}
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
        title={b('Staff Leave Requests', 'কর্মী ও শিক্ষকদের ছুটি ব্যবস্থাপনা')}
        subtitle={b(
          'Approve time-off windows and coordinate substitute teaching coverage',
          'ছুটির আবেদন অনুমোদন এবং বদলি শিক্ষক সমন্বয় পরিচালনা করুন'
        )}
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingReq(null);
              setFormOpen(true);
            }}
            className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{b('Request Leave', 'ছুটির আবেদন')}</span>
          </button>
        }
      />

      <NeuralKpiGrid totalNeurons={3}>
        <StatCard
          neuronNumber={1}
          label={b('Pending Approvals', 'অপেক্ষমাণ আবেদন')}
          value={n(counts.pending)}
          line1={b('Awaiting review', 'পর্যালোচনা অপেক্ষমাণ')}
          line2={b('Filter pending requests', 'অপেক্ষমাণ আবেদন দেখুন')}
          icon={Clock}
          tone="gold"
          active={statusFilter === 'Pending'}
          onClick={() => setStatusFilter((prev) => (prev === 'Pending' ? 'All' : 'Pending'))}
        />
        <StatCard
          neuronNumber={2}
          label={b('Approved Leaves', 'অনুমোদিত ছুটি')}
          value={n(counts.approved)}
          line1={b('Cleared absences', 'অনুমোদিত ছুটির তালিকা')}
          line2={b('Filter approved', 'অনুমোদিত আবেদন দেখুন')}
          icon={CalendarCheck}
          tone="teal"
          active={statusFilter === 'Approved'}
          onClick={() => setStatusFilter((prev) => (prev === 'Approved' ? 'All' : 'Approved'))}
        />
        <StatCard
          neuronNumber={3}
          label={b('Total Requests', 'মোট আবেদন')}
          value={n(counts.total)}
          line1={b('Staff leave log', 'সকল ছুটির নথি')}
          line2={b('Show all requests', 'সকল আবেদন দেখুন')}
          icon={ClipboardList}
          tone="violet"
          active={statusFilter === 'All'}
          onClick={() => setStatusFilter('All')}
        />
      </NeuralKpiGrid>

      <Card>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={b(
                'Search staff member, role, leave type, or reason...',
                'কর্মী, পদবি, ছুটির ধরন বা কারণ খুঁজুন...'
              )}
              aria-label={b('Search leave requests', 'ছুটির আবেদন অনুসন্ধান')}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-base sm:text-[14px]"
            />
          </div>

          <select
            id="leave-status-filter"
            aria-label={b('Filter leave requests by status', 'অবস্থা অনুযায়ী আবেদন ছাঁকুন')}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | LeaveStatus)}
            className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full sm:w-auto rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
          >
            {STATUS_FILTERS.map((st) => (
              <option key={st} value={st}>
                {st === 'All' ? b('All Requests', 'সকল আবেদন') : localizeValue(st)}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            {b(
              `Showing ${filteredRequests.length} of ${requests.length} requests`,
              `${n(requests.length)}টির মধ্যে ${n(filteredRequests.length)}টি আবেদন প্রদর্শিত`
            )}
          </span>
          {hasFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-[40px] items-center gap-1 font-medium text-[var(--accent-text)] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{b('Reset filters', 'ছাঁকনি মুছুন')}</span>
            </button>
          ) : null}
        </div>
      </Card>

      <Table
        data={filteredRequests}
        columns={columns}
        getRowKey={(req) => req.id}
        emptyTitle={b('No leave requests found', 'কোনো ছুটির আবেদন পাওয়া যায়নি')}
        emptyMessage={b(
          'Adjust filters or log a new staff time-off request.',
          'ছাঁকনি পরিবর্তন করুন অথবা নতুন ছুটির আবেদন জমা দিন।'
        )}
        emptyAction={
          hasFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[48px] sm:min-h-[38px] rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[13px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
            >
              {b('Reset Filters', 'ছাঁকনি মুছুন')}
            </button>
          ) : undefined
        }
        mobileTitle={(req) => req.staffName}
        mobileBadge={(req) => (
          <span
            className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[req.status]}`}
          >
            {localizeValue(req.status)}
          </span>
        )}
      />

      <EntityFormModal<LeaveFormValues>
        open={formOpen}
        title={
          editingReq
            ? b('Edit Leave Request', 'ছুটির আবেদন সম্পাদনা')
            : b('Submit Leave Request', 'নতুন ছুটির আবেদন')
        }
        subtitle={b(
          'Faculty & staff absence scheduling and approvals',
          'শিক্ষক ও কর্মীদের ছুটির সময়সূচি এবং অনুমোদন'
        )}
        submitLabel={editingReq ? b('Save Request', 'সংরক্ষণ করুন') : b('Submit Request', 'আবেদন জমা দিন')}
        fields={leaveFields}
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
        entityType={b('Leave Request', 'ছুটির আবেদন')}
        itemLabel={
          deletingReq ? `${deletingReq.staffName} (${formatDhakaDate(deletingReq.startDate)})` : ''
        }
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
