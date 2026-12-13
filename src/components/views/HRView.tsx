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
  'Full-Time': 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30',
  'Part-Time': 'bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-400/30',
  Visiting: 'bg-violet-500/15 text-violet-300 ring-1 ring-violet-400/30',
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
        <div className="card-enter rounded-2xl bg-white/5 p-5 backdrop-blur ring-1 ring-white/10 motion-reduce:animate-none">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-400">Active Personnel</p>
            <Users className="h-4 w-4 text-cyan-300" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-semibold text-white tabular-nums">
            {staff.length} Staff
          </p>
        </div>
        <div className="card-enter rounded-2xl bg-white/5 p-5 backdrop-blur ring-1 ring-white/10 motion-reduce:animate-none">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-400">Monthly Payroll Run</p>
            <Users className="h-4 w-4 text-violet-300" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-semibold text-violet-200 tabular-nums">
            ${monthlyPayroll.toLocaleString()}
          </p>
        </div>
      </section>

      <section className="card-enter rounded-2xl bg-white/5 p-4 backdrop-blur ring-1 ring-white/10 sm:p-5 motion-reduce:animate-none">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search staff name, role, department, or tier..."
              aria-label="Search staff members"
              className="h-11 w-full rounded-xl border border-slate-800 bg-[#0d1322] pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filter staff by contract type"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-800 bg-[#0d1322] p-1"
            >
              {(['All', 'Full-Time', 'Part-Time', 'Visiting'] as const).map((type) => {
                const active = contractFilter === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setContractFilter(type)}
                    aria-pressed={active}
                    className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 motion-reduce:transition-none ${
                      active
                        ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40'
                        : 'text-slate-400 hover:bg-white/5 hover:text-white'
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

      <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-800 bg-[#0d1322]">
        <table className="w-full text-left text-sm text-slate-300">
          <thead className="border-b border-slate-800 bg-white/5 text-xs uppercase tracking-wider text-slate-400">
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
                className="group border-b border-slate-800/50 transition-colors duration-200 hover:bg-white/5 animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none"
              >
                <td className="px-5 py-3.5 font-medium text-white">{member.name}</td>
                <td className="px-4 py-3.5 text-slate-300">{member.role}</td>
                <td className="px-4 py-3.5 text-slate-300">{member.department}</td>
                <td className="px-4 py-3.5 font-mono text-xs text-slate-300">
                  {member.salaryTier}
                </td>
                <td className="px-4 py-3.5 text-right font-mono text-white tabular-nums">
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
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                    >
                      <Edit2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingStaff(member)}
                      aria-label={`Delete ${member.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-500/15 hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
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
            className="flex flex-col gap-2 rounded-xl border border-slate-800 bg-[#0d1322] p-4 shadow-lg animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100"
          >
            <div className="flex items-start justify-between gap-2 pb-1">
              <div className="min-w-0">
                <h3 className="truncate font-display text-sm font-semibold text-white">{member.name}</h3>
                <p className="mt-0.5 truncate text-xs text-slate-400">{member.role}</p>
              </div>
              <span
                className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${CONTRACT_BADGE[member.contractType]}`}
              >
                {member.contractType}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="shrink-0 text-slate-400">Department</span>
              <span className="min-w-0 truncate font-medium text-white">{member.department}</span>
            </div>
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="shrink-0 text-slate-400">Salary Tier</span>
              <span className="min-w-0 truncate font-mono text-xs font-medium text-white">{member.salaryTier}</span>
            </div>
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="shrink-0 text-slate-400">Monthly Pay</span>
              <span className="font-mono font-medium text-cyan-200 tabular-nums">
                ${member.monthlySalary.toLocaleString()}
              </span>
            </div>

            <div className="mt-2 flex items-center justify-end gap-2 border-t border-slate-800 pt-3">
              <button
                type="button"
                onClick={() => {
                  setEditingStaff(member);
                  setFormOpen(true);
                }}
                aria-label={`Edit ${member.name}`}
                className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/15 px-2.5 py-1.5 text-xs font-medium text-cyan-200 ring-1 ring-cyan-400/30 hover:bg-cyan-500/25"
              >
                <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => setDeletingStaff(member)}
                aria-label={`Delete ${member.name}`}
                className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2.5 py-1.5 text-xs font-medium text-rose-300 ring-1 ring-rose-500/30 hover:bg-rose-500/25"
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
