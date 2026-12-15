import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Building2, MapPin, RotateCcw, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { DEFAULT_SCHOOL_PROFILE } from '../lib/mediaStorage';
import type { SchoolProfile } from '../types/school';
import { NeuronButton } from './NeuronButton';
import { PhotoUploadField } from './PhotoUploadField';

export interface SchoolProfileModalProps {
  open: boolean;
  profile: SchoolProfile;
  onClose: () => void;
  onSave: (nextProfile: SchoolProfile) => void;
}

export function SchoolProfileModal({
  open,
  profile,
  onClose,
  onSave,
}: SchoolProfileModalProps) {
  const { b, t } = useLanguage();
  const [form, setForm] = useState<SchoolProfile>(profile);

  useEffect(() => {
    if (open) {
      setForm(profile);
    }
  }, [open, profile]);

  useEffect(() => {
    if (!open) {
      return;
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    onSave({
      ...form,
      name: form.name.trim() || DEFAULT_SCHOOL_PROFILE.name,
      tagline: form.tagline.trim() || DEFAULT_SCHOOL_PROFILE.tagline,
      address: form.address.trim() || DEFAULT_SCHOOL_PROFILE.address,
      phone: form.phone.trim() || DEFAULT_SCHOOL_PROFILE.phone,
      email: form.email.trim() || DEFAULT_SCHOOL_PROFILE.email,
      website: form.website.trim() || DEFAULT_SCHOOL_PROFILE.website,
      principalName: form.principalName.trim() || DEFAULT_SCHOOL_PROFILE.principalName,
      schoolCode: form.schoolCode.trim() || DEFAULT_SCHOOL_PROFILE.schoolCode,
      academicYear: form.academicYear.trim() || DEFAULT_SCHOOL_PROFILE.academicYear,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="school-profile-title"
      className="fixed inset-0 z-50 flex items-end justify-center p-2 sm:items-center sm:p-4"
    >
      <div
        onClick={onClose}
        className="ui-modal-backdrop fixed inset-0 bg-black/75 backdrop-blur-sm animate-fade-in motion-reduce:animate-none"
      />

      <div className="ui-modal-panel theme-surface-card relative z-10 max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl p-4 shadow-2xl animate-fade-in-up sm:p-6 motion-reduce:animate-none">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--theme-border)] pb-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[rgba(var(--theme-primary-rgb),0.14)] text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.3)]">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="school-profile-title"
                className="font-display text-lg font-semibold text-[var(--theme-text)]"
              >
                {b('School Identity, Logo & Location', 'প্রতিষ্ঠানের পরিচয়, লোগো ও ঠিকানা')}
              </h2>
              <p className="text-xs text-[var(--theme-text-subtle)]">
                {b(
                  'Applied across the navigation shell, ID cards, fee receipts, payslips, and transcripts',
                  'মেনু, পরিচয়পত্র, বেতন রসিদ, পে-স্লিপ ও নম্বরপত্রে প্রদর্শিত হয়'
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.close')}
            className="flex h-12 w-12 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-[var(--theme-text-subtle)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <PhotoUploadField
            label={b('Official School Crest / Logo', 'প্রতিষ্ঠানের লোগো বা প্রতীক')}
            value={form.logoDataUrl ?? ''}
            onChange={(logoDataUrl) => setForm((prev) => ({ ...prev, logoDataUrl }))}
            previewName={form.name}
            shape="logo"
            helperText={b(
              'Displayed in the sidebar lockup, campus overview, ID passes, receipts, and PDF printouts.',
              'সাইডবার, ক্যাম্পাস পরিচিতি, পরিচয়পত্র, রসিদ ও মুদ্রিত নথিতে প্রদর্শিত হবে।'
            )}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[var(--theme-text-muted)]">
                {b('Institution Name', 'প্রতিষ্ঠানের নাম')}
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                className="theme-input mt-1.5 min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-xl px-3.5 text-base sm:text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--theme-text-muted)]">
                {b('School Registration Code', 'প্রতিষ্ঠান কোড / ইআইআইএন')}
              </label>
              <input
                type="text"
                value={form.schoolCode}
                onChange={(e) => setForm((prev) => ({ ...prev, schoolCode: e.target.value }))}
                className="theme-input mt-1.5 min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-xl px-3.5 font-mono text-base sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--theme-text-muted)]">
              {b('Campus Tagline / Accreditation Line', 'প্রতিষ্ঠানের স্লোগান বা স্বীকৃতি বিবরণ')}
            </label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm((prev) => ({ ...prev, tagline: e.target.value }))}
              className="theme-input mt-1.5 min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-xl px-3.5 text-base sm:text-sm"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-[var(--theme-text-muted)]">
              <MapPin className="h-3.5 w-3.5 text-[var(--theme-primary-text)]" aria-hidden="true" />
              <span>{b('Campus Street Address / Location', 'ক্যাম্পাসের ঠিকানা')}</span>
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
              className="theme-input mt-1.5 min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-xl px-3.5 text-base sm:text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-[var(--theme-text-muted)]">
                {b('Campus Phone', 'ক্যাম্পাস ফোন')}
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                className="theme-input mt-1.5 min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-xl px-3.5 font-mono text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--theme-text-muted)]">
                {b('Registrar Email', 'দাপ্তরিক ইমেইল')}
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                className="theme-input mt-1.5 min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-xl px-3.5 text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--theme-text-muted)]">
                {b('Website', 'ওয়েবসাইট')}
              </label>
              <input
                type="text"
                value={form.website}
                onChange={(e) => setForm((prev) => ({ ...prev, website: e.target.value }))}
                className="theme-input mt-1.5 min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-xl px-3.5 text-base sm:text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[var(--theme-text-muted)]">
                {b('Principal / Headmaster Signatory', 'অধ্যক্ষ / প্রধান শিক্ষকের নাম')}
              </label>
              <input
                type="text"
                value={form.principalName}
                onChange={(e) => setForm((prev) => ({ ...prev, principalName: e.target.value }))}
                className="theme-input mt-1.5 min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-xl px-3.5 text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--theme-text-muted)]">
                {b('Academic Session', 'শিক্ষাবর্ষ')}
              </label>
              <input
                type="text"
                value={form.academicYear}
                onChange={(e) => setForm((prev) => ({ ...prev, academicYear: e.target.value }))}
                className="theme-input mt-1.5 min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-xl px-3.5 font-mono text-base sm:text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--theme-border)] pt-4">
            <button
              type="button"
              onClick={() => setForm(DEFAULT_SCHOOL_PROFILE)}
              className="inline-flex min-h-[48px] sm:min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] px-3 py-2 text-xs font-medium text-[var(--theme-text-muted)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{b('Restore Defaults', 'পূর্বাবস্থায় ফেরান')}</span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[48px] sm:min-h-[40px] rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] px-4 py-2 text-sm font-medium text-[var(--theme-text-muted)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]"
              >
                {t('common.cancel')}
              </button>
              <NeuronButton type="submit" variant="emerald" size="md">
                {b('Save Campus Identity', 'প্রতিষ্ঠানের তথ্য সংরক্ষণ')}
              </NeuronButton>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
