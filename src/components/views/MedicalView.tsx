import { useMemo, useState } from 'react';
import { HeartPulse, Plus, RotateCcw, Search } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { PageLayout } from '../../layouts/PageLayout';
import type { MedicalRecord, MedicalSeverity } from '../../types/school';
import { Card } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { NeuralKpiGrid, StatCard } from '../StatCard';
import { Table } from '../Table';
import type { TableColumn } from '../Table';
import { TableRowActions } from '../TableActionButtons';

export interface MedicalViewProps {
  records: MedicalRecord[];
  onAddRecord: (record: MedicalRecord) => void;
  onUpdateRecord: (record: MedicalRecord) => void;
  onDeleteRecord: (id: string, studentName: string) => void;
}

type MedicalFormValues = {
  studentName: string;
  condition: string;
  severity: MedicalSeverity;
  emergencyContact: string;
  notes: string;
};

const EMPTY_FORM: MedicalFormValues = {
  studentName: '',
  condition: '',
  severity: 'Low',
  emergencyContact: '',
  notes: '',
};

const SEVERITY_BADGE: Record<MedicalSeverity, string> = {
  Low: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  Medium: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/30',
  High: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-500/30',
};

export function MedicalView({
  records,
  onAddRecord,
  onUpdateRecord,
  onDeleteRecord,
}: MedicalViewProps) {
  const { b, n, localizeValue } = useLanguage();
  const [search, setSearch] = useState<string>('');
  const [severityFilter, setSeverityFilter] = useState<'All' | MedicalSeverity>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingRecord, setEditingRecord] = useState<MedicalRecord | null>(null);
  const [deletingRecord, setDeletingRecord] = useState<MedicalRecord | null>(null);

  const medicalFields = useMemo<Array<FieldConfig<MedicalFormValues>>>(
    () => [
      {
        key: 'studentName',
        label: b('Student Name', 'শিক্ষার্থীর নাম'),
        type: 'text',
        placeholder: b('e.g. Tanvir Ahmed', 'যেমন: তানভীর আহমেদ'),
      },
      {
        key: 'condition',
        label: b('Medical Condition / Allergy', 'স্বাস্থ্যগত অবস্থা / অ্যালার্জি'),
        type: 'text',
        placeholder: b('e.g. Asthma Inhaler Required', 'যেমন: হাঁপানির ইনহেলার প্রয়োজন'),
      },
      {
        key: 'severity',
        label: b('Alert Severity', 'সতর্কতার মাত্রা'),
        type: 'select',
        options: ['Low', 'Medium', 'High'],
      },
      {
        key: 'emergencyContact',
        label: b('Emergency Contact', 'জরুরি যোগাযোগ নম্বর'),
        type: 'text',
        placeholder: '+880 1712-345678',
      },
      {
        key: 'notes',
        label: b('Care Protocol & Notes', 'চিকিৎসা নির্দেশিকা ও মন্তব্য'),
        type: 'textarea',
        placeholder: b(
          'Medication location, action plan, and nurse instructions...',
          'ওষুধের অবস্থান, প্রাথমিক চিকিৎসা ও নার্সের নির্দেশনা লিখুন...'
        ),
      },
    ],
    [b]
  );

  const counts = useMemo(() => {
    const high = records.filter((r) => r.severity === 'High').length;
    const medium = records.filter((r) => r.severity === 'Medium').length;
    return { total: records.length, high, medium };
  }, [records]);

  const hasFilters = search.trim().length > 0 || severityFilter !== 'All';
  const resetFilters = (): void => {
    setSearch('');
    setSeverityFilter('All');
  };

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((rec) => {
      const matchesSeverity = severityFilter === 'All' || rec.severity === severityFilter;
      const matchesSearch =
        q.length === 0 ||
        rec.studentName.toLowerCase().includes(q) ||
        rec.condition.toLowerCase().includes(q) ||
        rec.notes.toLowerCase().includes(q);
      return matchesSeverity && matchesSearch;
    });
  }, [records, search, severityFilter]);

  const initialValues: MedicalFormValues = editingRecord
    ? {
        studentName: editingRecord.studentName,
        condition: editingRecord.condition,
        severity: editingRecord.severity,
        emergencyContact: editingRecord.emergencyContact,
        notes: editingRecord.notes,
      }
    : EMPTY_FORM;

  const columns: Array<TableColumn<MedicalRecord>> = [
    {
      key: 'student',
      header: b('Student & Condition', 'শিক্ষার্থী ও স্বাস্থ্য অবস্থা'),
      minWidth: '180px',
      sortable: true,
      sortValue: (rec) => rec.studentName,
      render: (rec) => (
        <div>
          <p className="m-0 font-semibold text-[var(--text)] wrap-anywhere">{rec.studentName}</p>
          <p className="m-0 text-[12px] font-medium text-[var(--accent-text)] wrap-anywhere">
            {localizeValue(rec.condition)}
          </p>
        </div>
      ),
    },
    {
      key: 'notes',
      header: b('Protocol & Notes', 'নির্দেশিকা ও মন্তব্য'),
      minWidth: '220px',
      wrap: true,
      render: (rec) => (
        <span className="text-[var(--text-muted)] wrap-anywhere">{localizeValue(rec.notes)}</span>
      ),
    },
    {
      key: 'emergencyContact',
      header: b('Emergency Contact', 'জরুরি যোগাযোগ'),
      minWidth: '170px',
      wrap: true,
      render: (rec) => (
        <span className="font-mono text-[12px] text-[var(--text-muted)] wrap-anywhere">
          {n(rec.emergencyContact)}
        </span>
      ),
    },
    {
      key: 'severity',
      header: b('Severity', 'মাত্রা'),
      align: 'right',
      sortable: true,
      sortValue: (rec) => rec.severity,
      render: (rec) => (
        <span
          className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${SEVERITY_BADGE[rec.severity]}`}
        >
          {localizeValue(rec.severity)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: b('Actions', 'কার্যক্রম'),
      align: 'right',
      render: (rec) => (
        <TableRowActions
          compact
          entityLabel={rec.studentName}
          onEdit={() => {
            setEditingRecord(rec);
            setFormOpen(true);
          }}
          onDelete={() => setDeletingRecord(rec)}
        />
      ),
    },
  ];

  return (
    <PageLayout>
      <PageHeader
        title={b('Health & Medical Clinic', 'স্বাস্থ্য ও চিকিৎসা কেন্দ্র')}
        subtitle={b(
          'Maintain student allergy alerts, emergency contacts, and nurse care protocols',
          'শিক্ষার্থীদের স্বাস্থ্য সতর্কতা, অ্যালার্জি, জরুরি যোগাযোগ ও প্রাথমিক চিকিৎসা নির্দেশিকা সংরক্ষণ করুন'
        )}
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingRecord(null);
              setFormOpen(true);
            }}
            className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{b('Add Medical Record', 'নতুন স্বাস্থ্য নথি')}</span>
          </button>
        }
      />

      <NeuralKpiGrid totalNeurons={3}>
        <StatCard
          neuronNumber={1}
          label={b('Active Health Files', 'সক্রিয় স্বাস্থ্য নথি')}
          value={n(counts.total)}
          line1={b('Campus health log', 'ক্যাম্পাস চিকিৎসা নথি')}
          line2={b('Show all files', 'সকল নথি দেখুন')}
          icon={HeartPulse}
          tone="teal"
          active={severityFilter === 'All'}
          onClick={() => setSeverityFilter('All')}
        />
        <StatCard
          neuronNumber={2}
          label={b('High Priority Alerts', 'উচ্চ ঝুঁকিপূর্ণ সতর্কতা')}
          value={n(counts.high)}
          line1={b('Critical allergy watch', 'বিশেষ পর্যবেক্ষণ')}
          line2={b('Filter high priority', 'উচ্চ ঝুঁকি দেখুন')}
          icon={HeartPulse}
          tone="violet"
          active={severityFilter === 'High'}
          onClick={() => setSeverityFilter((prev) => (prev === 'High' ? 'All' : 'High'))}
        />
        <StatCard
          neuronNumber={3}
          label={b('Medium Priority', 'মাঝারি সতর্কতা')}
          value={n(counts.medium)}
          line1={b('Monitored care', 'নিয়মিত পর্যবেক্ষণ')}
          line2={b('Filter medium priority', 'মাঝারি মাত্রা দেখুন')}
          icon={HeartPulse}
          tone="gold"
          active={severityFilter === 'Medium'}
          onClick={() => setSeverityFilter((prev) => (prev === 'Medium' ? 'All' : 'Medium'))}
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
              placeholder={b('Search student, condition, or medical notes...', 'শিক্ষার্থী, রোগ বা চিকিৎসা নোট খুঁজুন...')}
              aria-label={b('Search medical records', 'স্বাস্থ্য নথি অনুসন্ধান')}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-base sm:text-[14px]"
            />
          </div>

          <select
            id="medical-severity-filter"
            aria-label={b('Filter medical records by severity', 'মাত্রা অনুযায়ী স্বাস্থ্য নথি ছাঁকুন')}
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value as 'All' | MedicalSeverity)}
            className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full sm:w-auto rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
          >
            {(['All', 'Low', 'Medium', 'High'] as const).map((sev) => (
              <option key={sev} value={sev}>
                {sev === 'All'
                  ? b('All Severities', 'সকল মাত্রা')
                  : `${localizeValue(sev)} ${b('Priority', 'মাত্রা')}`}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            {b(
              `Showing ${filteredRecords.length} of ${records.length} health records`,
              `${n(records.length)}টি নথির মধ্যে ${n(filteredRecords.length)}টি প্রদর্শিত`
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
        data={filteredRecords}
        columns={columns}
        getRowKey={(rec) => rec.id}
        emptyIcon={HeartPulse}
        emptyTitle={b('No medical records found', 'কোনো স্বাস্থ্য নথি পাওয়া যায়নি')}
        emptyMessage={b(
          'Adjust the severity filter or add a new student health alert.',
          'ছাঁকনি পরিবর্তন করুন অথবা নতুন শিক্ষার্থীর স্বাস্থ্য নথি যোগ করুন।'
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
        mobileTitle={(rec) => rec.studentName}
        mobileBadge={(rec) => (
          <span
            className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${SEVERITY_BADGE[rec.severity]}`}
          >
            {localizeValue(rec.severity)}
          </span>
        )}
      />

      <EntityFormModal<MedicalFormValues>
        open={formOpen}
        title={
          editingRecord
            ? b('Edit Medical Record', 'স্বাস্থ্য নথি সম্পাদনা')
            : b('Add Medical Record', 'নতুন স্বাস্থ্য নথি যোগ')
        }
        subtitle={b(
          'Student health alert, emergency contact, and care instructions',
          'শিক্ষার্থীর স্বাস্থ্য সতর্কতা, জরুরি যোগাযোগ ও চিকিৎসা নির্দেশিকা'
        )}
        submitLabel={editingRecord ? b('Save Record', 'সংরক্ষণ করুন') : b('Add Record', 'নথি যোগ করুন')}
        fields={medicalFields}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingRecord(null);
        }}
        onSubmit={(values) => {
          if (editingRecord) {
            onUpdateRecord({
              ...editingRecord,
              studentName: values.studentName.trim(),
              condition: values.condition.trim(),
              severity: values.severity,
              emergencyContact: values.emergencyContact.trim(),
              notes: values.notes.trim(),
            });
          } else {
            onAddRecord({
              id: `med-${Date.now()}`,
              studentName: values.studentName.trim(),
              condition: values.condition.trim(),
              severity: values.severity,
              emergencyContact: values.emergencyContact.trim(),
              notes: values.notes.trim(),
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingRecord !== null}
        entityType={b('Medical Record', 'স্বাস্থ্য নথি')}
        itemLabel={
          deletingRecord
            ? `${deletingRecord.studentName} · ${localizeValue(deletingRecord.condition)}`
            : ''
        }
        onClose={() => setDeletingRecord(null)}
        onConfirm={() => {
          if (deletingRecord) {
            onDeleteRecord(deletingRecord.id, deletingRecord.studentName);
          }
        }}
      />
    </PageLayout>
  );
}
