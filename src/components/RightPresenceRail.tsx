import { MessageSquare, UserPlus } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { UiTheme } from '../data/themes';
import type { FacultyMember, ParentProfile, ViewKey } from '../types/school';

export interface RightPresenceRailProps {
  faculty: FacultyMember[];
  parents: ParentProfile[];
  activeTheme: UiTheme;
  userName: string | null;
  isSignedIn: boolean;
  onNavigate: (view: ViewKey) => void;
  onAuthAction: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return 'GR';
  }
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

const AVATAR_TONES = [
  'bg-rose-500/20 text-rose-800 dark:text-rose-100 ring-rose-500/35 dark:ring-rose-400/30',
  'bg-amber-500/20 text-amber-900 dark:text-amber-100 ring-amber-500/35 dark:ring-amber-400/30',
  'bg-teal-500/20 text-teal-800 dark:text-teal-100 ring-teal-500/35 dark:ring-teal-400/30',
  'bg-violet-500/20 text-violet-800 dark:text-violet-100 ring-violet-500/35 dark:ring-violet-400/30',
  'bg-sky-500/20 text-sky-800 dark:text-sky-100 ring-sky-500/35 dark:ring-sky-400/30',
  'bg-emerald-500/20 text-emerald-800 dark:text-emerald-100 ring-emerald-500/35 dark:ring-emerald-400/30',
];

export function RightPresenceRail({
  faculty,
  parents,
  activeTheme,
  userName,
  isSignedIn,
  onNavigate,
  onAuthAction,
}: RightPresenceRailProps) {
  const { t, b, localizeValue } = useLanguage();
  const displayFaculty = faculty.slice(0, 6);
  const displayParents = parents.slice(0, 3);
  const userInitials = getInitials(userName && userName.trim() ? userName : 'Dr. Mahbubur Rahman');

  return (
    <aside
      aria-label={b('Campus Presence Rail', 'ক্যাম্পাস উপস্থিতি প্যানেল')}
      className="hidden xl:sticky xl:top-2.5 xl:flex xl:max-h-[calc(100vh-1.5rem)] xl:min-h-[calc(100vh-3.25rem)] xl:w-[68px] xl:shrink-0 xl:self-start xl:flex-col xl:items-center xl:justify-between xl:overflow-y-auto xl:border-l xl:border-[var(--theme-border)] xl:px-2 xl:py-4"
    >
      <div className="flex w-full flex-col items-center gap-3">
        <button
          type="button"
          onClick={onAuthAction}
          title={
            isSignedIn
              ? `${localizeValue(userName ?? 'Campus Dean')} — ${t('topbar.signOut')}`
              : t('topbar.signInGoogle')
          }
          aria-label={isSignedIn ? t('sidebar.account') : t('topbar.signInGoogle')}
          className="flex h-10 w-10 items-center justify-center rounded-full font-display text-xs font-bold ring-2 transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none"
          style={{
            backgroundColor: `rgba(${activeTheme.primaryRgb}, 0.22)`,
            color: activeTheme.textPrimary,
            borderColor: activeTheme.primary,
          }}
        >
          {userInitials}
        </button>

        <div className="flex w-full flex-col items-center gap-2.5 rounded-[22px] border border-[var(--theme-border)] bg-[var(--theme-surface)] px-1.5 py-3">
          <button
            type="button"
            onClick={() => onNavigate('admissions')}
            title={t('rail.admissions')}
            aria-label={t('rail.admissions')}
            className="flex h-8 w-8 items-center justify-center rounded-xl text-[var(--theme-text-subtle)] transition-all duration-200 hover:scale-110 hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
          </button>

          {displayFaculty.map((member, index) => {
            const tone = AVATAR_TONES[index % AVATAR_TONES.length];
            const inClass = index % 2 === 0;

            return (
              <button
                key={member.id}
                type="button"
                onClick={() => onNavigate('faculty')}
                title={`${localizeValue(member.name)} · ${localizeValue(member.room)} (${inClass ? t('rail.facultyInClass') : t('rail.facultyAvail')})`}
                aria-label={`${localizeValue(member.name)} · ${localizeValue(member.room)}`}
                className={`group relative flex h-9 w-9 items-center justify-center rounded-full font-display text-xs font-semibold ring-1 transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-115 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] motion-reduce:transition-none ${tone}`}
              >
                {getInitials(member.name)}
                <span
                  aria-hidden="true"
                  className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-[var(--surface)] ${
                    inClass ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex w-full flex-col items-center gap-2.5 rounded-[22px] border border-[var(--border)] bg-[var(--surface)] px-1.5 py-3">
        <button
          type="button"
          onClick={() => onNavigate('announcements')}
          title={t('rail.announcements')}
          aria-label={t('rail.announcements')}
          className="relative flex h-8 w-8 items-center justify-center rounded-xl text-[var(--text-muted)] transition-all duration-200 hover:scale-110 hover:bg-[var(--surface-2)] hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] motion-reduce:transition-none"
        >
          <MessageSquare className="h-4 w-4" aria-hidden="true" />
          <span
            aria-hidden="true"
            className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full"
            style={{ backgroundColor: activeTheme.primary }}
          />
        </button>

        {displayParents.map((parent, idx) => (
          <button
            key={parent.id}
            type="button"
            onClick={() => onNavigate('parents')}
            title={`${localizeValue(parent.parentName)} (${localizeValue(parent.relation)})`}
            aria-label={`${b('Guardian', 'অভিভাবক')} ${localizeValue(parent.parentName)}`}
            className={`relative flex h-9 w-9 items-center justify-center rounded-full font-display text-xs font-semibold ring-1 transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-115 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] motion-reduce:transition-none ${
              AVATAR_TONES[(idx + 2) % AVATAR_TONES.length]
            }`}
          >
            {getInitials(parent.parentName)}
            <span
              aria-hidden="true"
              className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[var(--surface)]"
            />
          </button>
        ))}
      </div>
    </aside>
  );
}
