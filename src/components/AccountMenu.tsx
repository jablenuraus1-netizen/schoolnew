import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe, HardDrive, LogIn, LogOut, ShieldCheck, UserCircle2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export interface AccountMenuProps {
  userEmail?: string | null;
  userName?: string | null;
  role?: string | null;
  driveConnected?: boolean;
  onOpenDrive?: () => void;
  onSignIn?: () => void;
  onSignOut?: () => void;
}

const ROLE_LABELS: Record<string, { en: string; bn: string }> = {
  parent: { en: 'Parent', bn: 'অভিভাবক' },
  student: { en: 'Student', bn: 'শিক্ষার্থী' },
  staff: { en: 'Staff', bn: 'কর্মকর্তা' },
  admin: { en: 'Admin', bn: 'প্রশাসক' },
};

export function AccountMenu({
  userEmail = null,
  userName = null,
  driveConnected = false,
  onOpenDrive,
  onSignIn,
  onSignOut,
}: AccountMenuProps) {
  const { role, setRole } = useAuth();
  const [open, setOpen] = useState(false);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Language is optional: try to read it from the LanguageContext if present.
  // If not available, the language row is simply hidden.
  let isBn = false;
  let onToggleLanguage: (() => void) | undefined;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const lang = require('../context/LanguageContext');
    if (lang?.useLanguage) {
      const l = lang.useLanguage();
      isBn = l.language === 'bn';
      onToggleLanguage = l.toggleLanguage;
    }
  } catch {
    // LanguageContext not available — hide the language row
  }

  const t = (en: string, bn: string) => (isBn ? bn : en);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
        setConfirmSignOut(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  if (!userEmail) {
    return (
      <div className="flex items-center gap-2">
        {onToggleLanguage && (
          <button type="button" onClick={onToggleLanguage}
            className="flex h-11 items-center gap-1.5 rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3 text-xs font-medium text-[var(--theme-text-muted)]">
            <Globe className="h-3.5 w-3.5" />
            <span>{isBn ? 'EN' : 'বাংলা'}</span>
          </button>
        )}
        {onSignIn && (
          <button type="button" onClick={onSignIn}
            className="flex h-11 items-center gap-2 rounded-full bg-emerald-600 px-4 text-xs font-semibold text-white">
            <LogIn className="h-4 w-4" />
            <span>{t('Sign in', 'লগ ইন')}</span>
          </button>
        )}
      </div>
    );
  }

  const normalizedRole = (role || 'admin').toLowerCase();
  const roleInfo = ROLE_LABELS[normalizedRole] || { en: role || 'Member', bn: role || 'সদস্য' };
  const displayName = userName?.trim() || userEmail.split('@')[0];

  return (
    <div ref={menuRef} className="relative">
      <button type="button" onClick={() => { setOpen((p) => !p); setConfirmSignOut(false); }}
        aria-expanded={open} aria-label={t('Account and sign out menu', 'অ্যাকাউন্ট ও প্রস্থান মেনু')}
        className="flex h-12 w-12 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-text-muted)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]">
        <UserCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-72 max-w-[calc(100vw-1rem)] rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-3 shadow-xl">
          <div className="border-b border-[var(--theme-border)] pb-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-sm font-semibold text-[var(--theme-text)]">{displayName}</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="h-3 w-3" />
                {t(roleInfo.en, roleInfo.bn)}
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs text-[var(--theme-text-muted)]">{userEmail}</p>
          </div>

          <div className="mt-2 space-y-1">
            {onToggleLanguage && (
              <button type="button" onClick={onToggleLanguage}
                className="flex min-h-[44px] w-full items-center justify-between rounded-xl px-3 text-xs font-medium text-[var(--theme-text)] hover:bg-[var(--theme-surface-hover)]">
                <span className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-[var(--theme-text-muted)]" />
                  {t('Language', 'ভাষা')}
                </span>
                <span className="rounded-md border border-[var(--theme-border)] px-2 py-0.5 text-[11px]">
                  {isBn ? 'বাংলা → English' : 'English → বাংলা'}
                </span>
              </button>
            )}
            {onOpenDrive && (
              <button type="button" onClick={() => { setOpen(false); onOpenDrive(); }}
                className="flex min-h-[44px] w-full items-center justify-between rounded-xl px-3 text-xs font-medium text-[var(--theme-text)] hover:bg-[var(--theme-surface-hover)]">
                <span className="flex items-center gap-2">
                  <HardDrive className={`h-4 w-4 ${driveConnected ? 'text-emerald-500' : 'text-[var(--theme-text-muted)]'}`} />
                  {t('Google Drive Backup', 'গুগল ড্রাইভ ব্যাকআপ')}
                </span>
                <span className={`text-[11px] font-semibold ${driveConnected ? 'text-emerald-500' : 'text-[var(--theme-text-muted)]'}`}>
                  {driveConnected ? t('Connected', 'সংযুক্ত') : t('Off', 'বন্ধ')}
                </span>
              </button>
            )}
            <div className="px-3 pt-1 text-[10px] uppercase tracking-wider text-[var(--theme-text-subtle)]">
              {t('Role', 'ভূমিকা')}
            </div>
            <div className="grid grid-cols-2 gap-1 px-1">
              {(['admin', 'staff', 'student', 'parent'] as const).map((r) => (
                <button key={r} type="button" onClick={() => setRole(r)}
                  className={`min-h-[40px] rounded-lg px-2 text-xs ${role === r ? 'theme-glass-pill-active font-semibold' : 'text-[var(--theme-text-muted)] hover:bg-[var(--theme-surface-hover)]'}`}>
                  {t(ROLE_LABELS[r].en, ROLE_LABELS[r].bn)}
                </button>
              ))}
            </div>
          </div>

          {onSignOut && (
            <div className="mt-2 border-t border-[var(--theme-border)] pt-2">
              {!confirmSignOut ? (
                <button type="button" onClick={() => setConfirmSignOut(true)}
                  className="flex min-h-[46px] w-full items-center gap-2 rounded-xl px-3 text-xs font-semibold text-rose-600 hover:bg-rose-500/12 dark:text-rose-400">
                  <LogOut className="h-4 w-4" />
                  <span>{t('Sign out', 'প্রস্থান করুন')}</span>
                </button>
              ) : (
                <div className="rounded-xl bg-rose-500/10 p-2.5">
                  <p className="text-xs font-medium text-rose-700 dark:text-rose-300">
                    {t('Sign out from this device?', 'এই ডিভাইস থেকে লগ আউট করবেন?')}
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <button type="button" onClick={() => setConfirmSignOut(false)}
                      className="flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface)] text-xs font-medium text-[var(--theme-text)]">
                      <X className="h-3.5 w-3.5" />{t('Cancel', 'বাতিল')}
                    </button>
                    <button type="button" onClick={() => { setOpen(false); setConfirmSignOut(false); onSignOut(); }}
                      className="flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-lg bg-rose-600 text-xs font-semibold text-white hover:bg-rose-500">
                      <Check className="h-3.5 w-3.5" />{t('Sign out', 'প্রস্থান')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
