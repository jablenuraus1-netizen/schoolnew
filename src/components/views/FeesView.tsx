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
import { useLanguage } from '../../context/LanguageContext';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { PageLayout } from '../../layouts/PageLayout';
import type { Invoice, InvoiceStatus, PrintDocumentPayload } from '../../types/school';
import { Card } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { ChartDrilldownBanner, InteractiveChartTooltip } from '../InteractiveChart';
import { PageHeader } from '../PageHeader';
import { NeuralKpiGrid, StatCard } from '../StatCard';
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

const EMPTY_FORM: InvoiceFormValues = {
  invoiceNumber: '',
  studentName: '',
  category: '',
  amount: 4500,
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
  const { b, n, formatCurrency, formatDhakaDate, localizeValue } = useLanguage();

  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'All' | InvoiceStatus>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [deletingInvoice, setDeletingInvoice] = useState<Invoice | null>(null);

  const invoiceFields = useMemo<Array<FieldConfig<InvoiceFormValues>>>(
    () => [
      {
        key: 'invoiceNumber',
        label: b('Invoice ID', 'রসিদ নম্বর'),
        type: 'text',
        placeholder: b('e.g. INV-2026-8850', 'যেমন: INV-২০২৬-৮৮৫০'),
      },
      {
        key: 'studentName',
        label: b('Student Name', 'শিক্ষার্থীর নাম'),
        type: 'text',
        placeholder: b('e.g. Tanvir Ahmed', 'যেমন: তানভীর আহমেদ'),
      },
      {
        key: 'category',
        label: b('Fee Description', 'ফি বিবরণ'),
        type: 'text',
        placeholder: b('e.g. Monthly Tuition Fee', 'যেমন: মাসিক বেতন'),
      },
      {
        key: 'amount',
        label: b('Amount (BDT ৳)', 'পরিমাণ (টাকা ৳)'),
        type: 'number',
        min: 1,
        max: 500000,
      },
      { key: 'dueDate', label: b('Due Date', 'পরিশোধের শেষ তারিখ'), type: 'date' },
      {
        key: 'status',
        label: b('Payment Status', 'পরিশোধ অবস্থা'),
        type: 'select',
        options: ['Paid', 'Partial', 'Pending', 'Overdue'],
      },
    ],
    [b]
  );

  const totals = useMemo(() => {
    const collected = invoices
      .filter((i) => i.status === 'Paid')
      .reduce((sum, i) => sum + i.amount, 0);
    const pending = invoices
      .filter((i) => i.status === 'Pending' || i.status === 'Partial')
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
        label: localizeValue(status),
        amount,
        count: rows.length,
        detail: b(
          `${rows.length} invoice${rows.length === 1 ? '' : 's'} · ${formatCurrency(amount)}`,
          `${n(rows.length)}টি রসিদ · ${formatCurrency(amount)}`
        ),
      };
    });
  }, [invoices, localizeValue, b, n, formatCurrency]);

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
    const headers = [
      b('Invoice ID', 'রসিদ নম্বর'),
      b('Student Name', 'শিক্ষার্থীর নাম'),
      b('Category', 'খাত'),
      b('Due Date', 'শেষ তারিখ'),
      b('Amount (BDT)', 'পরিমাণ (টাকা)'),
      b('Status', 'অবস্থা'),
    ];
    const escapeCell = (val: string | number): string =>
      `"${String(val).replace(/"/g, '""')}"`;
    const csvRows = [
      headers.join(','),
      ...filteredInvoices.map((inv) =>
        [
          escapeCell(inv.invoiceNumber),
          escapeCell(inv.studentName),
          escapeCell(localizeValue(inv.category)),
          escapeCell(inv.dueDate),
          inv.amount,
          escapeCell(localizeValue(inv.status)),
        ].join(',')
      ),
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `gemrus-fee-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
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
      header: b('Invoice & Student', 'রসিদ ও শিক্ষার্থী'),
      minWidth: '200px',
      sortable: true,
      sortValue: (inv) => inv.studentName,
      render: (inv) => (
        <div>
          <p className="m-0 font-semibold text-[var(--text)] wrap-anywhere">{inv.studentName}</p>
          <p className="m-0 font-mono text-[12px] text-[var(--accent-text)] tabular-nums">
            {n(inv.invoiceNumber)}
          </p>
        </div>
      ),
    },
    {
      key: 'category',
      header: b('Fee Category', 'ফি খাত'),
      minWidth: '170px',
      wrap: true,
      sortable: true,
      sortValue: (inv) => inv.category,
      render: (inv) => (
        <span className="text-[var(--text-muted)] wrap-anywhere">
          {localizeValue(inv.category)}
        </span>
      ),
    },
    {
      key: 'dueDate',
      header: b('Due Date', 'শেষ তারিখ'),
      sortable: true,
      sortValue: (inv) => inv.dueDate,
      render: (inv) => (
        <span className="font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
          {formatDhakaDate(inv.dueDate)}
        </span>
      ),
    },
    {
      key: 'amount',
      header: b('Amount', 'পরিমাণ'),
      align: 'right',
      sortable: true,
      sortValue: (inv) => inv.amount,
      render: (inv) => (
        <span className="font-mono font-semibold text-[var(--text)] tabular-nums">
          {formatCurrency(inv.amount)}
        </span>
      ),
    },
    {
      key: 'status',
      header: b('Status', 'অবস্থা'),
      align: 'right',
      sortable: true,
      sortValue: (inv) => inv.status,
      render: (inv) => (
        <span
          className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[inv.status]}`}
        >
          {localizeValue(inv.status)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: b('Actions', 'কার্যক্রম'),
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
          printLabel={b('Receipt', 'রসিদ')}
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
        title={b('Fee Ledger & Receipts', 'বেতন, ফি ও রসিদ ব্যবস্থাপনা')}
        subtitle={b(
          'Track student tuition billing, overdue settlements, and print official fee receipts',
          'শিক্ষার্থীদের বেতন সংগ্রহ, বকেয়া হিসাব এবং প্রিন্টযোগ্য পরিশোধ রসিদ পরিচালনা করুন'
        )}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 text-[14px] font-medium text-[var(--text)] hover:bg-[var(--surface-2)]"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{b('Export CSV', 'সিএসভি রপ্তানি')}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingInvoice(null);
                setFormOpen(true);
              }}
              className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{b('Add Invoice', 'নতুন রসিদ')}</span>
            </button>
          </div>
        }
      />

      <NeuralKpiGrid totalNeurons={3}>
        <StatCard
          neuronNumber={1}
          label={b('Collected This Term', 'মোট আদায়কৃত ফি')}
          value={formatCurrency(totals.collected)}
          line1={b('Settled tuition', 'পরিশোধিত বেতন ও ফি')}
          line2={b('Filter Paid invoices', 'পরিশোধিত রসিদ দেখুন')}
          caption={b('Filter Paid', 'পরিশোধিত')}
          icon={CreditCard}
          tone="teal"
          active={statusFilter === 'Paid'}
          onClick={() => setStatusFilter((prev) => (prev === 'Paid' ? 'All' : 'Paid'))}
        />
        <StatCard
          neuronNumber={2}
          label={b('Pending Receivables', 'বকেয়া পাওনা')}
          value={formatCurrency(totals.pending)}
          line1={b('Awaiting settlement', 'পরিশোধ অপেক্ষমাণ')}
          line2={b('Filter Pending invoices', 'বকেয়া রসিদ দেখুন')}
          caption={b('Filter Pending', 'বকেয়া')}
          icon={Wallet}
          tone="gold"
          active={statusFilter === 'Pending'}
          onClick={() => setStatusFilter((prev) => (prev === 'Pending' ? 'All' : 'Pending'))}
        />
        <StatCard
          neuronNumber={3}
          label={b('Overdue Attention', 'মেয়াদোত্তীর্ণ বকেয়া')}
          value={formatCurrency(totals.overdue)}
          line1={totals.overdue > 0 ? b('Past due notice', 'তাগাদা প্রেরণ প্রয়োজন') : b('Zero overdue', 'কোনো মেয়াদোত্তীর্ণ বকেয়া নেই')}
          line2={b('Filter Overdue', 'মেয়াদোত্তীর্ণ দেখুন')}
          caption={b('Filter Overdue', 'মেয়াদোত্তীর্ণ')}
          icon={AlertCircle}
          tone={totals.overdue > 0 ? 'violet' : 'teal'}
          active={statusFilter === 'Overdue'}
          onClick={() => setStatusFilter((prev) => (prev === 'Overdue' ? 'All' : 'Overdue'))}
        />
      </NeuralKpiGrid>

      <Card
        title={b('Billing Collection Breakdown', 'বেতন ও ফি আদায়ের বিবরণ')}
        subtitle={b(
          'Click any payment status bar to filter ledger invoices below',
          'নিচের রসিদ তালিকা ছাঁকতে যেকোনো স্তম্ভে ক্লিক করুন'
        )}
      >
        <div className="h-[205px] min-w-0 w-full">
          <ResponsiveContainer width="100%" height={205}>
            <BarChart
              data={statusChartData}
              margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
              onClick={(state) => {
                const match = statusChartData.find((s) => s.label === String(state?.activeLabel ?? ''));
                if (match) {
                  setStatusFilter((prev) => (prev === match.status ? 'All' : match.status));
                }
              }}
            >
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="label"
                stroke="var(--text-muted)"
                tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                width={58}
                stroke="var(--text-muted)"
                tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v: number) => formatCurrency(v, { compact: true })}
              />
              <Tooltip
                cursor={{ fill: 'var(--accent-soft)' }}
                content={
                  <InteractiveChartTooltip
                    valueFormatter={(val) => formatCurrency(Number(val))}
                    subtitle={(p) => (typeof p.detail === 'string' ? p.detail : undefined)}
                    hint={b('Click bar to filter invoices by status', 'রসিদ ছাঁকতে ক্লিক করুন')}
                  />
                }
              />
              <Bar
                dataKey="amount"
                name={b('Total Amount', 'মোট পরিমাণ')}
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
            label={selectedBucket.label}
            detail={selectedBucket.detail}
            onClear={() => setStatusFilter('All')}
          />
        ) : null}
      </Card>

      <Card>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={b(
                'Search invoice ID, student, or fee category...',
                'রসিদ নম্বর, শিক্ষার্থী বা খাত খুঁজুন...'
              )}
              aria-label={b('Search invoices', 'রসিদ অনুসন্ধান')}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-base sm:text-[14px]"
            />
          </div>

          <select
            id="invoice-status-filter"
            aria-label={b('Filter invoices by status', 'অবস্থা অনুযায়ী রসিদ ছাঁকুন')}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | InvoiceStatus)}
            className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full sm:w-auto rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
          >
            {(['All', 'Paid', 'Partial', 'Pending', 'Overdue'] as const).map((status) => (
              <option key={status} value={status}>
                {status === 'All' ? b('All Invoices', 'সকল রসিদ') : localizeValue(status)}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span className="tabular-nums">
            {b(
              `Showing ${filteredInvoices.length} of ${invoices.length} invoices`,
              `${n(invoices.length)}টির মধ্যে ${n(filteredInvoices.length)}টি রসিদ প্রদর্শিত`
            )}
          </span>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-[40px] items-center font-medium text-[var(--accent-text)] hover:underline"
            >
              {b('Reset filters', 'ফিল্টার মুছুন')}
            </button>
          ) : null}
        </div>
      </Card>

      <Table
        data={filteredInvoices}
        columns={columns}
        getRowKey={(inv) => inv.id}
        emptyTitle={b('No matching invoices', 'কোনো রসিদ পাওয়া যায়নি')}
        emptyMessage={b(
          'Adjust your status filter or create a new tuition invoice.',
          'ফিল্টার পরিবর্তন করুন অথবা নতুন ফি রসিদ তৈরি করুন।'
        )}
        emptyAction={
          hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[48px] sm:min-h-[38px] rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[14px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
            >
              {b('Clear Filters', 'সব ফিল্টার মুছুন')}
            </button>
          ) : undefined
        }
        mobileTitle={(inv) => inv.studentName}
        mobileBadge={(inv) => (
          <span
            className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[inv.status]}`}
          >
            {localizeValue(inv.status)}
          </span>
        )}
      />

      <EntityFormModal<InvoiceFormValues>
        open={formOpen}
        title={editingInvoice ? b('Edit Invoice', 'রসিদ সম্পাদনা') : b('Create Invoice', 'নতুন রসিদ তৈরি')}
        subtitle={b('Student billing ledger and settlement status', 'শিক্ষার্থীর ফি খতিয়ান ও পরিশোধ অবস্থা')}
        submitLabel={editingInvoice ? b('Save Invoice', 'সংরক্ষণ করুন') : b('Create Invoice', 'রসিদ তৈরি করুন')}
        fields={invoiceFields}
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
        entityType={b('Invoice', 'রসিদ')}
        itemLabel={
          deletingInvoice
            ? `${n(deletingInvoice.invoiceNumber)} · ${deletingInvoice.studentName}`
            : ''
        }
        onClose={() => setDeletingInvoice(null)}
        onConfirm={() => {
          if (deletingInvoice) {
            onDeleteInvoice(deletingInvoice.id, n(deletingInvoice.invoiceNumber));
          }
        }}
      />
    </PageLayout>
  );
}
