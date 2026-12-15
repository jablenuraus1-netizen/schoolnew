import { useMemo, useState } from 'react';
import { Banknote, CalendarCheck, Plus, RotateCcw, Search, UserCheck } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { PageLayout } from '../../layouts/PageLayout';
import {
  getEntityPhoto,
  removeEntityPhoto,
  saveEntityPhoto,
} from '../../lib/mediaStorage';
import type {
  PrintDocumentPayload,
  SubstituteStatus,
  SubstituteTeacher,
} from '../../types/school';
import { Card } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityAvatar } from '../EntityAvatar';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { NeuralKpiGrid, StatCard } from '../StatCard';
import { Table } from '../Table';
import type { TableColumn } from '../Table';
import { TableRowActions } from '../TableActionButtons';

export interface SubstitutesViewProps {
  substitutes: SubstituteTeacher[];
  onAddSubstitute: (sub: SubstituteTeacher) => void;
  onUpdateSubstitute: (sub: SubstituteTeacher) => void;
  onDeleteSubstitute: (id: string, name: string) => void;
  onPrintDocument?: (payload: PrintDocumentPayload) => void;
}

type SubFormValues = {
  photo: string;
  name: string;
  phone: string;
  email: string;
  subjects: string[];
  dailyRate: number;
  credentials: string;
  status: SubstituteStatus;
  coveringFor: string;
  assignedRoom: string;
};

const EMPTY_FORM: SubFormValues = {
  photo: '',
  name: '',
  phone: '',
  email: '',
  subjects: [],
  dailyRate: 1500,
  credentials: '',
  status: 'Available',
  coveringFor: 'On Standby',
  assignedRoom: 'Unassigned',
};

const STATUS_BADGE: Record<SubstituteStatus, string> = {
  Available: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  Assigned: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 ring-1 ring-sky-500/30',
  'On Leave': 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/30',
};

export function SubstitutesView({
  substitutes,
  onAddSubstitute,
  onUpdateSubstitute,
  onDeleteSubstitute,
  onPrintDocument,
}: SubstitutesViewProps) {
  const { b, n, formatCurrency, localizeValue } = useLanguage();
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'All' | SubstituteStatus>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingSub, setEditingSub] = useState<SubstituteTeacher | null>(null);
  const [deletingSub, setDeletingSub] = useState<SubstituteTeacher | null>(null);

  const subFields = useMemo<Array<FieldConfig<SubFormValues>>>(
    () => [
      {
        key: 'photo',
        label: b('Substitute Portrait', 'বদলি শিক্ষকের ছবি'),
        type: 'photo',
        required: false,
        placeholder: b(
          'Photo appears on faculty rosters and temporary campus ID pass',
          'শিক্ষক তালিকা ও অস্থায়ী ক্যাম্পাস পরিচয়পত্রে ছবি প্রদর্শিত হবে'
        ),
      },
      {
        key: 'name',
        label: b('Full Name', 'পূর্ণ নাম'),
        type: 'text',
        placeholder: b('e.g. Rafiq Uddin', 'যেমন: রফিক উদ্দিন'),
      },
      {
        key: 'phone',
        label: b('Phone Number', 'মোবাইল নম্বর'),
        type: 'text',
        placeholder: '+880 1711-000312',
      },
      {
        key: 'email',
        label: b('Email Address', 'ইমেইল ঠিকানা'),
        type: 'text',
        placeholder: 'sub@gemrus.edu.bd',
      },
      {
        key: 'subjects',
        label: b('Certified Subjects (comma separated)', 'পাঠদানের বিষয়সমূহ (কমা দিয়ে পৃথক করুন)'),
        type: 'array',
        placeholder: b('Higher Mathematics, Physics', 'উচ্চতর গণিত, পদার্থবিজ্ঞান'),
      },
      {
        key: 'dailyRate',
        label: b('Daily Coverage Rate (BDT ৳)', 'দৈনিক সম্মানী (টাকা ৳)'),
        type: 'number',
        min: 500,
        max: 20000,
      },
      {
        key: 'credentials',
        label: b('License / Credentials', 'শিক্ষাগত যোগ্যতা ও সনদ'),
        type: 'text',
        placeholder: b(
          'M.Sc. Applied Math · Dhaka University',
          'এম.এসসি (ফলিত গণিত) · ঢাকা বিশ্ববিদ্যালয়'
        ),
      },
      {
        key: 'status',
        label: b('Availability Status', 'উপস্থিতি অবস্থা'),
        type: 'select',
        options: ['Available', 'Assigned', 'On Leave'],
      },
      {
        key: 'coveringFor',
        label: b('Covering For', 'যাঁর পরিবর্তে ক্লাস নিচ্ছেন'),
        type: 'text',
        placeholder: b('Faculty member name or On Standby', 'শিক্ষকের নাম বা প্রস্তুত অবস্থায়'),
      },
      {
        key: 'assignedRoom',
        label: b('Assigned Room', 'নির্ধারিত কক্ষ'),
        type: 'text',
        placeholder: b('Room B-204 or Unassigned', 'কক্ষ বি-২০৪ বা অনির্ধারিত'),
      },
    ],
    [b]
  );

  const metrics = useMemo(() => {
    const availableCount = substitutes.filter((s) => s.status === 'Available').length;
    const assignedCount = substitutes.filter((s) => s.status === 'Assigned').length;
    const avgRate =
      substitutes.length > 0
        ? Math.round(substitutes.reduce((sum, s) => sum + s.dailyRate, 0) / substitutes.length)
        : 0;
    return { availableCount, assignedCount, avgRate };
  }, [substitutes]);

  const hasFilters = search.trim().length > 0 || statusFilter !== 'All';
  const resetFilters = (): void => {
    setSearch('');
    setStatusFilter('All');
  };

  const filteredSubs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return substitutes.filter((sub) => {
      const matchesStatus = statusFilter === 'All' || sub.status === statusFilter;
      const matchesSearch =
        q.length === 0 ||
        sub.name.toLowerCase().includes(q) ||
        sub.credentials.toLowerCase().includes(q) ||
        sub.coveringFor.toLowerCase().includes(q) ||
        sub.subjects.some((subj) => subj.toLowerCase().includes(q));
      return matchesStatus && matchesSearch;
    });
  }, [substitutes, search, statusFilter]);

  const initialValues: SubFormValues = editingSub
    ? {
        photo: getEntityPhoto(editingSub.id) ?? '',
        name: editingSub.name,
        phone: editingSub.phone,
        email: editingSub.email,
        subjects: editingSub.subjects,
        dailyRate: editingSub.dailyRate,
        credentials: editingSub.credentials,
        status: editingSub.status,
        coveringFor: editingSub.coveringFor,
        assignedRoom: editingSub.assignedRoom,
      }
    : EMPTY_FORM;

  const printSubId = (sub: SubstituteTeacher): void => {
    onPrintDocument?.({
      kind: 'id-card',
      roleLabel: 'Substitute',
      entityId: sub.id,
      personName: sub.name,
      codeOrId: sub.id.toUpperCase(),
      departmentOrGrade: `Substitute · ${sub.subjects[0] ?? 'General'}`,
      subtitle: sub.credentials,
      validThru: 'Jun 2027',
      secondaryLine: `${sub.phone} · ${sub.email}`,
      tertiaryLine:
        sub.status === 'Assigned'
          ? `Covering for ${sub.coveringFor} (${sub.assignedRoom})`
          : 'Cleared for immediate campus dispatch',
    });
  };

  const columns: Array<TableColumn<SubstituteTeacher>> = [
    {
      key: 'educator',
      header: b('Substitute Educator', 'বদলি শিক্ষক'),
      minWidth: '220px',
      sortable: true,
      sortValue: (sub) => sub.name,
      render: (sub) => (
        <div className="flex items-center gap-3">
          <EntityAvatar entityId={sub.id} name={sub.name} size="sm" tone="secondary" />
          <div className="min-w-0">
            <p className="m-0 font-semibold text-[var(--text)] wrap-anywhere">{sub.name}</p>
            <p className="m-0 text-[12px] text-[var(--text-muted)] wrap-anywhere">
              {localizeValue(sub.credentials)} · {n(sub.phone)}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'subjects',
      header: b('Subjects', 'বিষয়সমূহ'),
      minWidth: '180px',
      wrap: true,
      render: (sub) => (
        <div>
          <p className="m-0 text-[12px] font-medium text-[var(--text)] wrap-anywhere">
            {sub.subjects.map((subj) => localizeValue(subj)).join(' · ')}
          </p>
          <p className="m-0 text-[12px] text-[var(--text-muted)] wrap-anywhere">{sub.email}</p>
        </div>
      ),
    },
    {
      key: 'coverage',
      header: b('Coverage & Room', 'দায়িত্ব ও কক্ষ'),
      sortable: true,
      sortValue: (sub) => sub.coveringFor,
      render: (sub) => (
        <div>
          <p className="m-0 text-[14px] font-medium text-[var(--text)]">
            {localizeValue(sub.coveringFor)}
          </p>
          <p className="m-0 text-[12px] text-[var(--text-muted)]">
            {localizeValue(sub.assignedRoom)}
          </p>
        </div>
      ),
    },
    {
      key: 'rate',
      header: b('Daily Rate', 'দৈনিক সম্মানী'),
      align: 'right',
      sortable: true,
      sortValue: (sub) => sub.dailyRate,
      render: (sub) => (
        <span className="font-mono font-semibold text-[var(--text)] tabular-nums">
          {formatCurrency(sub.dailyRate)}
          {b('/day', '/দিন')}
        </span>
      ),
    },
    {
      key: 'status',
      header: b('Status', 'অবস্থা'),
      align: 'right',
      sortable: true,
      sortValue: (sub) => sub.status,
      render: (sub) => (
        <span
          className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[sub.status]}`}
        >
          {localizeValue(sub.status)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: b('Actions', 'কার্যক্রম'),
      align: 'right',
      render: (sub) => (
        <TableRowActions
          entityLabel={sub.name}
          onPrint={onPrintDocument ? () => printSubId(sub) : undefined}
          printKind="id"
          printLabel={b('ID', 'আইডি')}
          onEdit={() => {
            setEditingSub(sub);
            setFormOpen(true);
          }}
          onDelete={() => setDeletingSub(sub)}
        />
      ),
    },
  ];

  return (
    <PageLayout>
      <PageHeader
        title={b('Substitute Educators Pool', 'বদলি শিক্ষকমণ্ডলী')}
        subtitle={b(
          'Track on-call educators, subject certifications, room dispatch assignments, and temporary campus ID passes',
          'তাৎক্ষণিক পাঠদানের জন্য প্রস্তুত শিক্ষক, বিষয়ভিত্তিক যোগ্যতা, কক্ষ বণ্টন এবং অস্থায়ী পরিচয়পত্র পরিচালনা করুন'
        )}
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingSub(null);
              setFormOpen(true);
            }}
            className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{b('Add Substitute', 'বদলি শিক্ষক যোগ')}</span>
          </button>
        }
      />

      <NeuralKpiGrid totalNeurons={3}>
        <StatCard
          neuronNumber={1}
          label={b('Ready for Dispatch', 'পাঠদানের জন্য প্রস্তুত')}
          value={n(metrics.availableCount)}
          line1={b('Standby roster', 'প্রস্তুত তালিকা')}
          line2={b('Filter available', 'উপলব্ধ শিক্ষক দেখুন')}
          icon={UserCheck}
          tone="teal"
          active={statusFilter === 'Available'}
          onClick={() => setStatusFilter((prev) => (prev === 'Available' ? 'All' : 'Available'))}
        />
        <StatCard
          neuronNumber={2}
          label={b('Active Assignments', 'চলমান দায়িত্ব')}
          value={n(metrics.assignedCount)}
          line1={b('Covering rooms', 'শ্রেণিকক্ষ পরিচালনা')}
          line2={b('Filter assigned', 'নিয়োজিত শিক্ষক দেখুন')}
          icon={CalendarCheck}
          tone="violet"
          active={statusFilter === 'Assigned'}
          onClick={() => setStatusFilter((prev) => (prev === 'Assigned' ? 'All' : 'Assigned'))}
        />
        <StatCard
          neuronNumber={3}
          label={b('Mean Daily Stipend', 'গড় দৈনিক সম্মানী')}
          value={`${formatCurrency(metrics.avgRate)}${b('/day', '/দিন')}`}
          line1={b('Compensation tier', 'সম্মানী হার')}
          line2={b('Show all substitutes', 'সকল বদলি শিক্ষক দেখুন')}
          icon={Banknote}
          tone="gold"
          active={statusFilter === 'All'}
          onClick={() => setStatusFilter('All')}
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
                'Search substitute, subject, credential, or room...',
                'বদলি শিক্ষক, বিষয়, যোগ্যতা বা কক্ষ খুঁজুন...'
              )}
              aria-label={b('Search substitute teachers', 'বদলি শিক্ষক অনুসন্ধান')}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-base sm:text-[14px]"
            />
          </div>

          <select
            id="sub-status-select"
            aria-label={b('Filter substitute status', 'অবস্থা অনুযায়ী বদলি শিক্ষক ছাঁকুন')}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | SubstituteStatus)}
            className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full sm:w-auto rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
          >
            <option value="All">{b('All Statuses', 'সকল অবস্থা')}</option>
            <option value="Available">{localizeValue('Available')}</option>
            <option value="Assigned">{localizeValue('Assigned')}</option>
            <option value="On Leave">{localizeValue('On Leave')}</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            {b(
              `Showing ${filteredSubs.length} of ${substitutes.length} substitutes`,
              `${n(substitutes.length)} জনের মধ্যে ${n(filteredSubs.length)} জন বদলি শিক্ষক প্রদর্শিত`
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
        data={filteredSubs}
        columns={columns}
        getRowKey={(sub) => sub.id}
        emptyTitle={b('No substitute teachers match filter', 'কোনো বদলি শিক্ষক পাওয়া যায়নি')}
        emptyMessage={b(
          'Change the availability dropdown or add an on-call educator.',
          'অবস্থা ছাঁকনি পরিবর্তন করুন অথবা নতুন বদলি শিক্ষক যোগ করুন।'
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
        mobileTitle={(sub) => sub.name}
        mobileBadge={(sub) => (
          <span
            className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[sub.status]}`}
          >
            {localizeValue(sub.status)}
          </span>
        )}
      />

      <EntityFormModal<SubFormValues>
        open={formOpen}
        title={
          editingSub
            ? b('Edit Substitute Educator', 'বদলি শিক্ষকের তথ্য সম্পাদনা')
            : b('Add Substitute Teacher', 'নতুন বদলি শিক্ষক যোগ')
        }
        subtitle={b(
          'Manage substitute coverage, certified subjects, and daily stipend',
          'পাঠদানের দায়িত্ব, বিষয়ভিত্তিক দক্ষতা ও দৈনিক সম্মানী নির্ধারণ করুন'
        )}
        submitLabel={editingSub ? b('Save Substitute', 'সংরক্ষণ করুন') : b('Add Substitute', 'যোগ করুন')}
        fields={subFields}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingSub(null);
        }}
        onSubmit={(values) => {
          const subjects = values.subjects.length > 0 ? values.subjects : ['General Science'];
          const nextId = editingSub ? editingSub.id : `sub-${Date.now()}`;
          if (values.photo) saveEntityPhoto(nextId, values.photo);
          else removeEntityPhoto(nextId);

          if (editingSub) {
            onUpdateSubstitute({
              ...editingSub,
              name: values.name.trim(),
              phone: values.phone.trim(),
              email: values.email.trim(),
              subjects,
              dailyRate: values.dailyRate,
              credentials: values.credentials.trim(),
              status: values.status,
              coveringFor: values.coveringFor.trim() || 'On Standby',
              assignedRoom: values.assignedRoom.trim() || 'Unassigned',
            });
          } else {
            onAddSubstitute({
              id: nextId,
              name: values.name.trim(),
              phone: values.phone.trim(),
              email: values.email.trim(),
              subjects,
              dailyRate: values.dailyRate,
              credentials: values.credentials.trim(),
              status: values.status,
              coveringFor: values.coveringFor.trim() || 'On Standby',
              assignedRoom: values.assignedRoom.trim() || 'Unassigned',
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingSub !== null}
        entityType={b('Substitute Teacher', 'বদলি শিক্ষক')}
        itemLabel={deletingSub ? deletingSub.name : ''}
        onClose={() => setDeletingSub(null)}
        onConfirm={() => {
          if (deletingSub) {
            removeEntityPhoto(deletingSub.id);
            onDeleteSubstitute(deletingSub.id, deletingSub.name);
          }
        }}
      />
    </PageLayout>
  );
}
