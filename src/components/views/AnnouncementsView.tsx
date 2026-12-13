import { useMemo, useState } from 'react';
import { Edit2, Megaphone, Plus, Search, Trash2 } from 'lucide-react';
import type {
  Announcement,
  AnnouncementAudience,
  AnnouncementPriority,
} from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';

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
  Normal: 'bg-[rgba(var(--theme-primary-rgb),0.14)] text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)]',
  Urgent: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-600/25 dark:ring-rose-500/30',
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
    <div className="space-y-5">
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
              placeholder="Search broadcast title or message..."
              aria-label="Search announcements"
              className="h-11 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] pl-10 pr-4 text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-text-subtle)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filter announcements by audience"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-1"
            >
              {(['All', 'Staff', 'Students'] as const).map((aud) => {
                const active = audienceFilter === aud;
                return (
                  <button
                    key={aud}
                    type="button"
                    onClick={() => setAudienceFilter(aud)}
                    aria-pressed={active}
                    className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none ${
                      active
                        ? 'theme-segment-active'
                        : 'text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]'
                    }`}
                  >
                    {aud}
                  </button>
                );
              })}
            </div>

            <NeuronButton
              variant="cyan"
              size="sm"
              onClick={() => {
                setEditingAnnouncement(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>New Broadcast</span>
            </NeuronButton>
          </div>
        </div>
      </section>

      {filteredAnnouncements.length === 0 ? (
        <div className="animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 rounded-2xl theme-glass-panel p-10 text-center">
          <p className="font-display text-base font-semibold text-[var(--theme-text)]">No announcements found</p>
          <p className="mt-1 text-xs text-[var(--theme-text-subtle)]">
            Adjust the audience filter or publish a new campus broadcast.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredAnnouncements.map((item, index) => (
            <article
              key={item.id}
              style={{ animationDelay: `${index * 30}ms` }}
              className="flex h-full flex-col justify-between rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[rgba(var(--theme-primary-rgb),0.55)] hover:shadow-[0_10px_28px_-8px_rgba(var(--theme-primary-rgb),0.22)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <div className="min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[rgba(var(--theme-primary-rgb),0.14)] text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)]">
                      <Megaphone className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="line-clamp-2 font-display text-base font-semibold text-[var(--theme-text)]">
                        {item.title}
                      </h3>
                      <p className="truncate text-xs text-[var(--theme-text-subtle)]">
                        {item.audience} · {item.postedAt}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${PRIORITY_BADGE[item.priority]}`}
                  >
                    {item.priority}
                  </span>
                </div>

                <p className="mt-4 line-clamp-2 text-xs leading-relaxed text-[var(--theme-text-muted)]">
                  {item.message}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-end gap-1 border-t border-[var(--theme-border)] pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setEditingAnnouncement(item);
                    setFormOpen(true);
                  }}
                  aria-label={`Edit ${item.title}`}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)]"
                >
                  <Edit2 className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeletingAnnouncement(item)}
                  aria-label={`Delete ${item.title}`}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--theme-text-subtle)] hover:bg-rose-500/15 hover:text-rose-700 dark:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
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
    </div>
  );
}
