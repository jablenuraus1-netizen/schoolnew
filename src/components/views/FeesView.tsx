import { useMemo, useState } from 'react';
import { CreditCard, Plus, Search } from 'lucide-react';
import type { Invoice, InvoiceStatus, PrintDocumentPayload } from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';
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
  Paid: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-600/25 dark:ring-emerald-500/30',
  Pending: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-600/25 dark:ring-amber-500/30',
  Overdue: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-600/25 dark:ring-rose-500/30',
};

export function FeesView({
  invoices,
  onAddInvoice,
  onUpdateInvoice,
  onDeleteInvoice,
  onPrintDocument,
}: FeesViewProps) {
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'All' | InvoiceStatus>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [deletingInvoice, setDeletingInvoice] = useState<Invoice | null>(null);

  const totals = useMemo(() => {
    const collected = invoices
      .filter((i) => i.status === 'Paid')
      .reduce((sum, i) => sum + i.amount, 0);
    const outstanding = invoices
      .filter((i) => i.status !== 'Paid')
      .reduce((sum, i) => sum + i.amount, 0);
    return { collected, outstanding };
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

  return (
    <div className="space-y-5">
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="card-enter rounded-2xl theme-glass-panel p-5 motion-reduce:animate-none">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[var(--theme-text-subtle)]">Collected This Term</p>
            <CreditCard className="h-4 w-4 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">
            ${totals.collected.toLocaleString()}
          </p>
        </div>
        <div className="card-enter rounded-2xl theme-glass-panel p-5 motion-reduce:animate-none">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[var(--theme-text-subtle)]">Outstanding Receivables</p>
            <CreditCard className="h-4 w-4 text-amber-700 dark:text-amber-300" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-semibold text-amber-700 dark:text-amber-300 tabular-nums">
            ${totals.outstanding.toLocaleString()}
          </p>
        </div>
      </section>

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
              placeholder="Search invoice ID, student, or fee category..."
              aria-label="Search invoices"
              className="h-11 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] pl-10 pr-4 text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-text-subtle)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <label htmlFor="invoice-status-filter" className="sr-only">
                Filter invoices by status
              </label>
              <select
                id="invoice-status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'All' | InvoiceStatus)}
                className="h-11 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3.5 text-sm text-[var(--theme-text-muted)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
              >
                {(['All', 'Paid', 'Pending', 'Overdue'] as const).map((status) => (
                  <option key={status} value={status}>
                    {status === 'All' ? 'All Invoices' : status}
                  </option>
                ))}
              </select>
            </div>

            <NeuronButton
              variant="cyan"
              size="sm"
              onClick={() => {
                setEditingInvoice(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add Invoice</span>
            </NeuronButton>
          </div>
        </div>
      </section>

      <div className="hidden md:block overflow-x-auto rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)]">
        <table className="w-full table-auto text-left text-sm text-[var(--theme-text-muted)]">
          <thead className="border-b border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-[11px] uppercase tracking-wider text-[var(--theme-text-subtle)]">
            <tr>
              <th scope="col" className="px-4 py-3.5">Invoice &amp; Student</th>
              <th scope="col" className="px-4 py-3.5">Fee Category</th>
              <th scope="col" className="px-4 py-3.5">Due Date</th>
              <th scope="col" className="px-4 py-3.5 text-right">Amount</th>
              <th scope="col" className="px-4 py-3.5 text-right">Status</th>
              <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredInvoices.map((inv, index) => (
              <tr
                key={inv.id}
                style={{ animationDelay: `${index * 25}ms` }}
                className="border-b border-[var(--theme-border)] last:border-b-0 transition-colors duration-200 hover:bg-[var(--theme-surface-hover)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none"
              >
                <td className="px-4 py-3">
                  <p className="font-medium text-[var(--theme-text)]">{inv.studentName}</p>
                  <p className="font-mono text-xs text-[var(--theme-primary-text)] tabular-nums">
                    {inv.invoiceNumber}
                  </p>
                </td>
                <td className="px-4 py-3 text-[var(--theme-text-muted)]">{inv.category}</td>
                <td className="px-4 py-3 whitespace-nowrap font-mono text-xs text-[var(--theme-text-muted)] tabular-nums">
                  {inv.dueDate}
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap font-mono font-semibold text-[var(--theme-text)] tabular-nums">
                  ${inv.amount.toLocaleString()}
                </td>
                <td className="px-4 py-3 text-right">
                  <span
                    className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[inv.status]}`}
                  >
                    {inv.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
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
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 md:hidden">
        {filteredInvoices.map((inv, index) => (
          <article
            key={inv.id}
            style={{ animationDelay: `${index * 25}ms` }}
            className="flex flex-col gap-2.5 rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-mono text-xs text-[var(--theme-primary-text)] tabular-nums">
                  {inv.invoiceNumber}
                </p>
                <h3 className="mt-0.5 truncate font-display text-sm font-semibold text-[var(--theme-text)]">
                  {inv.studentName}
                </h3>
                <p className="text-xs text-[var(--theme-text-subtle)]">
                  {inv.category} · Due {inv.dueDate}
                </p>
              </div>
              <div className="text-right shrink-0">
                <span
                  className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[inv.status]}`}
                >
                  {inv.status}
                </span>
                <p className="mt-1 font-mono text-sm font-semibold text-[var(--theme-text)] tabular-nums">
                  ${inv.amount.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end border-t border-[var(--theme-border)] pt-3">
              <TableRowActions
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
            </div>
          </article>
        ))}
      </div>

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
    </div>
  );
}
