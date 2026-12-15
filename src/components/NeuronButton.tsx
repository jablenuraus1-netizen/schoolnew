import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

export type NeuronVariant = 'cyan' | 'violet' | 'emerald';
export type NeuronSize = 'sm' | 'md' | 'lg';

export interface NeuronButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: NeuronVariant;
  size?: NeuronSize;
  isLoading?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<
  NeuronVariant,
  {
    surface: string;
    glow: string;
    ring: string;
    nodeFill: string;
    stroke: string;
  }
> = {
  cyan: {
    surface:
      'bg-[rgba(var(--theme-primary-rgb),0.14)] text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.4)] hover:bg-[rgba(var(--theme-primary-rgb),0.22)] hover:ring-[rgba(var(--theme-primary-rgb),0.65)]',
    glow: 'shadow-[0_4px_18px_rgba(var(--theme-primary-rgb),0.16)] hover:shadow-[0_6px_24px_rgba(var(--theme-primary-rgb),0.32)]',
    ring: 'focus-visible:ring-[var(--theme-primary)]',
    nodeFill: 'var(--theme-primary)',
    stroke: 'var(--theme-primary)',
  },
  violet: {
    surface:
      'bg-[rgba(var(--theme-secondary-rgb),0.14)] text-[var(--theme-secondary-text)] ring-1 ring-[rgba(var(--theme-secondary-rgb),0.4)] hover:bg-[rgba(var(--theme-secondary-rgb),0.22)] hover:ring-[rgba(var(--theme-secondary-rgb),0.65)]',
    glow: 'shadow-[0_4px_18px_rgba(var(--theme-secondary-rgb),0.16)] hover:shadow-[0_6px_24px_rgba(var(--theme-secondary-rgb),0.32)]',
    ring: 'focus-visible:ring-[var(--theme-secondary)]',
    nodeFill: 'var(--theme-secondary)',
    stroke: 'var(--theme-secondary)',
  },
  emerald: {
    surface:
      'bg-emerald-500/14 text-emerald-800 ring-1 ring-emerald-600/35 hover:bg-emerald-500/22 hover:ring-emerald-600/60 dark:bg-emerald-500/15 dark:text-emerald-100 dark:ring-emerald-400/40 dark:hover:bg-emerald-500/25 dark:hover:ring-emerald-300/70',
    glow: 'shadow-[0_4px_18px_rgba(16,185,129,0.16)] hover:shadow-[0_6px_24px_rgba(16,185,129,0.32)]',
    ring: 'focus-visible:ring-emerald-500',
    nodeFill: '#10b981',
    stroke: '#10b981',
  },
};

const SIZE_CLASSES: Record<NeuronSize, string> = {
  sm: 'min-h-[48px] sm:min-h-[38px] px-3.5 py-2 sm:py-1.5 text-xs gap-2 rounded-xl',
  md: 'min-h-[48px] sm:min-h-[42px] px-4 py-2 text-sm gap-2.5 rounded-xl',
  lg: 'min-h-[48px] px-5 py-2.5 text-sm gap-3 rounded-2xl',
};

export function NeuronButton({
  variant = 'cyan',
  size = 'md',
  isLoading = false,
  disabled = false,
  className = '',
  type = 'button',
  children,
  ...rest
}: NeuronButtonProps) {
  const palette = VARIANT_CLASSES[variant];
  const isDisabled = disabled || isLoading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading}
      className={`group relative inline-flex max-w-full items-center justify-center overflow-hidden font-medium whitespace-nowrap shrink-0 backdrop-blur-md transition-all duration-200 ease-out active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--theme-canvas)] disabled:cursor-not-allowed disabled:opacity-55 motion-reduce:transition-none motion-reduce:active:scale-100 ${palette.surface} ${palette.glow} ${palette.ring} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 120 44"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35 transition-opacity duration-200 group-hover:opacity-80 group-focus-visible:opacity-80 group-active:opacity-95 motion-reduce:transition-none"
      >
        <g
          stroke={palette.stroke}
          strokeWidth="1"
          strokeDasharray="24"
          className="opacity-50 group-hover:animate-synapse group-focus-visible:animate-synapse motion-reduce:animate-none"
        >
          <line x1="10" y1="10" x2="36" y2="24" />
          <line x1="10" y1="34" x2="36" y2="24" />
          <line x1="36" y1="24" x2="72" y2="12" />
          <line x1="36" y1="24" x2="82" y2="33" />
          <line x1="72" y1="12" x2="108" y2="20" />
          <line x1="82" y1="33" x2="108" y2="20" />
        </g>
        <g fill={palette.nodeFill}>
          <circle
            cx="10"
            cy="10"
            r="2.1"
            className="opacity-60 transition-opacity duration-200 group-hover:opacity-100 motion-reduce:transition-none"
          />
          <circle
            cx="10"
            cy="34"
            r="1.9"
            className="opacity-50 transition-opacity duration-200 group-hover:opacity-100 motion-reduce:transition-none"
          />
          <circle
            cx="36"
            cy="24"
            r="2.5"
            className="opacity-70 group-hover:animate-pulse-glow motion-reduce:animate-none"
          />
          <circle
            cx="72"
            cy="12"
            r="2.2"
            className="opacity-60 transition-opacity duration-200 group-hover:opacity-100 motion-reduce:transition-none"
          />
          <circle
            cx="82"
            cy="33"
            r="2"
            className="opacity-55 transition-opacity duration-200 group-hover:opacity-100 motion-reduce:transition-none"
          />
          <circle
            cx="108"
            cy="20"
            r="2.4"
            className="opacity-70 group-hover:animate-pulse-glow motion-reduce:animate-none"
          />
        </g>
      </svg>

      {isLoading ? (
        <Loader2
          className="relative z-10 h-4 w-4 shrink-0 animate-spin motion-reduce:animate-none"
          aria-hidden="true"
        />
      ) : null}
      <span className="relative z-10 inline-flex items-center gap-2 whitespace-nowrap">
        {children}
      </span>
    </button>
  );
}
