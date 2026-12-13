import { useEntityPhotos } from '../lib/mediaStorage';

export interface EntityAvatarProps {
  entityId: string;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  tone?: 'primary' | 'secondary' | 'emerald' | 'amber' | 'slate';
  overridePhotoUrl?: string;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<EntityAvatarProps['size']>, string> = {
  xs: 'h-7 w-7 text-[10px] rounded-lg',
  sm: 'h-9 w-9 text-xs rounded-xl',
  md: 'h-11 w-11 text-sm rounded-xl',
  lg: 'h-14 w-14 text-base rounded-2xl',
  xl: 'h-20 w-20 text-lg rounded-2xl',
};

const TONE_CLASSES: Record<NonNullable<EntityAvatarProps['tone']>, string> = {
  primary:
    'bg-[rgba(var(--theme-primary-rgb),0.14)] text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.3)]',
  secondary:
    'bg-[rgba(var(--theme-secondary-rgb),0.14)] text-[var(--theme-secondary-text)] ring-1 ring-[rgba(var(--theme-secondary-rgb),0.3)]',
  emerald:
    'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  amber:
    'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/30',
  slate:
    'bg-[var(--theme-surface-alt)] text-[var(--theme-text-muted)] ring-1 ring-[var(--theme-border)]',
};

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter((p) => p.length > 0 && !p.endsWith('.'));
  if (parts.length === 0) {
    return name.slice(0, 2).toUpperCase() || 'OA';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

export function EntityAvatar({
  entityId,
  name,
  size = 'sm',
  tone = 'primary',
  overridePhotoUrl,
  className = '',
}: EntityAvatarProps) {
  const photos = useEntityPhotos();
  const src = overridePhotoUrl !== undefined ? overridePhotoUrl : photos[entityId];

  if (src) {
    return (
      <div
        className={`shrink-0 overflow-hidden ring-1 ring-[var(--theme-border)] bg-[var(--theme-surface-alt)] ${SIZE_CLASSES[size]} ${className}`}
      >
        <img
          src={src}
          alt={name}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center font-display font-semibold ${SIZE_CLASSES[size]} ${TONE_CLASSES[tone]} ${className}`}
    >
      {getInitials(name)}
    </div>
  );
}
