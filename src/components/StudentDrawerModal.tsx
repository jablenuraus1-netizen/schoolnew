import { useEffect } from 'react';
import { Mail, Phone, UserCheck, X } from 'lucide-react';
import type { Student, StudentStatus } from '../types/school';

export interface StudentDrawerModalProps {
  student: Student | null;
  onClose: () => void;
}

const STATUS_BADGE: Record<StudentStatus, string> = {
  Active:
    'bg-emerald-500/15 text-emerald-700 ring-1 ring-emerald-600/25 dark:text-emerald-300 dark:ring-emerald-500/30',
  Probation:
    'bg-rose-500/15 text-rose-700 ring-1 ring-rose-600/25 dark:text-rose-300 dark:ring-rose-500/30',
  Graduated:
    'bg-violet-500/15 text-violet-700 ring-1 ring-violet-600/25 dark:text-violet-300 dark:ring-violet-500/30',
};

export function StudentDrawerModal({ student, onClose }: StudentDrawerModalProps) {
  useEffect(() => {
    if (!student) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [student, onClose]);

  if (!student) {
    return null;
  }

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset =
    circumference - (Math.min(Math.max(student.attendanceRate, 0), 100) / 100) * circumference;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-drawer-title"
      className="fixed inset-0 z-50 flex items-end justify-end md:items-stretch"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-sm animate-fade-in motion-reduce:animate-none"
      />

      <div className="theme-surface-card relative z-10 flex max-h-[90vh] w-full flex-col overflow-y-auto rounded-t-3xl p-5 shadow-2xl animate-fade-in-up opacity-0 md:h-full md:max-h-none md:w-[460px] md:rounded-l-3xl md:rounded-tr-none sm:p-6 motion-reduce:animate-none motion-reduce:opacity-100">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--theme-border)] pb-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="student-drawer-title"
                className="truncate font-display text-lg font-semibold text-[var(--theme-text)]"
              >
                {student.name}
              </h2>
              <span
                className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[student.status]}`}
              >
                {student.status}
              </span>
            </div>
            <p className="mt-1 font-mono text-xs text-[var(--theme-text-subtle)] tabular-nums">
              {student.studentCode} · Grade {student.grade} · {student.homeroom}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close student profile"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-[var(--theme-text-subtle)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="flex items-center gap-3.5 rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] p-4">
            <div className="relative h-20 w-20 shrink-0">
              <svg viewBox="0 0 84 84" className="h-20 w-20 -rotate-90">
                <circle
                  cx="42"
                  cy="42"
                  r={radius}
                  stroke="var(--theme-chart-grid)"
                  strokeWidth="7"
                  fill="none"
                />
                <circle
                  cx="42"
                  cy="42"
                  r={radius}
                  stroke="var(--theme-primary)"
                  strokeWidth="7"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  className="transition-all duration-500 motion-reduce:transition-none"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center font-mono text-sm font-semibold text-[var(--theme-text)] tabular-nums">
                {student.attendanceRate}%
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-xs text-[var(--theme-text-subtle)]">Attendance</p>
              <p className="mt-0.5 text-sm font-medium text-[var(--theme-text)]">
                {student.presentToday ? 'Present Today' : 'Absent Today'}
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-center rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] p-4">
            <p className="text-xs text-[var(--theme-text-subtle)]">Cumulative GPA</p>
            <p className="mt-1 font-display text-3xl font-semibold text-[var(--theme-text)] tabular-nums">
              {student.gpa.toFixed(2)}
            </p>
            <p className="mt-1 text-xs font-medium text-[var(--theme-secondary-text)] tabular-nums">
              Participation {student.participationScore}%
            </p>
          </div>
        </div>

        <section className="mt-5 rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] p-4">
          <h3 className="flex items-center gap-2 text-xs font-medium text-[var(--theme-text-muted)]">
            <UserCheck className="h-4 w-4 text-[var(--theme-primary-text)]" aria-hidden="true" />
            <span>Primary Guardian Contact</span>
          </h3>
          <p className="mt-2 text-sm font-medium text-[var(--theme-text)]">{student.guardianName}</p>
          <div className="mt-2 space-y-1.5 text-xs text-[var(--theme-text-muted)]">
            <a
              href={`tel:${student.guardianPhone}`}
              className="flex items-center gap-2 hover:text-[var(--theme-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)]"
            >
              <Phone className="h-3.5 w-3.5 text-[var(--theme-text-subtle)]" aria-hidden="true" />
              <span className="font-mono tabular-nums">{student.guardianPhone}</span>
            </a>
            <a
              href={`mailto:${student.guardianEmail}`}
              className="flex items-center gap-2 break-all hover:text-[var(--theme-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)]"
            >
              <Mail className="h-3.5 w-3.5 shrink-0 text-[var(--theme-text-subtle)]" aria-hidden="true" />
              <span>{student.guardianEmail}</span>
            </a>
          </div>
        </section>

        <section className="mt-5">
          <h3 className="text-xs font-medium text-[var(--theme-text-muted)]">Current Course Mastery</h3>
          <div className="mt-3 space-y-3">
            {student.subjects.map((item) => (
              <div
                key={item.subject}
                className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] p-3"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[var(--theme-text)]">{item.subject}</p>
                    <p className="truncate text-[var(--theme-text-subtle)]">
                      {item.teacher} · {item.department}
                    </p>
                  </div>
                  <div className="shrink-0 text-right font-mono tabular-nums">
                    <span className="font-semibold text-[var(--theme-text)]">{item.score}%</span>
                    <span className="ml-2 font-semibold text-[var(--theme-primary-text)]">
                      {item.letterGrade}
                    </span>
                  </div>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--theme-chart-grid)]">
                  <div
                    style={{
                      width: `${Math.min(Math.max(item.score, 0), 100)}%`,
                      background: 'linear-gradient(90deg, var(--theme-primary), var(--theme-secondary))',
                    }}
                    className="h-full rounded-full transition-all duration-500 motion-reduce:transition-none"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-5 rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] p-4">
          <h3 className="text-xs font-medium text-[var(--theme-text-subtle)]">Advisor Notes</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--theme-text-muted)]">
            {student.counselorNote}
          </p>
        </section>
      </div>
    </div>
  );
}
