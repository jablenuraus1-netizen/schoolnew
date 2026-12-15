import { useMemo, useState } from 'react';
import { AlertTriangle, Megaphone, Plus, RotateCcw, Search, Users } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { PageLayout } from '../../layouts/PageLayout';
import type {
  Announcement,
  AnnouncementAudience,
  AnnouncementPriority,
} from '../../types/school';
import { Card, CardGrid } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EmptyState } from '../EmptyState';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { NeuralKpiGrid, StatCard } from '../StatCard';
import { TableRowActions } from '../TableActionButtons';

export interface AnnouncementsViewProps {
  announcements: Announcement[];
  onAddAnnouncement: (announcement: Announcement) => void;
  onUpdateAnnouncement: (announcement: Announcement) => void;
  onDeleteAnnouncement: (id: string, title: string) => void;
}

type AnnouncementFormValues = {
  title: string;
  message: string;
  audience: AnnouncementAudience;
  priority: AnnouncementPriority;
};

const EMPTY_FORM: AnnouncementFormValues = {
  title: '',
  message: '',
  audience: 'All',
  priority: 'Normal',
};

const PRIORITY_BADGE: Record<AnnouncementPriority, string> = {
  Normal: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 ring-1 ring-blue-500/30',
  Urgent: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-500/30',
};

export function AnnouncementsView({
  announcements,
  onAddAnnouncement,
  onUpdateAnnouncement,
  onDeleteAnnouncement,
}: AnnouncementsViewProps) {
  const { b, n, localizeValue } = useLanguage();
  const [search, setSearch] = useState<string>('');
  const [audienceFilter, setAudienceFilter] = useState<'All' | AnnouncementAudience>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
  const [deletingAnnouncement, setDeletingAnnouncement] = useState<Announcement | null>(null);

  const announcementFields = useMemo<Array<FieldConfig<AnnouncementFormValues>>>(
    () => [
      {
        key: 'title',
        label: b('Announcement Headline', 'ঘোষণার শিরোনাম'),
        type: 'text',
        placeholder: b('e.g. Early Dismissal Schedule', 'যেমন: অর্ধ-দিবস ছুটির বিজ্ঞপ্তি'),
      },
      {
        key: 'audience',
        label: b('Target Audience', 'প্রাপক শ্রেণি'),
        type: 'select',
        options: ['All', 'Staff', 'Students'],
      },
      {
        key: 'priority',
        label: b('Priority Level', 'গুরুত্বের স্তর'),
        type: 'select',
        options: ['Normal', 'Urgent'],
      },
      {
        key: 'message',
        label: b('Broadcast Message', 'বিজ্ঞপ্তির মূল বার্তা'),
        type: 'textarea',
        placeholder: b(
          'Full notice text to distribute to campus groups...',
          'সংশ্লিষ্ট সকলের উদ্দেশ্যে পূর্ণাঙ্গ বিজ্ঞপ্তির বিবরণ লিখুন...'
        ),
      },
    ],
    [b]
  );

  const counts = useMemo(
    () => ({
      total: announcements.length,
      urgent: announcements.filter((a) => a.priority === 'Urgent').length,
      students: announcements.filter((a) => a.audience === 'Students').length,
    }),
    [announcements]
  );

  const hasFilters = search.trim().length > 0 || audienceFilter !== 'All';
  const resetFilters = (): void => {
    setSearch('');
    setAudienceFilter('All');
  };

  const filteredAnnouncements = useMemo(() => {
    const q = search.trim().toLowerCase();
    return announcements.filter((item) => {
      const matchesAudience =
        audienceFilter === 'All' || item.audience === audienceFilter;
      const matchesSearch =
        q.length === 0 ||
        item.title.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q);
      return matchesAudience && matchesSearch;
    });
  }, [announcements, search, audienceFilter]);

  const initialValues: AnnouncementFormValues = editingAnnouncement
    ? {
        title: editingAnnouncement.title,
        message: editingAnnouncement.message,
        audience: editingAnnouncement.audience,
        priority: editingAnnouncement.priority,
      }
    : EMPTY_FORM;

  return (
    <PageLayout>
      <PageHeader
        title={b('Campus Broadcasts & Notices', 'ক্যাম্পাস ঘোষণা ও বিজ্ঞপ্তি')}
        subtitle={b(
          'Publish urgent campus alerts and routine operational bulletins for students and staff',
          'শিক্ষার্থী ও কর্মীদের জন্য জরুরি বিজ্ঞপ্তি এবং নিয়মিত প্রাতিষ্ঠানিক ঘোষণা প্রকাশ করুন'
        )}
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingAnnouncement(null);
              setFormOpen(true);
            }}
            className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{b('New Broadcast', 'নতুন ঘোষণা')}</span>
          </button>
        }
      />

      <NeuralKpiGrid totalNeurons={3}>
        <StatCard
          neuronNumber={1}
          label={b('Active Broadcasts', 'চলমান ঘোষণা')}
          value={n(counts.total)}
          line1={b('Campus communications', 'ক্যাম্পাস যোগাযোগ')}
          line2={b('Show all notices', 'সকল বিজ্ঞপ্তি দেখুন')}
          icon={Megaphone}
          tone="teal"
          active={audienceFilter === 'All'}
          onClick={() => setAudienceFilter('All')}
        />
        <StatCard
          neuronNumber={2}
          label={b('Urgent Alerts', 'জরুরি সতর্কতা')}
          value={n(counts.urgent)}
          line1={b('Priority notices', 'অগ্রাধিকার বিজ্ঞপ্তি')}
          line2={b('High visibility bulletins', 'গুরুত্বপূর্ণ ঘোষণা')}
          icon={AlertTriangle}
          tone="gold"
        />
        <StatCard
          neuronNumber={3}
          label={b('Student Bulletins', 'শিক্ষার্থী বিজ্ঞপ্তি')}
          value={n(counts.students)}
          line1={b('Learner dispatches', 'শিক্ষার্থীদের বার্তা')}
          line2={b('Click to filter Students', 'শিক্ষার্থীদের বিজ্ঞপ্তি দেখুন')}
          caption={b('Filter Students', 'শিক্ষার্থী')}
          icon={Users}
          tone="violet"
          active={audienceFilter === 'Students'}
          onClick={() => setAudienceFilter((prev) => (prev === 'Students' ? 'All' : 'Students'))}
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
              placeholder={b('Search broadcast title or message...', 'ঘোষণার শিরোনাম বা বার্তা খুঁজুন...')}
              aria-label={b('Search announcements', 'ঘোষণা অনুসন্ধান')}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-base sm:text-[14px]"
            />
          </div>

          <select
            value={audienceFilter}
            onChange={(e) => setAudienceFilter(e.target.value as 'All' | AnnouncementAudience)}
            aria-label={b('Filter announcements by audience', 'প্রাপক অনুযায়ী ঘোষণা ছাঁকুন')}
            className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full sm:w-auto rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
          >
            {(['All', 'Staff', 'Students'] as const).map((aud) => (
              <option key={aud} value={aud}>
                {aud === 'All' ? b('All Audiences', 'সকল প্রাপক') : localizeValue(aud)}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            {b(
              `Showing ${filteredAnnouncements.length} of ${announcements.length} broadcasts`,
              `${n(announcements.length)}টি ঘোষণার মধ্যে ${n(filteredAnnouncements.length)}টি প্রদর্শিত`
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

      {filteredAnnouncements.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title={b('No announcements found', 'কোনো ঘোষণা পাওয়া যায়নি')}
          message={b(
            'Adjust the audience filter or publish a new campus broadcast.',
            'ছাঁকনি পরিবর্তন করুন অথবা নতুন প্রাতিষ্ঠানিক ঘোষণা প্রকাশ করুন।'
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
          {filteredAnnouncements.map((item) => (
            <Card
              key={item.id}
              title={localizeValue(item.title)}
              subtitle={`${localizeValue(item.audience)} · ${localizeValue(item.postedAt)}`}
              action={
                <span
                  className={`inline-flex shrink-0 items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${PRIORITY_BADGE[item.priority]}`}
                >
                  {localizeValue(item.priority)}
                </span>
              }
              footer={
                <>
                  <span className="text-[12px] text-[var(--text-muted)]">
                    {b('Audience:', 'প্রাপক:')} {localizeValue(item.audience)}
                  </span>
                  <TableRowActions
                    compact
                    entityLabel={item.title}
                    onEdit={() => {
                      setEditingAnnouncement(item);
                      setFormOpen(true);
                    }}
                    onDelete={() => setDeletingAnnouncement(item)}
                  />
                </>
              }
            >
              <p className="m-0 text-[14px] text-[var(--text-muted)] wrap-anywhere">
                {localizeValue(item.message)}
              </p>
            </Card>
          ))}
        </CardGrid>
      )}

      <EntityFormModal<AnnouncementFormValues>
        open={formOpen}
        title={
          editingAnnouncement
            ? b('Edit Announcement', 'ঘোষণা সম্পাদনা')
            : b('Publish Announcement', 'নতুন ঘোষণা প্রকাশ')
        }
        subtitle={b(
          'Campus-wide broadcast message and priority level',
          'প্রাতিষ্ঠানিক বিজ্ঞপ্তির বার্তা ও গুরুত্ব নির্ধারণ করুন'
        )}
        submitLabel={
          editingAnnouncement
            ? b('Save Broadcast', 'সংরক্ষণ করুন')
            : b('Publish', 'প্রকাশ করুন')
        }
        fields={announcementFields}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingAnnouncement(null);
        }}
        onSubmit={(values) => {
          if (editingAnnouncement) {
            onUpdateAnnouncement({
              ...editingAnnouncement,
              title: values.title.trim(),
              message: values.message.trim(),
              audience: values.audience,
              priority: values.priority,
            });
          } else {
            onAddAnnouncement({
              id: `ann-${Date.now()}`,
              title: values.title.trim(),
              message: values.message.trim(),
              audience: values.audience,
              priority: values.priority,
              postedAt: 'Just now',
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingAnnouncement !== null}
        entityType={b('Announcement', 'ঘোষণা')}
        itemLabel={deletingAnnouncement ? localizeValue(deletingAnnouncement.title) : ''}
        onClose={() => setDeletingAnnouncement(null)}
        onConfirm={() => {
          if (deletingAnnouncement) {
            onDeleteAnnouncement(deletingAnnouncement.id, deletingAnnouncement.title);
          }
        }}
      />
    </PageLayout>
  );
}
