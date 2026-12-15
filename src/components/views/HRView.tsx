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
import {
  ChartDrilldownBanner,
  InteractiveChartTooltip,
  InteractiveLegend,
} from '../InteractiveChart';
import { PageHeader } from '../PageHeader';
import { NeuralKpiGrid, StatCard } from '../StatCard';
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

const EMPTY_FORM: StaffFormValues = {
  photo: '',
  name: '',
  role: '',
  department: '',
  salaryTier: 'Tier L3',
  monthlySalary: 42000,
  allowance: 3500,
  deduction: 2200,
  contractType: 'Full-Time',
};

const CONTRACT_BADGE: Record<ContractType, string> = {
  'Full-Time': 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  'Part-Time': 'bg-sky-500/15 text-sky-700 dark:text-sky-300 ring-1 ring-sky-500/30',
  Visiting: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-500/30',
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
  const prefersReducedMotion = usePrefersReducedMotion();
  const { b, n, formatCurrency, localizeValue } = useLanguage();

  const [search, setSearch] = useState<string>('');
  const [hrTab, setHrTab] = useState<'directory' | 'payroll'>('directory');
  const [contractFilter, setContractFilter] = useState<'All' | ContractType>('All');
  const [departmentFilter, setDepartmentFilter] = useState<string>('All');
  const [hiddenSeries, setHiddenSeries] = useState<Set<string>>(() => new Set());
  const [payPeriod, setPayPeriod] = useState<string>('December 2026');
  const [payrollTick, setPayrollTick] = useState<number>(0);
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
  const [deletingStaff, setDeletingStaff] = useState<StaffMember | null>(null);

  const staffFields = useMemo<Array<FieldConfig<StaffFormValues>>>(
    () => [
      {
        key: 'photo',
        label: b('Employee Photograph', 'কর্মকর্তা ও কর্মচারীর ছবি'),
        type: 'photo',
        required: false,
        placeholder: b(
          'Shown in Employee Directory, Payslips & Staff ID Pass',
          'কর্মী তালিকা, বেতন স্লিপ ও পরিচয়পত্রে ব্যবহৃত হবে'
        ),
      },
      {
        key: 'name',
        label: b('Employee Full Name', 'কর্মীর পূর্ণ নাম'),
        type: 'text',
        placeholder: b('e.g. Farhana Sultana', 'যেমন: ফারহানা সুলতানা'),
      },
      {
        key: 'role',
        label: b('Role / Position', 'পদবি'),
        type: 'text',
        placeholder: b('e.g. Accounts Officer', 'যেমন: হিসাবরক্ষণ কর্মকর্তা'),
      },
      {
        key: 'department',
        label: b('Department', 'বিভাগ'),
        type: 'text',
        placeholder: b('e.g. Administration', 'যেমন: প্রশাসন'),
      },
      {
        key: 'salaryTier',
        label: b('Salary Tier', 'বেতন গ্রেড'),
        type: 'text',
        placeholder: b('e.g. Tier L3', 'যেমন: গ্রেড এল৩'),
      },
      {
        key: 'monthlySalary',
        label: b('Base Monthly Salary (BDT ৳)', 'মূল মাসিক বেতন (টাকা ৳)'),
        type: 'number',
        min: 5000,
        max: 500000,
      },
      {
        key: 'allowance',
        label: b('Monthly Allowance / Stipend (BDT ৳)', 'মাসিক ভাতা (টাকা ৳)'),
        type: 'number',
        min: 0,
        max: 150000,
      },
      {
        key: 'deduction',
        label: b('Tax & Benefit Deductions (BDT ৳)', 'কর ও কল্যাণ কর্তন (টাকা ৳)'),
        type: 'number',
        min: 0,
        max: 200000,
      },
      {
        key: 'contractType',
        label: b('Contract Type', 'চুক্তির ধরন'),
        type: 'select',
        options: ['Full-Time', 'Part-Time', 'Visiting'],
      },
    ],
    [b]
  );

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

  const deptPayrollChart = useMemo(() => {
    void payrollTick;
    const map = new Map<
      string,
      { department: string; label: string; baseSalary: number; allowances: number; netTotal: number; headcount: number }
    >();

    for (const member of staff) {
      const extra = getPayrollExtra(member.id, member.monthlySalary);
      const cur = map.get(member.department) ?? {
        department: member.department,
        label: localizeValue(member.department),
        baseSalary: 0,
        allowances: 0,
        netTotal: 0,
        headcount: 0,
      };
      cur.baseSalary += member.monthlySalary;
      cur.allowances += extra.allowance;
      cur.netTotal += Math.max(0, member.monthlySalary + extra.allowance - extra.deduction);
      cur.headcount += 1;
      map.set(member.department, cur);
    }

    return Array.from(map.values())
      .map((item) => ({
        ...item,
        detail: b(
          `${item.headcount} employee${item.headcount === 1 ? '' : 's'} · Net ${formatCurrency(item.netTotal)}`,
          `${n(item.headcount)} জন কর্মী · নিট ${formatCurrency(item.netTotal)}`
        ),
      }))
      .sort((a, bItem) => bItem.netTotal - a.netTotal);
  }, [staff, payrollTick, localizeValue, b, n, formatCurrency]);

  const filteredStaff = useMemo(() => {
    const q = search.trim().toLowerCase();
    return staff.filter((member) => {
      const matchesContract = contractFilter === 'All' || member.contractType === contractFilter;
      const matchesDept = departmentFilter === 'All' || member.department === departmentFilter;
      const matchesSearch =
        q.length === 0 ||
        member.name.toLowerCase().includes(q) ||
        member.role.toLowerCase().includes(q) ||
        member.department.toLowerCase().includes(q) ||
        member.salaryTier.toLowerCase().includes(q);
      return matchesContract && matchesDept && matchesSearch;
    });
  }, [staff, search, contractFilter, departmentFilter]);

  const toggleSeries = (key: string): void => {
    setHiddenSeries((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else if (next.size < 1) next.add(key);
      return next;
    });
  };

  const resetFilters = (): void => {
    setSearch('');
    setContractFilter('All');
    setDepartmentFilter('All');
  };

  const hasActiveFilters =
    search.trim().length > 0 || contractFilter !== 'All' || departmentFilter !== 'All';

  const selectedDept = useMemo(
    () =>
      departmentFilter === 'All'
        ? null
        : deptPayrollChart.find((d) => d.department === departmentFilter) ?? null,
    [deptPayrollChart, departmentFilter]
  );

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
    setPayrollTick((tick) => tick + 1);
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
    setPayrollTick((tick) => tick + 1);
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
        header: b('Employee', 'কর্মী'),
        minWidth: '210px',
        sortable: true,
        sortValue: (m) => m.name,
        render: (member) => (
          <div className="flex items-center gap-3">
            <EntityAvatar entityId={member.id} name={member.name} size="sm" />
            <div className="min-w-0">
              <p className="m-0 font-semibold text-[var(--text)] wrap-anywhere">{member.name}</p>
              <p className="m-0 text-[12px] text-[var(--text-muted)] wrap-anywhere">
                {localizeValue(member.role)}
              </p>
            </div>
          </div>
        ),
      },
      {
        key: 'tier',
        header: b('Department & Tier', 'বিভাগ ও গ্রেড'),
        minWidth: '170px',
        sortable: true,
        sortValue: (m) => m.department,
        render: (member) => (
          <div>
            <p className="m-0 text-[14px] font-medium text-[var(--text)]">
              {localizeValue(member.department)}
            </p>
            <p className="m-0 font-mono text-[12px] text-[var(--text-muted)]">
              {localizeValue(member.salaryTier)}
            </p>
          </div>
        ),
      },
    ];

    if (hrTab === 'payroll') {
      baseCols.push(
        {
          key: 'base',
          header: b('Base', 'মূল বেতন'),
          align: 'right',
          sortable: true,
          sortValue: (m) => m.monthlySalary,
          render: (member) => (
            <span className="font-mono tabular-nums">{formatCurrency(member.monthlySalary)}</span>
          ),
        },
        {
          key: 'adj',
          header: b('Allow / Ded', 'ভাতা / কর্তন'),
          align: 'right',
          render: (member) => {
            const pay = getPayrollExtra(member.id, member.monthlySalary);
            return (
              <span className="font-mono text-[12px] tabular-nums">
                <span className="text-[var(--success)]">+{formatCurrency(pay.allowance)}</span>
                {' / '}
                <span className="text-[var(--danger)]">-{formatCurrency(pay.deduction)}</span>
              </span>
            );
          },
        },
        {
          key: 'net',
          header: b('Net Pay', 'নিট প্রদেয়'),
          align: 'right',
          sortable: true,
          sortValue: (m) => {
            const pay = getPayrollExtra(m.id, m.monthlySalary);
            return Math.max(0, m.monthlySalary + pay.allowance - pay.deduction);
          },
          render: (member) => {
            const pay = getPayrollExtra(member.id, member.monthlySalary);
            const netPay = Math.max(0, member.monthlySalary + pay.allowance - pay.deduction);
            return (
              <span className="font-mono font-semibold text-[var(--text)] tabular-nums">
                {formatCurrency(netPay)}
              </span>
            );
          },
        },
        {
          key: 'payStatus',
          header: b('Pay Status', 'বেতন অবস্থা'),
          align: 'right',
          sortable: true,
          sortValue: (m) => getPayrollExtra(m.id, m.monthlySalary).payStatus,
          render: (member) => {
            const pay = getPayrollExtra(member.id, member.monthlySalary);
            return (
              <button
                type="button"
                onClick={() => handleTogglePayStatus(member)}
                className={`inline-flex min-h-[44px] sm:min-h-[32px] items-center rounded-[var(--radius-sm)] px-3 sm:px-2.5 py-1 text-[12px] font-medium ${
                  pay.payStatus === 'Processed'
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30'
                    : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/30'
                }`}
              >
                {localizeValue(pay.payStatus)}
              </button>
            );
          },
        }
      );
    } else {
      baseCols.push(
        {
          key: 'salary',
          header: b('Monthly Pay', 'মাসিক বেতন'),
          align: 'right',
          sortable: true,
          sortValue: (m) => m.monthlySalary,
          render: (member) => (
            <span className="font-mono font-semibold text-[var(--text)] tabular-nums">
              {formatCurrency(member.monthlySalary)}
            </span>
          ),
        },
        {
          key: 'contract',
          header: b('Contract', 'চুক্তির ধরন'),
          align: 'right',
          sortable: true,
          sortValue: (m) => m.contractType,
          render: (member) => (
            <span
              className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${CONTRACT_BADGE[member.contractType]}`}
            >
              {localizeValue(member.contractType)}
            </span>
          ),
        }
      );
    }

    baseCols.push({
      key: 'actions',
      header: b('Actions', 'কার্যক্রম'),
      align: 'right',
      render: (member) => (
        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
          {onPrintDocument ? (
            <>
              <LovelyActionButton
                onClick={() => openIdCard(member)}
                ariaLabel={`${b('Print ID card for', 'পরিচয়পত্র মুদ্রণ করুন:')} ${member.name}`}
                tone="secondary"
                icon={IdCard}
                label={b('ID', 'আইডি')}
              />
              <LovelyActionButton
                onClick={() => openPayslip(member)}
                ariaLabel={`${b('Print payslip for', 'বেতন স্লিপ মুদ্রণ করুন:')} ${member.name}`}
                tone="emerald"
                icon={Receipt}
                label={b('Slip', 'বেতন স্লিপ')}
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
  }, [hrTab, onPrintDocument, payrollTick, b, formatCurrency, localizeValue]);

  return (
    <PageLayout>
      <PageHeader
        title={b('HR, Payroll & Personnel', 'মানবসম্পদ ও বেতন-ভাতা')}
        subtitle={b(
          'Manage employee photographs, allowances, deductions, monthly disbursement, and payslip PDFs',
          'কর্মীদের ছবি, ভাতা, কর্তন, মাসিক বেতন পরিশোধ ও বেতন স্লিপ পিডিএফ পরিচালনা করুন'
        )}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {hrTab === 'payroll' ? (
              <>
                <select
                  aria-label={b('Pay Period', 'বেতন মাস')}
                  value={payPeriod}
                  onChange={(e) => setPayPeriod(e.target.value)}
                  className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
                >
                  <option value="December 2026">{localizeValue('December 2026')}</option>
                  <option value="November 2026">{localizeValue('November 2026')}</option>
                  <option value="October 2026">{localizeValue('October 2026')}</option>
                </select>
                <button
                  type="button"
                  onClick={handleProcessAllPayroll}
                  className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--success)] px-4 text-[14px] font-semibold text-[var(--on-success)] hover:opacity-95"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{b('Run Payroll', 'বেতন প্রদান সম্পন্ন')}</span>
                </button>
              </>
            ) : null}

            <button
              type="button"
              onClick={() => {
                setEditingStaff(null);
                setFormOpen(true);
              }}
              className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{b('Add Employee', 'নতুন কর্মী যোগ')}</span>
            </button>
          </div>
        }
      />

      <NeuralKpiGrid totalNeurons={4}>
        <StatCard
          neuronNumber={1}
          label={b('Active Employees', 'কর্মরত জনবল')}
          value={b(`${staff.length} Staff`, `${n(staff.length)} জন`)}
          line1={b('HR roster', 'মানবসম্পদ তালিকা')}
          line2={b('Open directory view', 'কর্মী তালিকা দেখুন')}
          caption={b('Directory view', 'কর্মী তালিকা')}
          icon={Users}
          tone="teal"
          active={hrTab === 'directory'}
          onClick={() => setHrTab('directory')}
        />
        <StatCard
          neuronNumber={2}
          label={b('Net Monthly Disbursement', 'মাসিক নিট বেতন প্রদান')}
          value={formatCurrency(payrollSummary.net)}
          line1={b('Monthly ledger', 'মাসিক বেতন খতিয়ান')}
          line2={b('Open payroll mode', 'বেতন ব্যবস্থাপনায় যান')}
          caption={b('Open payroll mode', 'বেতন ব্যবস্থাপনা')}
          icon={Banknote}
          tone="gold"
          active={hrTab === 'payroll'}
          onClick={() => setHrTab('payroll')}
        />
        <StatCard
          neuronNumber={3}
          label={b('Payroll Cycle Status', 'বেতন পরিশোধ অগ্রগতি')}
          value={b(
            `${payrollSummary.processedCount}/${staff.length} Paid`,
            `${n(payrollSummary.processedCount)}/${n(staff.length)} পরিশোধিত`
          )}
          line1={b('Disbursement pulse', 'বেতন বিতরণ প্রবাহ')}
          line2={b('Current pay period', 'চলতি বেতন মাস')}
          icon={CheckCircle2}
          tone="teal"
        />
        <StatCard
          neuronNumber={4}
          label={b('Substitute Pool', 'বদলি শিক্ষক তালিকা')}
          value={b(`${substituteCount} Educators`, `${n(substituteCount)} জন`)}
          line1={b('On-call coverage', 'তাৎক্ষণিক শ্রেণি দায়িত্ব')}
          line2={b('Open substitute pool', 'বদলি শিক্ষক দেখুন')}
          caption={b('Open pool →', 'তালিকা খুলুন →')}
          icon={UserCheck}
          tone="violet"
          onClick={() => onNavigate?.('substitutes')}
        />
      </NeuralKpiGrid>

      <Card
        title={b('Monthly Payroll by Department', 'বিভাগভিত্তিক মাসিক বেতন-ভাতা')}
        subtitle={b(
          'Click any department bar to filter the staff roster below',
          'নিচের কর্মী তালিকা ছাঁকতে যেকোনো বিভাগের স্তম্ভে ক্লিক করুন'
        )}
        action={
          <InteractiveLegend
            items={[
              { key: 'baseSalary', label: b('Base Salary', 'মূল বেতন'), color: 'var(--accent)' },
              { key: 'allowances', label: b('Allowances', 'ভাতা'), color: 'var(--success)' },
            ]}
            hiddenKeys={hiddenSeries}
            onToggle={toggleSeries}
          />
        }
      >
        <div className="h-[210px] min-w-0 w-full">
          <ResponsiveContainer width="100%" height={210}>
            <BarChart
              data={deptPayrollChart}
              margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
              onClick={(state) => {
                const match = deptPayrollChart.find(
                  (d) => d.label === String(state?.activeLabel ?? '')
                );
                if (match) {
                  setDepartmentFilter((prev) =>
                    prev === match.department ? 'All' : match.department
                  );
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
                    hint={b('Click department to filter staff roster', 'বিভাগ অনুযায়ী কর্মী ছাঁকতে ক্লিক করুন')}
                  />
                }
              />
              {!hiddenSeries.has('baseSalary') ? (
                <Bar
                  dataKey="baseSalary"
                  stackId="pay"
                  name={b('Base Salary', 'মূল বেতন')}
                  radius={hiddenSeries.has('allowances') ? [6, 6, 0, 0] : [0, 0, 0, 0]}
                  cursor="pointer"
                  isAnimationActive={!prefersReducedMotion}
                  animationDuration={440}
                >
                  {deptPayrollChart.map((entry) => (
                    <Cell
                      key={entry.department}
                      fill="var(--accent)"
                      fillOpacity={
                        departmentFilter !== 'All' && departmentFilter !== entry.department
                          ? 0.35
                          : 0.95
                      }
                    />
                  ))}
                </Bar>
              ) : null}
              {!hiddenSeries.has('allowances') ? (
                <Bar
                  dataKey="allowances"
                  stackId="pay"
                  name={b('Allowances', 'ভাতা')}
                  radius={[6, 6, 0, 0]}
                  cursor="pointer"
                  isAnimationActive={!prefersReducedMotion}
                  animationDuration={480}
                >
                  {deptPayrollChart.map((entry) => (
                    <Cell
                      key={entry.department}
                      fill="var(--success)"
                      fillOpacity={
                        departmentFilter !== 'All' && departmentFilter !== entry.department
                          ? 0.35
                          : 0.9
                      }
                    />
                  ))}
                </Bar>
              ) : null}
            </BarChart>
          </ResponsiveContainer>
        </div>

        {selectedDept ? (
          <ChartDrilldownBanner
            label={selectedDept.label}
            detail={selectedDept.detail}
            onClear={() => setDepartmentFilter('All')}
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
                'Search employee, role, department, or tier...',
                'কর্মীর নাম, পদবি, বিভাগ বা গ্রেড খুঁজুন...'
              )}
              aria-label={b('Search employees', 'কর্মী অনুসন্ধান')}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-base sm:text-[14px]"
            />
          </div>

          <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <select
              id="hr-mode-select"
              aria-label={b('HR Workspace Mode', 'মানবসম্পদ প্রদর্শন মোড')}
              value={hrTab}
              onChange={(e) => setHrTab(e.target.value as 'directory' | 'payroll')}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full sm:w-auto rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
            >
              <option value="directory">{b('Employee Directory', 'কর্মী তালিকা')}</option>
              <option value="payroll">{b('Payroll & Payslips', 'বেতন ও বেতন স্লিপ')}</option>
            </select>

            <select
              id="hr-contract-select"
              aria-label={b('Filter contract type', 'চুক্তির ধরন অনুযায়ী ছাঁকুন')}
              value={contractFilter}
              onChange={(e) => setContractFilter(e.target.value as 'All' | ContractType)}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full sm:w-auto rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
            >
              <option value="All">{b('All Contracts', 'সকল চুক্তি')}</option>
              <option value="Full-Time">{localizeValue('Full-Time')}</option>
              <option value="Part-Time">{localizeValue('Part-Time')}</option>
              <option value="Visiting">{localizeValue('Visiting')}</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span className="tabular-nums">
            {b(
              `Showing ${filteredStaff.length} of ${staff.length} employees`,
              `${n(staff.length)} জনের মধ্যে ${n(filteredStaff.length)} জন কর্মী প্রদর্শিত`
            )}
          </span>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-[40px] items-center font-medium text-[var(--accent-text)] hover:underline"
            >
              {b('Reset filters', 'ছাঁকনি মুছুন')}
            </button>
          ) : null}
        </div>
      </Card>

      <Table
        data={filteredStaff}
        columns={columns}
        getRowKey={(m) => m.id}
        emptyTitle={b('No matching employees', 'কোনো কর্মী পাওয়া যায়নি')}
        emptyMessage={b(
          'Adjust your contract filter, department filter, or enroll a new staff member.',
          'চুক্তি বা বিভাগ ছাঁকনি পরিবর্তন করুন অথবা নতুন কর্মী যোগ করুন।'
        )}
        emptyAction={
          hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[48px] sm:min-h-[38px] rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[14px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
            >
              {b('Clear Filters', 'সব ছাঁকনি মুছুন')}
            </button>
          ) : undefined
        }
        mobileTitle={(m) => m.name}
        mobileBadge={(m) => (
          <span
            className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${CONTRACT_BADGE[m.contractType]}`}
          >
            {localizeValue(m.contractType)}
          </span>
        )}
      />

      <EntityFormModal<StaffFormValues>
        open={formOpen}
        title={
          editingStaff
            ? b('Edit Employee & Payroll', 'কর্মী ও বেতন তথ্য সম্পাদনা')
            : b('Add Employee to HR & Payroll', 'নতুন কর্মী ও বেতন যোগ')
        }
        subtitle={b(
          'Manage personnel portrait, role, allowances, deductions, and contract',
          'কর্মীর ছবি, পদবি, ভাতা, কর্তন এবং চুক্তির বিবরণ হালনাগাদ করুন'
        )}
        submitLabel={editingStaff ? b('Save Employee', 'সংরক্ষণ করুন') : b('Add Employee', 'কর্মী যোগ করুন')}
        fields={staffFields}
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
          setPayrollTick((tick) => tick + 1);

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
        entityType={b('Employee', 'কর্মী')}
        itemLabel={
          deletingStaff ? `${deletingStaff.name} · ${localizeValue(deletingStaff.role)}` : ''
        }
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
