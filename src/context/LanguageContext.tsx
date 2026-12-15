import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  getBengaliCalendarDate,
  localizeDynamicStringBn,
  toBanglaDigits,
} from '../i18n/bnData';
import type { TranslationKey } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';
import type { AppLanguage } from '../lib/erpFirestore';

export type { AppLanguage };

export const LANGUAGE_STORAGE_KEY = 'gemrus_language_v1';

export interface LanguageContextValue {
  lang: AppLanguage;
  isBangla: boolean;
  setLanguage: (next: AppLanguage) => void;
  toggleLanguage: () => void;
  syncFromRemote: (remoteLang: AppLanguage | null) => void;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
  b: (enText: string, bnText: string) => string;
  n: (value: string | number) => string;
  formatNumber: (value: number, decimals?: number) => string;
  formatCurrency: (
    amount: number,
    options?: { compact?: boolean; enSymbol?: '$' | '৳' }
  ) => string;
  formatPercent: (value: number, decimals?: number) => string;
  formatGPA: (gpa: number, showScale?: boolean) => string;
  formatGrade: (grade: number | string) => string;
  formatSession: (session?: string) => string;
  formatDhakaDate: (input?: Date | string, opts?: { includeWeekday?: boolean; includeYear?: boolean }) => string;
  formatBengaliCalendar: (date?: Date) => string;
  localizeValue: (raw: string) => string;
}

const DEFAULT_LANG: AppLanguage = 'en';

const ORDINAL_GRADE_BN: Record<number, string> = {
  1: '১ম শ্রেণি',
  2: '২য় শ্রেণি',
  3: '৩য় শ্রেণি',
  4: '৪র্থ শ্রেণি',
  5: '৫ম শ্রেণি',
  6: '৬ষ্ঠ শ্রেণি',
  7: '৭ম শ্রেণি',
  8: '৮ম শ্রেণি',
  9: '৯ম শ্রেণি',
  10: '১০ম শ্রেণি',
  11: '১১শ শ্রেণি',
  12: '১২শ শ্রেণি',
};

function getInitialLanguage(): AppLanguage {
  if (typeof window === 'undefined') {
    return DEFAULT_LANG;
  }
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return saved === 'bn' ? 'bn' : 'en';
  } catch {
    return DEFAULT_LANG;
  }
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<AppLanguage>(() => getInitialLanguage());

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
      } catch {
        // Ignore storage errors
      }
    }
  }, [lang]);

  const setLanguage = useCallback((next: AppLanguage) => {
    setLangState(next);
  }, []);

  const toggleLanguage = useCallback(() => {
    setLangState((prev) => (prev === 'en' ? 'bn' : 'en'));
  }, []);

  const syncFromRemote = useCallback((remoteLang: AppLanguage | null) => {
    if (remoteLang === 'bn' || remoteLang === 'en') {
      setLangState(remoteLang);
    }
  }, []);

  const n = useCallback(
    (value: string | number): string => {
      const str = String(value);
      return lang === 'bn' ? toBanglaDigits(str) : str;
    },
    [lang]
  );

  const b = useCallback(
    (enText: string, bnText: string): string => {
      return lang === 'bn' ? bnText : enText;
    },
    [lang]
  );

  const t = useCallback(
    (key: TranslationKey, vars?: Record<string, string | number>): string => {
      const table = TRANSLATIONS[lang];
      let text: string = table[key] ?? TRANSLATIONS.en[key] ?? key;
      if (vars) {
        for (const [k, rawVal] of Object.entries(vars)) {
          const valStr = lang === 'bn' && typeof rawVal === 'number'
            ? toBanglaDigits(rawVal.toLocaleString('en-US'))
            : lang === 'bn'
              ? toBanglaDigits(String(rawVal))
              : String(rawVal);
          text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), valStr);
        }
      }
      return text;
    },
    [lang]
  );

  const formatNumber = useCallback(
    (value: number, decimals?: number): string => {
      const safe = Number.isFinite(value) ? value : 0;
      const formatted =
        typeof decimals === 'number'
          ? safe.toLocaleString('en-US', {
              minimumFractionDigits: decimals,
              maximumFractionDigits: decimals,
            })
          : safe.toLocaleString('en-US');
      return lang === 'bn' ? toBanglaDigits(formatted) : formatted;
    },
    [lang]
  );

  const formatCurrency = useCallback(
    (amount: number, options?: { compact?: boolean; enSymbol?: '$' | '৳' }): string => {
      const safe = Number.isFinite(amount) ? amount : 0;
      const compact = options?.compact ?? false;

      if (lang === 'bn') {
        if (compact) {
          if (Math.abs(safe) >= 100000) {
            const lakh = (safe / 100000).toFixed(1).replace(/\.0$/, '');
            return `৳${toBanglaDigits(lakh)} লক্ষ`;
          }
          if (Math.abs(safe) >= 1000) {
            const k = (safe / 1000).toFixed(1).replace(/\.0$/, '');
            return `৳${toBanglaDigits(k)} হাজার`;
          }
        }
        return `৳${toBanglaDigits(Math.round(safe).toLocaleString('en-US'))}`;
      }

      const sym = options?.enSymbol ?? '৳';
      if (compact) {
        if (Math.abs(safe) >= 1000000) {
          return `${sym}${(safe / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
        }
        if (Math.abs(safe) >= 1000) {
          return `${sym}${(safe / 1000).toFixed(1).replace(/\.0$/, '')}K`;
        }
      }
      return `${sym}${Math.round(safe).toLocaleString('en-US')}`;
    },
    [lang]
  );

  const formatPercent = useCallback(
    (value: number, decimals = 0): string => {
      const safe = Number.isFinite(value) ? value : 0;
      const num = decimals > 0 ? safe.toFixed(decimals) : String(Math.round(safe));
      return lang === 'bn' ? `${toBanglaDigits(num)}%` : `${num}%`;
    },
    [lang]
  );

  const formatGPA = useCallback(
    (gpa: number, showScale = false): string => {
      const safe = Number.isFinite(gpa) ? gpa.toFixed(2) : '0.00';
      if (lang === 'bn') {
        const bnVal = toBanglaDigits(safe);
        return showScale ? `${bnVal} / ৫.০০` : bnVal;
      }
      return showScale ? `${safe} / 5.00` : safe;
    },
    [lang]
  );

  const formatGrade = useCallback(
    (grade: number | string): string => {
      const num = typeof grade === 'number' ? grade : Number(String(grade).replace(/\D/g, ''));
      if (lang === 'bn') {
        if (Number.isFinite(num) && ORDINAL_GRADE_BN[num]) {
          return ORDINAL_GRADE_BN[num];
        }
        return `শ্রেণি ${toBanglaDigits(String(grade))}`;
      }
      if (Number.isFinite(num) && String(grade).trim() === String(num)) {
        return `Grade ${num}`;
      }
      return String(grade);
    },
    [lang]
  );

  const formatSession = useCallback(
    (session = '2026-2027'): string => {
      const clean = session.replace(/-/g, '–');
      if (lang === 'bn') {
        return `শিক্ষাবর্ষ ${toBanglaDigits(clean)}`;
      }
      return `Session ${clean}`;
    },
    [lang]
  );

  const formatDhakaDate = useCallback(
    (
      input?: Date | string,
      opts?: { includeWeekday?: boolean; includeYear?: boolean }
    ): string => {
      let dateObj: Date;
      if (!input) {
        dateObj = new Date();
      } else if (input instanceof Date) {
        dateObj = input;
      } else {
        const parsed = new Date(input.length === 10 ? `${input}T12:00:00+06:00` : input);
        if (Number.isNaN(parsed.getTime())) {
          return lang === 'bn' ? localizeDynamicStringBn(input) : input;
        }
        dateObj = parsed;
      }

      const includeWeekday = opts?.includeWeekday ?? false;
      const includeYear = opts?.includeYear ?? true;

      const locale = lang === 'bn' ? 'bn-BD' : 'en-US';
      const formatted = new Intl.DateTimeFormat(locale, {
        timeZone: 'Asia/Dhaka',
        ...(includeWeekday ? { weekday: 'long' as const } : {}),
        day: 'numeric',
        month: includeWeekday ? 'long' : 'short',
        ...(includeYear ? { year: 'numeric' as const } : {}),
      }).format(dateObj);

      return lang === 'bn' ? toBanglaDigits(formatted) : formatted;
    },
    [lang]
  );

  const formatBengaliCalendar = useCallback((date: Date = new Date()): string => {
    return getBengaliCalendarDate(date).formatted;
  }, []);

  const localizeValue = useCallback(
    (raw: string): string => {
      if (!raw) return raw;
      if (lang === 'en') {
        return raw === 'Oakridge Academy' ? 'GemRus Academy' : raw;
      }
      return localizeDynamicStringBn(raw);
    },
    [lang]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      isBangla: lang === 'bn',
      setLanguage,
      toggleLanguage,
      syncFromRemote,
      t,
      b,
      n,
      formatNumber,
      formatCurrency,
      formatPercent,
      formatGPA,
      formatGrade,
      formatSession,
      formatDhakaDate,
      formatBengaliCalendar,
      localizeValue,
    }),
    [
      lang,
      setLanguage,
      toggleLanguage,
      syncFromRemote,
      t,
      b,
      n,
      formatNumber,
      formatCurrency,
      formatPercent,
      formatGPA,
      formatGrade,
      formatSession,
      formatDhakaDate,
      formatBengaliCalendar,
      localizeValue,
    ]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
