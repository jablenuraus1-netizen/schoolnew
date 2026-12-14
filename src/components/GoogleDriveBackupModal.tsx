import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cloud,
  CloudUpload,
  Download,
  ExternalLink,
  FolderSync,
  HardDriveDownload,
  Loader2,
  RefreshCw,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import {
  clearDriveAccessToken,
  getDriveAccessToken,
  signInWithGoogle,
  subscribeDriveAccessToken,
} from '../lib/firebase';
import {
  DriveUnauthorizedError,
  buildCampusBackupSnapshot,
  createDriveBackup,
  createDriveModuleExport,
  deleteDriveBackup,
  downloadDriveBackup,
  listDriveBackups,
  overwriteDriveBackup,
} from '../lib/googleDriveBackup';
import type {
  CampusBackupCollections,
  CampusBackupSnapshot,
  DriveBackupFile,
} from '../lib/googleDriveBackup';
import { getAllEntityPhotos } from '../lib/mediaStorage';
import type { SchoolProfile, ToastTone } from '../types/school';

export interface GoogleDriveBackupModalProps {
  open: boolean;
  userEmail: string | null;
  userName: string | null;
  schoolProfile: SchoolProfile;
  collections: CampusBackupCollections;
  onRestoreSnapshot: (snapshot: CampusBackupSnapshot) => void;
  onNotify: (title: string, description: string, tone?: ToastTone) => void;
  onClose: () => void;
}

type PendingAction =
  | { kind: 'restore'; file: DriveBackupFile }
  | { kind: 'overwrite'; file: DriveBackupFile }
  | { kind: 'delete'; file: DriveBackupFile };

function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function formatModifiedDate(iso: string): string {
  if (!iso) return 'Unknown date';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

function GoogleSignInMaterialButton({
  onClick,
  loading,
  label = 'Sign in with Google',
}: {
  onClick: () => void;
  loading: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="gsi-material-button inline-flex min-h-[44px] items-center justify-center gap-3 rounded-full border border-[#747775]/40 bg-white px-5 py-2.5 text-sm font-medium text-[#1f1f1f] shadow-sm transition-all duration-150 hover:bg-[#f7f8f8] hover:shadow active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
    >
      <span className="gsi-material-button-icon flex h-5 w-5 shrink-0 items-center justify-center">
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin text-[#4285F4]" aria-hidden="true" />
        ) : (
          <svg
            version="1.1"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 48 48"
            style={{ display: 'block', width: '20px', height: '20px' }}
            aria-hidden="true"
          >
            <path
              fill="#EA4335"
              d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
            />
            <path
              fill="#4285F4"
              d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
            />
            <path
              fill="#FBBC05"
              d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
            />
            <path
              fill="#34A853"
              d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
            />
            <path fill="none" d="M0 0h48v48H0z" />
          </svg>
        )}
      </span>
      <span className="gsi-material-button-contents whitespace-nowrap">{label}</span>
    </button>
  );
}

type SaveTarget = 'full' | keyof CampusBackupCollections;

const MODULE_EXPORT_OPTIONS: ReadonlyArray<{
  key: keyof CampusBackupCollections;
  label: string;
}> = [
  { key: 'students', label: 'Students Directory' },
  { key: 'faculty', label: 'Faculty & Teaching Load' },
  { key: 'staff', label: 'Staff HR & Payroll' },
  { key: 'substitutes', label: 'Substitute Teachers' },
  { key: 'invoices', label: 'Finance & Fee Invoices' },
  { key: 'routes', label: 'Transport Bus Routes' },
  { key: 'timetable', label: 'Timetable Schedule' },
  { key: 'exams', label: 'Exams & Assessments' },
  { key: 'reports', label: 'Report Cards & Transcripts' },
  { key: 'homework', label: 'Homework & Assignments' },
  { key: 'courses', label: 'Courses & Curriculum' },
  { key: 'assignments', label: 'Subject Assignments' },
  { key: 'admissions', label: 'Admissions Applications' },
  { key: 'leaveRequests', label: 'Staff Leave Requests' },
  { key: 'parents', label: 'Parent & Guardian Directory' },
  { key: 'books', label: 'Library Catalog' },
  { key: 'dormRooms', label: 'Hostel & Dorm Rooms' },
  { key: 'menus', label: 'Cafeteria Menus' },
  { key: 'inventory', label: 'Inventory & Assets' },
  { key: 'medicalRecords', label: 'Health & Medical Records' },
  { key: 'clubs', label: 'Clubs & Activities' },
  { key: 'incidents', label: 'Behavior & Discipline' },
  { key: 'events', label: 'Events & Calendar' },
  { key: 'notices', label: 'Campus Notices' },
  { key: 'announcements', label: 'Campus Announcements' },
];

export function GoogleDriveBackupModal({
  open,
  userEmail,
  userName,
  schoolProfile,
  collections,
  onRestoreSnapshot,
  onNotify,
  onClose,
}: GoogleDriveBackupModalProps) {
  const [driveToken, setDriveToken] = useState<string | null>(() => getDriveAccessToken());
  const [backups, setBackups] = useState<DriveBackupFile[]>([]);
  const [backupLabel, setBackupLabel] = useState<string>('');
  const [saveTarget, setSaveTarget] = useState<SaveTarget>('full');
  const [exportFormat, setExportFormat] = useState<'csv' | 'json'>('csv');
  const [lastSavedFile, setLastSavedFile] = useState<DriveBackupFile | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState<boolean>(false);
  const [isLoadingList, setIsLoadingList] = useState<boolean>(false);
  const [isBackingUp, setIsBackingUp] = useState<boolean>(false);
  const [busyActionId, setBusyActionId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    return subscribeDriveAccessToken((token) => {
      setDriveToken(token);
    });
  }, []);

  const fetchBackups = useCallback(
    async (token: string) => {
      setIsLoadingList(true);
      setErrorMessage(null);
      try {
        const files = await listDriveBackups(token);
        setBackups(files);
      } catch (err) {
        if (err instanceof DriveUnauthorizedError) {
          clearDriveAccessToken();
          setErrorMessage(err.message);
        } else {
          setErrorMessage(
            err instanceof Error ? err.message : 'Unable to fetch backups from Google Drive.'
          );
        }
      } finally {
        setIsLoadingList(false);
      }
    },
    []
  );

  useEffect(() => {
    if (!open) {
      setPendingAction(null);
      setErrorMessage(null);
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        if (pendingAction) {
          setPendingAction(null);
        } else {
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    if (driveToken) {
      void fetchBackups(driveToken);
    }

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, driveToken, fetchBackups, pendingAction, onClose]);

  const summary = useMemo(() => {
    const photoCount = Object.keys(getAllEntityPhotos()).length;
    const totalRecords = Object.values(collections).reduce(
      (sum, list) => sum + (Array.isArray(list) ? list.length : 0),
      0
    );
    return {
      students: collections.students.length,
      facultyAndStaff: collections.faculty.length + collections.staff.length,
      routes: collections.routes.length,
      photos: photoCount,
      totalRecords,
    };
  }, [collections]);

  if (!open) {
    return null;
  }

  const needsAuth = !driveToken;

  const handleGoogleConnect = async (): Promise<void> => {
    setIsAuthenticating(true);
    setErrorMessage(null);
    try {
      const result = await signInWithGoogle();
      if (!result.accessToken) {
        setErrorMessage(
          'Google sign-in completed, but Google Drive access was not granted. Please try again and allow Drive access.'
        );
        return;
      }
      setDriveToken(result.accessToken);
      onNotify(
        'Google Drive Connected',
        `Ready to back up ${schoolProfile.name} to Google Drive.`,
        'success'
      );
      await fetchBackups(result.accessToken);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Google sign-in was cancelled or failed.'
      );
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleCreateBackup = async (): Promise<void> => {
    if (!driveToken) return;
    setIsBackingUp(true);
    setErrorMessage(null);
    try {
      let created: DriveBackupFile;
      if (saveTarget === 'full') {
        const snapshot = buildCampusBackupSnapshot(
          schoolProfile,
          collections,
          userEmail ?? userName ?? 'Campus Administrator',
          backupLabel
        );
        created = await createDriveBackup(driveToken, snapshot, backupLabel);
      } else {
        const option = MODULE_EXPORT_OPTIONS.find((opt) => opt.key === saveTarget);
        const rows = collections[saveTarget] as unknown as Array<Record<string, unknown>>;
        created = await createDriveModuleExport(
          driveToken,
          saveTarget,
          option?.label ?? String(saveTarget),
          rows,
          exportFormat,
          schoolProfile.schoolCode,
          backupLabel
        );
      }
      setBackups((prev) => [created, ...prev]);
      setLastSavedFile(created);
      setBackupLabel('');
      onNotify(
        'Saved to Google Drive',
        `${created.name} (${formatFileSize(created.size)}) saved to Drive.`,
        'success'
      );
    } catch (err) {
      if (err instanceof DriveUnauthorizedError) {
        clearDriveAccessToken();
        setErrorMessage(err.message);
      } else {
        setErrorMessage(err instanceof Error ? err.message : 'Save to Google Drive failed.');
      }
    } finally {
      setIsBackingUp(false);
    }
  };

  const handleLocalDownload = (): void => {
    const snapshot = buildCampusBackupSnapshot(
      schoolProfile,
      collections,
      userEmail ?? userName ?? 'Campus Administrator',
      backupLabel
    );
    const json = JSON.stringify(snapshot, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 10);
    anchor.href = url;
    anchor.download = `oakridge-backup-${stamp}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    onNotify('Local Backup Exported', 'Downloaded JSON snapshot to your device.', 'info');
  };

  const executeConfirmedAction = async (): Promise<void> => {
    if (!pendingAction || !driveToken) return;
    const { kind, file } = pendingAction;
    setBusyActionId(file.id);
    setErrorMessage(null);

    try {
      if (kind === 'restore') {
        const snapshot = await downloadDriveBackup(driveToken, file.id);
        onRestoreSnapshot(snapshot);
        onNotify(
          'Backup Restored',
          `Loaded ${snapshot.collections.students.length} students and all module records from ${file.name}.`,
          'success'
        );
        setPendingAction(null);
      } else if (kind === 'overwrite') {
        const snapshot = buildCampusBackupSnapshot(
          schoolProfile,
          collections,
          userEmail ?? userName ?? 'Campus Administrator',
          file.name
        );
        const updated = await overwriteDriveBackup(driveToken, file.id, snapshot);
        setBackups((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
        onNotify('Backup Updated', `Overwrote ${updated.name} in Google Drive.`, 'success');
        setPendingAction(null);
      } else if (kind === 'delete') {
        await deleteDriveBackup(driveToken, file.id);
        setBackups((prev) => prev.filter((item) => item.id !== file.id));
        onNotify('Backup Deleted', `Removed ${file.name} from Google Drive.`, 'warning');
        setPendingAction(null);
      }
    } catch (err) {
      if (err instanceof DriveUnauthorizedError) {
        clearDriveAccessToken();
        setPendingAction(null);
        setErrorMessage(err.message);
      } else {
        setErrorMessage(err instanceof Error ? err.message : 'Drive action failed.');
        setPendingAction(null);
      }
    } finally {
      setBusyActionId(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="drive-backup-title"
      className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
    >
      <div
        onClick={onClose}
        className="ui-modal-backdrop fixed inset-0 bg-black/75 backdrop-blur-sm animate-fade-in motion-reduce:animate-none"
      />

      <div className="ui-modal-panel theme-surface-card relative z-10 max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl p-5 shadow-2xl animate-fade-in-up sm:p-6 motion-reduce:animate-none">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] pb-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] text-[var(--accent)]">
              <Cloud className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="drive-backup-title"
                className="m-0 font-display text-[18px] font-semibold text-[var(--text)] wrap-anywhere"
              >
                Save Data to Google Drive
              </h2>
              <p className="m-0 mt-0.5 text-[12px] text-[var(--text-muted)] wrap-anywhere">
                Save full 27-module snapshots or individual module CSV/JSON files to your &ldquo;Oakridge Academy Backups&rdquo; Drive folder
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Google Drive backup modal"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-muted)] hover:text-[var(--text)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Snapshot Preview Stats */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="ui-no-lift rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] p-3">
            <p className="m-0 text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
              Students
            </p>
            <p className="m-0 mt-1 font-mono text-[16px] font-bold text-[var(--text)] tabular-nums">
              {summary.students}
            </p>
          </div>
          <div className="ui-no-lift rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] p-3">
            <p className="m-0 text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
              Staff &amp; Faculty
            </p>
            <p className="m-0 mt-1 font-mono text-[16px] font-bold text-[var(--text)] tabular-nums">
              {summary.facultyAndStaff}
            </p>
          </div>
          <div className="ui-no-lift rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] p-3">
            <p className="m-0 text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
              Photos Saved
            </p>
            <p className="m-0 mt-1 font-mono text-[16px] font-bold text-[var(--text)] tabular-nums">
              {summary.photos}
            </p>
          </div>
          <div className="ui-no-lift rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] p-3">
            <p className="m-0 text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
              Total Records
            </p>
            <p className="m-0 mt-1 font-mono text-[16px] font-bold text-[var(--accent)] tabular-nums">
              {summary.totalRecords}
            </p>
          </div>
        </div>

        {errorMessage ? (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-[var(--radius-sm)] border border-rose-500/40 bg-rose-500/12 p-3 text-[13px] text-rose-700 dark:text-rose-200"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="wrap-anywhere">{errorMessage}</span>
          </div>
        ) : null}

        {needsAuth ? (
          <div className="mt-5 flex flex-col items-center justify-center rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface-2)] p-6 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--accent)]">
              <FolderSync className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="m-0 text-[16px] font-semibold text-[var(--text)]">
              {userEmail ? 'Reconnect Google Drive Session' : 'Connect Your Google Drive'}
            </h3>
            <p className="m-0 mt-1.5 max-w-md text-[14px] text-[var(--text-muted)] wrap-anywhere">
              {userEmail
                ? `Signed in as ${userEmail}. Sign in with Google to unlock Drive backup access for this session.`
                : 'Sign in with Google to save school backups directly to your Drive and restore snapshots anytime.'}
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <GoogleSignInMaterialButton
                onClick={() => void handleGoogleConnect()}
                loading={isAuthenticating}
                label="Sign in with Google"
              />
              <button
                type="button"
                onClick={handleLocalDownload}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-[13px] font-medium text-[var(--text)] hover:bg-[var(--surface-2)]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download Local JSON</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-5">
            {/* Connected Account & Create Backup */}
            <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface-2)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
                <div className="flex items-center gap-2 text-[13px]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--success)]" aria-hidden="true" />
                  <span className="font-medium text-[var(--text)]">
                    Google Drive connected{userEmail ? ` (${userEmail})` : ''}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => void fetchBackups(driveToken)}
                  disabled={isLoadingList}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[12px] font-medium text-[var(--text)] hover:border-[var(--accent)] disabled:opacity-60"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${isLoadingList ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>Refresh</span>
                </button>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                <div className={saveTarget === 'full' ? 'sm:col-span-12' : 'sm:col-span-8'}>
                  <label
                    htmlFor="drive-save-target"
                    className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]"
                  >
                    Data to Save
                  </label>
                  <select
                    id="drive-save-target"
                    value={saveTarget}
                    onChange={(e) => setSaveTarget(e.target.value as SaveTarget)}
                    className="theme-input h-10 w-full rounded-[var(--radius-sm)] px-3 text-[13px] font-medium"
                  >
                    <option value="full">
                      Full Campus Backup (All 27 Modules + Photos + School Profile)
                    </option>
                    {MODULE_EXPORT_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label} ({collections[opt.key].length} records)
                      </option>
                    ))}
                  </select>
                </div>

                {saveTarget !== 'full' ? (
                  <div className="sm:col-span-4">
                    <label
                      htmlFor="drive-export-format"
                      className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]"
                    >
                      File Format
                    </label>
                    <select
                      id="drive-export-format"
                      value={exportFormat}
                      onChange={(e) => setExportFormat(e.target.value as 'csv' | 'json')}
                      className="theme-input h-10 w-full rounded-[var(--radius-sm)] px-3 text-[13px] font-medium"
                    >
                      <option value="csv">CSV (Google Sheets ready)</option>
                      <option value="json">JSON (Structured data)</option>
                    </select>
                  </div>
                ) : null}
              </div>

              <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
                <input
                  type="text"
                  value={backupLabel}
                  onChange={(e) => setBackupLabel(e.target.value)}
                  placeholder="Optional label (e.g. fall-midterm, before-payroll)"
                  aria-label="Optional backup label"
                  className="theme-input h-11 flex-1 rounded-[var(--radius-sm)] px-3.5 text-[14px]"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCreateBackup()}
                    disabled={isBackingUp}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 py-2 text-[13px] font-semibold text-[var(--on-accent)] hover:opacity-95 disabled:opacity-60"
                  >
                    {isBackingUp ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <CloudUpload className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>
                      {isBackingUp
                        ? 'Saving...'
                        : saveTarget === 'full'
                          ? 'Save Backup to Drive'
                          : `Save ${exportFormat.toUpperCase()} to Drive`}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleLocalDownload}
                    title="Download backup JSON to computer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-[13px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>JSON</span>
                  </button>
                </div>
              </div>

              {lastSavedFile ? (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-[12px]">
                  <span className="min-w-0 truncate font-medium text-emerald-700 dark:text-emerald-300">
                    Saved: {lastSavedFile.name} ({formatFileSize(lastSavedFile.size)})
                  </span>
                  {lastSavedFile.webViewLink ? (
                    <a
                      href={lastSavedFile.webViewLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 font-semibold text-emerald-700 underline hover:opacity-80 dark:text-emerald-300"
                    >
                      <span>Open in Drive</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              ) : null}
            </div>

            {/* Saved Backups List */}
            <div>
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <h3 className="m-0 text-[14px] font-semibold text-[var(--text)]">
                  Saved Google Drive Files ({backups.length})
                </h3>
                <span className="text-[12px] text-[var(--text-muted)]">
                  Folder: Oakridge Academy Backups
                </span>
              </div>

              {isLoadingList ? (
                <div className="flex items-center justify-center gap-2 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface-2)] p-8 text-[13px] text-[var(--text-muted)]">
                  <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" aria-hidden="true" />
                  <span>Loading saved files from Google Drive...</span>
                </div>
              ) : backups.length === 0 ? (
                <div className="ui-empty-state rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface-2)] p-6 text-center">
                  <p className="m-0 text-[14px] font-medium text-[var(--text)]">
                    No Google Drive files yet
                  </p>
                  <p className="m-0 mt-1 text-[12px] text-[var(--text-muted)]">
                    Click &ldquo;Save Backup to Drive&rdquo; above to save your first file to Google Drive.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {backups.map((file) => {
                    const isBusy = busyActionId === file.id;
                    const isSnapshot =
                      file.exportKind !== 'module' && file.mimeType !== 'text/csv';
                    return (
                      <div
                        key={file.id}
                        className="ui-list-item flex flex-col gap-3 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="m-0 truncate font-mono text-[13px] font-semibold text-[var(--text)]">
                              {file.name}
                            </p>
                            <span className="shrink-0 rounded bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--text-muted)]">
                              {file.mimeType === 'text/csv'
                                ? 'CSV'
                                : isSnapshot
                                  ? 'Full Backup'
                                  : 'Module JSON'}
                            </span>
                          </div>
                          <p className="m-0 mt-0.5 text-[12px] text-[var(--text-muted)] tabular-nums">
                            {formatModifiedDate(file.modifiedTime)} · {formatFileSize(file.size)}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                          {isSnapshot ? (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setPendingAction({ kind: 'restore', file })}
                                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-emerald-500/35 bg-emerald-500/12 px-3 py-1.5 text-[12px] font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/22 disabled:opacity-50"
                              >
                                <HardDriveDownload className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Restore</span>
                              </button>

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setPendingAction({ kind: 'overwrite', file })}
                                title="Overwrite this backup file with current workspace data"
                                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--text)] hover:border-[var(--accent)] disabled:opacity-50"
                              >
                                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Update</span>
                              </button>
                            </>
                          ) : null}

                          {file.webViewLink ? (
                            <a
                              href={file.webViewLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Open in Google Drive"
                              aria-label={`Open ${file.name} in Google Drive`}
                              className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text)]"
                            >
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          ) : null}

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setPendingAction({ kind: 'delete', file })}
                            aria-label={`Delete ${file.name}`}
                            title="Delete file from Google Drive"
                            className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-[var(--radius-sm)] border border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300 hover:bg-rose-500/20 disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Mandatory Explicit Confirmation Dialog for Mutating / Destructive Operations */}
        {pendingAction ? (
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="drive-confirm-title"
            className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          >
            <div
              onClick={() => setPendingAction(null)}
              className="ui-modal-backdrop fixed inset-0 bg-black/75 backdrop-blur-sm"
            />
            <div className="ui-modal-panel theme-surface-card relative z-10 w-full max-w-md rounded-2xl border border-[var(--border)] p-5 shadow-2xl">
              <div className="flex items-start gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    pendingAction.kind === 'delete'
                      ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                      : 'bg-amber-500/15 text-amber-600 dark:text-amber-300'
                  }`}
                >
                  <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3
                    id="drive-confirm-title"
                    className="m-0 text-[16px] font-semibold text-[var(--text)]"
                  >
                    {pendingAction.kind === 'restore'
                      ? 'Restore Google Drive Backup?'
                      : pendingAction.kind === 'overwrite'
                        ? 'Overwrite Backup File?'
                        : 'Delete Backup from Google Drive?'}
                  </h3>
                  <p className="m-0 mt-1.5 text-[13px] leading-[1.5] text-[var(--text-muted)] wrap-anywhere">
                    {pendingAction.kind === 'restore'
                      ? `Restore "${pendingAction.file.name}" (${formatModifiedDate(pendingAction.file.modifiedTime)})? This will replace your active campus records, profile, and uploaded photos with the backed-up snapshot.`
                      : pendingAction.kind === 'overwrite'
                        ? `Overwrite "${pendingAction.file.name}" in Google Drive with your current live campus data? The previous contents of this backup file will be replaced.`
                        : `Permanently delete "${pendingAction.file.name}" from Google Drive? This action cannot be undone.`}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setPendingAction(null)}
                  disabled={busyActionId !== null}
                  className="min-h-[42px] rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[13px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={busyActionId !== null}
                  onClick={() => void executeConfirmedAction()}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-[var(--radius-sm)] px-4 py-2 text-[13px] font-semibold disabled:opacity-60 ${
                    pendingAction.kind === 'delete'
                      ? 'bg-rose-600 text-white hover:bg-rose-500'
                      : 'bg-[var(--accent)] text-[var(--on-accent)] hover:opacity-95'
                  }`}
                >
                  {busyActionId ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : null}
                  <span>
                    {pendingAction.kind === 'restore'
                      ? 'Confirm Restore'
                      : pendingAction.kind === 'overwrite'
                        ? 'Confirm Overwrite'
                        : 'Confirm Delete'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
