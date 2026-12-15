import { useMemo, useState } from 'react';
import { Plus, RotateCcw, Search, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { PageLayout } from '../../layouts/PageLayout';
import type { IncidentRecord, IncidentType } from '../../types/school';
import { Card } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { NeuralKpiGrid, StatCard } from '../StatCard';
import { Table } from '../Table';
import type { TableColumn } from '../Table';
import { TableRowActions } from '../TableActionButtons';

export interface BehaviorViewProps {
  incidents: IncidentRecord[];
  onAddIncident: (incident: IncidentRecord) => void;
  onUpdateIncident: (incident: IncidentRecord) => void;
  onDeleteIncident: (id: string, studentName: string) => void;
}

type IncidentFormValues = {
  date: string;
  studentName: string;
  type: IncidentType;
  reportedBy: string;
  description: string;
};

const EMPTY_FORM: IncidentFormValues = {
  date: '2026-12-12',
  studentName: '',
  type: 'Positive',
  reportedBy: '',
  description: '',
};

const TYPE_BADGE: Record<IncidentType, string> = {
  Positive: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  Warning: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-500/30',
};

export function BehaviorView({
  incidents,
  onAddIncident,
  onUpdateIncident,
  onDeleteIncident,
}: BehaviorViewProps) {
  const { b, n, formatDhakaDate, localizeValue } = useLanguage();
  const [search, setSearch] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<'All' | IncidentType>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingIncident, setEditingIncident] = useState<IncidentRecord | null>(null);
  const [deletingIncident, setDeletingIncident] = useState<IncidentRecord | null>(null);

  const incidentFields = useMemo<Array<FieldConfig<IncidentFormValues>>>(
    () => [
      { key: 'date', label: b('Incident Date', 'তারিখ'), type: 'date' },
      {
        key: 'studentName',
        label: b('Student Name', 'শিক্ষার্থীর নাম'),
        type: 'text',
        placeholder: b('e.g. Mushfiqur Rahman', 'যেমন: মুশফিকুর রহমান'),
      },
      {
        key: 'type',
        label: b('Record Type', 'নথির ধরন'),
        type: 'select',
        options: ['Positive', 'Warning'],
      },
      {
        key: 'reportedBy',
        label: b('Reported By', 'প্রতিবেদনকারী শিক্ষক'),
        type: 'text',
        placeholder: b('e.g. Nazmul Huda', 'যেমন: নাজমুল হুদা'),
      },
      {
        key: 'description',
        label: b('Description', 'বিবরণ'),
        type: 'textarea',
        placeholder: b(
          'Describe student conduct, commendation, or follow-up plan...',
          'শিক্ষার্থীর আচরণ, প্রশংসাপত্র বা পরবর্তী পদক্ষেপের বিবরণ লিখুন...'
        ),
      },
    ],
    [b]
  );

  const counts = useMemo(() => {
    const positive = incidents.filter((i) => i.type === 'Positive').length;
    const warning = incidents.filter((i) => i.type === 'Warning').length;
    return { total: incidents.length, positive, warning };
  }, [incidents]);

  const hasFilters = search.trim().length > 0 || typeFilter !== 'All';
  const resetFilters = (): void => {
    setSearch('');
    setTypeFilter('All');
  };

  const filteredIncidents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return incidents.filter((item) => {
      const matchesType = typeFilter === 'All' || item.type === typeFilter;
      const matchesSearch =
        q.length === 0 ||
        item.studentName.toLowerCase().includes(q) ||
        item.reportedBy.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchesType && matchesSearch;
    });
  }, [incidents, search, typeFilter]);

  const initialValues: IncidentFormValues = editingIncident
    ? {
        date: editingIncident.date,
        studentName: editingIncident.studentName,
        type: editingIncident.type,
        reportedBy: editingIncident.reportedBy,
        description: editingIncident.description,
      }
    : EMPTY_FORM;

  const columns: Array<TableColumn<IncidentRecord>> = [
    {
      key: 'student',
      header: b('Student & Reporter', 'শিক্ষার্থী ও প্রতিবেদনকারী'),
      minWidth: '180px',
      sortable: true,
      sortValue: (item) => item.studentName,
      render: (item) => (
        <div>
          <p className="m-0 font-semibold text-[var(--text)] wrap-anywhere">{item.studentName}</p>
          <p className="m-0 text-[12px] text-[var(--text-muted)] wrap-anywhere">
            {b('By', 'প্রতিবেদক:')} {item.reportedBy}
          </p>
        </div>
      ),
    },
    {
      key: 'date',
      header: b('Date', 'তারিখ'),
      sortable: true,
      sortValue: (item) => item.date,
      render: (item) => (
        <span className="font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
          {formatDhakaDate(item.date)}
        </span>
      ),
    },
    {
      key: 'description',
      header: b('Description', 'বিবরণ'),
      minWidth: '220px',
      wrap: true,
      render: (item) => (
        <span className="text-[var(--text-muted)] wrap-anywhere">
          {localizeValue(item.description)}
        </span>
      ),
    },
    {
      key: 'type',
      header: b('Type', 'ধরন'),
      align: 'right',
      sortable: true,
      sortValue: (item) => item.type,
      render: (item) => (
        <span
          className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${TYPE_BADGE[item.type]}`}
        >
          {localizeValue(item.type)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: b('Actions', 'কার্যক্রম'),
      align: 'right',
      render: (item) => (
        <TableRowActions
          compact
          entityLabel={item.studentName}
          onEdit={() => {
            setEditingIncident(item);
            setFormOpen(true);
          }}
          onDelete={() => setDeletingIncident(item)}
        />
      ),
    },
  ];

  return (
    <PageLayout>
      <PageHeader
        title={b('Behavior & Student Conduct', 'আচরণ ও শৃঙ্খলা নথি')}
        subtitle={b(
          'Record positive merit commendations, conduct advisories, and faculty follow-up notes',
          'শিক্ষার্থীদের কৃতিত্ব প্রশংসা, শৃঙ্খলা সংক্রান্ত সতর্কতা এবং শিক্ষকের পর্যবেক্ষণ নথিভুক্ত করুন'
        )}
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingIncident(null);
              setFormOpen(true);
            }}
            className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{b('Log Record', 'নতুন নথি যোগ')}</span>
          </button>
        }
      />

      <NeuralKpiGrid totalNeurons={3}>
        <StatCard
          neuronNumber={1}
          label={b('Logged Entries', 'মোট আচরণ নথি')}
          value={n(counts.total)}
          line1={b('Conduct ledger', 'আচরণ খতিয়ান')}
          line2={b('Show all entries', 'সকল নথি দেখুন')}
          icon={ShieldCheck}
          tone="teal"
          active={typeFilter === 'All'}
          onClick={() => setTypeFilter('All')}
        />
        <StatCard
          neuronNumber={2}
          label={b('Positive Recognition', 'প্রশংসামূলক নথি')}
          value={n(counts.positive)}
          line1={b('Commendations', 'কৃতিত্ব ও প্রশংসা')}
          line2={b('Filter positive logs', 'প্রশংসামূলক নথি দেখুন')}
          icon={ShieldCheck}
          tone="gold"
          active={typeFilter === 'Positive'}
          onClick={() => setTypeFilter((prev) => (prev === 'Positive' ? 'All' : 'Positive'))}
        />
        <StatCard
          neuronNumber={3}
          label={b('Conduct Warnings', 'সতর্কতামূলক নথি')}
          value={n(counts.warning)}
          line1={b('Advisories issued', 'প্রদত্ত সতর্কতা')}
          line2={b('Filter warnings', 'সতর্কতা নথি দেখুন')}
          icon={ShieldCheck}
          tone="violet"
          active={typeFilter === 'Warning'}
          onClick={() => setTypeFilter((prev) => (prev === 'Warning' ? 'All' : 'Warning'))}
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
              placeholder={b('Search student, reporter, or notes...', 'শিক্ষার্থী, শিক্ষক বা বিবরণ খুঁজুন...')}
              aria-label={b('Search behavior logs', 'আচরণ নথি অনুসন্ধান')}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-base sm:text-[14px]"
            />
          </div>

          <select
            id="behavior-type-filter"
            aria-label={b('Filter incidents by type', 'ধরন অনুযায়ী নথি ছাঁকুন')}
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'All' | IncidentType)}
            className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full sm:w-auto rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
          >
            {(['All', 'Positive', 'Warning'] as const).map((type) => (
              <option key={type} value={type}>
                {type === 'All' ? b('All Records', 'সকল নথি') : localizeValue(type)}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            {b(
              `Showing ${filteredIncidents.length} of ${incidents.length} conduct entries`,
              `${n(incidents.length)}টি নথির মধ্যে ${n(filteredIncidents.length)}টি প্রদর্শিত`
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

      <Table
        data={filteredIncidents}
        columns={columns}
        getRowKey={(item) => item.id}
        emptyIcon={ShieldCheck}
        emptyTitle={b('No conduct records found', 'কোনো আচরণ নথি পাওয়া যায়নি')}
        emptyMessage={b(
          'Adjust the filter or log a positive recognition or warning.',
          'ছাঁকনি পরিবর্তন করুন অথবা নতুন প্রশংসা বা সতর্কতা নথিভুক্ত করুন।'
        )}
        emptyAction={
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
        mobileTitle={(item) => item.studentName}
        mobileBadge={(item) => (
          <span
            className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${TYPE_BADGE[item.type]}`}
          >
            {localizeValue(item.type)}
          </span>
        )}
      />

      <EntityFormModal<IncidentFormValues>
        open={formOpen}
        title={
          editingIncident
            ? b('Edit Conduct Record', 'আচরণ নথি সম্পাদনা')
            : b('Log Conduct Record', 'নতুন আচরণ নথি যোগ')
        }
        subtitle={b(
          'Positive student recognitions or behavioral warnings',
          'শিক্ষার্থীদের প্রশংসামূলক অর্জন অথবা শৃঙ্খলা সংক্রান্ত সতর্কতা'
        )}
        submitLabel={editingIncident ? b('Save Record', 'সংরক্ষণ করুন') : b('Log Record', 'নথি যোগ করুন')}
        fields={incidentFields}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingIncident(null);
        }}
        onSubmit={(values) => {
          if (editingIncident) {
            onUpdateIncident({
              ...editingIncident,
              date: values.date,
              studentName: values.studentName.trim(),
              type: values.type,
              reportedBy: values.reportedBy.trim(),
              description: values.description.trim(),
            });
          } else {
            onAddIncident({
              id: `inc-${Date.now()}`,
              date: values.date,
              studentName: values.studentName.trim(),
              type: values.type,
              reportedBy: values.reportedBy.trim(),
              description: values.description.trim(),
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingIncident !== null}
        entityType={b('Behavior Record', 'আচরণ নথি')}
        itemLabel={
          deletingIncident
            ? `${deletingIncident.studentName} (${formatDhakaDate(deletingIncident.date)})`
            : ''
        }
        onClose={() => setDeletingIncident(null)}
        onConfirm={() => {
          if (deletingIncident) {
            onDeleteIncident(deletingIncident.id, deletingIncident.studentName);
          }
        }}
      />
    </PageLayout>
  );
}
