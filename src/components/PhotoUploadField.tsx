import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { Camera, Trash2, Upload } from 'lucide-react';
import { compressImageFile } from '../lib/mediaStorage';

export interface PhotoUploadFieldProps {
  label?: string;
  value: string;
  onChange: (dataUrl: string) => void;
  previewName?: string;
  helperText?: string;
  shape?: 'square' | 'logo';
}

export function PhotoUploadField({
  label = 'Profile Photograph',
  value,
  onChange,
  previewName = 'Portrait',
  helperText = 'JPG, PNG or WebP · automatically resized for ID cards & directories',
  shape = 'square',
}: PhotoUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    setErrorMsg('');
    setUploading(true);
    try {
      const compressed = await compressImageFile(file, shape === 'logo' ? 300 : 256);
      onChange(compressed);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to process image.');
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  return (
    <div className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] p-3">
      <div className="flex items-center gap-3.5">
        <div
          className={`flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--theme-border)] ${
            shape === 'logo' ? 'bg-white' : 'bg-[var(--theme-surface)]'
          }`}
        >
          {value ? (
            <img
              src={value}
              alt={previewName}
              className="h-full w-full object-cover"
            />
          ) : (
            <Camera className="h-6 w-6 text-[var(--theme-text-subtle)]" aria-hidden="true" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-[var(--theme-text)]">{label}</p>
          <p className="mt-0.5 text-[11px] leading-snug text-[var(--theme-text-subtle)]">
            {helperText}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={(e) => void handleFileChange(e)}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(var(--theme-primary-rgb),0.32)] bg-[rgba(var(--theme-primary-rgb),0.12)] px-2.5 py-1 text-xs font-medium text-[var(--theme-primary-text)] transition-colors hover:bg-[rgba(var(--theme-primary-rgb),0.2)] disabled:opacity-60"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{uploading ? 'Processing...' : value ? 'Replace Photo' : 'Upload Photo'}</span>
            </button>

            {value ? (
              <button
                type="button"
                onClick={() => onChange('')}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-700 dark:text-rose-300 transition-colors hover:bg-rose-500/20"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Remove</span>
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {errorMsg ? (
        <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">{errorMsg}</p>
      ) : null}
    </div>
  );
}
