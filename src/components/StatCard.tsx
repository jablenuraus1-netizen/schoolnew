import React from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  NeuralKpiCard,
  NeuralKpiGrid,
  type NeuralTone,
} from './NeuralKpiCard';

export type StatTone = 'accent' | 'success' | 'warning' | 'danger' | 'teal' | 'violet' | 'gold';

export interface StatCardProps {
  neuronNumber?: number | string;
  label: string;
  value: string | number;
  delta?: string;
  deltaPositive?: boolean;
  caption?: string;
  line1?: string;
  line2?: string;
  icon?: LucideIcon;
  tone?: StatTone;
  active?: boolean;
  onClick?: () => void;
  linkText?: string;
}

const TONE_MAP: Record<StatTone, NeuralTone> = {
  accent: 'teal',
  success: 'teal',
  warning: 'gold',
  danger: 'violet',
  teal: 'teal',
  violet: 'violet',
  gold: 'gold',
};

export function StatCard({
  neuronNumber = 1,
  label,
  value,
  delta,
  deltaPositive = true,
  caption,
  line1,
  line2,
  icon,
  tone = 'accent',
  active = false,
  onClick,
  linkText = 'Inspect signal',
}: StatCardProps) {
  // If line1 or line2 not explicitly given, derive from delta and caption
  const detail1 = line1 ?? (delta ? `${delta} ${deltaPositive ? '▲' : '▼'}` : undefined);
  const detail2 = line2 ?? caption ?? 'Nominal signal';

  return (
    <NeuralKpiCard
      neuronNumber={neuronNumber}
      label={label}
      value={value}
      delta={delta}
      deltaPositive={deltaPositive}
      caption={caption}
      line1={detail1}
      line2={detail2}
      icon={icon}
      tone={TONE_MAP[tone] ?? 'teal'}
      active={active}
      onClick={onClick}
      linkText={linkText}
    />
  );
}

export { NeuralKpiCard, NeuralKpiGrid };
