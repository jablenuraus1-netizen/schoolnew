import React, { useEffect, useId, useRef, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ChevronRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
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
  caption,
  line1,
  line2,
  icon: Icon,
  tone = 'teal',
  active = false,
  onClick,
  linkText,
}: NeuralKpiCardProps) {
  const { neuronsPaused, selectedNeuronId, setSelectedNeuronId } = useNeural();
  const { t, n } = useLanguage();
  const cardId = useId();
  const rawDisplayValue = useStatCountUp(value, 550);
  const displayValue = n(rawDisplayValue);

  const numPad = String(neuronNumber).replace(/^NEURON\s+/i, '').padStart(2, '0');
  const formattedNumber = t('neural.neuronLabel', { num: n(numPad) });

  const neuronKey = `${formattedNumber}-${label}`;
  const isSelected = active || selectedNeuronId === neuronKey;

  const detailLine1 = line1 || delta || '';
  const detailLine2 = line2 || caption || '';

  const toneGlowColor =
    tone === 'gold' || tone === 'warning'
      ? 'var(--theme-tertiary)'
      : tone === 'violet' || tone === 'danger'
      ? 'var(--theme-secondary)'
      : 'var(--theme-primary)';

  const handleInteract = () => {
    setSelectedNeuronId(selectedNeuronId === neuronKey ? null : neuronKey);
    if (onClick) {
      onClick();
    }
  };

  return (
    <article
      id={cardId}
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      onClick={handleInteract}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleInteract();
        }
      }}
      className={`ui-neuron-card group relative flex min-h-[178px] cursor-pointer flex-col justify-between overflow-hidden rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow)] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] sm:min-h-[192px] sm:p-5 ${
        isSelected
          ? 'is-selected border-[var(--theme-tertiary)] shadow-[0_0_0_2px_var(--theme-tertiary),0_16px_36px_rgba(var(--theme-primary-rgb),0.28)]'
          : ''
      }`}
    >
      {/* Background Synapse Pulse Glow */}
      <div
        className={`pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full opacity-20 blur-2xl transition-opacity duration-500 group-hover:opacity-45 ${
          neuronsPaused ? '' : 'animate-synapse'
        }`}
        style={{
          background: `radial-gradient(circle, ${toneGlowColor} 0%, transparent 70%)`,
        }}
      />

      {/* Traveling Synapse Gradient Hairline */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] opacity-60 ${
          neuronsPaused ? '' : 'animate-synapse'
        }`}
        style={{
          backgroundImage: `linear-gradient(90deg, transparent, ${toneGlowColor}, var(--theme-secondary), var(--theme-tertiary), transparent)`,
        }}
      />

      {/* Header: Label + Neuron State */}
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--border)] pb-3">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {Icon ? (
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-2)] ring-1 ring-[var(--border)] transition-colors group-hover:ring-[var(--theme-primary)]/50"
              style={{ color: toneGlowColor }}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          ) : null}
          <span className="truncate text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            {label}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wide text-[var(--text)]">
          <span
            className={`h-1.5 w-1.5 rounded-full ${neuronsPaused ? 'bg-slate-500' : 'animate-nucleus'}`}
            style={{ backgroundColor: neuronsPaused ? '#64748B' : toneGlowColor }}
          />
          <span className="tabular-nums">
            {formattedNumber} · {neuronsPaused ? t('neural.paused') : t('neural.live')}
          </span>
        </div>
      </div>

      {/* Middle: Big Count-Up Metric */}
      <div className="my-2 flex items-baseline justify-between gap-3">
        <div className="min-w-0">
          <div className="font-display text-2xl font-bold leading-tight tracking-tight text-[var(--text)] tabular-nums sm:text-[34px]">
            {displayValue}
          </div>
        </div>
      </div>

      {/* Bottom: 2 Detail Lines + Open/Inspect Link */}
      <div className="mt-1 flex flex-col justify-between gap-2 border-t border-[var(--border)] pt-2.5 sm:flex-row sm:items-end">
        <div className="min-w-0 space-y-0.5 text-xs">
          {detailLine1 ? (
            <p className="m-0 flex items-center gap-1 truncate font-semibold text-[var(--text)]">
              {detailLine1}
            </p>
          ) : null}
          {detailLine2 ? (
            <p className="m-0 truncate text-[11px] text-[var(--text-muted)]">{detailLine2}</p>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-1 text-[11px] font-semibold text-[var(--theme-primary-text)] transition-colors group-hover:text-[var(--theme-secondary-text)]">
          <span>
            {onClick
              ? t('neural.open')
              : isSelected
              ? t('neural.selected')
              : linkText ?? t('neural.inspectSignal')}
          </span>
          <ChevronRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
        </div>
      </div>
    </article>
  );
}

const NETWORK_NODES = [
  { x: 10, y: 22 },
  { x: 34, y: 14 },
  { x: 64, y: 24 },
  { x: 89, y: 18 },
  { x: 22, y: 78 },
  { x: 51, y: 74 },
  { x: 79, y: 82 },
];

const NETWORK_EDGES: Array<[number, number]> = [
  [0, 1],
  [1, 2],
  [2, 3],
  [0, 4],
  [1, 4],
  [1, 5],
  [2, 5],
  [2, 6],
  [3, 6],
  [4, 5],
  [5, 6],
];

export function NeuralKpiGrid({
  children,
  title,
  subtitle,
  totalNeurons,
  className = '',
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  totalNeurons?: number;
  className?: string;
}) {
  const { neuronsPaused, selectedNeuronId } = useNeural();
  const { t, n } = useLanguage();
  const prefersReducedMotion = usePrefersReducedMotion();
  const containerRef = useRef<HTMLElement | null>(null);
  const [pointerOffset, setPointerOffset] = useState<{ x: number; y: number }>({ x: 0.5, y: 0.5 });

  const resolvedTitle = title ?? t('neural.gridTitle');
  const resolvedSubtitle = subtitle ?? t('neural.gridSubtitle');

  const childArray = React.Children.toArray(children);
  const count = totalNeurons ?? childArray.length;

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (neuronsPaused || prefersReducedMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    setPointerOffset({
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
    });
  };

  return (
    <section
      ref={containerRef}
      aria-label={resolvedTitle}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setPointerOffset({ x: 0.5, y: 0.5 })}
      className={`relative space-y-3 rounded-[22px] ${className}`}
    >
      {/* Faint interactive neural network mesh behind the grid */}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 -z-0 h-full w-full overflow-hidden opacity-35 dark:opacity-45"
      >
        <defs>
          <linearGradient id="neuralMeshGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--theme-primary)" stopOpacity="0.45" />
            <stop offset="50%" stopColor="var(--theme-secondary)" stopOpacity="0.4" />
            <stop offset="100%" stopColor="var(--theme-tertiary)" stopOpacity="0.45" />
          </linearGradient>
        </defs>
        {NETWORK_EDGES.map(([a, b], idx) => {
          const n1 = NETWORK_NODES[a];
          const n2 = NETWORK_NODES[b];
          const dx = (pointerOffset.x - 0.5) * 4;
          const dy = (pointerOffset.y - 0.5) * 4;
          return (
            <line
              key={`${a}-${b}-${idx}`}
              x1={n1.x + dx}
              y1={n1.y + dy}
              x2={n2.x - dx * 0.6}
              y2={n2.y - dy * 0.6}
              stroke="url(#neuralMeshGrad)"
              strokeWidth="0.22"
              className={neuronsPaused || prefersReducedMotion ? '' : 'animate-synapse-line'}
            />
          );
        })}
        {NETWORK_NODES.map((node, i) => {
          const dx = (pointerOffset.x - 0.5) * (i % 2 === 0 ? 5 : -4);
          const dy = (pointerOffset.y - 0.5) * (i % 2 === 0 ? 5 : -4);
          return (
            <circle
              key={i}
              cx={node.x + dx}
              cy={node.y + dy}
              r="0.7"
              fill={
                i % 3 === 0
                  ? 'var(--theme-primary)'
                  : i % 3 === 1
                  ? 'var(--theme-secondary)'
                  : 'var(--theme-tertiary)'
              }
              opacity="0.7"
            />
          );
        })}
      </svg>

      {/* Header above grid */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <h3 className="m-0 font-display text-sm font-bold tracking-wide text-[var(--text)]">
            {resolvedTitle}
          </h3>
          <span className="text-xs text-[var(--text-muted)]" aria-hidden="true">
            /
          </span>
          <p className="m-0 text-xs text-[var(--text-muted)]">{resolvedSubtitle}</p>
          {selectedNeuronId ? (
            <span className="ml-1 inline-flex items-center gap-1 rounded-full border border-[var(--theme-tertiary)]/45 bg-[var(--theme-tertiary)]/12 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--theme-tertiary)]">
              {t('neural.signalLocked', { id: selectedNeuronId })}
            </span>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 font-mono text-xs font-semibold text-[var(--text)] shadow-sm">
          <span
            className={`h-2 w-2 rounded-full ${
              neuronsPaused ? 'bg-slate-500' : 'animate-ping bg-[var(--theme-primary)]'
            }`}
          />
          <span className="tabular-nums">{t('neural.neuronsOnline', { count: n(count) })}</span>
        </div>
      </div>

      {/* Grid: 1 col on mobile, 2 on tablet, 4 on desktop */}
      <div className="relative z-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {children}
      </div>
    </section>
  );
}
