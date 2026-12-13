import { useMemo, useState } from 'react';
import { Clock, Plus, Search } from 'lucide-react';
import type { Department, TimetableSession } from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';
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
  STEM: 'bg-[rgba(var(--theme-primary-rgb),0.14)] text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)]',
  Humanities: 'bg-[rgba(var(--theme-secondary-rgb),0.14)] text-[var(--theme-secondary-text)] ring-1 ring-[rgba(var(--theme-secondary-rgb),0.32)]',
  Arts: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-400/30',
  Athletics: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-400/30',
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
              placeholder="Search subject, teacher, period, or room..."
              aria-label="Search timetable sessions"
              className="h-11 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] pl-10 pr-4 text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-text-subtle)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <label htmlFor="timetable-day-filter" className="sr-only">
                Filter timetable by weekday
              </label>
              <select
                id="timetable-day-filter"
                value={dayFilter}
                onChange={(e) => setDayFilter(e.target.value)}
                className="h-11 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3.5 text-sm text-[var(--theme-text-muted)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
              >
                {DAYS.map((day) => (
                  <option key={day} value={day}>
                    {day === 'All' ? 'All Weekdays' : day}
                  </option>
                ))}
              </select>
            </div>

            <NeuronButton
              variant="cyan"
              size="sm"
              onClick={() => {
                setEditingSession(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add Period</span>
            </NeuronButton>
          </div>
        </div>
      </section>

      <div className="hidden md:block overflow-x-auto rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)]">
        <table className="w-full table-auto text-left text-sm text-[var(--theme-text-muted)]">
          <thead className="border-b border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-[11px] uppercase tracking-wider text-[var(--theme-text-subtle)]">
            <tr>
              <th scope="col" className="px-4 py-3.5">Period &amp; Time</th>
              <th scope="col" className="px-4 py-3.5">Subject</th>
              <th scope="col" className="px-4 py-3.5">Teacher</th>
              <th scope="col" className="px-4 py-3.5">Room</th>
              <th scope="col" className="px-4 py-3.5 text-right">Department</th>
              <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredSessions.map((session, index) => (
              <tr
                key={session.id}
                style={{ animationDelay: `${index * 25}ms` }}
                className="border-b border-[var(--theme-border)] last:border-b-0 transition-colors duration-200 hover:bg-[var(--theme-surface-hover)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none"
              >
                <td className="px-4 py-3 whitespace-nowrap">
                  <p className="font-medium text-[var(--theme-text)]">
                    {session.day} · {session.period}
                  </p>
                  <p className="font-mono text-xs text-[var(--theme-primary-text)] tabular-nums">
                    {session.time}
                  </p>
                </td>
                <td className="px-4 py-3 font-medium text-[var(--theme-text)]">{session.subject}</td>
                <td className="px-4 py-3 text-[var(--theme-text-muted)]">{session.teacher}</td>
                <td className="px-4 py-3 text-[var(--theme-text-muted)]">{session.room}</td>
                <td className="px-4 py-3 text-right">
                  <span
                    className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ${DEPT_BADGE[session.department]}`}
                  >
                    {session.department}
                  </span>
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <TableRowActions
                    compact
                    entityLabel={session.subject}
                    onEdit={() => {
                      setEditingSession(session);
                      setFormOpen(true);
                    }}
                    onDelete={() => setDeletingSession(session)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 md:hidden">
        {filteredSessions.map((session, index) => (
          <article
            key={session.id}
            style={{ animationDelay: `${index * 25}ms` }}
            className="flex flex-col gap-2.5 rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs text-[var(--theme-text-subtle)]">
                  {session.day} · {session.period}
                </p>
                <h3 className="mt-0.5 truncate font-display text-sm font-semibold text-[var(--theme-text)]">
                  {session.subject}
                </h3>
                <p className="mt-0.5 text-xs text-[var(--theme-text-muted)]">
                  {session.teacher} · {session.room}
                </p>
              </div>
              <span
                className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${DEPT_BADGE[session.department]}`}
              >
                {session.department}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-[var(--theme-border)] pt-3">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[var(--theme-primary-text)] tabular-nums">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{session.time}</span>
              </span>
              <TableRowActions
                entityLabel={session.subject}
                onEdit={() => {
                  setEditingSession(session);
                  setFormOpen(true);
                }}
                onDelete={() => setDeletingSession(session)}
              />
            </div>
          </article>
        ))}
      </div>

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
    </div>
  );
}
