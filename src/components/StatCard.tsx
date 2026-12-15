import type { LucideIcon } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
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
  linkText,
}: StatCardProps) {
  const { b, t } = useLanguage();
  const detail1 =
    line1 ??
    delta ??
    (deltaPositive
      ? b('Nominal pulse', 'স্বাভাবিক সংকেত')
      : b('Attention signal', 'মনোযোগ সূচক'));
  const detail2 = line2 ?? caption ?? b('Active campus telemetry', 'সক্রিয় ক্যাম্পাস পরিসংখ্যান');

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
      linkText={linkText ?? t('neural.inspectSignal')}
    />
  );
}

export { NeuralKpiCard, NeuralKpiGrid };
