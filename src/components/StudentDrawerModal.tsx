import { useEffect } from 'react';
import { Mail, Phone, UserCheck, X } from 'lucide-react';
import type { Student, StudentStatus } from '../types/school';

export interface StudentDrawerModalProps {
  student: Student | null;
  onClose: () => void;
}

const STATUS_BADGE: Record<StudentStatus, string> = {
  Active: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30',
  Probation: 'bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/30',
  Graduated: 'bg-violet-500/15 text-violet-300 ring-1 ring-violet-500/30',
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
        className="fixed inset-0 bg-black/80 backdrop-blur-sm animate-fade-in motion-reduce:animate-none"
      />

      <div className="relative z-10 flex max-h-[90vh] w-full flex-col overflow-y-auto rounded-t-3xl border-t border-slate-700 bg-[#0d1322] p-5 shadow-2xl animate-fade-in-up opacity-0 md:h-full md:max-h-none md:w-[460px] md:rounded-l-3xl md:rounded-tr-none md:border-l md:border-t-0 sm:p-6 motion-reduce:animate-none motion-reduce:opacity-100">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="student-drawer-title"
                className="truncate font-display text-lg font-semibold text-white"
              >
                {student.name}
              </h2>
              <span
                className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[student.status]}`}
              >
                {student.status}
              </span>
            </div>
            <p className="mt-1 font-mono text-xs text-slate-400 tabular-nums">
              {student.studentCode} · Grade {student.grade} · {student.homeroom}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close student profile"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-800 bg-white/5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 motion-reduce:transition-none"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="flex items-center gap-3.5 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
            <div className="relative h-20 w-20 shrink-0">
              <svg viewBox="0 0 84 84" className="h-20 w-20 -rotate-90">
                <circle
                  cx="42"
                  cy="42"
                  r={radius}
                  stroke="#1e293b"
                  strokeWidth="7"
                  fill="none"
                />
                <circle
                  cx="42"
                  cy="42"
                  r={radius}
                  stroke="#00f0ff"
                  strokeWidth="7"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  className="transition-all duration-500 motion-reduce:transition-none"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center font-mono text-sm font-semibold text-white tabular-nums">
                {student.attendanceRate}%
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-xs text-slate-400">Attendance</p>
              <p className="mt-0.5 text-sm font-medium text-white">
                {student.presentToday ? 'Present Today' : 'Absent Today'}
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-center rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
            <p className="text-xs text-slate-400">Cumulative GPA</p>
            <p className="mt-1 font-display text-3xl font-semibold text-white tabular-nums">
              {student.gpa.toFixed(2)}
            </p>
            <p className="mt-1 text-xs text-violet-300 tabular-nums">
              Participation {student.participationScore}%
            </p>
          </div>
        </div>

        <section className="mt-5 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
          <h3 className="flex items-center gap-2 text-xs font-medium text-slate-300">
            <UserCheck className="h-4 w-4 text-cyan-400" aria-hidden="true" />
            <span>Primary Guardian Contact</span>
          </h3>
          <p className="mt-2 text-sm font-medium text-white">{student.guardianName}</p>
          <div className="mt-2 space-y-1.5 text-xs text-slate-300">
            <a
              href={`tel:${student.guardianPhone}`}
              className="flex items-center gap-2 hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <Phone className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span className="font-mono tabular-nums">{student.guardianPhone}</span>
            </a>
            <a
              href={`mailto:${student.guardianEmail}`}
              className="flex items-center gap-2 break-all hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
              <span>{student.guardianEmail}</span>
            </a>
          </div>
        </section>

        <section className="mt-5">
          <h3 className="text-xs font-medium text-slate-300">Current Course Mastery</h3>
          <div className="mt-3 space-y-3">
            {student.subjects.map((item) => (
              <div
                key={item.subject}
                className="rounded-xl border border-slate-800/80 bg-[#070b14]/60 p-3"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-white">{item.subject}</p>
                    <p className="truncate text-slate-400">
                      {item.teacher} · {item.department}
                    </p>
                  </div>
                  <div className="shrink-0 text-right font-mono tabular-nums">
                    <span className="font-semibold text-white">{item.score}%</span>
                    <span className="ml-2 text-cyan-300">{item.letterGrade}</span>
                  </div>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    style={{ width: `${Math.min(Math.max(item.score, 0), 100)}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-500 transition-all duration-500 motion-reduce:transition-none"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-5 rounded-2xl border border-slate-800/80 bg-[#070b14]/50 p-4">
          <h3 className="text-xs font-medium text-slate-400">Advisor Notes</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
            {student.counselorNote}
          </p>
        </section>
      </div>
    </div>
  );
}
