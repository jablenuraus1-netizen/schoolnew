import { useMemo, useState } from 'react';
import { AlertCircle, CreditCard, Download, Plus, Search, Wallet } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { PageLayout } from '../../layouts/PageLayout';
import type { Invoice, InvoiceStatus, PrintDocumentPayload } from '../../types/school';
import { Card } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { ChartDrilldownBanner, InteractiveChartTooltip } from '../InteractiveChart';
import { PageHeader } from '../PageHeader';
import { StatCard } from '../StatCard';
import { Table } from '../Table';
import type { TableColumn } from '../Table';
import { TableRowActions } from '../TableActionButtons';

export interface FeesViewProps {
  invoices: Invoice[];
  onAddInvoice: (invoice: Invoice) => void;
  onUpdateInvoice: (invoice: Invoice) => void;
  onDeleteInvoice: (id: string, invoiceNumber: string) => void;
  onPrintDocument?: (payload: PrintDocumentPayload) => void;
}

type InvoiceFormValues = {
  invoiceNumber: string;
  studentName: string;
  category: string;
  amount: number;
  dueDate: string;
  status: InvoiceStatus;
};

const INVOICE_FIELDS: Array<FieldConfig<InvoiceFormValues>> = [
  { key: 'invoiceNumber', label: 'Invoice ID', type: 'text', placeholder: 'e.g. INV-2026-8850' },
  { key: 'studentName', label: 'Student Name', type: 'text', placeholder: 'e.g. Maya Patel' },
  { key: 'category', label: 'Fee Description', type: 'text', placeholder: 'e.g. Lab & Tuition Fee' },
  { key: 'amount', label: 'Amount (USD)', type: 'number', min: 1, max: 50000 },
  { key: 'dueDate', label: 'Due Date', type: 'date' },
  {
    key: 'status',
    label: 'Payment Status',
    type: 'select',
    options: ['Paid', 'Pending', 'Overdue'],
  },
];

const EMPTY_FORM: InvoiceFormValues = {
  invoiceNumber: '',
  studentName: '',
  category: '',
  amount: 450,
  dueDate: '2026-12-22',
  status: 'Pending',
};

const STATUS_BADGE: Record<InvoiceStatus, string> = {
  Paid: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  Partial: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 ring-1 ring-sky-500/30',
  Pending: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/30',
  Overdue: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-500/30',
};

const STATUS_COLORS: Record<InvoiceStatus, string> = {
  Paid: 'var(--success)',
  Partial: 'var(--theme-primary)',
  Pending: 'var(--warning)',
  Overdue: 'var(--danger)',
};

export function FeesView({
  invoices,
  onAddInvoice,
  onUpdateInvoice,
  onDeleteInvoice,
  onPrintDocument,
}: FeesViewProps) {
  const prefersReducedMotion = usePrefersReducedMotion();

  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'All' | InvoiceStatus>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [deletingInvoice, setDeletingInvoice] = useState<Invoice | null>(null);

  const totals = useMemo(() => {
    const collected = invoices
      .filter((i) => i.status === 'Paid')
      .reduce((sum, i) => sum + i.amount, 0);
    const pending = invoices
      .filter((i) => i.status === 'Pending')
      .reduce((sum, i) => sum + i.amount, 0);
    const overdue = invoices
      .filter((i) => i.status === 'Overdue')
      .reduce((sum, i) => sum + i.amount, 0);
    return { collected, pending, overdue, outstanding: pending + overdue };
  }, [invoices]);

  const statusChartData = useMemo(() => {
    const statuses: InvoiceStatus[] = ['Paid', 'Pending', 'Overdue'];
    return statuses.map((status) => {
      const rows = invoices.filter((i) => i.status === status);
      const amount = rows.reduce((sum, i) => sum + i.amount, 0);
      return {
        status,
        amount,
        count: rows.length,
        detail: `${rows.length} invoice${rows.length === 1 ? '' : 's'} · $${amount.toLocaleString()}`,
      };
    });
  }, [invoices]);

  const filteredInvoices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter((inv) => {
      const matchesStatus = statusFilter === 'All' || inv.status === statusFilter;
      const matchesSearch =
        q.length === 0 ||
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.studentName.toLowerCase().includes(q) ||
        inv.category.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [invoices, search, statusFilter]);

  const resetFilters = (): void => {
    setSearch('');
    setStatusFilter('All');
  };

  const hasActiveFilters = search.trim().length > 0 || statusFilter !== 'All';

  const handleExportCsv = (): void => {
    const headers = ['Invoice ID', 'Student Name', 'Category', 'Due Date', 'Amount USD', 'Status'];
    const escapeCell = (val: string | number): string =>
      `"${String(val).replace(/"/g, '""')}"`;
    const csvRows = [
      headers.join(','),
      ...filteredInvoices.map((inv) =>
        [
          escapeCell(inv.invoiceNumber),
          escapeCell(inv.studentName),
          escapeCell(inv.category),
          escapeCell(inv.dueDate),
          inv.amount,
          escapeCell(inv.status),
        ].join(',')
      ),
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `oakridge-fee-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const selectedBucket = useMemo(
    () =>
      statusFilter === 'All'
        ? null
        : statusChartData.find((s) => s.status === statusFilter) ?? null,
    [statusChartData, statusFilter]
  );

  const initialValues: InvoiceFormValues = editingInvoice
    ? {
        invoiceNumber: editingInvoice.invoiceNumber,
        studentName: editingInvoice.studentName,
        category: editingInvoice.category,
        amount: editingInvoice.amount,
        dueDate: editingInvoice.dueDate,
        status: editingInvoice.status,
      }
    : EMPTY_FORM;

  const columns: Array<TableColumn<Invoice>> = [
    {
      key: 'student',
      header: 'Invoice & Student',
      minWidth: '200px',
      sortable: true,
      sortValue: (inv) => inv.studentName,
      render: (inv) => (
        <div>
          <p className="m-0 font-semibold text-[var(--text)] wrap-anywhere">{inv.studentName}</p>
          <p className="m-0 font-mono text-[12px] text-[var(--accent-text)] tabular-nums">
            {inv.invoiceNumber}
          </p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Fee Category',
      minWidth: '170px',
      wrap: true,
      sortable: true,
      sortValue: (inv) => inv.category,
      render: (inv) => <span className="text-[var(--text-muted)] wrap-anywhere">{inv.category}</span>,
    },
    {
      key: 'dueDate',
      header: 'Due Date',
      sortable: true,
      sortValue: (inv) => inv.dueDate,
      render: (inv) => (
        <span className="font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
          {inv.dueDate}
        </span>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      sortable: true,
      sortValue: (inv) => inv.amount,
      render: (inv) => (
        <span className="font-mono font-semibold text-[var(--text)] tabular-nums">
          ${inv.amount.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      align: 'right',
      sortable: true,
      sortValue: (inv) => inv.status,
      render: (inv) => (
        <span
          className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[inv.status]}`}
        >
          {inv.status}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (inv) => (
        <TableRowActions
          compact
          entityLabel={inv.invoiceNumber}
          onPrint={
            onPrintDocument
              ? () => onPrintDocument({ kind: 'receipt', invoice: inv })
              : undefined
          }
          printKind="receipt"
          printLabel="Receipt"
          onEdit={() => {
            setEditingInvoice(inv);
            setFormOpen(true);
          }}
          onDelete={() => setDeletingInvoice(inv)}
        />
      ),
    },
  ];

  return (
    <PageLayout>
      <PageHeader
        title="Fee Ledger & Receipts"
        subtitle="Track student tuition billing, overdue settlements, and print official fee receipts"
        actions={
          <>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 text-[14px] font-medium text-[var(--text)] hover:bg-[var(--surface-2)]"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingInvoice(null);
                setFormOpen(true);
              }}
              className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add Invoice</span>
            </button>
          </>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Collected This Term"
          value={`$${totals.collected.toLocaleString()}`}
          caption="Filter Paid"
          icon={CreditCard}
          tone="success"
          active={statusFilter === 'Paid'}
          onClick={() => setStatusFilter((prev) => (prev === 'Paid' ? 'All' : 'Paid'))}
        />
        <StatCard
          label="Pending Receivables"
          value={`$${totals.pending.toLocaleString()}`}
          caption="Filter Pending"
          icon={Wallet}
          tone="warning"
          active={statusFilter === 'Pending'}
          onClick={() => setStatusFilter((prev) => (prev === 'Pending' ? 'All' : 'Pending'))}
        />
        <StatCard
          label="Overdue Attention"
          value={`$${totals.overdue.toLocaleString()}`}
          caption="Filter Overdue"
          icon={AlertCircle}
          tone={totals.overdue > 0 ? 'danger' : 'success'}
          active={statusFilter === 'Overdue'}
          onClick={() => setStatusFilter((prev) => (prev === 'Overdue' ? 'All' : 'Overdue'))}
        />
      </section>

      <Card
        title="Billing Collection Breakdown"
        subtitle="Click any payment status bar to filter ledger invoices below"
      >
        <div className="h-[195px] w-full">
          <ResponsiveContainer width="100%" height={195}>
            <BarChart
              data={statusChartData}
              margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
              onClick={(state) => {
                const match = statusChartData.find((s) => s.status === String(state?.activeLabel ?? ''));
                if (match) {
                  setStatusFilter((prev) => (prev === match.status ? 'All' : match.status));
                }
              }}
            >
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="status"
                stroke="var(--text-muted)"
                tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="var(--text-muted)"
                tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v: number) => `$${v}`}
              />
              <Tooltip
                cursor={{ fill: 'var(--accent-soft)' }}
                content={
                  <InteractiveChartTooltip
                    valueFormatter={(val) => `$${Number(val).toLocaleString()}`}
                    subtitle={(p) => (typeof p.detail === 'string' ? p.detail : undefined)}
                    hint="Click bar to filter invoices by status"
                  />
                }
              />
              <Bar
                dataKey="amount"
                name="Total Amount"
                radius={[6, 6, 0, 0]}
                cursor="pointer"
                isAnimationActive={!prefersReducedMotion}
                animationDuration={450}
              >
                {statusChartData.map((entry) => (
                  <Cell
                    key={entry.status}
                    fill={STATUS_COLORS[entry.status]}
                    fillOpacity={statusFilter !== 'All' && statusFilter !== entry.status ? 0.35 : 0.92}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {selectedBucket ? (
          <ChartDrilldownBanner
            label={`${selectedBucket.status} Invoices`}
            detail={selectedBucket.detail}
            onClear={() => setStatusFilter('All')}
          />
        ) : null}
      </Card>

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
              placeholder="Search invoice ID, student, or fee category..."
              aria-label="Search invoices"
              className="theme-input h-10 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-[14px]"
            />
          </div>

          <select
            id="invoice-status-filter"
            aria-label="Filter invoices by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | InvoiceStatus)}
            className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
          >
            {(['All', 'Paid', 'Pending', 'Overdue'] as const).map((status) => (
              <option key={status} value={status}>
                {status === 'All' ? 'All Invoices' : status}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span className="tabular-nums">
            Showing {filteredInvoices.length} of {invoices.length} invoices
          </span>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="font-medium text-[var(--accent-text)] hover:underline"
            >
              Reset filters
            </button>
          ) : null}
        </div>
      </Card>

      <Table
        data={filteredInvoices}
        columns={columns}
        getRowKey={(inv) => inv.id}
        emptyTitle="No matching invoices"
        emptyMessage="Adjust your status filter or create a new tuition invoice."
        emptyAction={
          hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[14px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
            >
              Clear Filters
            </button>
          ) : undefined
        }
        mobileTitle={(inv) => inv.studentName}
        mobileBadge={(inv) => (
          <span
            className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[inv.status]}`}
          >
            {inv.status}
          </span>
        )}
      />

      <EntityFormModal<InvoiceFormValues>
        open={formOpen}
        title={editingInvoice ? 'Edit Invoice' : 'Create Invoice'}
        subtitle="Student billing ledger and settlement status"
        submitLabel={editingInvoice ? 'Save Invoice' : 'Create Invoice'}
        fields={INVOICE_FIELDS}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingInvoice(null);
        }}
        onSubmit={(values) => {
          if (editingInvoice) {
            onUpdateInvoice({
              ...editingInvoice,
              invoiceNumber: values.invoiceNumber.trim().toUpperCase(),
              studentName: values.studentName.trim(),
              category: values.category.trim(),
              amount: values.amount,
              dueDate: values.dueDate,
              status: values.status,
            });
          } else {
            onAddInvoice({
              id: `inv-${Date.now()}`,
              invoiceNumber: values.invoiceNumber.trim().toUpperCase(),
              studentName: values.studentName.trim(),
              category: values.category.trim(),
              amount: values.amount,
              dueDate: values.dueDate,
              status: values.status,
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingInvoice !== null}
        entityType="Invoice"
        itemLabel={
          deletingInvoice
            ? `${deletingInvoice.invoiceNumber} · ${deletingInvoice.studentName}`
            : ''
        }
        onClose={() => setDeletingInvoice(null)}
        onConfirm={() => {
          if (deletingInvoice) {
            onDeleteInvoice(deletingInvoice.id, deletingInvoice.invoiceNumber);
          }
        }}
      />
    </PageLayout>
  );
}
