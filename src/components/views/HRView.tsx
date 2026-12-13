import { useMemo, useState } from 'react';
import { Edit2, Plus, Search, Trash2, Users } from 'lucide-react';
import type { ContractType, StaffMember } from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';

export interface HRViewProps {
  staff: StaffMember[];
  onAddStaff: (member: StaffMember) => void;
  onUpdateStaff: (member: StaffMember) => void;
  onDeleteStaff: (id: string, name: string) => void;
}

type StaffFormValues = {
  name: string;
  role: string;
  department: string;
  salaryTier: string;
  monthlySalary: number;
  contractType: ContractType;
};

const STAFF_FIELDS: Array<FieldConfig<StaffFormValues>> = [
  { key: 'name', label: 'Staff Name', type: 'text', placeholder: 'e.g. Jordan Hayes' },
  { key: 'role', label: 'Role / Position', type: 'text', placeholder: 'e.g. Admissions Specialist' },
  { key: 'department', label: 'Department', type: 'text', placeholder: 'e.g. Operations' },
  { key: 'salaryTier', label: 'Salary Tier', type: 'text', placeholder: 'e.g. Tier S2 · Specialist' },
  { key: 'monthlySalary', label: 'Monthly Payroll (USD)', type: 'number', min: 500, max: 30000 },
  {
    key: 'contractType',
    label: 'Contract Type',
    type: 'select',
    options: ['Full-Time', 'Part-Time', 'Visiting'],
  },
];

const EMPTY_FORM: StaffFormValues = {
  name: '',
  role: '',
  department: '',
  salaryTier: 'Tier S2 · Specialist',
  monthlySalary: 5200,
  contractType: 'Full-Time',
};

const CONTRACT_BADGE: Record<ContractType, string> = {
  'Full-Time': 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-600/25 dark:ring-emerald-500/30',
  'Part-Time': 'bg-[rgba(var(--theme-primary-rgb),0.14)] text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)]',
  Visiting: 'bg-[rgba(var(--theme-secondary-rgb),0.14)] text-[var(--theme-secondary-text)] ring-1 ring-[rgba(var(--theme-secondary-rgb),0.32)]',
};

export function HRView({
  staff,
  onAddStaff,
  onUpdateStaff,
  onDeleteStaff,
}: HRViewProps) {
  const [search, setSearch] = useState<string>('');
  const [contractFilter, setContractFilter] = useState<'All' | ContractType>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
  const [deletingStaff, setDeletingStaff] = useState<StaffMember | null>(null);

  const monthlyPayroll = useMemo(
    () => staff.reduce((sum, item) => sum + item.monthlySalary, 0),
    [staff]
  );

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
    ? {
        name: editingStaff.name,
        role: editingStaff.role,
        department: editingStaff.department,
        salaryTier: editingStaff.salaryTier,
        monthlySalary: editingStaff.monthlySalary,
        contractType: editingStaff.contractType,
      }
    : EMPTY_FORM;

  return (
    <div className="space-y-5">
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="card-enter rounded-2xl theme-glass-panel p-5 motion-reduce:animate-none">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[var(--theme-text-subtle)]">Active Personnel</p>
            <Users className="h-4 w-4 text-[var(--theme-primary-text)]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-semibold text-[var(--theme-text)] tabular-nums">
            {staff.length} Staff
          </p>
        </div>
        <div className="card-enter rounded-2xl theme-glass-panel p-5 motion-reduce:animate-none">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[var(--theme-text-subtle)]">Monthly Payroll Run</p>
            <Users className="h-4 w-4 text-[var(--theme-secondary-text)]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-semibold text-[var(--theme-secondary-text)] tabular-nums">
            ${monthlyPayroll.toLocaleString()}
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
              placeholder="Search staff name, role, department, or tier..."
              aria-label="Search staff members"
              className="h-11 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] pl-10 pr-4 text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-text-subtle)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filter staff by contract type"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-1"
            >
              {(['All', 'Full-Time', 'Part-Time', 'Visiting'] as const).map((type) => {
                const active = contractFilter === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setContractFilter(type)}
                    aria-pressed={active}
                    className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none ${
                      active
                        ? 'theme-segment-active'
                        : 'text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]'
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>

            <NeuronButton
              variant="cyan"
              size="sm"
              onClick={() => {
                setEditingStaff(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add Staff</span>
            </NeuronButton>
          </div>
        </div>
      </section>

      <div className="hidden md:block overflow-x-auto rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)]">
        <table className="w-full text-left text-sm text-[var(--theme-text-muted)]">
          <thead className="border-b border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-xs uppercase tracking-wider text-[var(--theme-text-subtle)]">
            <tr>
              <th scope="col" className="px-5 py-3.5">Staff Member</th>
              <th scope="col" className="px-4 py-3.5">Role</th>
              <th scope="col" className="px-4 py-3.5">Department</th>
              <th scope="col" className="px-4 py-3.5">Salary Tier</th>
              <th scope="col" className="px-4 py-3.5 text-right">Monthly Pay</th>
              <th scope="col" className="px-4 py-3.5 text-right">Contract</th>
              <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredStaff.map((member, index) => (
              <tr
                key={member.id}
                style={{ animationDelay: `${index * 30}ms` }}
                className="group border-b border-[var(--theme-border)] transition-colors duration-200 hover:bg-[var(--theme-surface-hover)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none"
              >
                <td className="px-5 py-3.5 font-medium text-[var(--theme-text)]">{member.name}</td>
                <td className="px-4 py-3.5 text-[var(--theme-text-muted)]">{member.role}</td>
                <td className="px-4 py-3.5 text-[var(--theme-text-muted)]">{member.department}</td>
                <td className="px-4 py-3.5 font-mono text-xs text-[var(--theme-text-muted)]">
                  {member.salaryTier}
                </td>
                <td className="px-4 py-3.5 text-right font-mono text-[var(--theme-text)] tabular-nums">
                  ${member.monthlySalary.toLocaleString()}
                </td>
                <td className="px-4 py-3.5 text-right">
                  <span
                    className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ${CONTRACT_BADGE[member.contractType]}`}
                  >
                    {member.contractType}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <div className="inline-flex items-center justify-end gap-1.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 motion-reduce:transition-none">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingStaff(member);
                        setFormOpen(true);
                      }}
                      aria-label={`Edit ${member.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)]"
                    >
                      <Edit2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingStaff(member)}
                      aria-label={`Delete ${member.name}`}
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
        {filteredStaff.map((member, index) => (
          <div
            key={member.id}
            style={{ animationDelay: `${index * 30}ms` }}
            className="flex flex-col gap-2 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 shadow-lg animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100"
          >
            <div className="flex items-start justify-between gap-2 pb-1">
              <div className="min-w-0">
                <h3 className="truncate font-display text-sm font-semibold text-[var(--theme-text)]">{member.name}</h3>
                <p className="mt-0.5 truncate text-xs text-[var(--theme-text-subtle)]">{member.role}</p>
              </div>
              <span
                className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${CONTRACT_BADGE[member.contractType]}`}
              >
                {member.contractType}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="shrink-0 text-[var(--theme-text-subtle)]">Department</span>
              <span className="min-w-0 truncate font-medium text-[var(--theme-text)]">{member.department}</span>
            </div>
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="shrink-0 text-[var(--theme-text-subtle)]">Salary Tier</span>
              <span className="min-w-0 truncate font-mono text-xs font-medium text-[var(--theme-text)]">{member.salaryTier}</span>
            </div>
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="shrink-0 text-[var(--theme-text-subtle)]">Monthly Pay</span>
              <span className="font-mono font-medium text-[var(--theme-primary-text)] tabular-nums">
                ${member.monthlySalary.toLocaleString()}
              </span>
            </div>

            <div className="mt-2 flex items-center justify-end gap-2 border-t border-[var(--theme-border)] pt-3">
              <button
                type="button"
                onClick={() => {
                  setEditingStaff(member);
                  setFormOpen(true);
                }}
                aria-label={`Edit ${member.name}`}
                className="inline-flex items-center gap-1 rounded-lg bg-[rgba(var(--theme-primary-rgb),0.15)] px-2.5 py-1.5 text-xs font-medium text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)] hover:bg-[rgba(var(--theme-primary-rgb),0.24)]"
              >
                <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => setDeletingStaff(member)}
                aria-label={`Delete ${member.name}`}
                className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2.5 py-1.5 text-xs font-medium text-rose-700 dark:text-rose-300 ring-1 ring-rose-600/25 dark:ring-rose-500/30 hover:bg-rose-500/25"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      <EntityFormModal<StaffFormValues>
        open={formOpen}
        title={editingStaff ? 'Edit Staff Record' : 'Add Staff Member'}
        subtitle="Manage personnel role, compensation tier, and contract"
        submitLabel={editingStaff ? 'Save Staff' : 'Add Staff'}
        fields={STAFF_FIELDS}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingStaff(null);
        }}
        onSubmit={(values) => {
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
              id: `stf-${Date.now()}`,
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
        entityType="Staff Member"
        itemLabel={deletingStaff ? `${deletingStaff.name} · ${deletingStaff.role}` : ''}
        onClose={() => setDeletingStaff(null)}
        onConfirm={() => {
          if (deletingStaff) {
            onDeleteStaff(deletingStaff.id, deletingStaff.name);
          }
        }}
      />
    </div>
  );
}
