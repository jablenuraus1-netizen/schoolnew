import { useMemo, useState } from 'react';
import { Calendar, GraduationCap, MapPin, Plus, RotateCcw, Search, Trophy } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { PageLayout } from '../../layouts/PageLayout';
import type { SchoolEvent, SchoolEventType } from '../../types/school';
import { Card, CardGrid } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EmptyState } from '../EmptyState';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { NeuralKpiGrid, StatCard } from '../StatCard';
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
  const { b, n, formatDhakaDate, localizeValue } = useLanguage();
  const [search, setSearch] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<'All' | SchoolEventType>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingEvent, setEditingEvent] = useState<SchoolEvent | null>(null);
  const [deletingEvent, setDeletingEvent] = useState<SchoolEvent | null>(null);

  const eventFields = useMemo<Array<FieldConfig<EventFormValues>>>(
    () => [
      {
        key: 'title',
        label: b('Event Title', 'অনুষ্ঠানের শিরোনাম'),
        type: 'text',
        placeholder: b('e.g. Science Fair & Olympiad', 'যেমন: বার্ষিক বিজ্ঞান মেলা ও অলিম্পিয়াড'),
      },
      { key: 'date', label: b('Event Date', 'অনুষ্ঠানের তারিখ'), type: 'date' },
      {
        key: 'location',
        label: b('Venue / Location', 'স্থান / মিলনায়তন'),
        type: 'text',
        placeholder: b('e.g. GemRus Main Auditorium', 'যেমন: জেমরাস প্রধান মিলনায়তন'),
      },
      {
        key: 'type',
        label: b('Event Category', 'অনুষ্ঠানের ধরন'),
        type: 'select',
        options: ['Academic', 'Sports', 'Holiday'],
      },
      {
        key: 'description',
        label: b('Event Summary', 'অনুষ্ঠানের বিবরণ'),
        type: 'textarea',
        placeholder: b(
          'Schedule highlights, participants, or campus closure details...',
          'সময়সূচি, অংশগ্রহণকারী বা ছুটির বিস্তারিত বিবরণ লিখুন...'
        ),
      },
    ],
    [b]
  );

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
        title={b('Campus Events Calendar', 'ক্যাম্পাস অনুষ্ঠান ও বর্ষপঞ্জি')}
        subtitle={b(
          'Schedule academic showcases, athletic tournaments, and official campus holidays',
          'শিক্ষামূলক অনুষ্ঠান, বার্ষিক ক্রীড়া প্রতিযোগিতা এবং সরকারি ছুটির তালিকা পরিচালনা করুন'
        )}
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingEvent(null);
              setFormOpen(true);
            }}
            className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{b('Add Event', 'নতুন অনুষ্ঠান যোগ')}</span>
          </button>
        }
      />

      <NeuralKpiGrid totalNeurons={3}>
        <StatCard
          neuronNumber={1}
          label={b('Total Events', 'মোট অনুষ্ঠান')}
          value={n(counts.total)}
          line1={b('Campus calendar', 'প্রতিষ্ঠানের বর্ষপঞ্জি')}
          line2={b('Show all events', 'সকল অনুষ্ঠান দেখুন')}
          icon={Calendar}
          tone="teal"
          active={typeFilter === 'All'}
          onClick={() => setTypeFilter('All')}
        />
        <StatCard
          neuronNumber={2}
          label={b('Academic Events', 'শিক্ষামূলক অনুষ্ঠান')}
          value={n(counts.academic)}
          line1={b('Symposiums & showcases', 'আলোচনা সভা ও মেলা')}
          line2={b('Filter academic', 'শিক্ষামূলক দেখুন')}
          icon={GraduationCap}
          tone="violet"
          active={typeFilter === 'Academic'}
          onClick={() => setTypeFilter((prev) => (prev === 'Academic' ? 'All' : 'Academic'))}
        />
        <StatCard
          neuronNumber={3}
          label={b('Athletic Meets', 'ক্রীড়া প্রতিযোগিতা')}
          value={n(counts.sports)}
          line1={b('Sports & houses', 'খেলাধুলা ও হাউস আয়োজন')}
          line2={b('Filter sports events', 'ক্রীড়া অনুষ্ঠান দেখুন')}
          icon={Trophy}
          tone="gold"
          active={typeFilter === 'Sports'}
          onClick={() => setTypeFilter((prev) => (prev === 'Sports' ? 'All' : 'Sports'))}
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
              placeholder={b('Search event title, venue, or summary...', 'অনুষ্ঠানের নাম, স্থান বা বিবরণ খুঁজুন...')}
              aria-label={b('Search school events', 'অনুষ্ঠান অনুসন্ধান')}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-base sm:text-[14px]"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'All' | SchoolEventType)}
            aria-label={b('Filter events by type', 'ধরন অনুযায়ী অনুষ্ঠান ছাঁকুন')}
            className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full sm:w-auto rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
          >
            {(['All', 'Academic', 'Sports', 'Holiday'] as const).map((type) => (
              <option key={type} value={type}>
                {type === 'All' ? b('All Event Types', 'সকল ধরন') : localizeValue(type)}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            {b(
              `Showing ${filteredEvents.length} of ${events.length} events`,
              `${n(events.length)}টি অনুষ্ঠানের মধ্যে ${n(filteredEvents.length)}টি প্রদর্শিত`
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

      {filteredEvents.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title={b('No events found', 'কোনো অনুষ্ঠান পাওয়া যায়নি')}
          message={b(
            'Adjust the event filter or schedule a new campus calendar item.',
            'ছাঁকনি পরিবর্তন করুন অথবা বর্ষপঞ্জিতে নতুন অনুষ্ঠান যোগ করুন।'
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
          {filteredEvents.map((evt) => (
            <Card
              key={evt.id}
              title={localizeValue(evt.title)}
              subtitle={
                <span className="inline-flex items-center gap-1 wrap-anywhere">
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{localizeValue(evt.location)}</span>
                </span>
              }
              action={
                <span
                  className={`inline-flex shrink-0 items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${TYPE_BADGE[evt.type]}`}
                >
                  {localizeValue(evt.type)}
                </span>
              }
              footer={
                <>
                  <span className="font-mono text-[12px] font-semibold text-[var(--accent-text)] tabular-nums">
                    {formatDhakaDate(evt.date)}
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
                {localizeValue(evt.description)}
              </p>
            </Card>
          ))}
        </CardGrid>
      )}

      <EntityFormModal<EventFormValues>
        open={formOpen}
        title={editingEvent ? b('Edit Campus Event', 'অনুষ্ঠানের তথ্য সম্পাদনা') : b('Add Campus Event', 'নতুন অনুষ্ঠান যোগ')}
        subtitle={b(
          'Academic dates, athletic meets, and campus holidays',
          'শিক্ষামূলক তারিখ, ক্রীড়া প্রতিযোগিতা এবং সরকারি ছুটির বিবরণ'
        )}
        submitLabel={editingEvent ? b('Save Event', 'সংরক্ষণ করুন') : b('Add Event', 'অনুষ্ঠান যোগ করুন')}
        fields={eventFields}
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
        entityType={b('Event', 'অনুষ্ঠান')}
        itemLabel={
          deletingEvent
            ? `${localizeValue(deletingEvent.title)} (${formatDhakaDate(deletingEvent.date)})`
            : ''
        }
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
