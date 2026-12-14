import { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { PageLayout } from '../../layouts/PageLayout';
import type { Department, TimetableSession } from '../../types/school';
import { Card } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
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

const TIMETABLE_FIELDS: Array<FieldConfig<TimetableFormValues>> = [
  { key: 'period', label: 'Period Label', type: 'text', placeholder: 'e.g. Period 6' },
  {
    key: 'day',
    label: 'Day of Week',
    type: 'select',
    options: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  },
  { key: 'time', label: 'Time Block', type: 'text', placeholder: 'e.g. 11:35 – 12:30' },
  { key: 'subject', label: 'Subject / Course', type: 'text', placeholder: 'e.g. AP Chemistry' },
  { key: 'teacher', label: 'Instructor', type: 'text', placeholder: 'e.g. Marcus Vance' },
  { key: 'room', label: 'Room', type: 'text', placeholder: 'e.g. Lab S-112' },
  {
    key: 'department',
    label: 'Department',
    type: 'select',
    options: ['STEM', 'Humanities', 'Arts', 'Athletics'],
  },
];

const EMPTY_FORM: TimetableFormValues = {
  period: 'Period 1',
  day: 'Monday',
  time: '08:15 – 09:10',
  subject: '',
  teacher: '',
  room: '',
  department: 'STEM',
};

const DAYS = ['All', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const DEPT_BADGE: Record<Department, string> = {
  STEM: 'bg-sky-500/15 text-sky-600 dark:text-sky-300 ring-1 ring-sky-500/30',
  Humanities: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 ring-1 ring-indigo-500/30',
  Arts: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  Athletics: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 ring-1 ring-amber-500/30',
};

export function TimetableView({
  sessions,
  onAddSession,
  onUpdateSession,
  onDeleteSession,
}: TimetableViewProps) {
  const [search, setSearch] = useState<string>('');
  const [dayFilter, setDayFilter] = useState<string>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingSession, setEditingSession] = useState<TimetableSession | null>(null);
  const [deletingSession, setDeletingSession] = useState<TimetableSession | null>(null);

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
      header: 'Period & Time',
      minWidth: '170px',
      render: (session) => (
        <div>
          <p className="m-0 font-semibold text-[var(--text)]">
            {session.day} · {session.period}
          </p>
          <p className="m-0 font-mono text-[12px] text-[var(--accent)] tabular-nums">
            {session.time}
          </p>
        </div>
      ),
    },
    {
      key: 'subject',
      header: 'Subject',
      minWidth: '160px',
      render: (session) => <span className="font-semibold text-[var(--text)] wrap-anywhere">{session.subject}</span>,
    },
    {
      key: 'teacher',
      header: 'Teacher',
      render: (session) => <span className="text-[var(--text-muted)] wrap-anywhere">{session.teacher}</span>,
    },
    {
      key: 'room',
      header: 'Room',
      render: (session) => <span className="text-[var(--text-muted)]">{session.room}</span>,
    },
    {
      key: 'department',
      header: 'Department',
      align: 'right',
      render: (session) => (
        <span
          className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${DEPT_BADGE[session.department]}`}
        >
          {session.department}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (session) => (
        <TableRowActions
          compact
          entityLabel={session.subject}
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
        title="Master Timetable"
        subtitle="Manage weekly instructional periods, classroom allocations, and instructor blocks"
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingSession(null);
              setFormOpen(true);
            }}
            className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-white hover:opacity-95"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Period</span>
          </button>
        }
      />

      <Card>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search subject, teacher, period, or room..."
              aria-label="Search timetable sessions"
              className="theme-input h-10 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-[14px]"
            />
          </div>

          <select
            id="timetable-day-filter"
            aria-label="Filter timetable by weekday"
            value={dayFilter}
            onChange={(e) => setDayFilter(e.target.value)}
            className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
          >
            {DAYS.map((day) => (
              <option key={day} value={day}>
                {day === 'All' ? 'All Weekdays' : day}
              </option>
            ))}
          </select>
        </div>
      </Card>

      <Table
        data={filteredSessions}
        columns={columns}
        getRowKey={(s) => s.id}
        emptyTitle="No timetable blocks found"
        emptyMessage="Adjust your weekday filter or schedule a new instructional block."
        mobileTitle={(s) => s.subject}
        mobileBadge={(s) => (
          <span
            className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${DEPT_BADGE[s.department]}`}
          >
            {s.department}
          </span>
        )}
      />

      <EntityFormModal<TimetableFormValues>
        open={formOpen}
        title={editingSession ? 'Edit Timetable Block' : 'Add Timetable Block'}
        subtitle="Period schedule, instructor, and classroom assignment"
        submitLabel={editingSession ? 'Save Period' : 'Add Period'}
        fields={TIMETABLE_FIELDS}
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
        entityType="Timetable Period"
        itemLabel={
          deletingSession
            ? `${deletingSession.period} · ${deletingSession.subject} (${deletingSession.day})`
            : ''
        }
        onClose={() => setDeletingSession(null)}
        onConfirm={() => {
          if (deletingSession) {
            onDeleteSession(deletingSession.id, deletingSession.subject);
          }
        }}
      />
    </PageLayout>
  );
}
