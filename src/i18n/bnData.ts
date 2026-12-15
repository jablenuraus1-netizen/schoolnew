// Pure bn-BD localization dictionaries for domains, districts, grading, calendars, and campus values.
// Avoids English leftovers or Banglish transliteration.

export const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'] as const;

export function toBanglaDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

export const BD_DISTRICTS: ReadonlyArray<{ en: string; bn: string }> = [
  { en: 'Dhaka', bn: 'ঢাকা' },
  { en: 'Gazipur', bn: 'গাজীপুর' },
  { en: 'Narayanganj', bn: 'নারায়ণগঞ্জ' },
  { en: 'Chattogram', bn: 'চট্টগ্রাম' },
  { en: 'Sylhet', bn: 'সিলেট' },
  { en: 'Rajshahi', bn: 'রাজশাহী' },
  { en: 'Khulna', bn: 'খুলনা' },
  { en: 'Barishal', bn: 'বরিশাল' },
  { en: 'Rangpur', bn: 'রংপুর' },
  { en: 'Mymensingh', bn: 'ময়মনসিংহ' },
  { en: 'Cumilla', bn: 'কুমিল্লা' },
  { en: 'Bogura', bn: 'বগুড়া' },
  { en: 'Jashore', bn: 'যশোর' },
  { en: 'Cox’s Bazar', bn: 'কক্সবাজার' },
];

export const BENGALI_MONTHS = [
  'বৈশাখ',
  'জ্যৈষ্ঠ',
  'আষাঢ়',
  'শ্রাবণ',
  'ভাদ্র',
  'আশ্বিন',
  'কার্তিক',
  'অগ্রহায়ণ',
  'পৌষ',
  'মাঘ',
  'ফাল্গুন',
  'চৈত্র',
] as const;

export const BENGALI_WEEKDAYS = [
  'রবিবার',
  'সোমবার',
  'মঙ্গলবার',
  'বুধবার',
  'বৃহস্পতিবার',
  'শুক্রবার',
  'শনিবার',
] as const;

export const ENGLISH_TO_BANGLA_MONTHS: Record<string, string> = {
  jan: 'জানু',
  january: 'জানুয়ারি',
  feb: 'ফেব্রু',
  february: 'ফেব্রুয়ারি',
  mar: 'মার্চ',
  march: 'মার্চ',
  apr: 'এপ্রিল',
  april: 'এপ্রিল',
  may: 'মে',
  jun: 'জুন',
  june: 'জুন',
  jul: 'জুলাই',
  july: 'জুলাই',
  aug: 'আগস্ট',
  august: 'আগস্ট',
  sep: 'সেপ্টে',
  september: 'সেপ্টেম্বর',
  oct: 'অক্টো',
  october: 'অক্টোবর',
  nov: 'নভে',
  november: 'নভেম্বর',
  dec: 'ডিসে',
  december: 'ডিসেম্বর',
};

function isGregorianLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Computes the revised Bangla Academy Bengali Calendar date from an Asia/Dhaka date.
 */
export function getBengaliCalendarDate(dateInput: Date = new Date()): {
  day: number;
  month: string;
  year: number;
  weekday: string;
  formatted: string;
} {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    weekday: 'short',
  }).formatToParts(dateInput);

  const gYear = Number(parts.find((p) => p.type === 'year')?.value ?? 2026);
  const gMonth = Number(parts.find((p) => p.type === 'month')?.value ?? 12);
  const gDay = Number(parts.find((p) => p.type === 'day')?.value ?? 14);
  const weekdayShort = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
  const weekdayIndexMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  const weekday = BENGALI_WEEKDAYS[weekdayIndexMap[weekdayShort] ?? 1];

  // Start dates of Bengali months in Gregorian calendar (Bangla Academy 2019 revision)
  const starts = [
    { m: 4, d: 14, idx: 0 }, // Boishakh
    { m: 5, d: 15, idx: 1 }, // Joishtho
    { m: 6, d: 15, idx: 2 }, // Asharh
    { m: 7, d: 16, idx: 3 }, // Srabon
    { m: 8, d: 16, idx: 4 }, // Bhadro
    { m: 9, d: 16, idx: 5 }, // Ashwin
    { m: 10, d: 16, idx: 6 }, // Kartik
    { m: 11, d: 15, idx: 7 }, // Ogrohayon
    { m: 12, d: 15, idx: 8 }, // Poush
    { m: 1, d: 14, idx: 9 }, // Magh
    { m: 2, d: 13, idx: 10 }, // Falgun
    { m: 3, d: 15, idx: 11 }, // Choitro
  ];

  // Number of days from Jan 1 in current Gregorian year
  const doy = (y: number, m: number, d: number): number => {
    return Math.floor(
      (Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 86_400_000
    );
  };

  const todayDoy = doy(gYear, gMonth, gDay);
  const pohelaBoishakhDoy = doy(gYear, 4, 14);
  const bongabdoYear = todayDoy >= pohelaBoishakhDoy ? gYear - 593 : gYear - 594;

  // Ordered chronologically within the calendar year
  const ordered = [
    { m: 1, d: 14, idx: 9, refYear: gYear },
    { m: 2, d: 13, idx: 10, refYear: gYear },
    { m: 3, d: 15, idx: 11, refYear: gYear },
    { m: 4, d: 14, idx: 0, refYear: gYear },
    { m: 5, d: 15, idx: 1, refYear: gYear },
    { m: 6, d: 15, idx: 2, refYear: gYear },
    { m: 7, d: 16, idx: 3, refYear: gYear },
    { m: 8, d: 16, idx: 4, refYear: gYear },
    { m: 9, d: 16, idx: 5, refYear: gYear },
    { m: 10, d: 16, idx: 6, refYear: gYear },
    { m: 11, d: 15, idx: 7, refYear: gYear },
    { m: 12, d: 15, idx: 8, refYear: gYear },
  ];
  void starts;

  let chosen = { m: 12, d: 15, idx: 8, refYear: gYear - 1 };
  for (const entry of ordered) {
    if (doy(entry.refYear, entry.m, entry.d) <= todayDoy) {
      chosen = entry;
    }
  }

  let bnDay =
    Math.floor(
      (Date.UTC(gYear, gMonth - 1, gDay) -
        Date.UTC(chosen.refYear, chosen.m - 1, chosen.d)) /
        86_400_000
    ) + 1;

  // Safety clamp for Falgun leap year handling
  const maxFalgunDays = isGregorianLeapYear(gYear) ? 30 : 29;
  if (chosen.idx === 10 && bnDay > maxFalgunDays) {
    bnDay = maxFalgunDays;
  }

  const monthName = BENGALI_MONTHS[chosen.idx] ?? BENGALI_MONTHS[0];
  return {
    day: bnDay,
    month: monthName,
    year: bongabdoYear,
    weekday,
    formatted: `${toBanglaDigits(bnDay)} ${monthName} ${toBanglaDigits(bongabdoYear)} বঙ্গাব্দ`,
  };
}

export const DOMAIN_VALUE_BN: Record<string, string> = {
  // Statuses & Categories
  Active: 'সক্রিয়',
  Probation: 'শিক্ষানবিশ',
  Graduated: 'উত্তীর্ণ',
  Paid: 'পরিশোধিত',
  Pending: 'বকেয়া',
  Overdue: 'মেয়াদোত্তীর্ণ',
  Scheduled: 'নির্ধারিত',
  Grading: 'মূল্যায়নাধীন',
  Published: 'প্রকাশিত',
  Draft: 'খসড়া',
  Open: 'চলমান',
  Graded: 'মূল্যায়িত',
  Closed: 'সমাপ্ত',
  Applied: 'আবেদিত',
  Waitlisted: 'অপেক্ষমাণ',
  Enrolled: 'ভর্তিকৃত',
  Rejected: 'বাতিল',
  Approved: 'অনুমোদিত',
  'Under Review': 'পর্যালোচনাধীন',
  Declined: 'প্রত্যাখ্যাত',
  Available: 'উপলব্ধ',
  'Checked Out': 'ধারকৃত',
  Reserved: 'সংরক্ষিত',
  'On Route': 'পথে রয়েছে',
  Boarding: 'আরোহণ চলছে',
  Maintenance: 'রক্ষণাবেক্ষণ',
  'On Leave': 'ছুটিতে',
  Assigned: 'নিয়োজিত',
  Verified: 'যাচাইকৃত',
  Live: 'সরাসরি',
  Upcoming: 'আসন্ন',
  Urgent: 'জরুরি',
  Normal: 'সাধারণ',
  New: 'নতুন',
  Good: 'সচল',
  'Needs Repair': 'মেরামত প্রয়োজন',
  Low: 'নিম্ন',
  Medium: 'মাঝারি',
  High: 'উচ্চ',
  Positive: 'প্রশংসনীয়',
  Warning: 'সতর্কতা',
  Holiday: 'সরকারি ছুটি',
  Sports: 'ক্রীড়া',
  Academic: 'শিক্ষামূলক',
  Breakfast: 'সকালের নাশতা',
  Lunch: 'দুপুরের খাবার',
  Online: 'অনলাইন',
  'In-Person': 'সরাসরি',
  Email: 'ইমেইল',
  Phone: 'দূরালাপন',
  SMS: 'বার্তা (এসএমএস)',
  bKash: 'বিকাশ',
  Nagad: 'নগদ',
  Bank: 'ব্যাংক',
  Cash: 'নগদ টাকা',
  Card: 'কার্ড',
  'Full-Time': 'পূর্ণকালীন',
  'Part-Time': 'খণ্ডকালীন',
  Visiting: 'অতিথি শিক্ষক',
  Sick: 'অসুস্থতাজনিত ছুটি',
  Personal: 'ব্যক্তিগত ছুটি',
  Professional: 'প্রাতিষ্ঠানিক ছুটি',
  All: 'সকল',
  Staff: 'কর্মকর্তা ও কর্মচারী',
  Students: 'শিক্ষার্থী',
  Faculty: 'শিক্ষকমণ্ডলী',
  'Grades 6-8': '৬ষ্ঠ–৮ম শ্রেণি',
  'Grades 9-12': '৯ম–১২শ শ্রেণি',
  Optimal: 'অনুকূল',
  Healthy: 'সুস্থ',
  Completed: 'সম্পন্ন',
  Cancelled: 'বাতিলকৃত',
  Exempt: 'মওকুফ',

  // Departments & Versions
  STEM: 'বিজ্ঞান ও প্রযুক্তি',
  Humanities: 'মানবিক বিভাগ',
  Commerce: 'ব্যবসায় শিক্ষা',
  Arts: 'চারু ও কলা',
  Athletics: 'ক্রীড়া বিভাগ',
  Administration: 'প্রশাসন',
  English: 'ইংরেজি মাধ্যম',
  Bangla: 'বাংলা মাধ্যম',

  // Weekdays & Periods
  Sunday: 'রবিবার',
  Monday: 'সোমবার',
  Tuesday: 'মঙ্গলবার',
  Wednesday: 'বুধবার',
  Thursday: 'বৃহস্পতিবার',
  Friday: 'শুক্রবার',
  Saturday: 'শনিবার',
  Sun: 'রবি',
  Mon: 'সোম',
  Tue: 'মঙ্গল',
  Wed: 'বুধ',
  Thu: 'বৃহঃ',
  Fri: 'শুক্র',
  Sat: 'শনি',
  'Wk 1': 'সপ্তাহ ১',
  'Wk 2': 'সপ্তাহ ২',
  'Wk 3': 'সপ্তাহ ৩',
  'Wk 4': 'সপ্তাহ ৪',

  // Districts
  Dhaka: 'ঢাকা',
  Gazipur: 'গাজীপুর',
  Narayanganj: 'নারায়ণগঞ্জ',
  Chattogram: 'চট্টগ্রাম',
  Sylhet: 'সিলেট',
  Rajshahi: 'রাজশাহী',
  Khulna: 'খুলনা',
  Barishal: 'বরিশাল',
  Rangpur: 'রংপুর',
  Mymensingh: 'ময়মনসিংহ',
  Cumilla: 'কুমিল্লা',
  Bogura: 'বগুড়া',
  Jashore: 'যশোর',
  "Cox's Bazar": 'কক্সবাজার',
  'Cox’s Bazar': 'কক্সবাজার',

  // School & People (Mock records)
  'GemRus Academy': 'জেমরাস একাডেমি',
  'Oakridge Academy': 'জেমরাস একাডেমি',
  'Dr. Rachel Kim': 'ড. র‍্যাচেল কিম',
  'Tanvir Ahmed': 'তানভীর আহমেদ',
  'Sumaiya Akter': 'সুমাইয়া আক্তার',
  'Mushfiqur Rahman': 'মুশফিকুর রহমান',
  'Nusrat Jahan': 'নুসরাত জাহান',
  'Rafiqul Ahmed': 'রফিকুল আহমেদ',
  'Abdul Jabbar': 'আব্দুল জব্বার',
  'Moklesur Rahman': 'মোখলেসুর রহমান',
  'Shahidul Islam': 'শহীদুল ইসলাম',
  'Dr. Anisur Rahman': 'ড. আনিসুর রহমান',
  'Prof. Kamrul Islam': 'অধ্যাপক কামরুল ইসলাম',
  'Farhana Sultana': 'ফারহানা সুলতানা',
  'Nazmul Huda': 'নাজমুল হুদা',
  'Dr. Taslima Nasrin': 'ড. তসলিমা নাসরিন',
  'Monir Hossain': 'মনির হোসেন',
  'Rafiq Uddin': 'রফিক উদ্দিন',
  'Fahim Faisal': 'ফাহিম ফয়সাল',
  'Monirul Faisal': 'মনিরুল ফয়সাল',
  'Sadia Afrin': 'সাদিয়া আফরিন',
  'Golam Mostafa': 'গোলাম মোস্তফা',
  'Belayet Hossain': 'বেলায়েত হোসেন',
  'Siraj Miah': 'সিরাজ মিয়া',
  Father: 'পিতা',
  Mother: 'মাতা',
  Guardian: 'অভিভাবক',

  // Subjects, Courses & Academic Records
  'Bangla First Paper': 'বাংলা প্রথম পত্র',
  'Bangla Second Paper': 'বাংলা দ্বিতীয় পত্র',
  'English First Paper': 'ইংরেজি প্রথম পত্র',
  'English Second Paper': 'ইংরেজি দ্বিতীয় পত্র',
  Mathematics: 'গণিত',
  'Higher Mathematics': 'উচ্চতর গণিত',
  'Algebra II': 'বীজগণিত ২',
  Calculus: 'ক্যালকুলাস',
  Physics: 'পদার্থবিজ্ঞান',
  'Physics First Paper': 'পদার্থবিজ্ঞান প্রথম পত্র',
  'Physics Second Paper': 'পদার্থবিজ্ঞান দ্বিতীয় পত্র',
  Mechanics: 'বলবিজ্ঞান',
  Chemistry: 'রসায়ন',
  'Chemistry First & Second Paper': 'রসায়ন প্রথম ও দ্বিতীয় পত্র',
  'General Science': 'সাধারণ বিজ্ঞান',
  'Bangladesh & Global Studies': 'বাংলাদেশ ও বিশ্বপরিচয়',
  'Public Speaking': 'বক্তৃতা ও উপস্থাপনা',
  'Higher Mathematics XI-XII': 'উচ্চতর গণিত (একাদশ–দ্বাদশ)',
  'Physics Advanced Mechanics': 'উচ্চতর বলবিজ্ঞান ও পদার্থবিজ্ঞান',
  'Bangla Sahitya & Grammar': 'বাংলা সাহিত্য ও ব্যাকরণ',
  'Advanced English Composition': 'উচ্চতর ইংরেজি রচনা',

  // Mock Titles, Rooms, Locations, Fee heads, Books, Events
  'Senior Professor, Mathematics': 'জ্যেষ্ঠ অধ্যাপক, গণিত',
  'Department Head, Physics': 'বিভাগীয় প্রধান, পদার্থবিজ্ঞান',
  'Senior Teacher, Bangla & Literature': 'জ্যেষ্ঠ শিক্ষক, বাংলা ও সাহিত্য',
  'English Faculty & Debate Coordinator': 'ইংরেজি শিক্ষক ও বিতর্ক সমন্বয়ক',
  'Chemistry Faculty & Lab Director': 'রসায়ন শিক্ষক ও পরীক্ষাগার পরিচালক',
  'Senior Professor': 'জ্যেষ্ঠ অধ্যাপক',
  'Senior Teacher': 'জ্যেষ্ঠ শিক্ষক',
  'Accounts Officer': 'হিসাবরক্ষণ কর্মকর্তা',
  'Monthly Tuition Fee': 'মাসিক বেতন',
  'Laboratory Maintenance Fee': 'পরীক্ষাগার রক্ষণাবেক্ষণ ফি',
  'Library & Digital Resource': 'গ্রন্থাগার ও ডিজিটাল সম্পদ ফি',
  'Tuition & Lab Fee': 'বেতন ও পরীক্ষাগার ফি',
  'Merit Scholarship Waiver': 'মেধাবৃত্তি মওকুফ',
  'Board Scholar Waiver': 'বোর্ড বৃত্তি মওকুফ',
  'December 2026': 'ডিসেম্বর ২০২৬',
  'November 2026': 'নভেম্বর ২০২৬',
  'October 2026': 'অক্টোবর ২০২৬',
  Processed: 'পরিশোধিত',
  'Just now': 'এইমাত্র',
  'Unassigned Student': 'অনির্ধারিত শিক্ষার্থী',
  '2026-2027': '২০২৬–২০২৭',
  '2026–2027': '২০২৬–২০২৭',
  'Bangladesh National & English Version School ERP': 'বাংলাদেশ জাতীয় ও ইংরেজি মাধ্যম বিদ্যালয় ব্যবস্থাপনা',
  'Plot 12, Gulshan Avenue, Dhaka-1212, Bangladesh': 'প্লট ১২, গুলশান এভিনিউ, ঢাকা-১২১২, বাংলাদেশ',
  'Dr. Mahbub Alam': 'ড. মাহবুব আলম',
  'Dr. Farhana Rahman': 'ড. ফারহানা রহমান',
  'Nasreen Sultana': 'নাসরীন সুলতানা',
  'Tariqul Islam': 'তারিকুল ইসলাম',
  'General Mathematics': 'সাধারণ গণিত',
  'Bangla 1st Paper': 'বাংলা প্রথম পত্র',
  'ICT & Programming': 'তথ্য ও যোগাযোগ প্রযুক্তি এবং প্রোগ্রামিং',
  'First Term 2026': 'প্রথম সাময়িক ২০২৬',
  'Term Final Examination 2026': 'বার্ষিক সাময়িক পরীক্ষা ২০২৬',
  'Physics Practical Assessment': 'পদার্থবিজ্ঞান ব্যবহারিক মূল্যায়ন',
  'Uchhatar Gonit (Higher Math XI-XII)': 'উচ্চতর গণিত (একাদশ–দ্বাদশ শ্রেণি)',
  'Podartho Biggan (Physics 1st Paper)': 'পদার্থবিজ্ঞান প্রথম পত্র',
  'NCTB Curriculum Board': 'জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড',
  'Dr. Shahjahan Tapan': 'ড. শাহজাহান তপন',
  'Uttara – Banani Express': 'উত্তরা – বনানী এক্সপ্রেস',
  'Dhanmondi – Motijheel Loop': 'ধানমন্ডি – মতিঝিল চক্রপথ',
  'Uttara – Banani Corridor': 'উত্তরা – বনানী করিডোর',
  'Dhanmondi – Farmgate Route': 'ধানমন্ডি – ফার্মগেট রুট',
  'Mirpur – Mohakhali Route': 'মিরপুর – মহাখালী রুট',
  'Bashundhara – Baridhara Express': 'বসুন্ধরা – বারিধারা এক্সপ্রেস',
  'Campus Feeder Corridor': 'ক্যাম্পাস ফিডার করিডোর',
  'Uttara Sector 7 Moor': 'উত্তরা সেক্টর ৭ মোড়',
  'Airport Road Kurmitola': 'বিমানবন্দর সড়ক কুর্মিটোলা',
  'GemRus Gulshan North Gate': 'জেমরাস গুলশান উত্তর গেট',
  'Dhanmondi 27 Square': 'ধানমন্ডি ২৭ চত্বর',
  'Bijoy Sarani Link': 'বিজয় সরণি সংযোগ',
  'GemRus Main Gate': 'জেমরাস প্রধান ফটক',
  'Mirpur 10 Roundabout': 'মিরপুর ১০ গোলচত্বর',
  'Mohakhali Wireless Gate': 'মহাখালী ওয়্যারলেস গেট',
  'Bashundhara Gate Block C': 'বসুন্ধরা গেট ব্লক গ',
  'Baridhara Depot Bay B': 'বারিধারা ডিপো বে খ',
  'Main Pickup Hub': 'প্রধান যাত্রী সংগ্রহ কেন্দ্র',
  'GemRus Academy Gate': 'জেমরাস একাডেমি ফটক',
  'Padma Block 102': 'পদ্মা ভবন ১০২',
  'Meghna Block 204': 'মেঘনা ভবন ২০৪',
  'Boys Residential Hall': 'ছাত্র আবাসিক হল',
  'Girls Residential Hall': 'ছাত্রী আবাসিক হল',
  'Khichuri & Egg Curry': 'খিচুড়ি ও ডিম ভুনা',
  'Tea / Mineral Water': 'চা / বিশুদ্ধ পানি',
  'Eggs, Lentils': 'ডিম, মসুর ডাল',
  'Steamed Rice & Rui Fish Curry': 'সাদা ভাত ও রুই মাছের ঝোল',
  'Dal, Salad, Yogurt': 'ডাল, সালাদ, দই',
  'Fish, Dairy': 'মাছ, দুগ্ধজাত',
  'Core i5 Computer Lab Workstations': 'তথ্যপ্রযুক্তি গবেষণাগার কম্পিউটার সেট',
  'Physics Optical Benches & Lasers': 'পদার্থবিজ্ঞান আলোক বেঞ্চ ও লেজার যন্ত্র',
  Technology: 'প্রযুক্তি সরঞ্জাম',
  'Lab Equipment': 'পরীক্ষাগার যন্ত্রপাতি',
  'ICT Lab 2': 'তথ্যপ্রযুক্তি ল্যাব ২',
  'Asthma Inhaler Required': 'হাঁপানির ইনহেলার প্রয়োজন',
  'Inhaler stored in campus medical center office.': 'ক্যাম্পাস চিকিৎসা কেন্দ্রে ইনহেলার সংরক্ষিত আছে।',
  'GemRus Science & Robotics Club': 'জেমরাস বিজ্ঞান ও রোবটিক্স ক্লাব',
  'Bangla & English Debate Society': 'বাংলা ও ইংরেজি বিতর্ক সংসদ',
  'Thursday · 03:00 PM': 'বৃহস্পতিবার · বিকাল ৩:০০',
  'Wednesday · 03:30 PM': 'বুধবার · বিকাল ৩:৩০',
  'Auditorium Hall': 'মিলনায়তন কক্ষ',
  'GemRus Main Auditorium': 'জেমরাস প্রধান মিলনায়তন',
  'GemRus Stadium': 'জেমরাস ক্রীড়াঙ্গন',
  'Academic Building B': 'একাডেমিক ভবন খ',
  'Sports Directorate': 'ক্রীড়া পরিদপ্তর',
  'Controller of Examinations': 'পরীক্ষা নিয়ন্ত্রক',
  'Principal Office': 'অধ্যক্ষের কার্যালয়',
  'Admissions Desk': 'ভর্তি শাখা',
  'Accounts Clerk (Nazrul)': 'হিসাব সহায়ক (নজরুল)',
  'Annual Sports Competition 2026 Registration': 'বার্ষিক ক্রীড়া প্রতিযোগিতা ২০২৬ নিবন্ধন',
  'House captains should submit athletics participant rosters to the physical education department by Thursday.':
    'হাউস অধিনায়কদের বৃহস্পতিবারের মধ্যে ক্রীড়া বিভাগে অংশগ্রহণকারীদের তালিকা জমা দিতে হবে।',
  'HSC Pre-Test Examination Schedule Notice': 'এইচএসসি প্রাক-নির্বাচনী পরীক্ষার সময়সূচি বিজ্ঞপ্তি',
  'Detailed seating arrangement and admit card distribution schedule published for Grade 12 students.':
    'দ্বাদশ শ্রেণির শিক্ষার্থীদের আসন বিন্যাস ও প্রবেশপত্র বিতরণের বিস্তারিত সময়সূচি প্রকাশিত হয়েছে।',
  'Annual Cultural Fest & Victory Day Celebration': 'বার্ষিক সাংস্কৃতিক উৎসব ও বিজয় দিবস উদযাপন',
  'Commemorating Victory Day with patriotic songs, drama, and debate finals.':
    'দেশাত্মবোধক গান, নাটক ও বিতর্ক চূড়ান্ত পর্বের মাধ্যমে মহান বিজয় দিবস উদযাপন।',
  'Campus Wi-Fi Upgrade Notice': 'ক্যাম্পাস ওয়াই-ফাই উন্নয়ন বিজ্ঞপ্তি',
  'High-speed fiber connectivity upgraded across all academic buildings and dormitories.':
    'সকল একাডেমিক ভবন ও ছাত্রাবাসে উচ্চগতির ফাইবার নেটওয়ার্ক সংযোগ উন্নীত করা হয়েছে।',
  'Matrix & Determinants Problem Set 4': 'ম্যাট্রিক্স ও নির্ণায়ক অনুশীলনী ৪',
  'Solve problems 1 through 15 on page 142.': 'পাঠ্যবইয়ের ১৪২ পৃষ্ঠার ১ থেকে ১৫ নম্বর সমস্যা সমাধান করো।',
  'Won 1st prize in inter-school parliamentary debate.': 'আন্তঃবিদ্যালয় সংসদীয় বিতর্কে প্রথম স্থান অর্জন করেছে।',
  'Family medical checkup.': 'পারিবারিক স্বাস্থ্য পরীক্ষার জন্য ছুটি।',
  'On Standby': 'প্রস্তুত অবস্থায়',
  Unassigned: 'অনির্ধারিত',
  'M.Sc. in Applied Math · Dhaka University': 'এম.এসসি (ফলিত গণিত) · ঢাকা বিশ্ববিদ্যালয়',
  'Exceptional analytical aptitude; candidate for STEM Olympiad team.':
    'অসাধারণ বিশ্লেষণী দক্ষতা; বিজ্ঞান অলিম্পিয়াড দলের সম্ভাব্য সদস্য।',
  'Consistent top scorer in General Science and Mathematics.':
    'সাধারণ বিজ্ঞান ও গণিতে ধারাবাহিকভাবে সর্বোচ্চ নম্বর অর্জনকারী।',
  'Active in intra-school debate club; showing steady academic improvement.':
    'অন্তঃবিদ্যালয় বিতর্ক সংসদে সক্রিয়; পড়াশোনায় ধারাবাহিক উন্নতি করছে।',
  'HSC candidate with strong focus on BUET admission test prep.':
    'বুয়েট ভর্তি প্রস্তুতিতে মনোযোগী উচ্চমাধ্যমিক বিজ্ঞান পরীক্ষার্থী।',
  'Outstanding diligence and consistent academic excellence.':
    'অসাধারণ অধ্যবসায় ও ধারাবাহিক শিক্ষামূলক কৃতিত্ব।',
  'Flawless academic performance across all STEM subjects.':
    'বিজ্ঞানের সকল বিষয়ে নিখুঁত ও শীর্ষস্থানীয় ফলাফল।',
  'Scholastica Junior Campus': 'স্কলাস্টিকা জুনিয়র ক্যাম্পাস',
  'Gazipur Govt Girls High School': 'গাজীপুর সরকারি বালিকা উচ্চ বিদ্যালয়',
  'House 42, Road 11, Banani, Dhaka': 'বাড়ি ৪২, সড়ক ১১, বনানী, ঢাকা',
  'Station Road, Joydebpur, Gazipur': 'স্টেশন রোড, জয়দেবপুর, গাজীপুর',
  'Entrance test cleared with 88% score.': 'ভর্তি পরীক্ষায় ৮৮% নম্বরের সাথে উত্তীর্ণ।',
  'Pending document verification.': 'কাগজপত্র যাচাই অপেক্ষমাণ রয়েছে।',
  'Verified via bKash merchant gateway API callback.': 'বিকাশ মার্চেন্ট গেটওয়ে কলব্যাকের মাধ্যমে যাচাইকৃত।',
  'Today · 09:00 AM': 'আজ · সকাল ৯:০০',
  'Today · 08:15 AM': 'আজ · সকাল ৮:১৫',
  'Today · 10:00 AM': 'আজ · সকাল ১০:০০',
  'Tier L4': 'স্তর এল-৪',
  'Tier L3': 'স্তর এল-৩',
  'Tier M2': 'স্তর এম-২',
  'Science Lab 1': 'বিজ্ঞান ল্যাব ১',
  'Room B-201': 'কক্ষ খ-২০১',
  'Lab S-102': 'ল্যাব বি-১০২',
  'Lab Chem-01': 'রসায়ন ল্যাব-০১',
  'Lab B-201': 'ল্যাব খ-২০১',
  'Room H-104': 'কক্ষ ম-১০৪',
  'Room H-205': 'কক্ষ ম-২০৫',
  'Room 302': 'কক্ষ ৩০২',
  'Room 204': 'কক্ষ ২০৪',
  Ka: 'ক',
  Kha: 'খ',
  Ga: 'গ',
  A: 'ক',
  B: 'খ',
  Science: 'বিজ্ঞান',
  Student: 'শিক্ষার্থী',
  Employee: 'কর্মচারী',
  Substitute: 'বদলি শিক্ষক',
  'Jun 2027': 'জুন ২০২৭',
  // UI Themes
  'Neural KPI Dark': 'নিউরাল অন্ধকার',
  'Neural KPI Light': 'নিউরাল আলো',
  'Studio Obsidian': 'স্টুডিও অবসিডিয়ান',
  'Crimson Noir': 'ক্রিমসন নয়ার',
  'Midnight Cyber': 'মধ্যরাত সাইবার',
  'Sunset Terracotta': 'সন্ধ্যার টেরাকোটা',
  'Emerald Botanical': 'পান্না সবুজ',
  'Royal Amethyst': 'রাজকীয় বেগুনি',
  'Nordic Glacier': 'নর্ডিক হিমবাহ',
  'Solar Obsidian': 'সৌর অবসিডিয়ান',
  'Sakura Rose': 'সাকুরা গোলাপি',
  'Synthwave 84': 'সিন্থওয়েভ ৮৪',
  'Aurora Borealis': 'মেরুপ্রভা',
  'Citrus Grove': 'কমলা বাগান',
  'Oceanic Lagoon': 'সমুদ্র লেগুন',
  'Espresso & Latte': 'এসপ্রেসো ও লাতে',
  'Cobalt Blueprint': 'কোবাল্ট নীলনকশা',
  'Lavender Matcha': 'ল্যাভেন্ডার মাচা',
  'Volcanic Ember': 'আগ্নেয় অঙ্গার',
  // GPA Rank
  'Top 1%': 'শীর্ষ ১%',
  'Top 3%': 'শীর্ষ ৩%',
  'Top 5%': 'শীর্ষ ৫%',
  'Top 10%': 'শীর্ষ ১০%',
};

function mapBlockLetterBn(letter: string): string {
  const map: Record<string, string> = {
    A: 'ক',
    B: 'খ',
    C: 'গ',
    D: 'ঘ',
    P: 'প্রা',
    N: 'মা',
    H: 'ম',
    S: 'বি',
    M: 'গ',
    Ka: 'ক',
    Kha: 'খ',
    Ga: 'গ',
    Science: 'বিজ্ঞান',
  };
  return map[letter] ?? letter;
}

export function localizeDynamicStringBn(raw: string): string {
  if (!raw) return raw;
  const trimmed = raw.trim();
  if (DOMAIN_VALUE_BN[trimmed]) {
    return DOMAIN_VALUE_BN[trimmed];
  }

  let out = trimmed;

  // Dhaka Metro license plates -> ঢাকা-মেট্রো-গ-...
  out = out.replace(/^DHAKA-METRO-GA-(.+)$/i, (_, rest: string) =>
    `ঢাকা-মেট্রো-গ-${rest.toUpperCase() === 'NEW' ? 'নতুন' : toBanglaDigits(rest)}`
  );

  // Grade X -> শ্রেণি X
  out = out.replace(/^Grade\s+(\d+)$/i, (_, d: string) => `শ্রেণি ${toBanglaDigits(d)}`);
  out = out.replace(/^Gr\s+(\d+)$/i, (_, d: string) => `শ্রেণি ${toBanglaDigits(d)}`);
  out = out.replace(/^Class\s+(\d+)\s*-\s*Section\s+([A-Za-z]+)$/i, (_, c: string, s: string) => {
    const secLabel = s.toLowerCase() === 'science' ? 'বিজ্ঞান' : s.toLowerCase() === 'green' ? 'সবুজ' : mapBlockLetterBn(s);
    return `শ্রেণি ${toBanglaDigits(c)} · শাখা ${secLabel}`;
  });
  out = out.replace(/^Section\s+([A-Za-z]+)$/i, (_, s: string) => {
    const secLabel = s.toLowerCase() === 'science' ? 'বিজ্ঞান' : mapBlockLetterBn(s);
    return `শাখা ${secLabel}`;
  });
  out = out.replace(/^Room\s+([A-Za-z])-(\d+)$/i, (_, b: string, num: string) => `কক্ষ ${mapBlockLetterBn(b.toUpperCase())}-${toBanglaDigits(num)}`);
  out = out.replace(/^Room\s+(.+)$/i, (_, r: string) => `কক্ষ ${toBanglaDigits(r)}`);
  out = out.replace(/^Lab\s+([A-Za-z])-(\d+)$/i, (_, b: string, num: string) => `ল্যাব ${mapBlockLetterBn(b.toUpperCase())}-${toBanglaDigits(num)}`);
  out = out.replace(/^Lab\s+(.+)$/i, (_, r: string) => `ল্যাব ${toBanglaDigits(r)}`);
  out = out.replace(/^Exam Hall\s+(.+)$/i, (_, r: string) => `পরীক্ষা হল ${toBanglaDigits(r)}`);
  out = out.replace(/^Science Lab\s+(.+)$/i, (_, r: string) => `বিজ্ঞান ল্যাব ${toBanglaDigits(r)}`);
  out = out.replace(/^Period\s+(\d+)$/i, (_, p: string) => `পিরিয়ড ${toBanglaDigits(p)}`);
  out = out.replace(/^Tier\s+(.+)$/i, (_, t: string) => `স্তর ${toBanglaDigits(t)}`);
  out = out.replace(/^Grade\s+(\d+)\s+([A-Za-z ]+)$/i, (_, g: string, rest: string) => {
    return `শ্রেণি ${toBanglaDigits(g)} · ${DOMAIN_VALUE_BN[rest.trim()] ?? rest.trim()}`;
  });

  // Replace month words inside strings
  out = out.replace(
    /\b(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/gi,
    (m) => ENGLISH_TO_BANGLA_MONTHS[m.toLowerCase()] ?? m
  );

  // Replace weekdays if embedded
  out = out.replace(
    /\b(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)\b/g,
    (w) => DOMAIN_VALUE_BN[w] ?? w
  );

  // Time indicators
  out = out.replace(/\bAM\b/g, 'সকাল').replace(/\bPM\b/g, 'বিকাল');

  // If it looks like an email or URL, preserve email chars & digits cleanly; otherwise convert digits to Bangla
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out) && !/^https?:\/\//.test(out)) {
    out = toBanglaDigits(out);
  }

  return out;
}
