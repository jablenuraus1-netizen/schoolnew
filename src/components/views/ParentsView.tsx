import { useMemo, useState } from 'react';
import { Edit2, Mail, Phone, Plus, Search, Trash2, UserCheck } from 'lucide-react';
import type { ContactChannel, ParentProfile, Student } from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';

export interface ParentsViewProps {
  parents: ParentProfile[];
  students: Student[];
  onAddParent: (parent: ParentProfile) => void;
  onUpdateParent: (parent: ParentProfile) => void;
  onDeleteParent: (id: string, parentName: string) => void;
}

type ParentFormValues = {
  parentName: string;
  relation: string;
  phone: string;
  email: string;
  studentNames: string[];
  preferredChannel: ContactChannel;
};

const PARENT_FIELDS: Array<FieldConfig<ParentFormValues>> = [
  { key: 'parentName', label: 'Parent / Guardian Name', type: 'text', placeholder: 'e.g. Priya Patel' },
  { key: 'relation', label: 'Relationship', type: 'text', placeholder: 'e.g. Mother, Father, Guardian' },
  { key: 'phone', label: 'Phone Number', type: 'text', placeholder: '(503) 555-0148' },
  { key: 'email', label: 'Email Address', type: 'text', placeholder: 'parent@oakridgefamilies.org' },
  {
    key: 'studentNames',
    label: 'Linked Students (comma separated)',
    type: 'array',
    placeholder: 'e.g. Ethan Brooks, Chloe Bennett',
  },
  {
    key: 'preferredChannel',
    label: 'Preferred Contact Channel',
    type: 'select',
    options: ['Email', 'Phone', 'SMS'],
  },
];

const EMPTY_FORM: ParentFormValues = {
  parentName: '',
  relation: 'Parent',
  phone: '',
  email: '',
  studentNames: [],
  preferredChannel: 'Email',
};

const CHANNEL_FILTERS: Array<'All' | ContactChannel> = ['All', 'Email', 'Phone', 'SMS'];

const CHANNEL_BADGE: Record<ContactChannel, string> = {
  Email: 'bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-400/30',
  Phone: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30',
  SMS: 'bg-violet-500/15 text-violet-300 ring-1 ring-violet-400/30',
};

export function ParentsView({
  parents,
  students,
  onAddParent,
  onUpdateParent,
  onDeleteParent,
}: ParentsViewProps) {
  const [search, setSearch] = useState<string>('');
  const [channelFilter, setChannelFilter] = useState<'All' | ContactChannel>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingParent, setEditingParent] = useState<ParentProfile | null>(null);
  const [deletingParent, setDeletingParent] = useState<ParentProfile | null>(null);

  const studentDirectoryNames = useMemo(
    () => new Set(students.map((s) => s.name.toLowerCase())),
    [students]
  );

  const filteredParents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return parents.filter((p) => {
      const matchesChannel = channelFilter === 'All' || p.preferredChannel === channelFilter;
      const matchesSearch =
        q.length === 0 ||
        p.parentName.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.studentNames.some((name) => name.toLowerCase().includes(q));
      return matchesChannel && matchesSearch;
    });
  }, [parents, search, channelFilter]);

  const initialValues: ParentFormValues = editingParent
    ? {
        parentName: editingParent.parentName,
        relation: editingParent.relation,
        phone: editingParent.phone,
        email: editingParent.email,
        studentNames: editingParent.studentNames,
        preferredChannel: editingParent.preferredChannel,
      }
    : EMPTY_FORM;

  return (
    <div className="space-y-5">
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
              placeholder="Search parent name, email, or linked student..."
              aria-label="Search parent directory"
              className="h-11 w-full rounded-xl border border-slate-800 bg-[#0d1322] pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filter parents by contact channel"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-800 bg-[#0d1322] p-1"
            >
              {CHANNEL_FILTERS.map((ch) => {
                const active = channelFilter === ch;
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setChannelFilter(ch)}
                    aria-pressed={active}
                    className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 motion-reduce:transition-none ${
                      active
                        ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40'
                        : 'text-slate-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {ch}
                  </button>
                );
              })}
            </div>

            <NeuronButton
              variant="cyan"
              size="sm"
              onClick={() => {
                setEditingParent(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add Parent</span>
            </NeuronButton>
          </div>
        </div>
      </section>

      {filteredParents.length === 0 ? (
        <div className="animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 rounded-2xl bg-white/5 p-10 text-center ring-1 ring-white/10">
          <p className="font-display text-base font-semibold text-white">No guardian profiles found</p>
          <p className="mt-1 text-xs text-slate-400">
            Adjust search criteria or register a new parent linked to enrolled students.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredParents.map((parent, idx) => (
            <article
              key={parent.id}
              style={{ animationDelay: `${idx * 30}ms` }}
              className="flex h-full flex-col justify-between rounded-xl border border-slate-800 bg-[#0d1322] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#00f0ff]/50 hover:shadow-[0_0_20px_rgba(0,240,255,0.15)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <div className="min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30">
                      <UserCheck className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-display text-base font-semibold text-white">
                        {parent.parentName}
                      </h3>
                      <p className="truncate text-xs text-slate-400">{parent.relation}</p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${CHANNEL_BADGE[parent.preferredChannel]}`}
                  >
                    {parent.preferredChannel}
                  </span>
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-slate-300">
                  <p className="flex min-w-0 items-center gap-2">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                    <span className="truncate font-mono tabular-nums">{parent.phone}</span>
                  </p>
                  <p className="flex min-w-0 items-center gap-2">
                    <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                    <span className="truncate text-cyan-200">{parent.email}</span>
                  </p>
                </div>

                <div className="mt-4 border-t border-slate-800/80 pt-3">
                  <p className="text-xs font-medium text-slate-400">Linked Students</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {parent.studentNames.map((stuName, sIdx) => {
                      const matched = studentDirectoryNames.has(stuName.toLowerCase());
                      return (
                        <span
                          key={`${stuName}-${sIdx}`}
                          className={`inline-flex max-w-full items-center truncate rounded-md px-2 py-0.5 text-xs font-medium ${
                            matched
                              ? 'bg-cyan-500/15 text-cyan-200 ring-1 ring-cyan-400/30'
                              : 'bg-white/5 text-slate-300 ring-1 ring-white/10'
                          }`}
                        >
                          {stuName}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-end gap-1 border-t border-slate-800/80 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setEditingParent(parent);
                    setFormOpen(true);
                  }}
                  aria-label={`Edit ${parent.parentName}`}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-cyan-300"
                >
                  <Edit2 className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeletingParent(parent)}
                  aria-label={`Delete ${parent.parentName}`}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <EntityFormModal<ParentFormValues>
        open={formOpen}
        title={editingParent ? 'Edit Parent Profile' : 'Add Parent / Guardian'}
        subtitle="Link guardian contact details to enrolled students by name"
        submitLabel={editingParent ? 'Save Profile' : 'Add Parent'}
        fields={PARENT_FIELDS}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingParent(null);
        }}
        onSubmit={(values) => {
          const linkedStudents =
            values.studentNames.length > 0 ? values.studentNames : ['Unassigned Student'];

          if (editingParent) {
            onUpdateParent({
              ...editingParent,
              parentName: values.parentName.trim(),
              relation: values.relation.trim(),
              phone: values.phone.trim(),
              email: values.email.trim(),
              studentNames: linkedStudents,
              preferredChannel: values.preferredChannel,
            });
          } else {
            onAddParent({
              id: `par-${Date.now()}`,
              parentName: values.parentName.trim(),
              relation: values.relation.trim(),
              phone: values.phone.trim(),
              email: values.email.trim(),
              studentNames: linkedStudents,
              preferredChannel: values.preferredChannel,
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingParent !== null}
        entityType="Parent Profile"
        itemLabel={deletingParent ? deletingParent.parentName : ''}
        onClose={() => setDeletingParent(null)}
        onConfirm={() => {
          if (deletingParent) {
            onDeleteParent(deletingParent.id, deletingParent.parentName);
          }
        }}
      />
    </div>
  );
}
