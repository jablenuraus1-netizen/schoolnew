import { useMemo, useState } from 'react';
import {
  Banknote,
  CheckCircle2,
  IdCard,
  Plus,
  Receipt,
  Search,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  getEntityPhoto,
  getPayrollExtra,
  removeEntityPhoto,
  saveEntityPhoto,
  savePayrollExtra,
} from '../../lib/mediaStorage';
import type {
  ContractType,
  PrintDocumentPayload,
  StaffMember,
  ViewKey,
} from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityAvatar } from '../EntityAvatar';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';
import { LovelyActionButton, TableRowActions } from '../TableActionButtons';

export interface HRViewProps {
  staff: StaffMember[];
  substituteCount?: number;
  onAddStaff: (member: StaffMember) => void;
  onUpdateStaff: (member: StaffMember) => void;
  onDeleteStaff: (id: string, name: string) => void;
  onPrintDocument?: (payload: PrintDocumentPayload) => void;
  onNavigate?: (view: ViewKey) => void;
}

type StaffFormValues = {
  photo: string;
  name: string;
  role: string;
  department: string;
  salaryTier: string;
  monthlySalary: number;
  allowance: number;
  deduction: number;
  contractType: ContractType;
};

const STAFF_FIELDS: Array<FieldConfig<StaffFormValues>> = [
  {
    key: 'photo',
    label: 'Employee Photograph',
    type: 'photo',
    required: false,
    placeholder: 'Shown in Employee Directory, Payslips & Staff ID Pass',
  },
  { key: 'name', label: 'Employee Full Name', type: 'text', placeholder: 'e.g. Jordan Hayes' },
  { key: 'role', label: 'Role / Position', type: 'text', placeholder: 'e.g. Admissions Specialist' },
  { key: 'department', label: 'Department', type: 'text', placeholder: 'e.g. Operations' },
  { key: 'salaryTier', label: 'Salary Tier', type: 'text', placeholder: 'e.g. Tier S2 · Specialist' },
  { key: 'monthlySalary', label: 'Base Monthly Salary (USD)', type: 'number', min: 500, max: 30000 },
  { key: 'allowance', label: 'Monthly Allowance / Stipend (USD)', type: 'number', min: 0, max: 10000 },
  { key: 'deduction', label: 'Tax & Benefit Deductions (USD)', type: 'number', min: 0, max: 15000 },
  {
    key: 'contractType',
    label: 'Contract Type',
    type: 'select',
    options: ['Full-Time', 'Part-Time', 'Visiting'],
  },
];

const EMPTY_FORM: StaffFormValues = {
  photo: '',
  name: '',
  role: '',
  department: '',
  salaryTier: 'Tier S2 · Specialist',
  monthlySalary: 5200,
  allowance: 350,
  deduction: 620,
  contractType: 'Full-Time',
};

const CONTRACT_BADGE: Record<ContractType, string> = {
  'Full-Time':
    'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-600/25 dark:ring-emerald-500/30',
  'Part-Time':
    'bg-[rgba(var(--theme-primary-rgb),0.14)] text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)]',
  Visiting:
    'bg-[rgba(var(--theme-secondary-rgb),0.14)] text-[var(--theme-secondary-text)] ring-1 ring-[rgba(var(--theme-secondary-rgb),0.32)]',
};

export function HRView({
  staff,
  substituteCount = 0,
  onAddStaff,
  onUpdateStaff,
  onDeleteStaff,
  onPrintDocument,
  onNavigate,
}: HRViewProps) {
  const [search, setSearch] = useState<string>('');
  const [hrTab, setHrTab] = useState<'directory' | 'payroll'>('directory');
  const [contractFilter, setContractFilter] = useState<'All' | ContractType>('All');
  const [payPeriod, setPayPeriod] = useState<string>('December 2026');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
  const [deletingStaff, setDeletingStaff] = useState<StaffMember | null>(null);

  const payrollSummary = useMemo(() => {
    let gross = 0;
    let net = 0;
    let processedCount = 0;

    for (const item of staff) {
      const extra = getPayrollExtra(item.id, item.monthlySalary);
      gross += item.monthlySalary + extra.allowance;
      net += Math.max(0, item.monthlySalary + extra.allowance - extra.deduction);
      if (extra.payStatus === 'Processed') {
        processedCount += 1;
      }
    }
    return { gross, net, processedCount };
  }, [staff]);

  const filteredStaff = useMemo(() => {
    const q = search.trim().toLowerCase();
    return staff.filter((member) => {
      const matchesContract =
        contractFilter === 'All' || member.contractType === contractFilter;
      const matchesSearch =
        q.length === 0 ||
        member.name.toLowerCase().includes(q) ||
        member.role.toLowerCase().includes(q) ||
        member.department.toLowerCase().includes(q) ||
        member.salaryTier.toLowerCase().includes(q);
      return matchesContract && matchesSearch;
    });
  }, [staff, search, contractFilter]);

  const initialValues: StaffFormValues = editingStaff
    ? (() => {
        const pay = getPayrollExtra(editingStaff.id, editingStaff.monthlySalary);
        return {
          photo: getEntityPhoto(editingStaff.id) ?? '',
          name: editingStaff.name,
          role: editingStaff.role,
          department: editingStaff.department,
          salaryTier: editingStaff.salaryTier,
          monthlySalary: editingStaff.monthlySalary,
          allowance: pay.allowance,
          deduction: pay.deduction,
          contractType: editingStaff.contractType,
        };
      })()
    : EMPTY_FORM;

  const handleTogglePayStatus = (member: StaffMember): void => {
    const current = getPayrollExtra(member.id, member.monthlySalary);
    savePayrollExtra(member.id, {
      ...current,
      payStatus: current.payStatus === 'Processed' ? 'Pending' : 'Processed',
      lastPaidDate: new Date().toISOString().slice(0, 10),
    });
  };

  const handleProcessAllPayroll = (): void => {
    const today = new Date().toISOString().slice(0, 10);
    for (const member of staff) {
      const current = getPayrollExtra(member.id, member.monthlySalary);
      savePayrollExtra(member.id, {
        ...current,
        payStatus: 'Processed',
        lastPaidDate: today,
      });
    }
  };

  const openIdCard = (member: StaffMember): void => {
    onPrintDocument?.({
      kind: 'id-card',
      roleLabel: 'Employee',
      entityId: member.id,
      personName: member.name,
      codeOrId: member.id.toUpperCase(),
      departmentOrGrade: member.department,
      subtitle: `${member.role} · ${member.contractType}`,
      validThru: 'Jun 2027',
      secondaryLine: member.salaryTier,
    });
  };

  const openPayslip = (member: StaffMember): void => {
    const pay = getPayrollExtra(member.id, member.monthlySalary);
    onPrintDocument?.({
      kind: 'payslip',
      staff: member,
      allowance: pay.allowance,
      deduction: pay.deduction,
      payStatus: pay.payStatus,
      payPeriod,
    });
  };

  return (
    <div className="space-y-5">
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--theme-text-subtle)]">
            <span>Active Employees</span>
            <Users className="h-4 w-4 text-[var(--theme-primary-text)]" aria-hidden="true" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-semibold text-[var(--theme-text)] tabular-nums">
            {staff.length} Staff
          </p>
        </div>

        <div className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--theme-text-subtle)]">
            <span>Net Monthly Disbursement</span>
            <Banknote className="h-4 w-4 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">
            ${payrollSummary.net.toLocaleString()}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--theme-text-subtle)]">
            <span>Payroll Cycle Status</span>
            <CheckCircle2 className="h-4 w-4 text-[var(--theme-secondary-text)]" aria-hidden="true" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-semibold text-[var(--theme-text)] tabular-nums">
            {payrollSummary.processedCount}/{staff.length} Paid
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate?.('substitutes')}
          className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 text-left transition-colors hover:border-[rgba(var(--theme-primary-rgb),0.45)]"
        >
          <div className="flex items-center justify-between text-xs text-[var(--theme-text-subtle)]">
            <span>Substitute Pool</span>
            <UserCheck className="h-4 w-4 text-[var(--theme-primary-text)]" aria-hidden="true" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-semibold text-[var(--theme-primary-text)] tabular-nums">
            {substituteCount} Educators →
          </p>
        </button>
      </section>

      <section className="card-enter rounded-2xl theme-glass-panel p-4 sm:p-5 motion-reduce:animate-none">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--theme-text-subtle)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search employee, role, department, or tier..."
                aria-label="Search employees"
                className="h-11 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] pl-10 pr-4 text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-text-subtle)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
              />
            </div>

            <div className="shrink-0">
              <label htmlFor="hr-mode-select" className="sr-only">
                HR Workspace Mode
              </label>
              <select
                id="hr-mode-select"
                value={hrTab}
                onChange={(e) => setHrTab(e.target.value as 'directory' | 'payroll')}
                className="theme-input h-11 w-full rounded-xl px-3.5 text-sm sm:w-44"
              >
                <option value="directory">Employee Directory</option>
                <option value="payroll">Payroll &amp; Payslips</option>
              </select>
            </div>

            <div className="shrink-0">
              <label htmlFor="hr-contract-select" className="sr-only">
                Filter contract type
              </label>
              <select
                id="hr-contract-select"
                value={contractFilter}
                onChange={(e) => setContractFilter(e.target.value as 'All' | ContractType)}
                className="theme-input h-11 w-full rounded-xl px-3.5 text-sm sm:w-40"
              >
                <option value="All">All Contracts</option>
                <option value="Full-Time">Full-Time</option>
                <option value="Part-Time">Part-Time</option>
                <option value="Visiting">Visiting</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {hrTab === 'payroll' ? (
              <>
                <select
                  aria-label="Pay Period"
                  value={payPeriod}
                  onChange={(e) => setPayPeriod(e.target.value)}
                  className="theme-input h-10 rounded-xl px-3 text-xs font-medium"
                >
                  <option value="December 2026">December 2026</option>
                  <option value="November 2026">November 2026</option>
                  <option value="October 2026">October 2026</option>
                </select>
                <NeuronButton variant="emerald" size="sm" onClick={handleProcessAllPayroll}>
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Run Payroll</span>
                </NeuronButton>
              </>
            ) : null}

            <NeuronButton
              variant="cyan"
              size="sm"
              onClick={() => {
                setEditingStaff(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add Employee</span>
            </NeuronButton>
          </div>
        </div>
      </section>

      <div className="hidden md:block overflow-x-auto rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)]">
        <table className="w-full table-auto text-left text-sm text-[var(--theme-text-muted)]">
          <thead className="border-b border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-xs uppercase tracking-wider text-[var(--theme-text-subtle)]">
            <tr>
              <th scope="col" className="px-4 py-3.5">Employee</th>
              <th scope="col" className="px-4 py-3.5">Department &amp; Tier</th>
              {hrTab === 'payroll' ? (
                <>
                  <th scope="col" className="px-4 py-3.5 text-right">Base</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Allow / Ded</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Net Pay</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Pay Status</th>
                </>
              ) : (
                <>
                  <th scope="col" className="px-4 py-3.5 text-right">Monthly Pay</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Contract</th>
                </>
              )}
              <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredStaff.map((member, index) => {
              const pay = getPayrollExtra(member.id, member.monthlySalary);
              const netPay = Math.max(0, member.monthlySalary + pay.allowance - pay.deduction);

              return (
                <tr
                  key={member.id}
                  style={{ animationDelay: `${index * 30}ms` }}
                  className="border-b border-[var(--theme-border)] transition-colors duration-200 hover:bg-[var(--theme-surface-hover)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <EntityAvatar entityId={member.id} name={member.name} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[var(--theme-text)]">{member.name}</p>
                        <p className="truncate text-xs text-[var(--theme-text-subtle)]">{member.role}</p>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    <p className="text-xs font-medium text-[var(--theme-text)]">{member.department}</p>
                    <p className="font-mono text-xs text-[var(--theme-text-subtle)]">{member.salaryTier}</p>
                  </td>

                  {hrTab === 'payroll' ? (
                    <>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-mono tabular-nums">
                        ${member.monthlySalary.toLocaleString()}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-xs tabular-nums">
                        <span className="text-emerald-700 dark:text-emerald-300">+${pay.allowance}</span>
                        {' / '}
                        <span className="text-rose-700 dark:text-rose-300">-${pay.deduction}</span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-mono font-semibold text-[var(--theme-text)] tabular-nums">
                        ${netPay.toLocaleString()}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleTogglePayStatus(member)}
                          className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ${
                            pay.payStatus === 'Processed'
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30'
                              : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/30'
                          }`}
                        >
                          {pay.payStatus}
                        </button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-mono font-semibold text-[var(--theme-text)] tabular-nums">
                        ${member.monthlySalary.toLocaleString()}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <span
                          className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ${CONTRACT_BADGE[member.contractType]}`}
                        >
                          {member.contractType}
                        </span>
                      </td>
                    </>
                  )}

                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      {onPrintDocument ? (
                        <>
                          <LovelyActionButton
                            onClick={() => openIdCard(member)}
                            ariaLabel={`Print ID card for ${member.name}`}
                            tone="secondary"
                            icon={IdCard}
                            label="ID"
                          />
                          <LovelyActionButton
                            onClick={() => openPayslip(member)}
                            ariaLabel={`Print payslip for ${member.name}`}
                            tone="emerald"
                            icon={Receipt}
                            label="Slip"
                          />
                        </>
                      ) : null}
                      <TableRowActions
                        entityLabel={member.name}
                        onEdit={() => {
                          setEditingStaff(member);
                          setFormOpen(true);
                        }}
                        onDelete={() => setDeletingStaff(member)}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 md:hidden">
        {filteredStaff.map((member, index) => {
          const pay = getPayrollExtra(member.id, member.monthlySalary);
          const netPay = Math.max(0, member.monthlySalary + pay.allowance - pay.deduction);

          return (
            <article
              key={member.id}
              style={{ animationDelay: `${index * 30}ms` }}
              className="flex flex-col gap-3 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-3">
                  <EntityAvatar entityId={member.id} name={member.name} size="md" />
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-sm font-semibold text-[var(--theme-text)]">
                      {member.name}
                    </h3>
                    <p className="truncate text-xs text-[var(--theme-text-subtle)]">
                      {member.role} · {member.department}
                    </p>
                  </div>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${CONTRACT_BADGE[member.contractType]}`}
                >
                  {member.contractType}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 border-y border-[var(--theme-border)] py-2.5 text-xs">
                <div>
                  <p className="text-[var(--theme-text-subtle)]">Tier &amp; Status</p>
                  <p className="truncate font-mono text-[var(--theme-text)]">
                    {member.salaryTier} · {pay.payStatus}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[var(--theme-text-subtle)]">Net Pay</p>
                  <p className="font-mono text-sm font-semibold text-[var(--theme-primary-text)] tabular-nums">
                    ${netPay.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-1.5">
                {onPrintDocument ? (
                  <>
                    <LovelyActionButton
                      onClick={() => openIdCard(member)}
                      ariaLabel={`Print ID for ${member.name}`}
                      tone="secondary"
                      icon={IdCard}
                      label="ID"
                    />
                    <LovelyActionButton
                      onClick={() => openPayslip(member)}
                      ariaLabel={`Print payslip for ${member.name}`}
                      tone="emerald"
                      icon={Receipt}
                      label="Payslip"
                    />
                  </>
                ) : null}
                <TableRowActions
                  entityLabel={member.name}
                  onEdit={() => {
                    setEditingStaff(member);
                    setFormOpen(true);
                  }}
                  onDelete={() => setDeletingStaff(member)}
                />
              </div>
            </article>
          );
        })}
      </div>

      <EntityFormModal<StaffFormValues>
        open={formOpen}
        title={editingStaff ? 'Edit Employee & Payroll' : 'Add Employee to HR & Payroll'}
        subtitle="Manage personnel portrait, role, allowances, deductions, and contract"
        submitLabel={editingStaff ? 'Save Employee' : 'Add Employee'}
        fields={STAFF_FIELDS}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingStaff(null);
        }}
        onSubmit={(values) => {
          const nextId = editingStaff ? editingStaff.id : `stf-${Date.now()}`;
          if (values.photo) {
            saveEntityPhoto(nextId, values.photo);
          } else {
            removeEntityPhoto(nextId);
          }

          const existingPay = editingStaff
            ? getPayrollExtra(editingStaff.id, values.monthlySalary)
            : { payStatus: 'Pending' as const, lastPaidDate: '2026-12-01' };

          savePayrollExtra(nextId, {
            allowance: Math.max(0, values.allowance),
            deduction: Math.max(0, values.deduction),
            payStatus: existingPay.payStatus,
            lastPaidDate: existingPay.lastPaidDate,
          });

          if (editingStaff) {
            onUpdateStaff({
              ...editingStaff,
              name: values.name.trim(),
              role: values.role.trim(),
              department: values.department.trim(),
              salaryTier: values.salaryTier.trim(),
              monthlySalary: values.monthlySalary,
              contractType: values.contractType,
            });
          } else {
            onAddStaff({
              id: nextId,
              name: values.name.trim(),
              role: values.role.trim(),
              department: values.department.trim(),
              salaryTier: values.salaryTier.trim(),
              monthlySalary: values.monthlySalary,
              contractType: values.contractType,
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingStaff !== null}
        entityType="Employee"
        itemLabel={deletingStaff ? `${deletingStaff.name} · ${deletingStaff.role}` : ''}
        onClose={() => setDeletingStaff(null)}
        onConfirm={() => {
          if (deletingStaff) {
            removeEntityPhoto(deletingStaff.id);
            onDeleteStaff(deletingStaff.id, deletingStaff.name);
          }
        }}
      />
    </div>
  );
}
