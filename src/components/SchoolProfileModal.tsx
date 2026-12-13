import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Building2, MapPin, RotateCcw, X } from 'lucide-react';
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
      className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-sm animate-fade-in motion-reduce:animate-none"
      />

      <div className="theme-surface-card relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-5 shadow-2xl animate-fade-in-up opacity-0 sm:p-6 motion-reduce:animate-none motion-reduce:opacity-100">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--theme-border)] pb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[rgba(var(--theme-primary-rgb),0.14)] text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.3)]">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="school-profile-title"
                className="font-display text-lg font-semibold text-[var(--theme-text)]"
              >
                School Identity, Logo &amp; Location
              </h2>
              <p className="text-xs text-[var(--theme-text-subtle)]">
                Applied across the navigation shell, ID cards, fee receipts, payslips, and transcripts
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close school identity settings"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-[var(--theme-text-subtle)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <PhotoUploadField
            label="Official School Crest / Logo"
            value={form.logoDataUrl ?? ''}
            onChange={(logoDataUrl) => setForm((prev) => ({ ...prev, logoDataUrl }))}
            previewName={form.name}
            shape="logo"
            helperText="Displayed in the sidebar lockup, campus overview, ID passes, receipts, and PDF printouts."
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[var(--theme-text-muted)]">
                Institution Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                className="theme-input mt-1.5 h-10 w-full rounded-xl px-3.5 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--theme-text-muted)]">
                School Registration Code
              </label>
              <input
                type="text"
                value={form.schoolCode}
                onChange={(e) => setForm((prev) => ({ ...prev, schoolCode: e.target.value }))}
                className="theme-input mt-1.5 h-10 w-full rounded-xl px-3.5 font-mono text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--theme-text-muted)]">
              Campus Tagline / Accreditation Line
            </label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm((prev) => ({ ...prev, tagline: e.target.value }))}
              className="theme-input mt-1.5 h-10 w-full rounded-xl px-3.5 text-sm"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-[var(--theme-text-muted)]">
              <MapPin className="h-3.5 w-3.5 text-[var(--theme-primary-text)]" aria-hidden="true" />
              <span>Campus Street Address / Location</span>
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
              className="theme-input mt-1.5 h-10 w-full rounded-xl px-3.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-[var(--theme-text-muted)]">
                Campus Phone
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                className="theme-input mt-1.5 h-10 w-full rounded-xl px-3.5 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--theme-text-muted)]">
                Registrar Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                className="theme-input mt-1.5 h-10 w-full rounded-xl px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--theme-text-muted)]">
                Website
              </label>
              <input
                type="text"
                value={form.website}
                onChange={(e) => setForm((prev) => ({ ...prev, website: e.target.value }))}
                className="theme-input mt-1.5 h-10 w-full rounded-xl px-3.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[var(--theme-text-muted)]">
                Principal / Dean Signatory
              </label>
              <input
                type="text"
                value={form.principalName}
                onChange={(e) => setForm((prev) => ({ ...prev, principalName: e.target.value }))}
                className="theme-input mt-1.5 h-10 w-full rounded-xl px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--theme-text-muted)]">
                Academic Year
              </label>
              <input
                type="text"
                value={form.academicYear}
                onChange={(e) => setForm((prev) => ({ ...prev, academicYear: e.target.value }))}
                className="theme-input mt-1.5 h-10 w-full rounded-xl px-3.5 font-mono text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--theme-border)] pt-4">
            <button
              type="button"
              onClick={() => setForm(DEFAULT_SCHOOL_PROFILE)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] px-3 py-2 text-xs font-medium text-[var(--theme-text-muted)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Restore Campus Defaults</span>
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] px-4 py-2 text-sm font-medium text-[var(--theme-text-muted)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]"
              >
                Cancel
              </button>
              <NeuronButton type="submit" variant="emerald" size="md">
                Save Campus Identity
              </NeuronButton>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
