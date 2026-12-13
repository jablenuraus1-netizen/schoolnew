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
      'bg-cyan-500/15 text-cyan-100 ring-1 ring-cyan-400/40 hover:bg-cyan-500/25 hover:ring-cyan-300/70',
    glow: 'shadow-[0_0_20px_rgba(0,240,255,0.18)] hover:shadow-[0_0_28px_rgba(0,240,255,0.38)]',
    ring: 'focus-visible:ring-cyan-400',
    nodeFill: '#00f0ff',
    stroke: '#22d3ee',
  },
  violet: {
    surface:
      'bg-violet-500/15 text-violet-100 ring-1 ring-violet-400/40 hover:bg-violet-500/25 hover:ring-violet-300/70',
    glow: 'shadow-[0_0_20px_rgba(139,92,246,0.2)] hover:shadow-[0_0_28px_rgba(139,92,246,0.4)]',
    ring: 'focus-visible:ring-violet-400',
    nodeFill: '#a78bfa',
    stroke: '#8b5cf6',
  },
  emerald: {
    surface:
      'bg-emerald-500/15 text-emerald-100 ring-1 ring-emerald-400/40 hover:bg-emerald-500/25 hover:ring-emerald-300/70',
    glow: 'shadow-[0_0_20px_rgba(16,185,129,0.18)] hover:shadow-[0_0_28px_rgba(16,185,129,0.38)]',
    ring: 'focus-visible:ring-emerald-400',
    nodeFill: '#34d399',
    stroke: '#10b981',
  },
};

const SIZE_CLASSES: Record<NeuronSize, string> = {
  sm: 'min-h-[38px] px-3.5 py-1.5 text-xs gap-2 rounded-xl',
  md: 'min-h-[42px] px-4 py-2 text-sm gap-2.5 rounded-xl',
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
      className={`group relative inline-flex items-center justify-center overflow-hidden font-medium whitespace-nowrap shrink-0 backdrop-blur-md transition-all duration-200 ease-out active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070b14] disabled:cursor-not-allowed disabled:opacity-55 motion-reduce:transition-none motion-reduce:active:scale-100 ${palette.surface} ${palette.glow} ${palette.ring} ${SIZE_CLASSES[size]} ${className}`}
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
