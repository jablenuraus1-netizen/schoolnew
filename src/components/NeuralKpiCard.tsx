import React, { useEffect, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ArrowUpRight, ChevronRight, Zap } from 'lucide-react';
import { useNeural } from '../context/NeuralContext';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

export type NeuralTone = 'teal' | 'violet' | 'gold' | 'accent' | 'success' | 'warning' | 'danger';

export interface NeuralKpiCardProps {
  neuronNumber?: number | string;
  label: string;
  value: string | number;
  delta?: string;
  deltaPositive?: boolean;
  caption?: string;
  line1?: string;
  line2?: string;
  icon?: LucideIcon;
  tone?: NeuralTone;
  active?: boolean;
  onClick?: () => void;
  linkText?: string;
}

function formatAnimatedToken(rawToken: string, progress: number): string {
  const hasCommas = rawToken.includes(',');
  const clean = rawToken.replace(/,/g, '');
  const numeric = Number(clean);
  if (!Number.isFinite(numeric)) return rawToken;

  const dotIndex = clean.indexOf('.');
  const decimals = dotIndex >= 0 ? clean.length - dotIndex - 1 : 0;
  const current = numeric * progress;

  if (decimals > 0) {
    const fixed = current.toFixed(decimals);
    if (!hasCommas) return fixed;
    const [whole, frac] = fixed.split('.');
    return `${Number(whole).toLocaleString()}.${frac}`;
  }

  const rounded = Math.round(current);
  return hasCommas ? rounded.toLocaleString() : String(rounded);
}

function formatAnimatedValue(target: string | number, progress: number): string {
  if (progress >= 1) {
    return typeof target === 'number' ? target.toLocaleString() : String(target);
  }
  if (typeof target === 'number') {
    if (!Number.isFinite(target)) return String(target);
    const str = String(target);
    const dotIndex = str.indexOf('.');
    const decimals = dotIndex >= 0 ? str.length - dotIndex - 1 : 0;
    const current = target * progress;
    return decimals > 0 ? current.toFixed(decimals) : Math.round(current).toLocaleString();
  }
  return target.replace(/\d[\d,]*(?:\.\d+)?/g, (token) => formatAnimatedToken(token, progress));
}

function useStatCountUp(target: string | number, duration = 600): string {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [progress, setProgress] = useState<number>(prefersReducedMotion ? 1 : 0);

  useEffect(() => {
    if (prefersReducedMotion || duration <= 0) {
      setProgress(1);
      return;
    }

    let frameId = 0;
    let startTime: number | null = null;
    setProgress(0);

    const step = (timestamp: number): void => {
      if (startTime === null) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const ratio = Math.min(elapsed / duration, 1);
      const eased = 1 - (1 - ratio) ** 3;
      setProgress(eased);

      if (ratio < 1) {
        frameId = window.requestAnimationFrame(step);
      } else {
        setProgress(1);
      }
    };

    frameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frameId);
  }, [target, duration, prefersReducedMotion]);

  return formatAnimatedValue(target, progress);
}

export function NeuralKpiCard({
  neuronNumber = 1,
  label,
  value,
  delta,
  deltaPositive = true,
  caption,
  line1,
  line2,
  icon: Icon,
  tone = 'teal',
  active = false,
  onClick,
  linkText = 'Inspect signal',
}: NeuralKpiCardProps) {
  const { neuronsPaused } = useNeural();
  const displayValue = useStatCountUp(value, 550);

  const formattedNumber =
    typeof neuronNumber === 'number'
      ? `NEURON ${String(neuronNumber).padStart(2, '0')}`
      : String(neuronNumber).toUpperCase().startsWith('NEURON')
      ? neuronNumber
      : `NEURON ${neuronNumber}`;

  const detailLine1 = line1 || delta || '';
  const detailLine2 = line2 || caption || '';

  const toneGlowColor =
    tone === 'gold' || tone === 'warning'
      ? '#F5C518'
      : tone === 'violet' || tone === 'danger'
      ? '#7C3AED'
      : '#00E5FF';

  return (
    <article
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-pressed={onClick && active ? true : onClick ? false : undefined}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={`ui-neuron-card group relative flex min-h-[190px] flex-col justify-between overflow-hidden rounded-[22px] border border-white/10 bg-[#0E1322] p-5 shadow-[0_12px_32px_rgba(0,0,0,0.5)] transition-all duration-300 ${
        active ? 'is-selected border-[#F5C518] shadow-[0_0_0_2px_#F5C518,0_16px_36px_rgba(245,197,24,0.35)]' : ''
      } ${onClick ? 'cursor-pointer' : ''}`}
    >
      {/* Background Synapse Pulse Glow */}
      <div
        className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full opacity-20 blur-2xl transition-opacity duration-500 group-hover:opacity-40 animate-synapse"
        style={{
          background: `radial-gradient(circle, ${toneGlowColor} 0%, transparent 70%)`,
        }}
      />

      {/* Header: Label + Neuron State */}
      <div className="flex items-start justify-between gap-2 border-b border-white/[0.06] pb-3">
        <div className="flex items-center gap-2">
          {Icon ? (
            <span
              className="flex h-7 w-7 items-center justify-center rounded-xl bg-white/[0.04] text-[#00E5FF] ring-1 ring-white/10 group-hover:ring-[#00E5FF]/40 transition-colors"
              style={{ color: toneGlowColor }}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          ) : null}
          <span className="text-[11px] font-bold tracking-wider text-[#9AA3B8] uppercase">
            {label}
          </span>
        </div>

        <div className="flex items-center gap-1.5 rounded-full bg-white/[0.04] px-2 py-0.5 text-[10px] font-mono font-semibold tracking-wide text-zinc-300 ring-1 ring-white/10">
          <span
            className={`h-1.5 w-1.5 rounded-full ${neuronsPaused ? 'bg-zinc-500' : 'animate-nucleus'}`}
            style={{ backgroundColor: neuronsPaused ? '#64748B' : toneGlowColor }}
          />
          <span className="tabular-nums">{formattedNumber} · {neuronsPaused ? 'PAUSED' : 'LIVE'}</span>
        </div>
      </div>

      {/* Middle: Big Count-Up Metric */}
      <div className="my-2 flex items-baseline justify-between gap-3">
        <div className="min-w-0">
          <div className="font-display text-3xl font-bold tracking-tight text-white tabular-nums sm:text-[34px] leading-tight">
            {displayValue}
          </div>
        </div>
      </div>

      {/* Bottom: 2 Detail Lines + Inspect Signal */}
      <div className="mt-1 flex flex-col justify-between gap-2 border-t border-white/[0.04] pt-2.5 sm:flex-row sm:items-end">
        <div className="min-w-0 space-y-0.5 text-xs">
          {detailLine1 ? (
            <p className="m-0 font-medium text-white/90 truncate flex items-center gap-1">
              {detailLine1}
            </p>
          ) : null}
          {detailLine2 ? (
            <p className="m-0 text-[#9AA3B8] text-[11px] truncate">{detailLine2}</p>
          ) : null}
        </div>

        <div className="flex items-center gap-1 text-[11px] font-semibold text-[#00E5FF] group-hover:text-cyan-300 transition-colors">
          <span>{linkText}</span>
          <ChevronRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
        </div>
      </div>
    </article>
  );
}

export function NeuralKpiGrid({
  children,
  title = 'Neural KPI cards',
  subtitle = 'Select a card to read its signal in detail.',
  totalNeurons,
  className = '',
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  totalNeurons?: number;
  className?: string;
}) {
  const { neuronsPaused } = useNeural();
  const count = totalNeurons ?? React.Children.count(children);

  return (
    <section aria-label={title} className={`space-y-3 ${className}`}>
      {/* Header above grid */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-white tracking-wide uppercase font-sans">
              {title}
            </h3>
            <span className="text-xs text-[#9AA3B8]">/</span>
            <p className="text-xs text-[#9AA3B8]">{subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 rounded-full bg-white/[0.04] border border-white/10 px-3 py-1 text-xs font-mono font-semibold text-zinc-300">
          <span
            className={`h-2 w-2 rounded-full ${neuronsPaused ? 'bg-zinc-500' : 'bg-[#00E5FF] animate-ping'}`}
          />
          <span>{count} / {count} neurons online</span>
        </div>
      </div>

      {/* Grid: 1 col on mobile, 2 on tablet, 4 on desktop */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {children}
      </div>
    </section>
  );
}
