import { getDriveAccessToken, signInWithGoogle } from './firebase';
import { createDriveBackup, listDriveBackups, CampusBackupSnapshot } from './googleDriveBackup';

export type DriveSyncState = 'saved' | 'syncing' | 'failed' | 'conflict';

export interface DriveSyncStatus {
  state: DriveSyncState;
  lastSavedAt: string | null;
  errorMessage: string | null;
}

let currentStatus: DriveSyncStatus = {
  state: 'saved',
  lastSavedAt: localStorage.getItem('gemrus_drive_last_saved') || null,
  errorMessage: null,
};

const listeners = new Set<(status: DriveSyncStatus) => void>();

function updateStatus(newStatus: Partial<DriveSyncStatus>) {
  currentStatus = { ...currentStatus, ...newStatus };
  if (currentStatus.lastSavedAt) {
    localStorage.setItem('gemrus_drive_last_saved', currentStatus.lastSavedAt);
  }
  for (const l of listeners) {
    l(currentStatus);
  }
}

export function subscribeDriveSyncStatus(listener: (status: DriveSyncStatus) => void): () => void {
  listeners.add(listener);
  listener(currentStatus);
  return () => {
    listeners.delete(listener);
  };
}

export function getDriveSyncStatus(): DriveSyncStatus {
  return currentStatus;
}

export async function triggerGlobalDriveBackup(snapshotGetter: () => CampusBackupSnapshot): Promise<void> {
  updateStatus({ state: 'syncing', errorMessage: null });
  let token = getDriveAccessToken();
  if (!token) {
    try {
      const res = await signInWithGoogle();
      token = res.accessToken;
    } catch (e: unknown) {
      updateStatus({ state: 'failed', errorMessage: e instanceof Error ? e.message : 'Google sign-in required' });
      return;
    }
  }

  if (!token) {
    updateStatus({ state: 'failed', errorMessage: 'No Google Drive access token available' });
    return;
  }

  try {
    // Check conflicts
    const existingFiles = await listDriveBackups(token);
    const latestFile = existingFiles[0];
    if (latestFile && latestFile.modifiedTime) {
      const lastSavedLocal = localStorage.getItem('gemrus_drive_last_saved');
      if (lastSavedLocal && new Date(latestFile.modifiedTime) > new Date(lastSavedLocal)) {
        // Conflict detected
        updateStatus({ state: 'conflict', errorMessage: 'Remote file was modified on Google Drive after your last local save.' });
        return;
      }
    }

    const snapshot = snapshotGetter();
    await createDriveBackup(token, snapshot);
    const now = new Date().toISOString();
    updateStatus({ state: 'saved', lastSavedAt: now, errorMessage: null });
  } catch (e: unknown) {
    updateStatus({ state: 'failed', errorMessage: e instanceof Error ? e.message : 'Drive backup failed' });
  }
}
