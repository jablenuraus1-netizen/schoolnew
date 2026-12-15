import { useState } from 'react';
import { LogOut, Cloud, User, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function UserProfileMenu({
  onSignOut,
  onOpenDriveBackup,
  driveConnected,
  userEmail,
}: {
  onSignOut?: () => void;
  onOpenDriveBackup?: () => void;
  driveConnected?: boolean;
  userEmail?: string | null;
}) {
  const [open, setOpen] = useState(false);
  const { role, setRole } = useAuth();
  const roles = ['admin', 'staff', 'student', 'parent'] as const;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={userEmail ? `Account: ${userEmail}` : 'Account'}
        className="flex h-12 w-12 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-text-muted)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]"
      >
        <User className="h-4 w-4" aria-hidden="true" />
      </button>
      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-14 z-50 w-64 max-w-[calc(100vw-1rem)] rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-2 shadow-xl"
        >
          <div className="px-2 py-1.5 text-xs text-[var(--theme-text-muted)]">
            {userEmail || 'Guest / Preview mode'}
          </div>
          <div className="px-2 pb-2 text-[10px] uppercase tracking-wider text-[var(--theme-text-subtle)]">
            Role: {role || 'guest'}
          </div>
          <div className="mb-2 grid grid-cols-2 gap-1 px-1">
            {roles.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`rounded-md px-2 py-1 text-xs ${role === r ? 'theme-glass-pill-active font-semibold' : 'text-[var(--theme-text-muted)] hover:bg-[var(--theme-surface-hover)]'}`}
              >
                {r}
              </button>
            ))}
          </div>
          {onOpenDriveBackup ? (
            <button
              type="button"
              onClick={() => { onOpenDriveBackup(); setOpen(false); }}
              className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-xs hover:bg-[var(--theme-surface-hover)]"
            >
              <Cloud className="h-4 w-4" aria-hidden="true" />
              {driveConnected ? 'Google Drive connected' : 'Save to Google Drive'}
            </button>
          ) : null}
          {onSignOut ? (
            <button
              type="button"
              onClick={() => { onSignOut(); setOpen(false); }}
              className="mt-1 flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-xs text-rose-600 hover:bg-rose-500/10"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
