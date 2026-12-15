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
import { useLanguage } from '../context/LanguageContext';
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

function formatFileSize(bytes: number, nFn: (v: string | number) => string): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '—';
  if (bytes < 1024) return `${nFn(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${nFn(kb.toFixed(1))} KB`;
  return `${nFn((kb / 1024).toFixed(2))} MB`;
}

function GoogleSignInMaterialButton({
  onClick,
  loading,
  label,
}: {
  onClick: () => void;
  loading: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="gsi-material-button inline-flex min-h-[48px] items-center justify-center gap-3 rounded-full border border-[#747775]/40 bg-white px-5 py-2.5 text-sm font-medium text-[#1f1f1f] shadow-sm transition-all duration-150 hover:bg-[#f7f8f8] hover:shadow active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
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

const MODULE_EXPORT_KEYS: ReadonlyArray<{
  key: keyof CampusBackupCollections;
  en: string;
  bn: string;
}> = [
  { key: 'students', en: 'Students Directory', bn: 'শিক্ষার্থী তালিকা' },
  { key: 'faculty', en: 'Faculty & Teaching Load', bn: 'শিক্ষকমণ্ডলী ও কর্মঘণ্টা' },
  { key: 'staff', en: 'Staff HR & Payroll', bn: 'মানবসম্পদ ও বেতনভাতা' },
  { key: 'substitutes', en: 'Substitute Teachers', bn: 'বদলি শিক্ষকমণ্ডলী' },
  { key: 'invoices', en: 'Finance & Fee Invoices', bn: 'বেতন, ফি ও চালান' },
  { key: 'routes', en: 'Transport Bus Routes', bn: 'পরিবহন বাস রুট' },
  { key: 'timetable', en: 'Timetable Schedule', bn: 'ক্লাস সময়সূচি' },
  { key: 'exams', en: 'Exams & Assessments', bn: 'পরীক্ষা ও মূল্যায়ন' },
  { key: 'reports', en: 'Report Cards & Transcripts', bn: 'নম্বরপত্র ও ফলাফল' },
  { key: 'homework', en: 'Homework & Assignments', bn: 'বাড়ির কাজ ও অনুশীলনী' },
  { key: 'courses', en: 'Courses & Curriculum', bn: 'পাঠ্যক্রম ও বিষয়' },
  { key: 'assignments', en: 'Subject Assignments', bn: 'বিষয় বণ্টন' },
  { key: 'admissions', en: 'Admissions Applications', bn: 'ভর্তি আবেদন' },
  { key: 'leaveRequests', en: 'Staff Leave Requests', bn: 'ছুটির আবেদন' },
  { key: 'parents', en: 'Parent & Guardian Directory', bn: 'অভিভাবক নির্দেশিকা' },
  { key: 'books', en: 'Library Catalog', bn: 'গ্রন্থাগার তালিকা' },
  { key: 'dormRooms', en: 'Hostel & Dorm Rooms', bn: 'ছাত্রাবাস ও কক্ষ' },
  { key: 'menus', en: 'Cafeteria Menus', bn: 'ভোজনালয় ও খাদ্যতালিকা' },
  { key: 'inventory', en: 'Inventory & Assets', bn: 'সম্পদ ও সরঞ্জাম' },
  { key: 'medicalRecords', en: 'Health & Medical Records', bn: 'স্বাস্থ্য ও চিকিৎসা নথি' },
  { key: 'clubs', en: 'Clubs & Activities', bn: 'ক্লাব ও সহশিক্ষা' },
  { key: 'incidents', en: 'Behavior & Discipline', bn: 'আচরণ ও শৃঙ্খলা' },
  { key: 'events', en: 'Events & Calendar', bn: 'অনুষ্ঠান ও বর্ষপঞ্জি' },
  { key: 'notices', en: 'Campus Notices', bn: 'ক্যাম্পাস নোটিশ' },
  { key: 'announcements', en: 'Campus Announcements', bn: 'ক্যাম্পাস ঘোষণা' },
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
  const { b, n, t, formatDhakaDate, localizeValue } = useLanguage();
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
            err instanceof Error
              ? err.message
              : b('Unable to fetch backups from Google Drive.', 'গুগল ড্রাইভ থেকে ফাইল লোড করা যায়নি।')
          );
        }
      } finally {
        setIsLoadingList(false);
      }
    },
    [b]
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
          b(
            'Google sign-in completed, but Google Drive access was not granted. Please try again and allow Drive access.',
            'গুগল প্রবেশ সম্পন্ন হয়েছে, তবে গুগল ড্রাইভের অনুমতি পাওয়া যায়নি। পুনরায় চেষ্টা করে অনুমতি দিন।'
          )
        );
        return;
      }
      setDriveToken(result.accessToken);
      onNotify(
        b('Google Drive Connected', 'গুগল ড্রাইভ সংযুক্ত হয়েছে'),
        b(
          `Ready to back up ${schoolProfile.name} to Google Drive.`,
          `${localizeValue(schoolProfile.name)}-এর ব্যাকআপ গুগল ড্রাইভে সংরক্ষণের জন্য প্রস্তুত।`
        ),
        'success'
      );
      await fetchBackups(result.accessToken);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : b('Google sign-in was cancelled or failed.', 'গুগল প্রবেশ বাতিল বা ব্যর্থ হয়েছে।')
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
        const option = MODULE_EXPORT_KEYS.find((opt) => opt.key === saveTarget);
        const rows = collections[saveTarget] as unknown as Array<Record<string, unknown>>;
        created = await createDriveModuleExport(
          driveToken,
          saveTarget,
          option ? b(option.en, option.bn) : String(saveTarget),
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
        b('Saved to Google Drive', 'গুগল ড্রাইভে সংরক্ষিত'),
        b(
          `${created.name} (${formatFileSize(created.size, n)}) saved to Drive.`,
          `${created.name} (${formatFileSize(created.size, n)}) গুগল ড্রাইভে সংরক্ষিত হয়েছে।`
        ),
        'success'
      );
    } catch (err) {
      if (err instanceof DriveUnauthorizedError) {
        clearDriveAccessToken();
        setErrorMessage(err.message);
      } else {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : b('Save to Google Drive failed.', 'গুগল ড্রাইভে সংরক্ষণ ব্যর্থ হয়েছে।')
        );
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
    anchor.download = `gemrus-backup-${stamp}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    onNotify(
      b('Local Backup Exported', 'স্থানীয় ব্যাকআপ সংরক্ষিত'),
      b('Downloaded JSON snapshot to your device.', 'আপনার ডিভাইসে জেসন ফাইলটি ডাউনলোড হয়েছে।'),
      'info'
    );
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
          b('Backup Restored', 'ব্যাকআপ পুনরুদ্ধার সম্পন্ন'),
          b(
            `Loaded ${snapshot.collections.students.length} students and all module records from ${file.name}.`,
            `${file.name} থেকে ${n(snapshot.collections.students.length)} জন শিক্ষার্থীসহ সকল তথ্য পুনরুদ্ধার করা হয়েছে।`
          ),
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
        setBackups((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
        onNotify(
          b('Backup Updated', 'ব্যাকআপ হালনাগাদ'),
          b(`Overwrote ${updated.name} in Google Drive.`, `গুগল ড্রাইভে ${updated.name} হালনাগাদ হয়েছে।`),
          'success'
        );
        setPendingAction(null);
      } else if (kind === 'delete') {
        await deleteDriveBackup(driveToken, file.id);
        setBackups((prev) => prev.filter((item) => item.id !== file.id));
        onNotify(
          b('Backup Deleted', 'ব্যাকআপ মুছে ফেলা হয়েছে'),
          b(`Removed ${file.name} from Google Drive.`, `গুগল ড্রাইভ থেকে ${file.name} মুছে ফেলা হয়েছে।`),
          'warning'
        );
        setPendingAction(null);
      }
    } catch (err) {
      if (err instanceof DriveUnauthorizedError) {
        clearDriveAccessToken();
        setPendingAction(null);
        setErrorMessage(err.message);
      } else {
        setErrorMessage(
          err instanceof Error ? err.message : b('Drive action failed.', 'ড্রাইভ কার্যক্রম ব্যর্থ হয়েছে।')
        );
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
      className="fixed inset-0 z-50 flex items-end justify-center p-2 sm:items-center sm:p-4"
    >
      <div
        onClick={onClose}
        className="ui-modal-backdrop fixed inset-0 bg-black/75 backdrop-blur-sm animate-fade-in motion-reduce:animate-none"
      />

      <div className="ui-modal-panel theme-surface-card relative z-10 max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-2xl p-4 shadow-2xl animate-fade-in-up sm:p-6 motion-reduce:animate-none">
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
                {b('Save Data to Google Drive', 'গুগল ড্রাইভে তথ্য সংরক্ষণ')}
              </h2>
              <p className="m-0 mt-0.5 text-[12px] text-[var(--text-muted)] wrap-anywhere">
                {b(
                  'Save full 27-module snapshots or individual CSV/JSON files to your Google Drive folder',
                  'সম্পূর্ণ ২৭-বিভাগের ব্যাকআপ বা নির্দিষ্ট তথ্য সিএসভি/জেসন আকারে গুগল ড্রাইভে সংরক্ষণ করুন'
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.close')}
            className="flex h-12 w-12 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-muted)] hover:text-[var(--text)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Snapshot Preview Stats */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="ui-no-lift rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] p-3">
            <p className="m-0 text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
              {b('Students', 'শিক্ষার্থী')}
            </p>
            <p className="m-0 mt-1 font-mono text-[16px] font-bold text-[var(--text)] tabular-nums">
              {n(summary.students)}
            </p>
          </div>
          <div className="ui-no-lift rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] p-3">
            <p className="m-0 text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
              {b('Staff & Faculty', 'শিক্ষক ও কর্মী')}
            </p>
            <p className="m-0 mt-1 font-mono text-[16px] font-bold text-[var(--text)] tabular-nums">
              {n(summary.facultyAndStaff)}
            </p>
          </div>
          <div className="ui-no-lift rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] p-3">
            <p className="m-0 text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
              {b('Photos Saved', 'সংরক্ষিত ছবি')}
            </p>
            <p className="m-0 mt-1 font-mono text-[16px] font-bold text-[var(--text)] tabular-nums">
              {n(summary.photos)}
            </p>
          </div>
          <div className="ui-no-lift rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] p-3">
            <p className="m-0 text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
              {b('Total Records', 'মোট তথ্য')}
            </p>
            <p className="m-0 mt-1 font-mono text-[16px] font-bold text-[var(--accent)] tabular-nums">
              {n(summary.totalRecords)}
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
          <div className="mt-5 flex flex-col items-center justify-center rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface-2)] p-5 text-center sm:p-6">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--accent)]">
              <FolderSync className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="m-0 text-[16px] font-semibold text-[var(--text)]">
              {userEmail
                ? b('Reconnect Google Drive Session', 'গুগল ড্রাইভ পুনরায় সংযুক্ত করুন')
                : b('Connect Your Google Drive', 'আপনার গুগল ড্রাইভ সংযুক্ত করুন')}
            </h3>
            <p className="m-0 mt-1.5 max-w-md text-[14px] text-[var(--text-muted)] wrap-anywhere">
              {userEmail
                ? b(
                    `Signed in as ${userEmail}. Sign in with Google to unlock Drive backup access.`,
                    `${userEmail} হিসেবে প্রবেশকৃত। ড্রাইভ সংরক্ষণের জন্য গুগলের মাধ্যমে পুনরায় অনুমতি দিন।`
                  )
                : b(
                    'Sign in with Google to save school backups directly to your Drive and restore snapshots anytime.',
                    'গুগল দিয়ে প্রবেশ করে প্রতিষ্ঠানের সম্পূর্ণ তথ্য ড্রাইভে সংরক্ষণ এবং যেকোনো সময় পুনরুদ্ধার করুন।'
                  )}
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <GoogleSignInMaterialButton
                onClick={() => void handleGoogleConnect()}
                loading={isAuthenticating}
                label={t('topbar.signInGoogle')}
              />
              <button
                type="button"
                onClick={handleLocalDownload}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-[13px] font-medium text-[var(--text)] hover:bg-[var(--surface-2)]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{b('Download Local JSON', 'স্থানীয় জেসন ডাউনলোড')}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-5">
            <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface-2)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
                <div className="flex items-center gap-2 text-[13px]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--success)]" aria-hidden="true" />
                  <span className="font-medium text-[var(--text)] wrap-anywhere">
                    {b('Google Drive connected', 'গুগল ড্রাইভ সংযুক্ত')}
                    {userEmail ? ` (${userEmail})` : ''}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => void fetchBackups(driveToken)}
                  disabled={isLoadingList}
                  className="inline-flex min-h-[48px] sm:min-h-[36px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[12px] font-medium text-[var(--text)] hover:border-[var(--accent)] disabled:opacity-60"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${isLoadingList ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{b('Refresh', 'নবায়ন')}</span>
                </button>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                <div className={saveTarget === 'full' ? 'sm:col-span-12' : 'sm:col-span-8'}>
                  <label
                    htmlFor="drive-save-target"
                    className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]"
                  >
                    {b('Data to Save', 'সংরক্ষণের বিষয়বস্তু')}
                  </label>
                  <select
                    id="drive-save-target"
                    value={saveTarget}
                    onChange={(e) => setSaveTarget(e.target.value as SaveTarget)}
                    className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] px-3 text-base sm:text-[13px] font-medium"
                  >
                    <option value="full">
                      {b(
                        'Full Campus Backup (All 27 Modules + Photos + School Profile)',
                        'সম্পূর্ণ ক্যাম্পাস ব্যাকআপ (সকল ২৭ বিভাগ + ছবি + প্রতিষ্ঠানের তথ্য)'
                      )}
                    </option>
                    {MODULE_EXPORT_KEYS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {b(opt.en, opt.bn)} ({n(collections[opt.key].length)})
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
                      {b('File Format', 'ফাইলের ধরন')}
                    </label>
                    <select
                      id="drive-export-format"
                      value={exportFormat}
                      onChange={(e) => setExportFormat(e.target.value as 'csv' | 'json')}
                      className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] px-3 text-base sm:text-[13px] font-medium"
                    >
                      <option value="csv">{b('CSV (Spreadsheet)', 'সিএসভি (সারণি)')}</option>
                      <option value="json">{b('JSON (Structured)', 'জেসন (কাঠামোবদ্ধ)')}</option>
                    </select>
                  </div>
                ) : null}
              </div>

              <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
                <input
                  type="text"
                  value={backupLabel}
                  onChange={(e) => setBackupLabel(e.target.value)}
                  placeholder={b('Optional label (e.g. half-yearly-2026)', 'ঐচ্ছিক নাম (যেমন: অর্ধবার্ষিক-২০২৬)')}
                  aria-label={b('Optional backup label', 'ব্যাকআপের নাম')}
                  className="theme-input min-h-[48px] sm:h-11 sm:min-h-0 flex-1 rounded-[var(--radius-sm)] px-3.5 text-base sm:text-[14px]"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCreateBackup()}
                    disabled={isBackingUp}
                    className="inline-flex min-h-[48px] sm:min-h-[44px] flex-1 sm:flex-none items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 py-2 text-[13px] font-semibold text-[var(--on-accent)] hover:opacity-95 disabled:opacity-60"
                  >
                    {isBackingUp ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <CloudUpload className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>
                      {isBackingUp
                        ? b('Saving...', 'সংরক্ষণ হচ্ছে...')
                        : saveTarget === 'full'
                          ? b('Save Backup to Drive', 'ড্রাইভে সংরক্ষণ করুন')
                          : b(`Save ${exportFormat.toUpperCase()}`, `${exportFormat.toUpperCase()} সংরক্ষণ`)}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleLocalDownload}
                    title={b('Download backup JSON', 'জেসন ব্যাকআপ ডাউনলোড')}
                    className="inline-flex min-h-[48px] sm:min-h-[44px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-[13px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>JSON</span>
                  </button>
                </div>
              </div>

              {lastSavedFile ? (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-[12px]">
                  <span className="min-w-0 truncate font-medium text-emerald-700 dark:text-emerald-300">
                    {b('Saved:', 'সংরক্ষিত:')} {lastSavedFile.name} ({formatFileSize(lastSavedFile.size, n)})
                  </span>
                  {lastSavedFile.webViewLink ? (
                    <a
                      href={lastSavedFile.webViewLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 font-semibold text-emerald-700 underline hover:opacity-80 dark:text-emerald-300"
                    >
                      <span>{b('Open in Drive', 'ড্রাইভে খুলুন')}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              ) : null}
            </div>

            {/* Saved Backups List */}
            <div>
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <h3 className="m-0 text-[14px] font-semibold text-[var(--text)]">
                  {b(`Saved Google Drive Files (${backups.length})`, `সংরক্ষিত ফাইলসমূহ (${n(backups.length)})`)}
                </h3>
                <span className="text-[12px] text-[var(--text-muted)]">
                  {b('Folder: GemRus Academy Backups', 'ফোল্ডার: জেমরাস একাডেমি ব্যাকআপ')}
                </span>
              </div>

              {isLoadingList ? (
                <div className="flex items-center justify-center gap-2 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface-2)] p-8 text-[13px] text-[var(--text-muted)]">
                  <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" aria-hidden="true" />
                  <span>{b('Loading saved files from Google Drive...', 'গুগল ড্রাইভ থেকে ফাইল লোড হচ্ছে...')}</span>
                </div>
              ) : backups.length === 0 ? (
                <div className="ui-empty-state rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface-2)] p-6 text-center">
                  <p className="m-0 text-[14px] font-medium text-[var(--text)]">
                    {b('No Google Drive files yet', 'এখনো কোনো ফাইল সংরক্ষিত হয়নি')}
                  </p>
                  <p className="m-0 mt-1 text-[12px] text-[var(--text-muted)]">
                    {b(
                      'Click "Save Backup to Drive" above to save your first file.',
                      'প্রথম ব্যাকআপ সংরক্ষণ করতে উপরের "ড্রাইভে সংরক্ষণ করুন" বোতামে চাপুন।'
                    )}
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
                                  ? b('Full Backup', 'পূর্ণ ব্যাকআপ')
                                  : 'JSON'}
                            </span>
                          </div>
                          <p className="m-0 mt-0.5 text-[12px] text-[var(--text-muted)] tabular-nums">
                            {formatDhakaDate(file.modifiedTime)} · {formatFileSize(file.size, n)}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                          {isSnapshot ? (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setPendingAction({ kind: 'restore', file })}
                                className="inline-flex min-h-[48px] sm:min-h-[38px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-emerald-500/35 bg-emerald-500/12 px-3 py-1.5 text-[12px] font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/22 disabled:opacity-50"
                              >
                                <HardDriveDownload className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{b('Restore', 'পুনরুদ্ধার')}</span>
                              </button>

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setPendingAction({ kind: 'overwrite', file })}
                                className="inline-flex min-h-[48px] sm:min-h-[38px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--text)] hover:border-[var(--accent)] disabled:opacity-50"
                              >
                                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{b('Update', 'হালনাগাদ')}</span>
                              </button>
                            </>
                          ) : null}

                          {file.webViewLink ? (
                            <a
                              href={file.webViewLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`${b('Open in Drive', 'ড্রাইভে খুলুন')}: ${file.name}`}
                              className="inline-flex h-12 w-12 sm:h-[38px] sm:w-[38px] items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text)]"
                            >
                              <ExternalLink className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                            </a>
                          ) : null}

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setPendingAction({ kind: 'delete', file })}
                            aria-label={`${t('common.delete')} ${file.name}`}
                            className="inline-flex h-12 w-12 sm:h-[38px] sm:w-[38px] items-center justify-center rounded-[var(--radius-sm)] border border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300 hover:bg-rose-500/20 disabled:opacity-50"
                          >
                            <Trash2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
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

        {/* Explicit Confirmation Dialog */}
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
                      ? b('Restore Google Drive Backup?', 'গুগল ড্রাইভ ব্যাকআপ পুনরুদ্ধার করবেন?')
                      : pendingAction.kind === 'overwrite'
                        ? b('Overwrite Backup File?', 'ব্যাকআপ ফাইল প্রতিস্থাপন করবেন?')
                        : b('Delete Backup from Google Drive?', 'গুগল ড্রাইভ থেকে ফাইলটি মুছবেন?')}
                  </h3>
                  <p className="m-0 mt-1.5 text-[13px] leading-[1.5] text-[var(--text-muted)] wrap-anywhere">
                    {pendingAction.kind === 'restore'
                      ? b(
                          `Restore "${pendingAction.file.name}"? This replaces active records with the backed-up snapshot.`,
                          `"${pendingAction.file.name}" পুনরুদ্ধার করলে বর্তমান তথ্য ব্যাকআপের তথ্য দ্বারা প্রতিস্থাপিত হবে।`
                        )
                      : pendingAction.kind === 'overwrite'
                        ? b(
                            `Overwrite "${pendingAction.file.name}" with current live data?`,
                            `বর্তমান তথ্য দিয়ে "${pendingAction.file.name}" হালনাগাদ করা হবে।`
                          )
                        : b(
                            `Permanently delete "${pendingAction.file.name}" from Google Drive?`,
                            `গুগল ড্রাইভ থেকে "${pendingAction.file.name}" স্থায়ীভাবে মুছে ফেলা হবে।`
                          )}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setPendingAction(null)}
                  disabled={busyActionId !== null}
                  className="min-h-[48px] sm:min-h-[42px] rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[13px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="button"
                  disabled={busyActionId !== null}
                  onClick={() => void executeConfirmedAction()}
                  className={`inline-flex min-h-[48px] sm:min-h-[42px] items-center gap-2 rounded-[var(--radius-sm)] px-4 py-2 text-[13px] font-semibold disabled:opacity-60 ${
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
                      ? b('Confirm Restore', 'পুনরুদ্ধার নিশ্চিত করুন')
                      : pendingAction.kind === 'overwrite'
                        ? b('Confirm Update', 'হালনাগাদ নিশ্চিত করুন')
                        : b('Confirm Delete', 'মুছে ফেলা নিশ্চিত করুন')}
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
