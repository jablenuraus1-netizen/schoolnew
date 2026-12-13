import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { X } from 'lucide-react';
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
          nextErrors[field.key] = `Enter at least one item for ${field.label.toLowerCase()}.`;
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
          nextErrors[field.key] = `Enter a valid number for ${field.label.toLowerCase()}.`;
          continue;
        }
        if (field.min !== undefined && num < field.min) {
          nextErrors[field.key] = `${field.label} must be at least ${field.min}.`;
          continue;
        }
        if (field.max !== undefined && num > field.max) {
          nextErrors[field.key] = `${field.label} must be at most ${field.max}.`;
          continue;
        }
      } else if (isRequired && String(raw ?? '').trim().length === 0) {
        nextErrors[field.key] = `${field.label} is required.`;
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
      className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-sm animate-fade-in motion-reduce:animate-none"
      />

      <div className="theme-surface-card relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl p-5 shadow-2xl animate-fade-in-up opacity-0 sm:p-6 motion-reduce:animate-none motion-reduce:opacity-100">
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
            aria-label="Close form modal"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-[var(--theme-text-subtle)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none"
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
                    helperText={field.placeholder ?? 'Upload JPG or PNG portrait for directories & ID cards'}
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
                    className="theme-input mt-1.5 h-11 w-full rounded-xl px-3.5 text-sm aria-[invalid=true]:border-rose-500/70"
                  >
                    {(field.options ?? []).map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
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
                    className="theme-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm aria-[invalid=true]:border-rose-500/70"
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
                    className="theme-input mt-1.5 h-11 w-full rounded-xl px-3.5 font-mono text-sm tabular-nums aria-[invalid=true]:border-rose-500/70"
                  />
                ) : field.type === 'array' ? (
                  <>
                    <input
                      id={inputId}
                      type="text"
                      value={arrayDrafts[field.key] ?? ''}
                      placeholder={field.placeholder ?? 'Separate entries with commas'}
                      aria-invalid={Boolean(error)}
                      aria-describedby={error ? errorId : undefined}
                      onChange={(e) => {
                        const rawText = e.target.value;
                        setArrayDrafts((prev) => ({ ...prev, [field.key]: rawText }));
                        updateField(field.key, parseTagList(rawText));
                      }}
                      className="theme-input mt-1.5 h-11 w-full rounded-xl px-3.5 text-sm aria-[invalid=true]:border-rose-500/70"
                    />
                    {parseTagList(arrayDrafts[field.key] ?? '').length > 0 ? (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {parseTagList(arrayDrafts[field.key] ?? '').map((tag, idx) => (
                          <span
                            key={`${tag}-${idx}`}
                            className="theme-segment-active inline-flex items-center rounded-md px-2 py-0.5 text-xs"
                          >
                            {tag}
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
                    className="theme-input mt-1.5 h-11 w-full rounded-xl px-3.5 text-sm aria-[invalid=true]:border-rose-500/70"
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

          <div className="flex items-center justify-end gap-3 border-t border-[var(--theme-border)] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] px-4 py-2 text-sm font-medium text-[var(--theme-text-muted)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none"
            >
              Cancel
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
