import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { NeuronButton } from './NeuronButton';
import { PhotoUploadField } from './PhotoUploadField';

export type FieldInputType =
  | 'text'
  | 'number'
  | 'select'
  | 'date'
  | 'textarea'
  | 'array'
  | 'photo';

export type FieldValue = string | number | string[];

export interface FieldConfig<TForm extends Record<string, FieldValue>> {
  key: keyof TForm & string;
  label: string;
  type: FieldInputType;
  placeholder?: string;
  options?: string[];
  required?: boolean;
  min?: number;
  max?: number;
  step?: number;
}

export interface EntityFormModalProps<TForm extends Record<string, FieldValue>> {
  open: boolean;
  title: string;
  subtitle?: string;
  submitLabel: string;
  fields: Array<FieldConfig<TForm>>;
  initialValues: TForm;
  onClose: () => void;
  onSubmit: (values: TForm) => void;
}

function parseTagList(raw: string): string[] {
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

export function EntityFormModal<TForm extends Record<string, FieldValue>>({
  open,
  title,
  subtitle,
  submitLabel,
  fields,
  initialValues,
  onClose,
  onSubmit,
}: EntityFormModalProps<TForm>) {
  const { t, b, n, localizeValue } = useLanguage();
  const [values, setValues] = useState<TForm>(initialValues);
  const [arrayDrafts, setArrayDrafts] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Partial<Record<keyof TForm & string, string>>>({});

  useEffect(() => {
    if (open) {
      setValues(initialValues);
      const nextDrafts: Record<string, string> = {};
      for (const field of fields) {
        if (field.type === 'array') {
          const rawVal = initialValues[field.key];
          nextDrafts[field.key] = Array.isArray(rawVal)
            ? rawVal.join(', ')
            : String(rawVal ?? '');
        }
      }
      setArrayDrafts(nextDrafts);
      setErrors({});
    }
  }, [open, initialValues, fields]);

  useEffect(() => {
    if (!open) {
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

  const updateField = (key: keyof TForm & string, nextVal: FieldValue): void => {
    setValues((prev) => ({
      ...prev,
      [key]: nextVal,
    }));
    setErrors((prev) => {
      if (!prev[key]) {
        return prev;
      }
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const nextErrors: Partial<Record<keyof TForm & string, string>> = {};
    const finalizedValues: TForm = { ...values };

    for (const field of fields) {
      const isRequired = field.required !== false;

      if (field.type === 'array') {
        const parsed = parseTagList(arrayDrafts[field.key] ?? '');
        if (isRequired && parsed.length === 0) {
          nextErrors[field.key] = b(
            `Enter at least one item for ${field.label.toLowerCase()}.`,
            `${field.label}-এর জন্য কমপক্ষে একটি তথ্য লিখুন।`
          );
        } else {
          finalizedValues[field.key] = parsed as TForm[typeof field.key];
        }
        continue;
      }

      if (field.type === 'photo') {
        continue;
      }

      const raw = values[field.key];

      if (field.type === 'number') {
        const num = Number(raw);
        if (Number.isNaN(num)) {
          nextErrors[field.key] = t('common.validationNumber', { label: field.label });
          continue;
        }
        if (field.min !== undefined && num < field.min) {
          nextErrors[field.key] = t('common.validationMin', {
            label: field.label,
            min: n(field.min),
          });
          continue;
        }
        if (field.max !== undefined && num > field.max) {
          nextErrors[field.key] = t('common.validationMax', {
            label: field.label,
            max: n(field.max),
          });
          continue;
        }
      } else if (isRequired && String(raw ?? '').trim().length === 0) {
        nextErrors[field.key] = t('common.validationRequired', { label: field.label });
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmit(finalizedValues);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="entity-form-title"
      className="fixed inset-0 z-50 flex items-end justify-center p-2 sm:items-center sm:p-4"
    >
      <div
        onClick={onClose}
        className="ui-modal-backdrop fixed inset-0 bg-black/75 backdrop-blur-sm animate-fade-in motion-reduce:animate-none"
      />

      <div className="ui-modal-panel theme-surface-card relative z-10 max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-[22px] p-4 shadow-2xl animate-fade-in-up sm:p-6 motion-reduce:animate-none">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--theme-border)] pb-4">
          <div className="min-w-0">
            <h2
              id="entity-form-title"
              className="font-display text-lg font-semibold text-[var(--theme-text)]"
            >
              {title}
            </h2>
            {subtitle ? (
              <p className="mt-0.5 text-xs text-[var(--theme-text-subtle)]">{subtitle}</p>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.close')}
            className="flex h-12 w-12 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-[var(--theme-text-subtle)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          {fields.map((field) => {
            const error = errors[field.key];
            const inputId = `entity-field-${field.key}`;
            const errorId = `entity-error-${field.key}`;
            const val = values[field.key];

            if (field.type === 'photo') {
              return (
                <div key={field.key}>
                  <PhotoUploadField
                    label={field.label}
                    value={String(val ?? '')}
                    onChange={(nextUrl) => updateField(field.key, nextUrl)}
                    helperText={
                      field.placeholder ??
                      b(
                        'Upload JPG or PNG portrait for directories & ID cards',
                        'তালিকা ও পরিচয়পত্রের জন্য ছবি আপলোড করুন'
                      )
                    }
                  />
                </div>
              );
            }

            return (
              <div key={field.key}>
                <label
                  htmlFor={inputId}
                  className="block text-xs font-medium text-[var(--theme-text-muted)]"
                >
                  {field.label}
                </label>

                {field.type === 'select' ? (
                  <select
                    id={inputId}
                    value={String(val ?? '')}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? errorId : undefined}
                    onChange={(e) => updateField(field.key, e.target.value)}
                    className="theme-input mt-1.5 min-h-[48px] sm:h-11 sm:min-h-0 w-full rounded-xl px-3.5 text-base sm:text-sm aria-[invalid=true]:border-rose-500/70"
                  >
                    {(field.options ?? []).map((opt) => (
                      <option key={opt} value={opt}>
                        {localizeValue(opt)}
                      </option>
                    ))}
                  </select>
                ) : field.type === 'textarea' ? (
                  <textarea
                    id={inputId}
                    rows={3}
                    value={String(val ?? '')}
                    placeholder={field.placeholder}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? errorId : undefined}
                    onChange={(e) => updateField(field.key, e.target.value)}
                    className="theme-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-base sm:text-sm aria-[invalid=true]:border-rose-500/70"
                  />
                ) : field.type === 'number' ? (
                  <input
                    id={inputId}
                    type="number"
                    min={field.min}
                    max={field.max}
                    step={field.step}
                    value={String(val ?? '')}
                    placeholder={field.placeholder}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? errorId : undefined}
                    onChange={(e) =>
                      updateField(
                        field.key,
                        e.target.value === '' ? 0 : Number(e.target.value)
                      )
                    }
                    className="theme-input mt-1.5 min-h-[48px] sm:h-11 sm:min-h-0 w-full rounded-xl px-3.5 font-mono text-base sm:text-sm tabular-nums aria-[invalid=true]:border-rose-500/70"
                  />
                ) : field.type === 'array' ? (
                  <>
                    <input
                      id={inputId}
                      type="text"
                      value={arrayDrafts[field.key] ?? ''}
                      placeholder={
                        field.placeholder ?? b('Separate entries with commas', 'কমা দিয়ে আলাদা করে লিখুন')
                      }
                      aria-invalid={Boolean(error)}
                      aria-describedby={error ? errorId : undefined}
                      onChange={(e) => {
                        const rawText = e.target.value;
                        setArrayDrafts((prev) => ({ ...prev, [field.key]: rawText }));
                        updateField(field.key, parseTagList(rawText));
                      }}
                      className="theme-input mt-1.5 min-h-[48px] sm:h-11 sm:min-h-0 w-full rounded-xl px-3.5 text-base sm:text-sm aria-[invalid=true]:border-rose-500/70"
                    />
                    {parseTagList(arrayDrafts[field.key] ?? '').length > 0 ? (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {parseTagList(arrayDrafts[field.key] ?? '').map((tag, idx) => (
                          <span
                            key={`${tag}-${idx}`}
                            className="theme-segment-active inline-flex items-center rounded-md px-2 py-0.5 text-xs"
                          >
                            {localizeValue(tag)}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </>
                ) : (
                  <input
                    id={inputId}
                    type={field.type}
                    value={String(val ?? '')}
                    placeholder={field.placeholder}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? errorId : undefined}
                    onChange={(e) => updateField(field.key, e.target.value)}
                    className="theme-input mt-1.5 min-h-[48px] sm:h-11 sm:min-h-0 w-full rounded-xl px-3.5 text-base sm:text-sm aria-[invalid=true]:border-rose-500/70"
                  />
                )}

                {error ? (
                  <p id={errorId} className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {error}
                  </p>
                ) : null}
              </div>
            );
          })}

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[var(--theme-border)] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[48px] sm:min-h-[42px] rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] px-4 py-2 text-sm font-medium text-[var(--theme-text-muted)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none"
            >
              {t('common.cancel')}
            </button>
            <NeuronButton type="submit" variant="cyan" size="md">
              {submitLabel}
            </NeuronButton>
          </div>
        </form>
      </div>
    </div>
  );
}
