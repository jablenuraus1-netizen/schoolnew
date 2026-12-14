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
import { PageLayout } from '../../layouts/PageLayout';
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
import { Card } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityAvatar } from '../EntityAvatar';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { StatCard } from '../StatCard';
import { Table } from '../Table';
import type { TableColumn } from '../Table';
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
  'Full-Time': 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  'Part-Time': 'bg-sky-500/15 text-sky-600 dark:text-sky-300 ring-1 ring-sky-500/30',
  Visiting: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 ring-1 ring-indigo-500/30',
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
  const [payrollTick, setPayrollTick] = useState<number>(0);
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
  const [deletingStaff, setDeletingStaff] = useState<StaffMember | null>(null);

  const payrollSummary = useMemo(() => {
    void payrollTick;
    let gross = 0;
    let net = 0;
    let processedCount = 0;

    for (const item of staff) {
      const extra = getPayrollExtra(item.id, item.monthlySalary);
      gross += item.monthlySalary + extra.allowance;
      net += Math.max(0, item.monthlySalary + extra.allowance - extra.deduction);
      if (extra.payStatus === 'Processed') processedCount += 1;
    }
    return { gross, net, processedCount };
  }, [staff, payrollTick]);

  const filteredStaff = useMemo(() => {
    const q = search.trim().toLowerCase();
    return staff.filter((member) => {
      const matchesContract = contractFilter === 'All' || member.contractType === contractFilter;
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
    setPayrollTick((n) => n + 1);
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
    setPayrollTick((n) => n + 1);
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

  const columns: Array<TableColumn<StaffMember>> = useMemo(() => {
    void payrollTick;
    const baseCols: Array<TableColumn<StaffMember>> = [
      {
        key: 'employee',
        header: 'Employee',
        minWidth: '210px',
        render: (member) => (
          <div className="flex items-center gap-3">
            <EntityAvatar entityId={member.id} name={member.name} size="sm" />
            <div className="min-w-0">
              <p className="m-0 font-semibold text-[var(--text)] wrap-anywhere">{member.name}</p>
              <p className="m-0 text-[12px] text-[var(--text-muted)] wrap-anywhere">{member.role}</p>
            </div>
          </div>
        ),
      },
      {
        key: 'tier',
        header: 'Department & Tier',
        minWidth: '170px',
        render: (member) => (
          <div>
            <p className="m-0 text-[14px] font-medium text-[var(--text)]">{member.department}</p>
            <p className="m-0 font-mono text-[12px] text-[var(--text-muted)]">{member.salaryTier}</p>
          </div>
        ),
      },
    ];

    if (hrTab === 'payroll') {
      baseCols.push(
        {
          key: 'base',
          header: 'Base',
          align: 'right',
          render: (member) => (
            <span className="font-mono tabular-nums">${member.monthlySalary.toLocaleString()}</span>
          ),
        },
        {
          key: 'adj',
          header: 'Allow / Ded',
          align: 'right',
          render: (member) => {
            const pay = getPayrollExtra(member.id, member.monthlySalary);
            return (
              <span className="font-mono text-[12px] tabular-nums">
                <span className="text-[var(--success)]">+${pay.allowance}</span>
                {' / '}
                <span className="text-[var(--danger)]">-${pay.deduction}</span>
              </span>
            );
          },
        },
        {
          key: 'net',
          header: 'Net Pay',
          align: 'right',
          render: (member) => {
            const pay = getPayrollExtra(member.id, member.monthlySalary);
            const netPay = Math.max(0, member.monthlySalary + pay.allowance - pay.deduction);
            return (
              <span className="font-mono font-semibold text-[var(--text)] tabular-nums">
                ${netPay.toLocaleString()}
              </span>
            );
          },
        },
        {
          key: 'payStatus',
          header: 'Pay Status',
          align: 'right',
          render: (member) => {
            const pay = getPayrollExtra(member.id, member.monthlySalary);
            return (
              <button
                type="button"
                onClick={() => handleTogglePayStatus(member)}
                className={`inline-flex items-center rounded-[var(--radius-sm)] px-2.5 py-0.5 text-[12px] font-medium ${
                  pay.payStatus === 'Processed'
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 ring-1 ring-emerald-500/30'
                    : 'bg-amber-500/15 text-amber-600 dark:text-amber-300 ring-1 ring-amber-500/30'
                }`}
              >
                {pay.payStatus}
              </button>
            );
          },
        }
      );
    } else {
      baseCols.push(
        {
          key: 'salary',
          header: 'Monthly Pay',
          align: 'right',
          render: (member) => (
            <span className="font-mono font-semibold text-[var(--text)] tabular-nums">
              ${member.monthlySalary.toLocaleString()}
            </span>
          ),
        },
        {
          key: 'contract',
          header: 'Contract',
          align: 'right',
          render: (member) => (
            <span
              className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${CONTRACT_BADGE[member.contractType]}`}
            >
              {member.contractType}
            </span>
          ),
        }
      );
    }

    baseCols.push({
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (member) => (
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
      ),
    });

    return baseCols;
  }, [hrTab, onPrintDocument, payrollTick]);

  return (
    <PageLayout>
      <PageHeader
        title="HR, Payroll & Personnel"
        subtitle="Manage employee photographs, allowances, deductions, monthly disbursement, and payslip PDFs"
        actions={
          <>
            {hrTab === 'payroll' ? (
              <>
                <select
                  aria-label="Pay Period"
                  value={payPeriod}
                  onChange={(e) => setPayPeriod(e.target.value)}
                  className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
                >
                  <option value="December 2026">December 2026</option>
                  <option value="November 2026">November 2026</option>
                  <option value="October 2026">October 2026</option>
                </select>
                <button
                  type="button"
                  onClick={handleProcessAllPayroll}
                  className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--success)] px-4 text-[14px] font-semibold text-white hover:opacity-95"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Run Payroll</span>
                </button>
              </>
            ) : null}

            <button
              type="button"
              onClick={() => {
                setEditingStaff(null);
                setFormOpen(true);
              }}
              className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-white hover:opacity-95"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Employee</span>
            </button>
          </>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active Employees" value={`${staff.length} Staff`} icon={Users} tone="accent" />
        <StatCard
          label="Net Monthly Disbursement"
          value={`$${payrollSummary.net.toLocaleString()}`}
          icon={Banknote}
          tone="success"
        />
        <StatCard
          label="Payroll Cycle Status"
          value={`${payrollSummary.processedCount}/${staff.length} Paid`}
          icon={CheckCircle2}
          tone="accent"
        />
        <StatCard
          label="Substitute Pool"
          value={`${substituteCount} Educators`}
          caption="Open pool →"
          icon={UserCheck}
          tone="accent"
          onClick={() => onNavigate?.('substitutes')}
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
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employee, role, department, or tier..."
              aria-label="Search employees"
              className="theme-input h-10 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-[14px]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              id="hr-mode-select"
              aria-label="HR Workspace Mode"
              value={hrTab}
              onChange={(e) => setHrTab(e.target.value as 'directory' | 'payroll')}
              className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
            >
              <option value="directory">Employee Directory</option>
              <option value="payroll">Payroll &amp; Payslips</option>
            </select>

            <select
              id="hr-contract-select"
              aria-label="Filter contract type"
              value={contractFilter}
              onChange={(e) => setContractFilter(e.target.value as 'All' | ContractType)}
              className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
            >
              <option value="All">All Contracts</option>
              <option value="Full-Time">Full-Time</option>
              <option value="Part-Time">Part-Time</option>
              <option value="Visiting">Visiting</option>
            </select>
          </div>
        </div>
      </Card>

      <Table
        data={filteredStaff}
        columns={columns}
        getRowKey={(m) => m.id}
        emptyTitle="No matching employees"
        emptyMessage="Adjust your contract filter or enroll a new staff member."
        mobileTitle={(m) => m.name}
        mobileBadge={(m) => (
          <span
            className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${CONTRACT_BADGE[m.contractType]}`}
          >
            {m.contractType}
          </span>
        )}
      />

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
          if (values.photo) saveEntityPhoto(nextId, values.photo);
          else removeEntityPhoto(nextId);

          const existingPay = editingStaff
            ? getPayrollExtra(editingStaff.id, values.monthlySalary)
            : { payStatus: 'Pending' as const, lastPaidDate: '2026-12-01' };

          savePayrollExtra(nextId, {
            allowance: Math.max(0, values.allowance),
            deduction: Math.max(0, values.deduction),
            payStatus: existingPay.payStatus,
            lastPaidDate: existingPay.lastPaidDate,
          });
          setPayrollTick((n) => n + 1);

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
    </PageLayout>
  );
}
