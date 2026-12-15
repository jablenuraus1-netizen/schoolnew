import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { BD_DISTRICTS } from '../i18n/bnData';
import { guardianPhotoKey, saveEntityPhoto } from '../lib/mediaStorage';
import type { GradeBand, Student, StudentStatus } from '../types/school';
import { NeuronButton } from './NeuronButton';
import { PhotoUploadField } from './PhotoUploadField';

export interface AddStudentModalProps {
  open: boolean;
  onClose: () => void;
  onAddStudent: (student: Student) => void;
}

interface FormState {
  name: string;
  grade: string;
  section: string;
  district: string;
  version: 'Bangla' | 'English';
  guardianName: string;
  guardianPhone: string;
  guardianEmail: string;
  status: StudentStatus;
  studentPhoto: string;
  guardianPhoto: string;
}

interface FormErrors {
  name?: string;
  grade?: string;
  guardianName?: string;
  guardianPhone?: string;
  guardianEmail?: string;
}

const INITIAL_FORM: FormState = {
  name: '',
  grade: '9',
  section: 'Ka',
  district: 'Dhaka',
  version: 'Bangla',
  guardianName: '',
  guardianPhone: '',
  guardianEmail: '',
  status: 'Active',
  studentPhoto: '',
  guardianPhoto: '',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function parseGradeBand(val: string): GradeBand | null {
  const num = Number(val);
  if (Number.isInteger(num) && num >= 1 && num <= 12) {
    return num as GradeBand;
  }
  return null;
}

export function AddStudentModal({
  open,
  onClose,
  onAddStudent,
}: AddStudentModalProps) {
  const { b, n, t, localizeValue } = useLanguage();
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (!open) {
      setForm(INITIAL_FORM);
      setErrors({});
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
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const validate = (state: FormState): FormErrors => {
    const nextErrors: FormErrors = {};

    if (state.name.trim().length < 2) {
      nextErrors.name = b(
        'Enter the student’s full name (at least 2 characters).',
        'শিক্ষার্থীর পূর্ণ নাম লিখুন (কমপক্ষে ২ অক্ষর)।'
      );
    }

    if (parseGradeBand(state.grade) === null) {
      nextErrors.grade = b(
        'Grade must be a whole number from 1 to 12.',
        'শ্রেণি অবশ্যই ১ থেকে ১২-এর মধ্যে একটি পূর্ণ সংখ্যা হতে হবে।'
      );
    }

    if (state.guardianName.trim().length < 2) {
      nextErrors.guardianName = b(
        'Enter the primary guardian’s full name.',
        'প্রধান অভিভাবকের পূর্ণ নাম লিখুন।'
      );
    }

    const digitsOnly = state.guardianPhone.replace(/\D/g, '');
    if (digitsOnly.length < 7 || digitsOnly.length > 15) {
      nextErrors.guardianPhone = b(
        'Enter a valid phone number (7–15 digits).',
        'সঠিক মোবাইল বা ফোন নম্বর লিখুন (৭–১৫ সংখ্যা)।'
      );
    }

    if (!EMAIL_REGEX.test(state.guardianEmail.trim())) {
      nextErrors.guardianEmail = b(
        'Enter a valid guardian email address.',
        'একটি বৈধ ইমেইল ঠিকানা লিখুন।'
      );
    }

    return nextErrors;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const gradeBand = parseGradeBand(form.grade) ?? 9;
    const randomCode = Math.floor(110 + Math.random() * 880);
    const homeroomPrefix = gradeBand <= 5 ? 'P' : gradeBand <= 8 ? 'N' : 'B';
    const homeroomNumber = gradeBand * 10 + (randomCode % 9) + 1;
    const studentId = `stu-${Date.now()}`;

    const newStudent: Student = {
      id: studentId,
      studentCode: `GEM-2026-${randomCode}`,
      name: form.name.trim(),
      grade: gradeBand,
      section: form.section,
      homeroom: `Room ${homeroomPrefix}-${homeroomNumber}`,
      status: form.status,
      district: form.district,
      version: form.version,
      gpa: form.status === 'Probation' ? 3.15 : 4.65,
      attendanceRate: form.status === 'Probation' ? 86 : 96,
      presentToday: true,
      participationScore: form.status === 'Probation' ? 78 : 92,
      guardianName: form.guardianName.trim(),
      guardianPhone: form.guardianPhone.trim(),
      guardianEmail: form.guardianEmail.trim(),
      counselorNote:
        'নতুন শিক্ষাবর্ষ ২০২৬–২০২৭-এ ভর্তি সম্পন্ন হয়েছে; প্রাথমিক ক্লাস রুটিন ও শ্রেণিকক্ষ নির্ধারিত।',
      subjects: [
        {
          subject: gradeBand <= 8 ? 'General Mathematics' : 'Higher Mathematics',
          department: 'STEM',
          teacher: 'Dr. Farhana Rahman',
          score: 88,
          letterGrade: 'A+',
        },
        {
          subject: 'Bangla 1st Paper',
          department: 'Humanities',
          teacher: 'Nasreen Sultana',
          score: 84,
          letterGrade: 'A+',
        },
        {
          subject: 'ICT & Programming',
          department: 'STEM',
          teacher: 'Tariqul Islam',
          score: 91,
          letterGrade: 'A+',
        },
      ],
    };

    if (form.studentPhoto) {
      saveEntityPhoto(studentId, form.studentPhoto);
    }
    if (form.guardianPhoto) {
      saveEntityPhoto(guardianPhotoKey(studentId), form.guardianPhoto);
    }

    onAddStudent(newStudent);
    setForm(INITIAL_FORM);
    setErrors({});
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-student-title"
      className="fixed inset-0 z-50 flex items-end justify-center p-2 sm:items-center sm:p-4"
    >
      <div
        onClick={onClose}
        className="ui-modal-backdrop fixed inset-0 bg-black/75 backdrop-blur-sm animate-fade-in motion-reduce:animate-none"
      />

      <div className="ui-modal-panel theme-surface-card relative z-10 max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl p-4 shadow-2xl animate-fade-in-up sm:p-6 motion-reduce:animate-none">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--theme-border)] pb-4">
          <div>
            <h2
              id="add-student-title"
              className="font-display text-lg font-semibold text-[var(--theme-text)]"
            >
              {b('Enroll New Student', 'নতুন শিক্ষার্থী ভর্তি')}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--theme-text-subtle)]">
              {b(
                'Create an academic record and assign guardian contact details',
                'শিক্ষার্থীর প্রাতিষ্ঠানিক তথ্য ও অভিভাবকের যোগাযোগ নম্বর যুক্ত করুন'
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.close')}
            className="flex h-12 w-12 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-[var(--theme-text-subtle)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <PhotoUploadField
              label={b('Student Portrait', 'শিক্ষার্থীর ছবি')}
              value={form.studentPhoto}
              onChange={(studentPhoto) => setForm((prev) => ({ ...prev, studentPhoto }))}
              previewName={form.name || b('Student', 'শিক্ষার্থী')}
              helperText={b('For directory & ID card', 'তালিকা ও পরিচয়পত্রের জন্য')}
            />
            <PhotoUploadField
              label={b('Guardian Portrait', 'অভিভাবকের ছবি')}
              value={form.guardianPhoto}
              onChange={(guardianPhoto) => setForm((prev) => ({ ...prev, guardianPhoto }))}
              previewName={form.guardianName || b('Guardian', 'অভিভাবক')}
              helperText={b('For authorized pickup', 'অনুমোদিত আগমন ও নিরাপত্তার জন্য')}
            />
          </div>

          <div>
            <label
              htmlFor="student-name"
              className="block text-xs font-medium text-[var(--theme-text-muted)]"
            >
              {b('Student Full Name', 'শিক্ষার্থীর পূর্ণ নাম')}
            </label>
            <input
              id="student-name"
              type="text"
              value={form.name}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'student-name-error' : undefined}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, name: e.target.value }));
                if (errors.name) {
                  setErrors((prev) => ({ ...prev, name: undefined }));
                }
              }}
              placeholder={b('e.g. Tasnim Tabassum', 'যেমন: তাসনিম তাবাসসুম')}
              className="theme-input mt-1.5 min-h-[48px] sm:h-11 sm:min-h-0 w-full rounded-xl px-3.5 text-base sm:text-sm aria-[invalid=true]:border-rose-500/70"
            />
            {errors.name ? (
              <p id="student-name-error" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.name}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="student-grade"
                className="block text-xs font-medium text-[var(--theme-text-muted)]"
              >
                {b('Class / Grade Level (1–12)', `শ্রেণি স্তর (${n(1)}–${n(12)})`)}
              </label>
              <input
                id="student-grade"
                type="number"
                min={1}
                max={12}
                value={form.grade}
                aria-invalid={Boolean(errors.grade)}
                aria-describedby={errors.grade ? 'student-grade-error' : undefined}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, grade: e.target.value }));
                  if (errors.grade) {
                    setErrors((prev) => ({ ...prev, grade: undefined }));
                  }
                }}
                className="theme-input mt-1.5 min-h-[48px] sm:h-11 sm:min-h-0 w-full rounded-xl px-3.5 font-mono text-base sm:text-sm tabular-nums aria-[invalid=true]:border-rose-500/70"
              />
              {errors.grade ? (
                <p id="student-grade-error" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.grade}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="student-status"
                className="block text-xs font-medium text-[var(--theme-text-muted)]"
              >
                {b('Enrollment Status', 'ভর্তি অবস্থা')}
              </label>
              <select
                id="student-status"
                value={form.status}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === 'Active' || val === 'Probation' || val === 'Graduated') {
                    setForm((prev) => ({ ...prev, status: val }));
                  }
                }}
                className="theme-input mt-1.5 min-h-[48px] sm:h-11 sm:min-h-0 w-full rounded-xl px-3.5 text-base sm:text-sm"
              >
                <option value="Active">{localizeValue('Active')}</option>
                <option value="Probation">{localizeValue('Probation')}</option>
                <option value="Graduated">{localizeValue('Graduated')}</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="student-district"
                className="block text-xs font-medium text-[var(--theme-text-muted)]"
              >
                {b('District', 'জেলা')}
              </label>
              <select
                id="student-district"
                value={form.district}
                onChange={(e) => setForm((prev) => ({ ...prev, district: e.target.value }))}
                className="theme-input mt-1.5 min-h-[48px] sm:h-11 sm:min-h-0 w-full rounded-xl px-3 text-base sm:text-sm"
              >
                {BD_DISTRICTS.map((dist) => (
                  <option key={dist.en} value={dist.en}>
                    {b(dist.en, dist.bn)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="student-section"
                className="block text-xs font-medium text-[var(--theme-text-muted)]"
              >
                {t('common.section')}
              </label>
              <select
                id="student-section"
                value={form.section}
                onChange={(e) => setForm((prev) => ({ ...prev, section: e.target.value }))}
                className="theme-input mt-1.5 min-h-[48px] sm:h-11 sm:min-h-0 w-full rounded-xl px-3 text-base sm:text-sm"
              >
                {['Ka', 'Kha', 'Ga', 'A', 'B'].map((sec) => (
                  <option key={sec} value={sec}>
                    {localizeValue(sec)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="student-version"
                className="block text-xs font-medium text-[var(--theme-text-muted)]"
              >
                {b('Medium / Version', 'মাধ্যম')}
              </label>
              <select
                id="student-version"
                value={form.version}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    version: e.target.value === 'English' ? 'English' : 'Bangla',
                  }))
                }
                className="theme-input mt-1.5 min-h-[48px] sm:h-11 sm:min-h-0 w-full rounded-xl px-3 text-base sm:text-sm"
              >
                <option value="Bangla">{localizeValue('Bangla')}</option>
                <option value="English">{localizeValue('English')}</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="guardian-name"
              className="block text-xs font-medium text-[var(--theme-text-muted)]"
            >
              {b('Primary Guardian Name', 'প্রধান অভিভাবকের নাম')}
            </label>
            <input
              id="guardian-name"
              type="text"
              value={form.guardianName}
              aria-invalid={Boolean(errors.guardianName)}
              aria-describedby={errors.guardianName ? 'guardian-name-error' : undefined}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, guardianName: e.target.value }));
                if (errors.guardianName) {
                  setErrors((prev) => ({ ...prev, guardianName: undefined }));
                }
              }}
              placeholder={b('e.g. Kamal Uddin Ahmed', 'যেমন: কামাল উদ্দিন আহমেদ')}
              className="theme-input mt-1.5 min-h-[48px] sm:h-11 sm:min-h-0 w-full rounded-xl px-3.5 text-base sm:text-sm aria-[invalid=true]:border-rose-500/70"
            />
            {errors.guardianName ? (
              <p id="guardian-name-error" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.guardianName}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="guardian-phone"
                className="block text-xs font-medium text-[var(--theme-text-muted)]"
              >
                {b('Guardian Phone', 'অভিভাবকের মোবাইল')}
              </label>
              <input
                id="guardian-phone"
                type="tel"
                value={form.guardianPhone}
                aria-invalid={Boolean(errors.guardianPhone)}
                aria-describedby={errors.guardianPhone ? 'guardian-phone-error' : undefined}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, guardianPhone: e.target.value }));
                  if (errors.guardianPhone) {
                    setErrors((prev) => ({ ...prev, guardianPhone: undefined }));
                  }
                }}
                placeholder="+880 1711-000190"
                className="theme-input mt-1.5 min-h-[48px] sm:h-11 sm:min-h-0 w-full rounded-xl px-3.5 text-base sm:text-sm aria-[invalid=true]:border-rose-500/70"
              />
              {errors.guardianPhone ? (
                <p id="guardian-phone-error" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.guardianPhone}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="guardian-email"
                className="block text-xs font-medium text-[var(--theme-text-muted)]"
              >
                {b('Guardian Email', 'অভিভাবকের ইমেইল')}
              </label>
              <input
                id="guardian-email"
                type="email"
                value={form.guardianEmail}
                aria-invalid={Boolean(errors.guardianEmail)}
                aria-describedby={errors.guardianEmail ? 'guardian-email-error' : undefined}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, guardianEmail: e.target.value }));
                  if (errors.guardianEmail) {
                    setErrors((prev) => ({ ...prev, guardianEmail: undefined }));
                  }
                }}
                placeholder="guardian@gemrus.edu.bd"
                className="theme-input mt-1.5 min-h-[48px] sm:h-11 sm:min-h-0 w-full rounded-xl px-3.5 text-base sm:text-sm aria-[invalid=true]:border-rose-500/70"
              />
              {errors.guardianEmail ? (
                <p id="guardian-email-error" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.guardianEmail}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[var(--theme-border)] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[48px] sm:min-h-[42px] rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] px-4 py-2 text-sm font-medium text-[var(--theme-text-muted)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none"
            >
              {t('common.cancel')}
            </button>
            <NeuronButton type="submit" variant="emerald" size="md">
              {b('Complete Enrollment', 'ভর্তি সম্পন্ন করুন')}
            </NeuronButton>
          </div>
        </form>
      </div>
    </div>
  );
}
