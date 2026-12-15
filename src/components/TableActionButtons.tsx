import type { LucideIcon } from 'lucide-react';
import { Edit2, Eye, IdCard, Printer, Receipt, Trash2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export interface LovelyActionButtonProps {
  onClick: () => void;
  ariaLabel: string;
  title?: string;
  tone?: 'primary' | 'secondary' | 'emerald' | 'amber' | 'danger' | 'neutral';
  icon: LucideIcon;
  label?: string;
}

const TONE_MAP: Record<NonNullable<LovelyActionButtonProps['tone']>, string> = {
  primary:
    'border-[rgba(var(--theme-primary-rgb),0.26)] bg-[rgba(var(--theme-primary-rgb),0.1)] text-[var(--theme-primary-text)] hover:bg-[rgba(var(--theme-primary-rgb),0.2)] hover:border-[rgba(var(--theme-primary-rgb),0.45)]',
  secondary:
    'border-[rgba(var(--theme-secondary-rgb),0.28)] bg-[rgba(var(--theme-secondary-rgb),0.1)] text-[var(--theme-secondary-text)] hover:bg-[rgba(var(--theme-secondary-rgb),0.2)] hover:border-[rgba(var(--theme-secondary-rgb),0.45)]',
  emerald:
    'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 hover:border-emerald-500/45',
  amber:
    'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 hover:border-amber-500/45',
  danger:
    'border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300 hover:bg-rose-500/20 hover:border-rose-500/45',
  neutral:
    'border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-[var(--theme-text-muted)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)] hover:border-[var(--theme-border-strong)]',
};

export function LovelyActionButton({
  onClick,
  ariaLabel,
  title,
  tone = 'neutral',
  icon: Icon,
  label,
}: LovelyActionButtonProps) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      title={title ?? ariaLabel}
      aria-label={ariaLabel}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border text-xs font-medium transition-all duration-150 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none ${
        label
          ? 'min-h-[48px] px-3.5 sm:min-h-[36px] sm:px-2.5'
          : 'h-12 w-12 sm:h-9 sm:w-9'
      } ${TONE_MAP[tone]}`}
    >
      <Icon className="h-4 w-4 sm:h-3.5 sm:w-3.5 shrink-0" aria-hidden="true" />
      {label ? <span className="whitespace-nowrap">{label}</span> : null}
    </button>
  );
}

export interface TableRowActionsProps {
  entityLabel: string;
  onEdit?: () => void;
  onDelete?: () => void;
  onView?: () => void;
  onPrint?: () => void;
  printKind?: 'id' | 'receipt' | 'print';
  printLabel?: string;
  compact?: boolean;
}

export function TableRowActions({
  entityLabel,
  onEdit,
  onDelete,
  onView,
  onPrint,
  printKind = 'print',
  printLabel,
  compact = false,
}: TableRowActionsProps) {
  const { t, b } = useLanguage();
  const PrintIcon =
    printKind === 'id' ? IdCard : printKind === 'receipt' ? Receipt : Printer;

  return (
    <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
      {onView ? (
        <LovelyActionButton
          onClick={onView}
          ariaLabel={`${t('common.inspect')} ${entityLabel}`}
          title={b('View details', 'বিস্তারিত দেখুন')}
          tone="neutral"
          icon={Eye}
          label={compact ? undefined : t('common.view')}
        />
      ) : null}
      {onPrint ? (
        <LovelyActionButton
          onClick={onPrint}
          ariaLabel={`${t('common.print')} ${entityLabel}`}
          title={printLabel ?? b('Print / Export PDF', 'মুদ্রণ / পিডিএফ সংরক্ষণ')}
          tone="secondary"
          icon={PrintIcon}
          label={compact ? undefined : printLabel}
        />
      ) : null}
      {onEdit ? (
        <LovelyActionButton
          onClick={onEdit}
          ariaLabel={`${t('common.edit')} ${entityLabel}`}
          title={b('Edit record', 'তথ্য সম্পাদনা করুন')}
          tone="primary"
          icon={Edit2}
        />
      ) : null}
      {onDelete ? (
        <LovelyActionButton
          onClick={onDelete}
          ariaLabel={`${t('common.delete')} ${entityLabel}`}
          title={b('Delete record', 'তথ্য মুছুন')}
          tone="danger"
          icon={Trash2}
        />
      ) : null}
    </div>
  );
}
