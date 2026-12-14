export type LanguageCode = 'en' | 'bn';
export type CalendarMode = 'gregorian' | 'bangla' | 'dual';

export interface LocaleSettings {
  lang: LanguageCode;
  calendarMode: CalendarMode;
}

const BANGLA_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function formatNumber(n: number, lang: LanguageCode): string {
  const str = n.toLocaleString('en-US');
  if (lang === 'bn') {
    return str.replace(/[0-9]/g, (d) => BANGLA_DIGITS[Number(d)] ?? d);
  }
  return str;
}

export function formatBDT(amount: number, lang: LanguageCode): string {
  const formatted = formatNumber(amount, lang);
  return lang === 'bn' ? `৳${formatted}` : `৳${formatted}`;
}

export const BD_DISTRICTS = [
  'Dhaka',
  'Chattogram',
  'Sylhet',
  'Rajshahi',
  'Khulna',
  'Barishal',
  'Rangpur',
  'Mymensingh',
  'Gazipur',
  'Narayanganj',
];

export const NCTB_SUBJECTS = {
  primary: ['Bangla', 'English', 'Mathematics', 'Science', 'Bangladesh & Global Studies', 'Islam & Moral Education'],
  secondary: ['Bangla First Paper', 'Bangla Second Paper', 'English First Paper', 'English Second Paper', 'Mathematics', 'General Science', 'Bangladesh & Global Studies', 'Information & Communication Technology', 'Physics', 'Chemistry', 'Higher Mathematics', 'Biology', 'Accounting', 'Business Entrepreneurship'],
};

export const BD_GRADING_SCALE = [
  { min: 80, grade: 'A+', gpa: 5.0 },
  { min: 70, grade: 'A', gpa: 4.0 },
  { min: 60, grade: 'A-', gpa: 3.5 },
  { min: 50, grade: 'B', gpa: 3.0 },
  { min: 40, grade: 'C', gpa: 2.0 },
  { min: 33, grade: 'D', gpa: 1.0 },
  { min: 0, grade: 'F', gpa: 0.0 },
];

export function getGradeAndGpa(score: number): { letter: string; gpa: number } {
  for (const scale of BD_GRADING_SCALE) {
    if (score >= scale.min) {
      return { letter: scale.grade, gpa: scale.gpa };
    }
  }
  return { letter: 'F', gpa: 0.0 };
}

// Convert Gregorian date to Bangla calendar year (approximate Boishakh offset)
export function formatBanglaDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (isNaN(date.getTime())) return isoDate;
  const year = date.getFullYear() - 593; // Gregorian to BS approx
  const months = ['বৈশাখ', 'জ্যৈষ্ঠ', 'আষাঢ়', 'শ্রাবণ', 'ভাদ্র', 'আশ্বিন', 'কার্তিক', 'অগ্রহায়ণ', 'পৌষ', 'মাঘ', 'ফাল্গুন', 'চৈত্র'];
  const monthName = months[date.getMonth() % 12];
  const dayNum = formatNumber(date.getDate(), 'bn');
  const yearNum = formatNumber(year, 'bn');
  return `${dayNum} ${monthName} ${yearNum} বঙ্গাব্দ`;
}
