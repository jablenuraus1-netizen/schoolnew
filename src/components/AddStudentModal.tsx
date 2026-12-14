import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { X } from 'lucide-react';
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
  if (
    Number.isInteger(num) &&
    (num === 6 ||
      num === 7 ||
      num === 8 ||
      num === 9 ||
      num === 10 ||
      num === 11 ||
      num === 12)
  ) {
    return num;
  }
  return null;
}

export function AddStudentModal({
  open,
  onClose,
  onAddStudent,
}: AddStudentModalProps) {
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
      nextErrors.name = 'Enter the student’s full name (at least 2 characters).';
    }

    if (parseGradeBand(state.grade) === null) {
      nextErrors.grade = 'Grade must be a whole number from 6 to 12.';
    }

    if (state.guardianName.trim().length < 2) {
      nextErrors.guardianName = 'Enter the primary guardian’s full name.';
    }

    const digitsOnly = state.guardianPhone.replace(/\D/g, '');
    if (digitsOnly.length < 7 || digitsOnly.length > 15) {
      nextErrors.guardianPhone = 'Enter a valid phone number (7–15 digits).';
    }

    if (!EMAIL_REGEX.test(state.guardianEmail.trim())) {
      nextErrors.guardianEmail = 'Enter a valid guardian email address.';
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
    const homeroomPrefix = gradeBand <= 8 ? 'N' : 'B';
    const homeroomNumber = gradeBand * 10 + (randomCode % 9) + 1;
    const studentId = `stu-${Date.now()}`;

    const newStudent: Student = {
      id: studentId,
      studentCode: `OAK-2026-${randomCode}`,
      name: form.name.trim(),
      grade: gradeBand,
      section: 'A',
      homeroom: `Room ${homeroomPrefix}-${homeroomNumber}`,
      status: form.status,
      district: 'Dhaka',
      version: 'English',
      gpa: form.status === 'Probation' ? 2.45 : 3.65,
      attendanceRate: form.status === 'Probation' ? 86 : 96,
      presentToday: true,
      participationScore: form.status === 'Probation' ? 78 : 90,
      guardianName: form.guardianName.trim(),
      guardianPhone: form.guardianPhone.trim(),
      guardianEmail: form.guardianEmail.trim(),
      counselorNote: 'Newly enrolled for the current academic term; initial schedule assigned.',
      subjects: [
        {
          subject: gradeBand <= 8 ? `Math ${gradeBand}` : 'Algebra II Honors',
          department: 'STEM',
          teacher: 'Dr. Elena Rostova',
          score: 89,
          letterGrade: 'B+',
        },
        {
          subject: gradeBand <= 8 ? 'World Cultures' : 'American Literature',
          department: 'Humanities',
          teacher: 'Claire Whitaker',
          score: 91,
          letterGrade: 'A-',
        },
        {
          subject: 'Studio Foundations',
          department: 'Arts',
          teacher: 'Nadia Al-Mansoor',
          score: 93,
          letterGrade: 'A',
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
      className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
    >
      <div
        onClick={onClose}
        className="ui-modal-backdrop fixed inset-0 bg-black/75 backdrop-blur-sm animate-fade-in motion-reduce:animate-none"
      />

      <div className="ui-modal-panel theme-surface-card relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl p-5 shadow-2xl animate-fade-in-up sm:p-6 motion-reduce:animate-none">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--theme-border)] pb-4">
          <div>
            <h2
              id="add-student-title"
              className="font-display text-lg font-semibold text-[var(--theme-text)]"
            >
              Enroll New Student
            </h2>
            <p className="mt-0.5 text-xs text-[var(--theme-text-subtle)]">
              Create an academic record and assign guardian contact details
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close enrollment modal"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-[var(--theme-text-subtle)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <PhotoUploadField
              label="Student Portrait"
              value={form.studentPhoto}
              onChange={(studentPhoto) => setForm((prev) => ({ ...prev, studentPhoto }))}
              previewName={form.name || 'Student'}
              helperText="For student directory & ID pass"
            />
            <PhotoUploadField
              label="Guardian Portrait"
              value={form.guardianPhoto}
              onChange={(guardianPhoto) => setForm((prev) => ({ ...prev, guardianPhoto }))}
              previewName={form.guardianName || 'Guardian'}
              helperText="For authorized campus pickup"
            />
          </div>

          <div>
            <label
              htmlFor="student-name"
              className="block text-xs font-medium text-[var(--theme-text-muted)]"
            >
              Student Full Name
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
              placeholder="e.g. Jordan Mercer"
              className="theme-input mt-1.5 h-11 w-full rounded-xl px-3.5 text-sm aria-[invalid=true]:border-rose-500/70"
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
                Grade Level (6–12)
              </label>
              <input
                id="student-grade"
                type="number"
                min={6}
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
                className="theme-input mt-1.5 h-11 w-full rounded-xl px-3.5 font-mono text-sm tabular-nums aria-[invalid=true]:border-rose-500/70"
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
                Enrollment Status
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
                className="theme-input mt-1.5 h-11 w-full rounded-xl px-3.5 text-sm"
              >
                <option value="Active">Active</option>
                <option value="Probation">Probation</option>
                <option value="Graduated">Graduated</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="guardian-name"
              className="block text-xs font-medium text-[var(--theme-text-muted)]"
            >
              Primary Guardian Name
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
              placeholder="e.g. Elena Mercer"
              className="theme-input mt-1.5 h-11 w-full rounded-xl px-3.5 text-sm aria-[invalid=true]:border-rose-500/70"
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
                Guardian Phone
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
                placeholder="(503) 555-0190"
                className="theme-input mt-1.5 h-11 w-full rounded-xl px-3.5 text-sm aria-[invalid=true]:border-rose-500/70"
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
                Guardian Email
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
                placeholder="guardian@example.org"
                className="theme-input mt-1.5 h-11 w-full rounded-xl px-3.5 text-sm aria-[invalid=true]:border-rose-500/70"
              />
              {errors.guardianEmail ? (
                <p id="guardian-email-error" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.guardianEmail}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[var(--theme-border)] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] px-4 py-2 text-sm font-medium text-[var(--theme-text-muted)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none"
            >
              Cancel
            </button>
            <NeuronButton type="submit" variant="emerald" size="md">
              Complete Enrollment
            </NeuronButton>
          </div>
        </form>
      </div>
    </div>
  );
}
