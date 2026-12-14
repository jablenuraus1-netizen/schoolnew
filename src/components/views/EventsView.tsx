import { useMemo, useState } from 'react';
import { Calendar, GraduationCap, MapPin, Plus, RotateCcw, Search, Trophy } from 'lucide-react';
import { PageLayout } from '../../layouts/PageLayout';
import type { SchoolEvent, SchoolEventType } from '../../types/school';
import { Card, CardGrid } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EmptyState } from '../EmptyState';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { StatCard } from '../StatCard';
import { TableRowActions } from '../TableActionButtons';

export interface EventsViewProps {
  events: SchoolEvent[];
  onAddEvent: (event: SchoolEvent) => void;
  onUpdateEvent: (event: SchoolEvent) => void;
  onDeleteEvent: (id: string, title: string) => void;
}

type EventFormValues = {
  title: string;
  date: string;
  location: string;
  type: SchoolEventType;
  description: string;
};

const EVENT_FIELDS: Array<FieldConfig<EventFormValues>> = [
  { key: 'title', label: 'Event Title', type: 'text', placeholder: 'e.g. Spring Science Showcase' },
  { key: 'date', label: 'Event Date', type: 'date' },
  { key: 'location', label: 'Venue / Location', type: 'text', placeholder: 'e.g. Founders Auditorium' },
  {
    key: 'type',
    label: 'Event Category',
    type: 'select',
    options: ['Academic', 'Sports', 'Holiday'],
  },
  {
    key: 'description',
    label: 'Event Summary',
    type: 'textarea',
    placeholder: 'Schedule highlights, participants, or campus closure details...',
  },
];

const EMPTY_FORM: EventFormValues = {
  title: '',
  date: '2026-12-22',
  location: '',
  type: 'Academic',
  description: '',
};

const TYPE_BADGE: Record<SchoolEventType, string> = {
  Academic: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 ring-1 ring-blue-500/30',
  Sports: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  Holiday: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/30',
};

export function EventsView({
  events,
  onAddEvent,
  onUpdateEvent,
  onDeleteEvent,
}: EventsViewProps) {
  const [search, setSearch] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<'All' | SchoolEventType>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingEvent, setEditingEvent] = useState<SchoolEvent | null>(null);
  const [deletingEvent, setDeletingEvent] = useState<SchoolEvent | null>(null);

  const counts = useMemo(
    () => ({
      total: events.length,
      academic: events.filter((e) => e.type === 'Academic').length,
      sports: events.filter((e) => e.type === 'Sports').length,
    }),
    [events]
  );

  const hasFilters = search.trim().length > 0 || typeFilter !== 'All';
  const resetFilters = (): void => {
    setSearch('');
    setTypeFilter('All');
  };

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((evt) => {
      const matchesType = typeFilter === 'All' || evt.type === typeFilter;
      const matchesSearch =
        q.length === 0 ||
        evt.title.toLowerCase().includes(q) ||
        evt.location.toLowerCase().includes(q) ||
        evt.description.toLowerCase().includes(q);
      return matchesType && matchesSearch;
    });
  }, [events, search, typeFilter]);

  const initialValues: EventFormValues = editingEvent
    ? {
        title: editingEvent.title,
        date: editingEvent.date,
        location: editingEvent.location,
        type: editingEvent.type,
        description: editingEvent.description,
      }
    : EMPTY_FORM;

  return (
    <PageLayout>
      <PageHeader
        title="Campus Events Calendar"
        subtitle="Schedule academic showcases, athletic tournaments, and official campus holidays"
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingEvent(null);
              setFormOpen(true);
            }}
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Add Event</span>
          </button>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Events"
          value={counts.total}
          icon={Calendar}
          tone="accent"
          active={typeFilter === 'All'}
          onClick={() => setTypeFilter('All')}
        />
        <StatCard
          label="Academic Events"
          value={counts.academic}
          icon={GraduationCap}
          tone="accent"
          active={typeFilter === 'Academic'}
          onClick={() => setTypeFilter((prev) => (prev === 'Academic' ? 'All' : 'Academic'))}
        />
        <StatCard
          label="Athletic Meets"
          value={counts.sports}
          icon={Trophy}
          tone="success"
          active={typeFilter === 'Sports'}
          onClick={() => setTypeFilter((prev) => (prev === 'Sports' ? 'All' : 'Sports'))}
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
              placeholder="Search event title, venue, or summary..."
              aria-label="Search school events"
              className="theme-input h-10 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-[14px]"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'All' | SchoolEventType)}
            aria-label="Filter events by type"
            className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
          >
            {(['All', 'Academic', 'Sports', 'Holiday'] as const).map((type) => (
              <option key={type} value={type}>
                {type === 'All' ? 'All Event Types' : type}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            Showing {filteredEvents.length} of {events.length} events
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

      {filteredEvents.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No events found"
          message="Adjust the event filter or schedule a new campus calendar item."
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
          {filteredEvents.map((evt) => (
            <Card
              key={evt.id}
              title={evt.title}
              subtitle={
                <span className="inline-flex items-center gap-1 wrap-anywhere">
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{evt.location}</span>
                </span>
              }
              action={
                <span
                  className={`inline-flex shrink-0 items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${TYPE_BADGE[evt.type]}`}
                >
                  {evt.type}
                </span>
              }
              footer={
                <>
                  <span className="font-mono text-[12px] font-semibold text-[var(--accent-text)] tabular-nums">
                    {evt.date}
                  </span>
                  <TableRowActions
                    compact
                    entityLabel={evt.title}
                    onEdit={() => {
                      setEditingEvent(evt);
                      setFormOpen(true);
                    }}
                    onDelete={() => setDeletingEvent(evt)}
                  />
                </>
              }
            >
              <p className="m-0 text-[14px] text-[var(--text-muted)] wrap-anywhere">
                {evt.description}
              </p>
            </Card>
          ))}
        </CardGrid>
      )}

      <EntityFormModal<EventFormValues>
        open={formOpen}
        title={editingEvent ? 'Edit Campus Event' : 'Add Campus Event'}
        subtitle="Academic dates, athletic meets, and campus holidays"
        submitLabel={editingEvent ? 'Save Event' : 'Add Event'}
        fields={EVENT_FIELDS}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingEvent(null);
        }}
        onSubmit={(values) => {
          if (editingEvent) {
            onUpdateEvent({
              ...editingEvent,
              title: values.title.trim(),
              date: values.date,
              location: values.location.trim(),
              type: values.type,
              description: values.description.trim(),
            });
          } else {
            onAddEvent({
              id: `evt-${Date.now()}`,
              title: values.title.trim(),
              date: values.date,
              location: values.location.trim(),
              type: values.type,
              description: values.description.trim(),
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingEvent !== null}
        entityType="Event"
        itemLabel={deletingEvent ? `${deletingEvent.title} (${deletingEvent.date})` : ''}
        onClose={() => setDeletingEvent(null)}
        onConfirm={() => {
          if (deletingEvent) {
            onDeleteEvent(deletingEvent.id, deletingEvent.title);
          }
        }}
      />
    </PageLayout>
  );
}
