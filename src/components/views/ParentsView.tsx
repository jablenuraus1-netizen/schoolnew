import { useMemo, useState } from 'react';
import { Mail, Phone, Plus, RotateCcw, Search, Users } from 'lucide-react';
import { PageLayout } from '../../layouts/PageLayout';
import { getEntityPhoto, removeEntityPhoto, saveEntityPhoto } from '../../lib/mediaStorage';
import type { ContactChannel, ParentProfile, Student } from '../../types/school';
import { Card, CardGrid } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EmptyState } from '../EmptyState';
import { EntityAvatar } from '../EntityAvatar';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { StatCard } from '../StatCard';
import { TableRowActions } from '../TableActionButtons';

export interface ParentsViewProps {
  parents: ParentProfile[];
  students: Student[];
  onAddParent: (parent: ParentProfile) => void;
  onUpdateParent: (parent: ParentProfile) => void;
  onDeleteParent: (id: string, parentName: string) => void;
}

type ParentFormValues = {
  photo: string;
  parentName: string;
  relation: string;
  phone: string;
  email: string;
  studentNames: string[];
  preferredChannel: ContactChannel;
};

const PARENT_FIELDS: Array<FieldConfig<ParentFormValues>> = [
  { key: 'photo', label: 'Guardian Portrait', type: 'photo', required: false },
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
  photo: '',
  parentName: '',
  relation: 'Parent',
  phone: '',
  email: '',
  studentNames: [],
  preferredChannel: 'Email',
};

const CHANNEL_FILTERS: Array<'All' | ContactChannel> = ['All', 'Email', 'Phone', 'SMS'];

const CHANNEL_BADGE: Record<ContactChannel, string> = {
  Email: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 ring-1 ring-blue-500/30',
  Phone: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  SMS: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/30',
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

  const hasFilters = search.trim().length > 0 || channelFilter !== 'All';
  const resetFilters = (): void => {
    setSearch('');
    setChannelFilter('All');
  };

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
        photo: getEntityPhoto(editingParent.id) ?? '',
        parentName: editingParent.parentName,
        relation: editingParent.relation,
        phone: editingParent.phone,
        email: editingParent.email,
        studentNames: editingParent.studentNames,
        preferredChannel: editingParent.preferredChannel,
      }
    : EMPTY_FORM;

  return (
    <PageLayout>
      <PageHeader
        title="Parents & Guardians Directory"
        subtitle="Manage guardian portraits, preferred communication channels, and linked family enrollments"
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingParent(null);
              setFormOpen(true);
            }}
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Add Parent</span>
          </button>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard
          label="Registered Guardians"
          value={parents.length}
          icon={Users}
          tone="accent"
          active={channelFilter === 'All'}
          onClick={() => setChannelFilter('All')}
        />
        <StatCard label="Linked Scholars" value={students.length} icon={Users} tone="success" />
      </section>

      <Card>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search parent name, email, or linked student..."
              aria-label="Search parent directory"
              className="theme-input h-10 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-[14px]"
            />
          </div>

          <select
            id="parent-channel-filter"
            aria-label="Filter parents by contact channel"
            value={channelFilter}
            onChange={(e) => setChannelFilter(e.target.value as 'All' | ContactChannel)}
            className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
          >
            {CHANNEL_FILTERS.map((ch) => (
              <option key={ch} value={ch}>
                {ch === 'All' ? 'All Channels' : ch}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            Showing {filteredParents.length} of {parents.length} guardians
          </span>
          {hasFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 font-medium text-[var(--accent-text)] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          ) : null}
        </div>
      </Card>

      {filteredParents.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No guardian profiles found"
          message="Adjust search criteria or register a new parent linked to enrolled students."
          action={
            hasFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[13px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
              >
                Reset Filters
              </button>
            ) : undefined
          }
        />
      ) : (
        <CardGrid>
          {filteredParents.map((parent) => (
            <Card
              key={parent.id}
              action={
                <span
                  className={`inline-flex shrink-0 items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${CHANNEL_BADGE[parent.preferredChannel]}`}
                >
                  {parent.preferredChannel}
                </span>
              }
              footer={
                <>
                  <span className="text-[12px] text-[var(--text-muted)]">
                    {parent.studentNames.length} linked scholar{parent.studentNames.length === 1 ? '' : 's'}
                  </span>
                  <TableRowActions
                    compact
                    entityLabel={parent.parentName}
                    onEdit={() => {
                      setEditingParent(parent);
                      setFormOpen(true);
                    }}
                    onDelete={() => setDeletingParent(parent)}
                  />
                </>
              }
            >
              <div className="flex items-start gap-3">
                <EntityAvatar
                  entityId={parent.id}
                  name={parent.parentName}
                  size="md"
                  tone="emerald"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="m-0 text-[16px] font-semibold text-[var(--text)] wrap-anywhere">
                    {parent.parentName}
                  </h3>
                  <p className="m-0 mt-0.5 text-[12px] text-[var(--text-muted)] wrap-anywhere">
                    {parent.relation}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5 text-[12px] text-[var(--text-muted)]">
                <p className="m-0 flex items-center gap-2 wrap-anywhere">
                  <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="font-mono tabular-nums">{parent.phone}</span>
                </p>
                <p className="m-0 flex items-center gap-2 wrap-anywhere">
                  <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="text-[var(--accent-text)]">{parent.email}</span>
                </p>
              </div>

              <div className="border-t border-[var(--border)] pt-3">
                <p className="m-0 text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                  Linked Students
                </p>
                <p className="m-0 mt-1 text-[14px] text-[var(--text)] wrap-anywhere">
                  {parent.studentNames.map((stuName, sIdx) => {
                    const matched = studentDirectoryNames.has(stuName.toLowerCase());
                    return (
                      <span key={`${stuName}-${sIdx}`}>
                        {sIdx > 0 ? <span className="text-[var(--text-muted)]"> · </span> : null}
                        <span className={matched ? 'font-semibold text-[var(--accent-text)]' : ''}>
                          {stuName}
                        </span>
                      </span>
                    );
                  })}
                </p>
              </div>
            </Card>
          ))}
        </CardGrid>
      )}

      <EntityFormModal<ParentFormValues>
        open={formOpen}
        title={editingParent ? 'Edit Parent Profile' : 'Add Parent / Guardian'}
        subtitle="Upload guardian portrait and link contact details to enrolled students"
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
            if (values.photo) {
              saveEntityPhoto(editingParent.id, values.photo);
            } else {
              removeEntityPhoto(editingParent.id);
            }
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
            const newId = `par-${Date.now()}`;
            if (values.photo) {
              saveEntityPhoto(newId, values.photo);
            }
            onAddParent({
              id: newId,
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
            removeEntityPhoto(deletingParent.id);
            onDeleteParent(deletingParent.id, deletingParent.parentName);
          }
        }}
      />
    </PageLayout>
  );
}
