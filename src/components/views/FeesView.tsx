import { useMemo, useState } from 'react';
import { CreditCard, Edit2, Plus, Search, Trash2 } from 'lucide-react';
import type { Invoice, InvoiceStatus } from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';

export interface FeesViewProps {
  invoices: Invoice[];
  onAddInvoice: (invoice: Invoice) => void;
  onUpdateInvoice: (invoice: Invoice) => void;
  onDeleteInvoice: (id: string, invoiceNumber: string) => void;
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
            <div
              role="group"
              aria-label="Filter invoices by status"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-1"
            >
              {(['All', 'Paid', 'Pending', 'Overdue'] as const).map((status) => {
                const active = statusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    aria-pressed={active}
                    className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none ${
                      active
                        ? 'theme-segment-active'
                        : 'text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]'
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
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

      <div className="hidden md:block overflow-x-auto rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)]">
        <table className="w-full text-left text-sm text-[var(--theme-text-muted)]">
          <thead className="border-b border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-xs uppercase tracking-wider text-[var(--theme-text-subtle)]">
            <tr>
              <th scope="col" className="px-5 py-3.5">Invoice ID</th>
              <th scope="col" className="px-4 py-3.5">Student</th>
              <th scope="col" className="px-4 py-3.5">Category</th>
              <th scope="col" className="px-4 py-3.5">Due Date</th>
              <th scope="col" className="px-4 py-3.5 text-right">Amount</th>
              <th scope="col" className="px-4 py-3.5 text-right">Status</th>
              <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredInvoices.map((inv, index) => (
              <tr
                key={inv.id}
                style={{ animationDelay: `${index * 30}ms` }}
                className="group border-b border-[var(--theme-border)] transition-colors duration-200 hover:bg-[var(--theme-surface-hover)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none"
              >
                <td className="px-5 py-3.5 font-mono text-xs text-[var(--theme-primary-text)] tabular-nums">
                  {inv.invoiceNumber}
                </td>
                <td className="px-4 py-3.5 font-medium text-[var(--theme-text)]">{inv.studentName}</td>
                <td className="px-4 py-3.5 text-[var(--theme-text-muted)]">{inv.category}</td>
                <td className="px-4 py-3.5 font-mono text-xs text-[var(--theme-text-muted)] tabular-nums">
                  {inv.dueDate}
                </td>
                <td className="px-4 py-3.5 text-right font-mono font-medium text-[var(--theme-text)] tabular-nums">
                  ${inv.amount.toLocaleString()}
                </td>
                <td className="px-4 py-3.5 text-right">
                  <span
                    className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[inv.status]}`}
                  >
                    {inv.status}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <div className="inline-flex items-center justify-end gap-1.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 motion-reduce:transition-none">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingInvoice(inv);
                        setFormOpen(true);
                      }}
                      aria-label={`Edit ${inv.invoiceNumber}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)]"
                    >
                      <Edit2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingInvoice(inv)}
                      aria-label={`Delete ${inv.invoiceNumber}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--theme-text-subtle)] hover:bg-rose-500/15 hover:text-rose-700 dark:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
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
        {filteredInvoices.map((inv, index) => (
          <div
            key={inv.id}
            style={{ animationDelay: `${index * 30}ms` }}
            className="flex flex-col gap-2 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 shadow-lg animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100"
          >
            <div className="flex items-start justify-between gap-2 pb-1">
              <div className="min-w-0">
                <p className="font-mono text-xs text-[var(--theme-primary-text)] tabular-nums">
                  {inv.invoiceNumber}
                </p>
                <h3 className="mt-0.5 truncate font-display text-sm font-semibold text-[var(--theme-text)]">
                  {inv.studentName}
                </h3>
              </div>
              <span
                className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[inv.status]}`}
              >
                {inv.status}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="shrink-0 text-[var(--theme-text-subtle)]">Category</span>
              <span className="min-w-0 truncate font-medium text-[var(--theme-text)]">{inv.category}</span>
            </div>
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="shrink-0 text-[var(--theme-text-subtle)]">Amount</span>
              <span className="font-mono font-medium text-[var(--theme-text)] tabular-nums">
                ${inv.amount.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="shrink-0 text-[var(--theme-text-subtle)]">Due Date</span>
              <span className="font-mono font-medium text-[var(--theme-text)] tabular-nums">{inv.dueDate}</span>
            </div>

            <div className="mt-2 flex items-center justify-end gap-2 border-t border-[var(--theme-border)] pt-3">
              <button
                type="button"
                onClick={() => {
                  setEditingInvoice(inv);
                  setFormOpen(true);
                }}
                aria-label={`Edit ${inv.invoiceNumber}`}
                className="inline-flex items-center gap-1 rounded-lg bg-[rgba(var(--theme-primary-rgb),0.15)] px-2.5 py-1.5 text-xs font-medium text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)] hover:bg-[rgba(var(--theme-primary-rgb),0.24)]"
              >
                <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => setDeletingInvoice(inv)}
                aria-label={`Delete ${inv.invoiceNumber}`}
                className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2.5 py-1.5 text-xs font-medium text-rose-700 dark:text-rose-300 ring-1 ring-rose-600/25 dark:ring-rose-500/30 hover:bg-rose-500/25"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete</span>
              </button>
            </div>
          </div>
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
