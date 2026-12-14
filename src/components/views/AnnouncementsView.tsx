import { useMemo, useState } from 'react';
import { AlertTriangle, Megaphone, Plus, RotateCcw, Search, Users } from 'lucide-react';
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
import { StatCard } from '../StatCard';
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

const ANNOUNCEMENT_FIELDS: Array<FieldConfig<AnnouncementFormValues>> = [
  { key: 'title', label: 'Announcement Headline', type: 'text', placeholder: 'e.g. Early Dismissal Schedule' },
  {
    key: 'audience',
    label: 'Target Audience',
    type: 'select',
    options: ['All', 'Staff', 'Students'],
  },
  {
    key: 'priority',
    label: 'Priority Level',
    type: 'select',
    options: ['Normal', 'Urgent'],
  },
  {
    key: 'message',
    label: 'Broadcast Message',
    type: 'textarea',
    placeholder: 'Full notice text to distribute to campus groups...',
  },
];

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
  const [search, setSearch] = useState<string>('');
  const [audienceFilter, setAudienceFilter] = useState<'All' | AnnouncementAudience>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
  const [deletingAnnouncement, setDeletingAnnouncement] = useState<Announcement | null>(null);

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
        title="Campus Broadcasts & Notices"
        subtitle="Publish urgent campus alerts and routine operational bulletins for students and staff"
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingAnnouncement(null);
              setFormOpen(true);
            }}
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>New Broadcast</span>
          </button>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Active Broadcasts"
          value={counts.total}
          icon={Megaphone}
          tone="accent"
          active={audienceFilter === 'All'}
          onClick={() => setAudienceFilter('All')}
        />
        <StatCard
          label="Urgent Alerts"
          value={counts.urgent}
          icon={AlertTriangle}
          tone="danger"
        />
        <StatCard
          label="Student Bulletins"
          value={counts.students}
          caption="Click to filter Students"
          icon={Users}
          tone="success"
          active={audienceFilter === 'Students'}
          onClick={() => setAudienceFilter((prev) => (prev === 'Students' ? 'All' : 'Students'))}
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
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search broadcast title or message..."
              aria-label="Search announcements"
              className="theme-input h-10 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-[14px]"
            />
          </div>

          <select
            value={audienceFilter}
            onChange={(e) => setAudienceFilter(e.target.value as 'All' | AnnouncementAudience)}
            aria-label="Filter announcements by audience"
            className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
          >
            {(['All', 'Staff', 'Students'] as const).map((aud) => (
              <option key={aud} value={aud}>
                {aud === 'All' ? 'All Audiences' : aud}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            Showing {filteredAnnouncements.length} of {announcements.length} broadcasts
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

      {filteredAnnouncements.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="No announcements found"
          message="Adjust the audience filter or publish a new campus broadcast."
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
          {filteredAnnouncements.map((item) => (
            <Card
              key={item.id}
              title={item.title}
              subtitle={`${item.audience} · ${item.postedAt}`}
              action={
                <span
                  className={`inline-flex shrink-0 items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${PRIORITY_BADGE[item.priority]}`}
                >
                  {item.priority}
                </span>
              }
              footer={
                <>
                  <span className="text-[12px] text-[var(--text-muted)]">
                    Audience: {item.audience}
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
                {item.message}
              </p>
            </Card>
          ))}
        </CardGrid>
      )}

      <EntityFormModal<AnnouncementFormValues>
        open={formOpen}
        title={editingAnnouncement ? 'Edit Announcement' : 'Publish Announcement'}
        subtitle="Campus-wide broadcast message and priority level"
        submitLabel={editingAnnouncement ? 'Save Broadcast' : 'Publish'}
        fields={ANNOUNCEMENT_FIELDS}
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
        entityType="Announcement"
        itemLabel={deletingAnnouncement ? deletingAnnouncement.title : ''}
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
