import type { SchoolProfile } from '../types/school';

export interface SchoolLogoMarkProps {
  profile: SchoolProfile;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<SchoolLogoMarkProps['size']>, string> = {
  xs: 'h-7 w-7 rounded-lg',
  sm: 'h-9 w-9 rounded-xl',
  md: 'h-12 w-12 rounded-2xl',
  lg: 'h-16 w-16 rounded-2xl',
};

export function SchoolLogoMark({
  profile,
  size = 'sm',
  className = '',
}: SchoolLogoMarkProps) {
  const sizeClass = SIZE_CLASSES[size];

  if (profile.logoDataUrl) {
    return (
      <div
        className={`shrink-0 overflow-hidden border border-[var(--theme-border)] bg-white shadow-sm ${sizeClass} ${className}`}
      >
        <img
          src={profile.logoDataUrl}
          alt={`${profile.name} crest`}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center border border-[rgba(var(--theme-primary-rgb),0.32)] bg-[rgba(var(--theme-primary-rgb),0.12)] text-[var(--theme-primary-text)] shadow-sm ${sizeClass} ${className}`}
    >
      <svg
        viewBox="0 0 36 36"
        className="h-3/5 w-3/5"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M18 3L30 7.5V16.8C30 24.4 24.9 30.8 18 33C11.1 30.8 6 24.4 6 16.8V7.5L18 3Z"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M18 9.5C15 11.4 13.5 14.3 13.5 17.5C13.5 20.8 15.5 23.6 18 25.2C20.5 23.6 22.5 20.8 22.5 17.5C22.5 14.3 21 11.4 18 9.5Z"
          fill="currentColor"
          fillOpacity="0.22"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="17.5" r="2.2" fill="currentColor" />
      </svg>
    </div>
  );
}
