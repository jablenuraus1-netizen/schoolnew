import { useEffect, useRef } from 'react';
import type { ChangeEvent } from 'react';
import { Award, BookOpen, Camera, IdCard, Mail, Phone, UserCheck, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import { compressImageFile, guardianPhotoKey, saveEntityPhoto } from '../lib/mediaStorage';
import type { PrintDocumentPayload, Student, StudentStatus } from '../types/school';
import { EntityAvatar } from './EntityAvatar';
import { AnimatedProgressBar } from './ProgressBar';

export interface StudentDrawerModalProps {
  student: Student | null;
  onClose: () => void;
  onPrintDocument?: (payload: PrintDocumentPayload) => void;
}

const STATUS_BADGE: Record<StudentStatus, string> = {
  Active:
    'bg-emerald-500/15 text-emerald-700 ring-1 ring-emerald-600/25 dark:text-emerald-300 dark:ring-emerald-500/30',
  Probation:
    'bg-rose-500/15 text-rose-700 ring-1 ring-rose-600/25 dark:text-rose-300 dark:ring-rose-500/30',
  Graduated:
    'bg-violet-500/15 text-violet-700 ring-1 ring-violet-600/25 dark:text-violet-300 dark:ring-violet-500/30',
};

export function StudentDrawerModal({
  student,
  onClose,
  onPrintDocument,
}: StudentDrawerModalProps) {
  const { b, n, t, formatGrade, formatGPA, formatPercent, localizeValue } = useLanguage();
  const studentFileRef = useRef<HTMLInputElement | null>(null);
  const guardianFileRef = useRef<HTMLInputElement | null>(null);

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

  const targetAttendance = student ? student.attendanceRate : 0;
  const targetGpa = student ? student.gpa : 0;
  const animatedAttendance = useAnimatedNumber(targetAttendance, 520);
  const animatedGpa = useAnimatedNumber(targetGpa, 520);

  if (!student) {
    return null;
  }

  const handlePhotoUpload = async (
    targetKey: string,
    event: ChangeEvent<HTMLInputElement>
  ): Promise<void> => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    try {
      const compressed = await compressImageFile(file, 256);
      saveEntityPhoto(targetKey, compressed);
    } finally {
      event.target.value = '';
    }
  };

  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const clampedAttendance = Math.min(Math.max(animatedAttendance, 0), 100);
  const strokeOffset = circumference - (clampedAttendance / 100) * circumference;
  const avgSubjectScore =
    student.subjects.length > 0
      ? Math.round(
          student.subjects.reduce((sum, s) => sum + s.score, 0) / student.subjects.length
        )
      : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-drawer-title"
      className="fixed inset-0 z-50 flex items-end justify-end md:items-stretch"
    >
      <div
        onClick={onClose}
        className="ui-modal-backdrop fixed inset-0 bg-black/55 backdrop-blur-sm animate-fade-in motion-reduce:animate-none"
      />

      <div className="ui-modal-panel theme-surface-card relative z-10 flex max-h-[90dvh] w-full flex-col justify-between overflow-y-auto rounded-t-3xl p-4 shadow-2xl md:m-3 md:h-[calc(100vh-1.5rem)] md:max-h-none md:w-[460px] md:rounded-3xl sm:p-6 motion-reduce:animate-none">
        <div>
          <div className="flex items-start justify-between gap-4 border-b border-[var(--theme-border)] pb-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="relative shrink-0">
                <EntityAvatar
                  entityId={student.id}
                  name={student.name}
                  size="lg"
                  tone="primary"
                />
                <input
                  ref={studentFileRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handlePhotoUpload(student.id, e)}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => studentFileRef.current?.click()}
                  title={b('Upload student photo', 'শিক্ষার্থীর ছবি আপলোড করুন')}
                  aria-label={b('Upload student photo', 'শিক্ষার্থীর ছবি আপলোড করুন')}
                  className="absolute -bottom-1.5 -right-1.5 flex h-11 w-11 sm:h-7 sm:w-7 items-center justify-center rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-primary-text)] shadow-sm hover:bg-[var(--theme-surface-hover)]"
                >
                  <Camera className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2
                    id="student-drawer-title"
                    className="truncate font-display text-lg font-semibold text-[var(--theme-text)]"
                  >
                    {localizeValue(student.name)}
                  </h2>
                  <span
                    className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[student.status]}`}
                  >
                    {localizeValue(student.status)}
                  </span>
                </div>
                <p className="mt-1 font-mono text-xs text-[var(--theme-text-subtle)] tabular-nums">
                  {n(student.studentCode)} · {formatGrade(student.grade)} · {localizeValue(student.homeroom)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={t('common.close')}
              className="flex h-12 w-12 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-[var(--theme-text-subtle)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none"
            >
              <X className="h-5 w-5 sm:h-4 sm:w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="theme-spotlight-dark mt-4 rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs text-emerald-200/80">
              <span>
                {formatGrade(student.grade)} · {b(`${student.subjects.length} courses`, `${n(student.subjects.length)}টি বিষয়`)}
              </span>
              <span className="font-mono">
                {student.presentToday ? b('Present Today', 'আজ উপস্থিত') : b('Absent', 'অনুপস্থিত')}
              </span>
            </div>
            <div className="mt-2 flex items-baseline justify-between gap-3">
              <p className="font-display text-3xl font-bold tracking-tight text-white tabular-nums">
                {formatGPA(animatedGpa)} {b('GPA', 'জিপিএ')}
              </p>
              <span className="font-mono text-xs text-emerald-300 tabular-nums">
                {formatPercent(avgSubjectScore)} {b('course avg', 'বিষয় গড়')}
              </span>
            </div>
            <div className="mt-3">
              <AnimatedProgressBar
                value={avgSubjectScore}
                color="#34d399"
                trackClassName="h-1.5 w-full overflow-hidden rounded-full bg-white/15"
                fillClassName="h-full rounded-full"
                ariaLabel={b('Average course mastery', 'গড় বিষয় দক্ষতা')}
              />
            </div>
          </div>

          <div className="mt-4 flex items-center gap-4 rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] p-4">
            <div className="relative h-20 w-20 shrink-0">
              <svg viewBox="0 0 84 84" className="h-20 w-20 -rotate-90">
                <circle
                  cx="42"
                  cy="42"
                  r={radius}
                  stroke="var(--theme-chart-grid)"
                  strokeWidth="6.5"
                  fill="none"
                />
                <circle
                  cx="42"
                  cy="42"
                  r={radius}
                  stroke="var(--theme-primary)"
                  strokeWidth="6.5"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  className="transition-[stroke-dashoffset] duration-500 motion-reduce:transition-none"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono text-sm font-bold text-[var(--theme-text)] tabular-nums">
                  {formatPercent(Math.round(animatedAttendance))}
                </span>
                <span className="text-[11px] text-[var(--theme-text-subtle)]">
                  {b('Attend', 'উপস্থিতি')}
                </span>
              </div>
            </div>

            <div className="grid min-w-0 flex-1 grid-cols-2 gap-x-3 gap-y-2.5 text-xs">
              <div>
                <p className="text-[var(--theme-text-subtle)]">{b('Participation', 'অংশগ্রহণ')}</p>
                <p className="mt-0.5 font-mono font-semibold text-[var(--theme-text)] tabular-nums">
                  {formatPercent(student.participationScore)}
                </p>
              </div>
              <div>
                <p className="text-[var(--theme-text-subtle)]">{b('Homeroom', 'শ্রেণিকক্ষ')}</p>
                <p className="mt-0.5 truncate font-semibold text-[var(--theme-text)]">
                  {localizeValue(student.homeroom)}
                </p>
              </div>
              <div>
                <p className="text-[var(--theme-text-subtle)]">{b('District', 'জেলা')}</p>
                <p className="mt-0.5 font-semibold text-[var(--theme-text)]">
                  {localizeValue(student.district || 'Dhaka')}
                </p>
              </div>
              <div>
                <p className="text-[var(--theme-text-subtle)]">{b('Guardian', 'অভিভাবক')}</p>
                <p className="mt-0.5 truncate font-semibold text-[var(--theme-text)]">
                  {localizeValue(student.guardianName)}
                </p>
              </div>
            </div>
          </div>

          <section className="mt-4 rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-xs font-medium text-[var(--theme-text-muted)]">
                <UserCheck className="h-4 w-4 text-[var(--theme-primary-text)]" aria-hidden="true" />
                <span>{b('Guardian Contact & Pickup Photo', 'অভিভাবকের যোগাযোগ ও ছবি')}</span>
              </h3>

              <input
                ref={guardianFileRef}
                type="file"
                accept="image/*"
                onChange={(e) => void handlePhotoUpload(guardianPhotoKey(student.id), e)}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => guardianFileRef.current?.click()}
                className="inline-flex min-h-[48px] sm:min-h-[32px] items-center gap-1.5 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3 py-1.5 text-xs font-medium text-[var(--theme-primary-text)] hover:bg-[var(--theme-surface-hover)]"
              >
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{b('Guardian Photo', 'অভিভাবকের ছবি')}</span>
              </button>
            </div>

            <div className="mt-3 flex items-center gap-3">
              <EntityAvatar
                entityId={guardianPhotoKey(student.id)}
                name={student.guardianName}
                size="md"
                tone="secondary"
              />
              <div className="min-w-0 flex-1 space-y-1 text-xs text-[var(--theme-text-muted)]">
                <p className="truncate font-semibold text-[var(--theme-text)]">
                  {localizeValue(student.guardianName)}
                </p>
                <a
                  href={`tel:${student.guardianPhone}`}
                  className="flex items-center gap-1.5 hover:text-[var(--theme-primary-text)]"
                >
                  <Phone className="h-3 w-3 text-[var(--theme-text-subtle)]" aria-hidden="true" />
                  <span className="font-mono tabular-nums">{n(student.guardianPhone)}</span>
                </a>
                <a
                  href={`mailto:${student.guardianEmail}`}
                  className="flex items-center gap-1.5 truncate hover:text-[var(--theme-primary-text)]"
                >
                  <Mail className="h-3 w-3 shrink-0 text-[var(--theme-text-subtle)]" aria-hidden="true" />
                  <span className="truncate">{student.guardianEmail}</span>
                </a>
              </div>
            </div>
          </section>

          <section className="mt-4">
            <h3 className="flex items-center gap-1.5 text-xs font-medium text-[var(--theme-text-muted)]">
              <BookOpen className="h-3.5 w-3.5 text-[var(--theme-primary-text)]" aria-hidden="true" />
              <span>{b('Course Mastery', 'বিষয়ভিত্তিক দক্ষতা')}</span>
            </h3>
            <div className="mt-2.5 space-y-2">
              {student.subjects.map((item, idx) => (
                <div
                  key={item.subject}
                  style={{ animationDelay: `${Math.min(idx * 40, 240)}ms` }}
                  className="ui-list-item rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] p-2.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[var(--theme-text)]">
                        {localizeValue(item.subject)}
                      </p>
                      <p className="truncate text-xs text-[var(--theme-text-subtle)]">
                        {localizeValue(item.teacher)} · {localizeValue(item.department)}
                      </p>
                    </div>
                    <div className="shrink-0 text-right font-mono tabular-nums">
                      <span className="font-semibold text-[var(--theme-text)]">
                        {formatPercent(item.score)}
                      </span>
                      <span className="ml-1.5 font-semibold text-[var(--theme-primary-text)]">
                        {item.letterGrade}
                      </span>
                    </div>
                  </div>
                  <div className="mt-1.5">
                    <AnimatedProgressBar
                      value={item.score}
                      color="var(--theme-primary)"
                      trackClassName="h-1.5 w-full overflow-hidden rounded-full bg-[var(--theme-chart-grid)]"
                      fillClassName="h-full rounded-full"
                      ariaLabel={localizeValue(item.subject)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-4 rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] p-3.5">
            <h3 className="flex items-center gap-1.5 text-xs font-medium text-[var(--theme-text-subtle)]">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{b('Advisor Notes', 'শ্রেণিশিক্ষকের মন্তব্য')}</span>
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--theme-text-muted)]">
              {localizeValue(student.counselorNote)}
            </p>
          </section>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--theme-border)] pt-4">
          {onPrintDocument ? (
            <button
              type="button"
              onClick={() =>
                onPrintDocument({
                  kind: 'id-card',
                  roleLabel: 'Student',
                  entityId: student.id,
                  guardianPhotoId: guardianPhotoKey(student.id),
                  personName: localizeValue(student.name),
                  codeOrId: n(student.studentCode),
                  departmentOrGrade: `${formatGrade(student.grade)} · ${localizeValue(student.homeroom)}`,
                  subtitle: `${localizeValue(student.status)} · ${b('GPA', 'জিপিএ')} ${formatGPA(student.gpa)}`,
                  validThru: b('Jun 2027', 'জুন ২০২৭'),
                  secondaryLine: `${localizeValue(student.guardianName)} (${n(student.guardianPhone)})`,
                  tertiaryLine: localizeValue(student.counselorNote),
                })
              }
              className="inline-flex min-h-[48px] sm:min-h-[38px] items-center gap-1.5 rounded-xl border border-[rgba(var(--theme-primary-rgb),0.3)] bg-[rgba(var(--theme-primary-rgb),0.12)] px-3.5 py-2 text-xs font-semibold text-[var(--theme-primary-text)] hover:bg-[rgba(var(--theme-primary-rgb),0.2)]"
            >
              <IdCard className="h-4 w-4" aria-hidden="true" />
              <span>{b('Print ID Card', 'পরিচয়পত্র মুদ্রণ')}</span>
            </button>
          ) : (
            <div />
          )}

          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] sm:min-h-[38px] rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] px-4 py-2 text-xs font-medium text-[var(--theme-text)] transition-colors hover:bg-[var(--theme-surface-hover)]"
          >
            {t('common.close')}
          </button>
        </div>
      </div>
    </div>
  );
}
