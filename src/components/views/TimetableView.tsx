import { useMemo, useState } from 'react';
import { CalendarClock, Plus, RotateCcw, Search, Users } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { PageLayout } from '../../layouts/PageLayout';
import type { Department, TimetableSession } from '../../types/school';
import { Card } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { NeuralKpiGrid, StatCard } from '../StatCard';
import { Table } from '../Table';
import type { TableColumn } from '../Table';
import { TableRowActions } from '../TableActionButtons';

export interface TimetableViewProps {
  sessions: TimetableSession[];
  onAddSession: (session: TimetableSession) => void;
  onUpdateSession: (session: TimetableSession) => void;
  onDeleteSession: (id: string, subject: string) => void;
}

type TimetableFormValues = {
  period: string;
  day: string;
  time: string;
  subject: string;
  teacher: string;
  room: string;
  department: Department;
};

const EMPTY_FORM: TimetableFormValues = {
  period: 'Period 1',
  day: 'Sunday',
  time: '08:15 – 09:05',
  subject: '',
  teacher: '',
  room: '',
  department: 'STEM',
};

const DAYS = ['All', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];

const DEPT_BADGE: Record<Department, string> = {
  STEM: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 ring-1 ring-sky-500/30',
  Humanities: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-500/30',
  Arts: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  Athletics: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/30',
  Commerce: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 ring-1 ring-violet-500/30',
};

export function TimetableView({
  sessions,
  onAddSession,
  onUpdateSession,
  onDeleteSession,
}: TimetableViewProps) {
  const { b, n, localizeValue } = useLanguage();

  const [search, setSearch] = useState<string>('');
  const [dayFilter, setDayFilter] = useState<string>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingSession, setEditingSession] = useState<TimetableSession | null>(null);
  const [deletingSession, setDeletingSession] = useState<TimetableSession | null>(null);

  const timetableFields = useMemo<Array<FieldConfig<TimetableFormValues>>>(
    () => [
      {
        key: 'period',
        label: b('Period Label', 'পিরিয়ড'),
        type: 'text',
        placeholder: b('e.g. Period 1', 'যেমন: পিরিয়ড ১'),
      },
      {
        key: 'day',
        label: b('Day of Week', 'বার'),
        type: 'select',
        options: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
      },
      {
        key: 'time',
        label: b('Time Block', 'সময়সীমা'),
        type: 'text',
        placeholder: b('e.g. 09:15 – 10:05', 'যেমন: সকাল ৯:১৫ – ১০:০৫'),
      },
      {
        key: 'subject',
        label: b('Subject / Course', 'বিষয়'),
        type: 'text',
        placeholder: b('e.g. Physics First Paper', 'যেমন: পদার্থবিজ্ঞান প্রথম পত্র'),
      },
      {
        key: 'teacher',
        label: b('Instructor', 'শিক্ষক'),
        type: 'text',
        placeholder: b('e.g. Prof. Kamrul Islam', 'যেমন: অধ্যাপক কামরুল ইসলাম'),
      },
      {
        key: 'room',
        label: b('Room', 'কক্ষ'),
        type: 'text',
        placeholder: b('e.g. Room B-204', 'যেমন: কক্ষ খ-২০৪'),
      },
      {
        key: 'department',
        label: b('Department', 'বিভাগ'),
        type: 'select',
        options: ['STEM', 'Humanities', 'Commerce', 'Arts', 'Athletics'],
      },
    ],
    [b]
  );

  const metrics = useMemo(() => {
    const uniqueTeachers = new Set(sessions.map((s) => s.teacher)).size;
    const sundayCount = sessions.filter((s) => s.day === 'Sunday').length;
    return { total: sessions.length, uniqueTeachers, sundayCount };
  }, [sessions]);

  const hasFilters = search.trim().length > 0 || dayFilter !== 'All';
  const resetFilters = (): void => {
    setSearch('');
    setDayFilter('All');
  };

  const filteredSessions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sessions.filter((item) => {
      const matchesDay = dayFilter === 'All' || item.day === dayFilter;
      const matchesSearch =
        q.length === 0 ||
        item.subject.toLowerCase().includes(q) ||
        item.teacher.toLowerCase().includes(q) ||
        item.room.toLowerCase().includes(q) ||
        item.period.toLowerCase().includes(q);
      return matchesDay && matchesSearch;
    });
  }, [sessions, search, dayFilter]);

  const initialValues: TimetableFormValues = editingSession
    ? {
        period: editingSession.period,
        day: editingSession.day,
        time: editingSession.time,
        subject: editingSession.subject,
        teacher: editingSession.teacher,
        room: editingSession.room,
        department: editingSession.department,
      }
    : EMPTY_FORM;

  const columns: Array<TableColumn<TimetableSession>> = [
    {
      key: 'period',
      header: b('Period & Time', 'বার, পিরিয়ড ও সময়'),
      minWidth: '170px',
      sortable: true,
      sortValue: (session) => `${session.day} ${session.period}`,
      render: (session) => (
        <div>
          <p className="m-0 font-semibold text-[var(--text)]">
            {localizeValue(session.day)} · {localizeValue(session.period)}
          </p>
          <p className="m-0 font-mono text-[12px] text-[var(--accent-text)] tabular-nums">
            {localizeValue(session.time)}
          </p>
        </div>
      ),
    },
    {
      key: 'subject',
      header: b('Subject', 'বিষয়'),
      minWidth: '160px',
      sortable: true,
      sortValue: (session) => session.subject,
      render: (session) => (
        <span className="font-semibold text-[var(--text)] wrap-anywhere">
          {localizeValue(session.subject)}
        </span>
      ),
    },
    {
      key: 'teacher',
      header: b('Teacher', 'শিক্ষক'),
      sortable: true,
      sortValue: (session) => session.teacher,
      render: (session) => (
        <span className="text-[var(--text-muted)] wrap-anywhere">
          {localizeValue(session.teacher)}
        </span>
      ),
    },
    {
      key: 'room',
      header: b('Room', 'কক্ষ'),
      sortable: true,
      sortValue: (session) => session.room,
      render: (session) => (
        <span className="text-[var(--text-muted)]">{localizeValue(session.room)}</span>
      ),
    },
    {
      key: 'department',
      header: b('Department', 'বিভাগ'),
      align: 'right',
      sortable: true,
      sortValue: (session) => session.department,
      render: (session) => (
        <span
          className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${DEPT_BADGE[session.department]}`}
        >
          {localizeValue(session.department)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: b('Actions', 'কার্যক্রম'),
      align: 'right',
      render: (session) => (
        <TableRowActions
          compact
          entityLabel={localizeValue(session.subject)}
          onEdit={() => {
            setEditingSession(session);
            setFormOpen(true);
          }}
          onDelete={() => setDeletingSession(session)}
        />
      ),
    },
  ];

  return (
    <PageLayout>
      <PageHeader
        title={b('Master Timetable', 'প্রাতিষ্ঠানিক ক্লাস সময়সূচি')}
        subtitle={b(
          'Manage weekly instructional periods, classroom allocations, and instructor blocks',
          'সাপ্তাহিক ক্লাস পিরিয়ড, কক্ষ বরাদ্দ এবং শিক্ষকদের পাঠদান সূচি পরিচালনা করুন'
        )}
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingSession(null);
              setFormOpen(true);
            }}
            className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{b('Add Period', 'নতুন ক্লাস')}</span>
          </button>
        }
      />

      <NeuralKpiGrid totalNeurons={3}>
        <StatCard
          neuronNumber={1}
          label={b('Scheduled Blocks', 'নির্ধারিত ক্লাস')}
          value={metrics.total}
          line1={b('Weekly roster', 'সাপ্তাহিক সময়সূচি')}
          line2={b('Show all periods', 'সকল ক্লাস দেখুন')}
          icon={CalendarClock}
          tone="teal"
          active={dayFilter === 'All'}
          onClick={() => setDayFilter('All')}
        />
        <StatCard
          neuronNumber={2}
          label={b('Active Instructors', 'সক্রিয় শিক্ষক')}
          value={metrics.uniqueTeachers}
          line1={b('Faculty assigned', 'নিয়োজিত শিক্ষকবৃন্দ')}
          line2={b('Across period matrix', 'পিরিয়ড তালিকা অনুযায়ী')}
          icon={Users}
          tone="violet"
        />
        <StatCard
          neuronNumber={3}
          label={b('Sunday Blocks', 'রবিবারের ক্লাস')}
          value={metrics.sundayCount}
          line1={b('Opening week pulse', 'সপ্তাহের শুরুর দিন')}
          line2={b('Click to filter Sunday', 'রবিবার দেখতে ক্লিক করুন')}
          caption={b('Click to filter Sunday', 'রবিবার দেখুন')}
          icon={CalendarClock}
          tone="gold"
          active={dayFilter === 'Sunday'}
          onClick={() => setDayFilter((prev) => (prev === 'Sunday' ? 'All' : 'Sunday'))}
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
                'Search subject, teacher, period, or room...',
                'বিষয়, শিক্ষক, পিরিয়ড বা কক্ষ খুঁজুন...'
              )}
              aria-label={b('Search timetable sessions', 'সময়সূচি অনুসন্ধান')}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-base sm:text-[14px]"
            />
          </div>

          <select
            id="timetable-day-filter"
            aria-label={b('Filter timetable by weekday', 'বার অনুযায়ী সময়সূচি ছাঁকুন')}
            value={dayFilter}
            onChange={(e) => setDayFilter(e.target.value)}
            className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full sm:w-auto rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
          >
            {DAYS.map((day) => (
              <option key={day} value={day}>
                {day === 'All' ? b('All Weekdays', 'সকল কার্যদিবস') : localizeValue(day)}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            {b(
              `Showing ${filteredSessions.length} of ${sessions.length} periods`,
              `${n(sessions.length)}টির মধ্যে ${n(filteredSessions.length)}টি ক্লাস প্রদর্শিত`
            )}
          </span>
          {hasFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-[40px] items-center gap-1 font-medium text-[var(--accent-text)] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{b('Reset filters', 'ফিল্টার মুছুন')}</span>
            </button>
          ) : null}
        </div>
      </Card>

      <Table
        data={filteredSessions}
        columns={columns}
        getRowKey={(s) => s.id}
        emptyTitle={b('No timetable blocks found', 'কোনো ক্লাস পাওয়া যায়নি')}
        emptyMessage={b(
          'Adjust your weekday filter or schedule a new instructional block.',
          'বার ফিল্টার পরিবর্তন করুন অথবা নতুন একটি ক্লাস যুক্ত করুন।'
        )}
        emptyAction={
          hasFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[48px] sm:min-h-[38px] rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[13px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
            >
              {b('Reset Filters', 'ফিল্টার মুছুন')}
            </button>
          ) : undefined
        }
        mobileTitle={(s) => localizeValue(s.subject)}
        mobileBadge={(s) => (
          <span
            className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${DEPT_BADGE[s.department]}`}
          >
            {localizeValue(s.department)}
          </span>
        )}
      />

      <EntityFormModal<TimetableFormValues>
        open={formOpen}
        title={
          editingSession
            ? b('Edit Timetable Block', 'ক্লাস সময়সূচি সম্পাদনা')
            : b('Add Timetable Block', 'নতুন ক্লাস সময়সূচি')
        }
        subtitle={b(
          'Period schedule, instructor, and classroom assignment',
          'পিরিয়ড, সময়, শিক্ষক এবং কক্ষ নির্ধারণ করুন'
        )}
        submitLabel={editingSession ? b('Save Period', 'সংরক্ষণ করুন') : b('Add Period', 'যোগ করুন')}
        fields={timetableFields}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingSession(null);
        }}
        onSubmit={(values) => {
          if (editingSession) {
            onUpdateSession({
              ...editingSession,
              period: values.period.trim(),
              day: values.day,
              time: values.time.trim(),
              subject: values.subject.trim(),
              teacher: values.teacher.trim(),
              room: values.room.trim(),
              department: values.department,
            });
          } else {
            onAddSession({
              id: `tt-${Date.now()}`,
              period: values.period.trim(),
              day: values.day,
              time: values.time.trim(),
              subject: values.subject.trim(),
              teacher: values.teacher.trim(),
              room: values.room.trim(),
              department: values.department,
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingSession !== null}
        entityType={b('Timetable Period', 'ক্লাস সময়সূচি')}
        itemLabel={
          deletingSession
            ? `${localizeValue(deletingSession.period)} · ${localizeValue(deletingSession.subject)} (${localizeValue(deletingSession.day)})`
            : ''
        }
        onClose={() => setDeletingSession(null)}
        onConfirm={() => {
          if (deletingSession) {
            onDeleteSession(deletingSession.id, localizeValue(deletingSession.subject));
          }
        }}
      />
    </PageLayout>
  );
}
