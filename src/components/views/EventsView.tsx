import { useMemo, useState } from 'react';
import { Calendar, Edit2, MapPin, Plus, Search, Trash2 } from 'lucide-react';
import type { SchoolEvent, SchoolEventType } from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';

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
  Academic: 'bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-400/30',
  Sports: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30',
  Holiday: 'bg-violet-500/15 text-violet-300 ring-1 ring-violet-400/30',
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
              placeholder="Search event title, venue, or summary..."
              aria-label="Search school events"
              className="h-11 w-full rounded-xl border border-slate-800 bg-[#0d1322] pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filter events by type"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-800 bg-[#0d1322] p-1"
            >
              {(['All', 'Academic', 'Sports', 'Holiday'] as const).map((type) => {
                const active = typeFilter === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setTypeFilter(type)}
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
                setEditingEvent(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add Event</span>
            </NeuronButton>
          </div>
        </div>
      </section>

      {filteredEvents.length === 0 ? (
        <div className="animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 rounded-2xl bg-white/5 p-10 text-center ring-1 ring-white/10">
          <p className="font-display text-base font-semibold text-white">No events found</p>
          <p className="mt-1 text-xs text-slate-400">
            Adjust the event filter or schedule a new campus calendar item.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredEvents.map((evt, index) => (
            <article
              key={evt.id}
              style={{ animationDelay: `${index * 30}ms` }}
              className="flex h-full flex-col justify-between rounded-xl border border-slate-800 bg-[#0d1322] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#00f0ff]/50 hover:shadow-[0_0_20px_rgba(0,240,255,0.15)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <div className="min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300 ring-1 ring-violet-400/30">
                      <Calendar className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="line-clamp-2 font-display text-base font-semibold text-white">
                        {evt.title}
                      </h3>
                      <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs text-slate-400">
                        <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{evt.location}</span>
                      </p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${TYPE_BADGE[evt.type]}`}
                  >
                    {evt.type}
                  </span>
                </div>

                <p className="mt-4 line-clamp-2 text-xs leading-relaxed text-slate-200">
                  {evt.description}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-800/80 pt-3.5 text-xs">
                <span className="truncate font-mono text-cyan-200 tabular-nums">{evt.date}</span>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingEvent(evt);
                      setFormOpen(true);
                    }}
                    aria-label={`Edit ${evt.title}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                  >
                    <Edit2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingEvent(evt)}
                    aria-label={`Delete ${evt.title}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-500/15 hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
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
    </div>
  );
}
