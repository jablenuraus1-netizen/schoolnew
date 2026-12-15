import { useMemo, useState } from 'react';
import { Mail, Phone, Plus, RotateCcw, Search, Users } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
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
import { NeuralKpiGrid, StatCard } from '../StatCard';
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

const EMPTY_FORM: ParentFormValues = {
  photo: '',
  parentName: '',
  relation: 'Guardian',
  phone: '',
  email: '',
  studentNames: [],
  preferredChannel: 'SMS',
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
  const { b, n, localizeValue } = useLanguage();
  const [search, setSearch] = useState<string>('');
  const [channelFilter, setChannelFilter] = useState<'All' | ContactChannel>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingParent, setEditingParent] = useState<ParentProfile | null>(null);
  const [deletingParent, setDeletingParent] = useState<ParentProfile | null>(null);

  const parentFields = useMemo<Array<FieldConfig<ParentFormValues>>>(
    () => [
      { key: 'photo', label: b('Guardian Portrait', 'অভিভাবকের ছবি'), type: 'photo', required: false },
      {
        key: 'parentName',
        label: b('Parent / Guardian Name', 'পিতা-মাতা / অভিভাবকের নাম'),
        type: 'text',
        placeholder: b('e.g. Rafiqul Ahmed', 'যেমন: রফিকুল আহমেদ'),
      },
      {
        key: 'relation',
        label: b('Relationship', 'শিক্ষার্থীর সাথে সম্পর্ক'),
        type: 'text',
        placeholder: b('e.g. Father, Mother, Guardian', 'যেমন: পিতা, মাতা, অভিভাবক'),
      },
      { key: 'phone', label: b('Phone Number', 'মোবাইল নম্বর'), type: 'text', placeholder: '+880 1712-345678' },
      {
        key: 'email',
        label: b('Email Address', 'ইমেইল ঠিকানা'),
        type: 'text',
        placeholder: 'guardian@gemrusfamilies.edu.bd',
      },
      {
        key: 'studentNames',
        label: b('Linked Students (comma separated)', 'সংশ্লিষ্ট শিক্ষার্থীবৃন্দ (কমা দিয়ে পৃথক করুন)'),
        type: 'array',
        placeholder: b('e.g. Tanvir Ahmed, Sumaiya Akter', 'যেমন: তানভীর আহমেদ, সুমাইয়া আক্তার'),
      },
      {
        key: 'preferredChannel',
        label: b('Preferred Contact Channel', 'পছন্দের যোগাযোগ মাধ্যম'),
        type: 'select',
        options: ['Email', 'Phone', 'SMS'],
      },
    ],
    [b]
  );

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
        title={b('Parents & Guardians Directory', 'অভিভাবক ও পরিবার তালিকা')}
        subtitle={b(
          'Manage guardian portraits, preferred communication channels, and linked family enrollments',
          'অভিভাবকদের ছবি, পছন্দের যোগাযোগ মাধ্যম এবং সংশ্লিষ্ট শিক্ষার্থীদের তথ্য পরিচালনা করুন'
        )}
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingParent(null);
              setFormOpen(true);
            }}
            className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{b('Add Parent', 'নতুন অভিভাবক যোগ')}</span>
          </button>
        }
      />

      <NeuralKpiGrid totalNeurons={2}>
        <StatCard
          neuronNumber={1}
          label={b('Registered Guardians', 'নিবন্ধিত অভিভাবক')}
          value={n(parents.length)}
          line1={b('Verified contacts', 'যাচাইকৃত যোগাযোগ তথ্য')}
          line2={b('Reset channel filter', 'সকল মাধ্যম দেখুন')}
          icon={Users}
          tone="teal"
          active={channelFilter === 'All'}
          onClick={() => setChannelFilter('All')}
        />
        <StatCard
          neuronNumber={2}
          label={b('Linked Scholars', 'সংশ্লিষ্ট শিক্ষার্থী')}
          value={n(students.length)}
          line1={b('Active households', 'সক্রিয় পরিবারসমূহ')}
          line2={b('Synced student profiles', 'সমন্বিত শিক্ষার্থী প্রোফাইল')}
          icon={Users}
          tone="violet"
        />
      </NeuralKpiGrid>

      <Card>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={b(
                'Search parent name, email, or linked student...',
                'অভিভাবকের নাম, ইমেইল বা শিক্ষার্থীর নাম খুঁজুন...'
              )}
              aria-label={b('Search parent directory', 'অভিভাবক তালিকা অনুসন্ধান')}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-base sm:text-[14px]"
            />
          </div>

          <select
            id="parent-channel-filter"
            aria-label={b('Filter parents by contact channel', 'যোগাযোগ মাধ্যম অনুযায়ী অভিভাবক ছাঁকুন')}
            value={channelFilter}
            onChange={(e) => setChannelFilter(e.target.value as 'All' | ContactChannel)}
            className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full sm:w-auto rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
          >
            {CHANNEL_FILTERS.map((ch) => (
              <option key={ch} value={ch}>
                {ch === 'All' ? b('All Channels', 'সকল মাধ্যম') : localizeValue(ch)}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            {b(
              `Showing ${filteredParents.length} of ${parents.length} guardians`,
              `${n(parents.length)} জন অভিভাবকের মধ্যে ${n(filteredParents.length)} জন প্রদর্শিত`
            )}
          </span>
          {hasFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-[40px] items-center gap-1 font-medium text-[var(--accent-text)] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{b('Reset filters', 'ছাঁকনি মুছুন')}</span>
            </button>
          ) : null}
        </div>
      </Card>

      {filteredParents.length === 0 ? (
        <EmptyState
          icon={Users}
          title={b('No guardian profiles found', 'কোনো অভিভাবকের তথ্য পাওয়া যায়নি')}
          message={b(
            'Adjust search criteria or register a new parent linked to enrolled students.',
            'অনুসন্ধান শর্ত পরিবর্তন করুন অথবা শিক্ষার্থীর অভিভাবক নিবন্ধন করুন।'
          )}
          action={
            hasFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[48px] sm:min-h-[38px] rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[13px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
              >
                {b('Reset Filters', 'ছাঁকনি মুছুন')}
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
                  {localizeValue(parent.preferredChannel)}
                </span>
              }
              footer={
                <>
                  <span className="text-[12px] text-[var(--text-muted)]">
                    {b(
                      `${parent.studentNames.length} linked scholar${parent.studentNames.length === 1 ? '' : 's'}`,
                      `${n(parent.studentNames.length)} জন সংশ্লিষ্ট শিক্ষার্থী`
                    )}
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
                    {localizeValue(parent.relation)}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5 text-[12px] text-[var(--text-muted)]">
                <p className="m-0 flex items-center gap-2 wrap-anywhere">
                  <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="font-mono tabular-nums">{n(parent.phone)}</span>
                </p>
                <p className="m-0 flex items-center gap-2 wrap-anywhere">
                  <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="text-[var(--accent-text)]">{parent.email}</span>
                </p>
              </div>

              <div className="border-t border-[var(--border)] pt-3">
                <p className="m-0 text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                  {b('Linked Students', 'সংশ্লিষ্ট শিক্ষার্থীবৃন্দ')}
                </p>
                <p className="m-0 mt-1 text-[14px] text-[var(--text)] wrap-anywhere">
                  {parent.studentNames.map((stuName, sIdx) => {
                    const matched = studentDirectoryNames.has(stuName.toLowerCase());
                    return (
                      <span key={`${stuName}-${sIdx}`}>
                        {sIdx > 0 ? <span className="text-[var(--text-muted)]"> · </span> : null}
                        <span className={matched ? 'font-semibold text-[var(--accent-text)]' : ''}>
                          {localizeValue(stuName)}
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
        title={
          editingParent
            ? b('Edit Parent Profile', 'অভিভাবকের তথ্য সম্পাদনা')
            : b('Add Parent / Guardian', 'নতুন অভিভাবক যোগ')
        }
        subtitle={b(
          'Upload guardian portrait and link contact details to enrolled students',
          'অভিভাবকের ছবি আপলোড এবং সংশ্লিষ্ট শিক্ষার্থীর সাথে যোগাযোগ তথ্য যুক্ত করুন'
        )}
        submitLabel={editingParent ? b('Save Profile', 'সংরক্ষণ করুন') : b('Add Parent', 'অভিভাবক যোগ করুন')}
        fields={parentFields}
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
        entityType={b('Parent Profile', 'অভিভাবকের তথ্য')}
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
