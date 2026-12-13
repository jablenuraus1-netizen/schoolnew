import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Bus,
  Calendar,
  CalendarCheck,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  Edit2,
  FileText,
  GraduationCap,
  Home,
  Library,
  MapPin,
  Pause,
  Play,
  Plus,
  Sparkles,
  Trash2,
  Trophy,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { LIVE_TIMETABLE } from '../../data/mockSchoolData';
import type {
  FacultyMember,
  NoticeAudience,
  NoticeItem,
  NoticeStatus,
  Student,
  ViewKey,
} from '../../types/school';
import { ChartsSection } from '../ChartsSection';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';

export interface OverviewViewProps {
  students: Student[];
  faculty: FacultyMember[];
  notices: NoticeItem[];
  onAddNotice: (notice: NoticeItem) => void;
  onUpdateNotice: (notice: NoticeItem) => void;
  onDeleteNotice: (id: string, title: string) => void;
  onNavigate: (view: ViewKey) => void;
}

type NoticeFormValues = {
  title: string;
  summary: string;
  audience: NoticeAudience;
  status: NoticeStatus;
  postedBy: string;
  location: string;
};

interface HeroSlide {
  id: string;
  badge: string;
  title: string;
  summary: string;
  pillText: string;
  targetView: ViewKey;
}

interface ModuleShowcaseItem {
  key: ViewKey;
  title: string;
  subtitle: string;
  metric: string;
  icon: LucideIcon;
  gradient: string;
  done: boolean;
}

const HERO_SLIDES: readonly HeroSlide[] = [
  {
    id: 'campus-hub',
    badge: 'Fall Term 2026',
    title: 'Oakridge Campus',
    summary:
      'Unified operations across 25 academic, finance, residential, and student life modules in real time.',
    pillText: '+18 honors cohorts',
    targetView: 'students',
  },
  {
    id: 'academics-hub',
    badge: 'Live Curriculum',
    title: 'Exams & Grading',
    summary:
      'Track upcoming term assessments, lab practicals, and departmental grading coverage across grades 6–12.',
    pillText: '100% faculty staffed',
    targetView: 'exams',
  },
  {
    id: 'community-hub',
    badge: 'Student Life',
    title: 'Clubs & Athletics',
    summary:
      'Coordinate varsity schedules, robotics symposiums, campus events, and guardian outreach.',
    pillText: '12 active programs',
    targetView: 'events',
  },
];

const SHOWCASE_PAGES: readonly (readonly ModuleShowcaseItem[])[] = [
  [
    {
      key: 'courses',
      title: 'Courses & LMS',
      subtitle: 'STEM · Humanities · Arts',
      metric: 'Active catalog',
      icon: BookOpen,
      gradient: 'from-rose-950/90 via-stone-900/75 to-amber-950/80',
      done: true,
    },
    {
      key: 'exams',
      title: 'Exams & Grading',
      subtitle: 'Midterms & Lab Finals',
      metric: 'Scheduled',
      icon: FileText,
      gradient: 'from-emerald-950/90 via-teal-950/75 to-stone-950/85',
      done: false,
    },
    {
      key: 'timetable',
      title: 'Master Timetable',
      subtitle: 'Period blocks & rooms',
      metric: 'Live schedule',
      icon: Clock,
      gradient: 'from-amber-950/90 via-rose-950/75 to-stone-950/85',
      done: true,
    },
    {
      key: 'finance',
      title: 'Finance & Billing',
      subtitle: 'Tuition & lab invoices',
      metric: 'Term ledger',
      icon: CreditCard,
      gradient: 'from-red-950/90 via-orange-950/75 to-stone-950/85',
      done: false,
    },
  ],
  [
    {
      key: 'library',
      title: 'Library Archive',
      subtitle: 'ISBN & circulation desk',
      metric: 'Holdings live',
      icon: Library,
      gradient: 'from-indigo-950/90 via-slate-900/75 to-rose-950/80',
      done: true,
    },
    {
      key: 'transport',
      title: 'Fleet & Routes',
      subtitle: 'Morning & afternoon runs',
      metric: 'On route',
      icon: Bus,
      gradient: 'from-cyan-950/90 via-slate-900/75 to-emerald-950/80',
      done: true,
    },
    {
      key: 'hostel',
      title: 'Hostel & Dorms',
      subtitle: 'Residential wings',
      metric: 'Wardens active',
      icon: Home,
      gradient: 'from-purple-950/90 via-stone-900/75 to-rose-950/80',
      done: false,
    },
    {
      key: 'clubs',
      title: 'Clubs & Sports',
      subtitle: 'Robotics, Debate & Track',
      metric: 'Open roster',
      icon: Trophy,
      gradient: 'from-amber-950/90 via-stone-900/75 to-red-950/80',
      done: true,
    },
  ],
];

const WEEK_BARS = [
  { day: 'T', pct: 32, active: false },
  { day: 'W', pct: 46, active: false },
  { day: 'T', pct: 40, active: false },
  { day: 'F', pct: 52, active: false },
  { day: 'S', pct: 68, active: false },
  { day: 'S', pct: 44, active: false },
  { day: 'M', pct: 92, active: true },
];

const NOTICE_FIELDS: Array<FieldConfig<NoticeFormValues>> = [
  { key: 'title', label: 'Notice Title', type: 'text', placeholder: 'e.g. Library Study Extension' },
  {
    key: 'audience',
    label: 'Audience',
    type: 'select',
    options: ['All', 'Grades 6-8', 'Grades 9-12', 'Faculty'],
  },
  {
    key: 'status',
    label: 'Status',
    type: 'select',
    options: ['Live', 'Upcoming', 'Urgent'],
  },
  { key: 'postedBy', label: 'Posted By', type: 'text', placeholder: 'Office of Academic Affairs' },
  { key: 'location', label: 'Location', type: 'text', placeholder: 'e.g. East Atrium' },
  {
    key: 'summary',
    label: 'Summary',
    type: 'textarea',
    placeholder: 'Concise details for students or faculty...',
  },
];

const EMPTY_NOTICE: NoticeFormValues = {
  title: '',
  summary: '',
  audience: 'All',
  status: 'Upcoming',
  postedBy: 'Dean of Academics',
  location: 'Main Campus',
};

const AUDIENCE_FILTERS: NoticeAudience[] = ['All', 'Grades 6-8', 'Grades 9-12', 'Faculty'];

const NOTICE_STATUS_CLASSES: Record<NoticeStatus, string> = {
  Live: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-600/25 dark:ring-emerald-500/30',
  Upcoming:
    'bg-[rgba(var(--theme-primary-rgb),0.14)] text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)]',
  Urgent: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-600/25 dark:ring-rose-500/30',
};

export function OverviewView({
  students,
  faculty,
  notices,
  onAddNotice,
  onUpdateNotice,
  onDeleteNotice,
  onNavigate,
}: OverviewViewProps) {
  const [slideIndex, setSlideIndex] = useState<number>(0);
  const [showcasePage, setShowcasePage] = useState<number>(0);
  const [rollCallPaused, setRollCallPaused] = useState<boolean>(false);
  const [audienceFilter, setAudienceFilter] = useState<NoticeAudience>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingNotice, setEditingNotice] = useState<NoticeItem | null>(null);
  const [deletingNotice, setDeletingNotice] = useState<NoticeItem | null>(null);

  const stats = useMemo(() => {
    const totalStudents = students.length;
    const activeFaculty = faculty.length;
    const presentToday = students.filter((s) => s.presentToday).length;
    const avgAttendance =
      totalStudents > 0
        ? students.reduce((sum, s) => sum + s.attendanceRate, 0) / totalStudents
        : 0;
    const readyCount = students.filter(
      (s) => s.status !== 'Probation' && s.attendanceRate >= 88
    ).length;
    const termReadiness =
      totalStudents > 0 ? Math.round((readyCount / totalStudents) * 100) : 0;
    const weeklyHours = faculty.reduce((sum, f) => sum + f.weeklyPeriods, 0);

    return {
      totalStudents,
      activeFaculty,
      presentToday,
      avgAttendance,
      readyCount,
      termReadiness,
      weeklyHours,
    };
  }, [students, faculty]);

  const filteredNotices = useMemo(() => {
    if (audienceFilter === 'All') {
      return notices;
    }
    return notices.filter(
      (notice) => notice.audience === audienceFilter || notice.audience === 'All'
    );
  }, [notices, audienceFilter]);

  const activeSlide = HERO_SLIDES[slideIndex] ?? HERO_SLIDES[0];
  const showcaseItems = SHOWCASE_PAGES[showcasePage] ?? SHOWCASE_PAGES[0];

  const initialValues: NoticeFormValues = editingNotice
    ? {
        title: editingNotice.title,
        summary: editingNotice.summary,
        audience: editingNotice.audience,
        status: editingNotice.status,
        postedBy: editingNotice.postedBy,
        location: editingNotice.location,
      }
    : EMPTY_NOTICE;

  const quickAccessList = [
    {
      key: 'students' as ViewKey,
      title: 'Student Directory',
      subtitle: `${stats.totalStudents} enrolled · ${students.filter((s) => s.status === 'Active').length} active`,
      icon: GraduationCap,
      accent: 'var(--theme-primary)',
    },
    {
      key: 'faculty' as ViewKey,
      title: 'Faculty & Load',
      subtitle: `${stats.activeFaculty} instructors · ${stats.weeklyHours} periods/wk`,
      icon: Users,
      accent: 'var(--theme-secondary)',
    },
    {
      key: 'attendance' as ViewKey,
      title: 'Daily Attendance',
      subtitle: `${stats.presentToday} present today · ${stats.avgAttendance.toFixed(1)}% avg`,
      icon: CalendarCheck,
      accent: 'var(--theme-tertiary)',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Row 1: Hero Spotlight Banner + 3 Stacked Quick-Access Module Cards */}
      <section aria-label="Campus Spotlight" className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div
          style={{
            background:
              'linear-gradient(125deg, var(--theme-primary) 0%, rgba(var(--theme-primary-rgb), 0.85) 58%, rgba(var(--theme-secondary-rgb), 0.82) 100%)',
          }}
          className="card-enter relative flex min-h-[218px] flex-col justify-between overflow-hidden rounded-2xl p-5 shadow-xl lg:col-span-8 sm:p-6 motion-reduce:animate-none"
        >
          {/* Decorative campus architectural crest on right */}
          <svg
            aria-hidden="true"
            viewBox="0 0 260 220"
            className="pointer-events-none absolute -right-4 bottom-0 hidden h-[210px] w-[250px] opacity-25 sm:block"
          >
            <circle cx="155" cy="105" r="78" fill="rgba(255,255,255,0.22)" />
            <circle cx="155" cy="105" r="52" stroke="rgba(255,255,255,0.55)" strokeWidth="2" fill="none" />
            <path
              d="M95 190 L95 112 L155 72 L215 112 L215 190 Z"
              fill="rgba(20, 10, 14, 0.36)"
              stroke="rgba(255,255,255,0.5)"
              strokeWidth="2"
            />
            <rect x="142" y="138" width="26" height="52" rx="13" fill="rgba(255,255,255,0.85)" />
            <circle cx="155" cy="106" r="10" fill="rgba(255,255,255,0.9)" />
          </svg>

          <div className="relative z-10 flex items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-900 shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                <span>{activeSlide.badge}</span>
              </span>
              <button
                type="button"
                onClick={() => onNavigate('attendance')}
                title="Open Daily Attendance"
                aria-label="Open Daily Attendance"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-black/25 text-white transition-colors hover:bg-black/40"
              >
                <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('reports')}
                title="Open Report Cards"
                aria-label="Open Report Cards"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-black/25 text-white transition-colors hover:bg-black/40"
              >
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center gap-1.5" role="group" aria-label="Spotlight slides">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setSlideIndex(idx)}
                  aria-label={`Show ${slide.title}`}
                  aria-pressed={idx === slideIndex}
                  className={`h-1.5 rounded-full transition-all duration-200 ${
                    idx === slideIndex ? 'w-7 bg-white' : 'w-3.5 bg-white/45 hover:bg-white/75'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="relative z-10 mt-5 max-w-md">
            <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {activeSlide.title}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-white/90 sm:text-sm">
              {activeSlide.summary}
            </p>
          </div>

          <div className="relative z-10 mt-5 flex items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-sm">
              <span className="flex -space-x-1.5" aria-hidden="true">
                <span className="inline-block h-5 w-5 rounded-full bg-rose-500 ring-2 ring-white" />
                <span className="inline-block h-5 w-5 rounded-full bg-amber-500 ring-2 ring-white" />
              </span>
              <span>{activeSlide.pillText}</span>
            </div>

            <button
              type="button"
              onClick={() => onNavigate(activeSlide.targetView)}
              aria-label={`Open ${activeSlide.title}`}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-900 shadow-lg transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-110 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white motion-reduce:transition-none"
            >
              <Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 lg:col-span-4">
          {quickAccessList.map((item, idx) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(item.key)}
                style={{ animationDelay: `${idx * 45}ms` }}
                className="theme-surface-card group flex flex-1 items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--theme-border-strong)] hover:bg-[var(--theme-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white shadow-inner"
                    style={{
                      background: `linear-gradient(135deg, ${item.accent}, rgba(var(--theme-secondary-rgb), 0.7))`,
                    }}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-semibold text-[var(--theme-text)]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-[var(--theme-text-subtle)] tabular-nums">
                      {item.subtitle}
                    </p>
                  </div>
                </div>
                <ChevronRight
                  className="h-4 w-4 shrink-0 text-[var(--theme-text-subtle)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[var(--theme-text)]"
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* Row 2: Left = Active Modules 4-card Showcase + Progress Bars | Right = Tall Campus Stats Card */}
      <section aria-label="Campus Programs and Statistics" className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          {/* Active Modules Showcase */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold text-[var(--theme-text)]">
                Active Modules
              </h2>
              <button
                type="button"
                onClick={() => setShowcasePage((prev) => (prev + 1) % SHOWCASE_PAGES.length)}
                className="text-xs font-medium text-[var(--theme-text-subtle)] transition-colors hover:text-[var(--theme-primary-text)]"
              >
                {showcasePage === 0 ? 'See more' : 'Back to core'}
              </button>
            </div>

            <div className="relative">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {showcaseItems.map((card, idx) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.key}
                      type="button"
                      onClick={() => onNavigate(card.key)}
                      style={{ animationDelay: `${idx * 40}ms` }}
                      className={`group relative flex h-44 flex-col justify-between overflow-hidden rounded-2xl border border-[var(--theme-border)] bg-gradient-to-br ${card.gradient} p-3.5 text-left shadow-lg transition-all duration-200 hover:-translate-y-1 hover:border-[rgba(var(--theme-primary-rgb),0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="flex h-7 w-7 items-center justify-center rounded-full text-white shadow transition-transform duration-200 group-hover:scale-110"
                          style={{ backgroundColor: 'var(--theme-primary)' }}
                        >
                          <Play className="ml-0.5 h-3 w-3 fill-current" aria-hidden="true" />
                        </span>
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-full text-white ${
                            card.done ? 'bg-white/90 text-slate-900' : 'bg-black/35 text-white/80'
                          }`}
                        >
                          {card.done ? (
                            <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                          ) : (
                            <Icon className="h-3 w-3" aria-hidden="true" />
                          )}
                        </span>
                      </div>

                      <div className="relative z-10">
                        <p className="truncate font-display text-sm font-semibold text-white">
                          {card.title}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-white/75">
                          {card.subtitle}
                        </p>
                        <p className="mt-1.5 font-mono text-[11px] font-semibold text-white/95">
                          {card.metric}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setShowcasePage((prev) => (prev + 1) % SHOWCASE_PAGES.length)}
                aria-label="Cycle module showcase"
                title="Show more ERP modules"
                className="absolute -right-2 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white text-slate-900 shadow-xl transition-transform duration-200 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] sm:flex"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Live Operations Progress Bars (matching Downloads visual bar cards) */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold text-[var(--theme-text)]">
                Live Operations
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('reports')}
                className="text-xs font-medium text-[var(--theme-text-subtle)] transition-colors hover:text-[var(--theme-primary-text)]"
              >
                Term transcripts
              </button>
            </div>

            <div className="space-y-3">
              {/* Bar 1 */}
              <div className="theme-surface-card relative overflow-hidden rounded-2xl p-3.5">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 transition-[width] duration-500 motion-reduce:transition-none"
                  style={{
                    width: `${Math.min(Math.max(Math.round(stats.avgAttendance), 18), 100)}%`,
                    background:
                      'linear-gradient(90deg, rgba(var(--theme-primary-rgb), 0.72), rgba(var(--theme-primary-rgb), 0.42))',
                  }}
                />
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-black/35 text-white ring-1 ring-white/15">
                      <CalendarCheck className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-semibold text-[var(--theme-text)]">
                        Daily Roll Call Coverage
                      </p>
                      <span className="mt-1 inline-block rounded-md bg-black/25 px-2 py-0.5 text-[10px] font-medium text-[var(--theme-text)]">
                        {rollCallPaused ? 'Paused check-in' : 'Attendance live'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="font-mono text-xs font-semibold text-[var(--theme-text)] tabular-nums">
                        {stats.avgAttendance.toFixed(1)}% present
                      </p>
                      <p className="font-mono text-[11px] text-[var(--theme-text-muted)] tabular-nums">
                        {stats.presentToday} of {stats.totalStudents} checked in
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setRollCallPaused((prev) => !prev)}
                        aria-label={rollCallPaused ? 'Resume live check-in' : 'Pause live check-in'}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-white shadow transition-transform hover:scale-105"
                        style={{ backgroundColor: 'var(--theme-primary)' }}
                      >
                        {rollCallPaused ? (
                          <Play className="ml-0.5 h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        ) : (
                          <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('attendance')}
                        aria-label="Open attendance console"
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-900 shadow transition-transform hover:scale-105"
                      >
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bar 2 */}
              <div className="theme-surface-card relative overflow-hidden rounded-2xl p-3.5">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 transition-[width] duration-500 motion-reduce:transition-none"
                  style={{
                    width: `${Math.min(Math.max(stats.termReadiness, 15), 100)}%`,
                    background:
                      'linear-gradient(90deg, rgba(var(--theme-secondary-rgb), 0.36), rgba(var(--theme-primary-rgb), 0.2))',
                  }}
                />
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-black/25 text-[var(--theme-secondary-text)] ring-1 ring-white/10">
                      <Calendar className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-semibold text-[var(--theme-text)]">
                        Term Academic Readiness
                      </p>
                      <span className="mt-1 inline-block rounded-md bg-[var(--theme-surface-alt)] px-2 py-0.5 text-[10px] font-medium text-[var(--theme-text-muted)]">
                        Honors &amp; Probation Audit
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="font-mono text-xs font-semibold text-[var(--theme-text)] tabular-nums">
                        {stats.termReadiness}% on track
                      </p>
                      <p className="font-mono text-[11px] text-[var(--theme-text-subtle)] tabular-nums">
                        {stats.readyCount} of {stats.totalStudents} students eligible
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onNavigate('students')}
                        aria-label="Inspect student standings"
                        className="flex h-8 w-8 items-center justify-center rounded-full text-white shadow transition-transform hover:scale-105"
                        style={{ backgroundColor: 'var(--theme-primary)' }}
                      >
                        <Play className="ml-0.5 h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('reports')}
                        aria-label="Open report cards"
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-900 shadow transition-transform hover:scale-105"
                      >
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Tall Bento Card: Campus Stats (Organic Layered Ring + 3 Stat Chips + This Week Equalizer) */}
        <div className="theme-surface-card card-enter flex flex-col justify-between rounded-2xl p-5 lg:col-span-4 motion-reduce:animate-none">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-[var(--theme-text)]">
              Campus stats
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              aria-label="View detailed academic transcripts"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--theme-text-subtle)] transition-colors hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="relative mx-auto my-4 flex h-44 w-44 items-center justify-center">
            <svg viewBox="0 0 180 180" className="h-full w-full" aria-hidden="true">
              <g transform="translate(90 90)">
                <rect
                  x="-64"
                  y="-54"
                  width="128"
                  height="108"
                  rx="48"
                  transform="rotate(18)"
                  fill="var(--theme-primary)"
                  fillOpacity="0.92"
                />
                <rect
                  x="-62"
                  y="-54"
                  width="124"
                  height="108"
                  rx="46"
                  transform="rotate(68)"
                  fill="var(--theme-secondary)"
                  fillOpacity="0.88"
                />
                <rect
                  x="-60"
                  y="-52"
                  width="120"
                  height="104"
                  rx="44"
                  transform="rotate(118)"
                  fill="var(--theme-tertiary)"
                  fillOpacity="0.88"
                />
                <circle cx="0" cy="0" r="48" fill="var(--theme-surface)" />
              </g>
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[11px] font-medium text-[var(--theme-text-subtle)]">
                Teaching hrs/wk
              </span>
              <span className="mt-0.5 font-display text-2xl font-bold tracking-tight text-[var(--theme-text)] tabular-nums">
                {stats.weeklyHours}h
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="flex flex-col items-center">
              <div
                className="flex h-9 w-9 items-center justify-center rounded-full"
                style={{
                  backgroundColor: 'rgba(var(--theme-primary-rgb), 0.18)',
                  color: 'var(--theme-primary-text)',
                }}
              >
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
              </div>
              <p className="mt-2 font-mono text-xs font-bold text-[var(--theme-text)] tabular-nums">
                {stats.totalStudents}
              </p>
              <p className="text-[10px] text-[var(--theme-text-subtle)]">Learners</p>
            </div>

            <div className="flex flex-col items-center">
              <div
                className="flex h-9 w-9 items-center justify-center rounded-full"
                style={{
                  backgroundColor: 'rgba(var(--theme-secondary-rgb), 0.18)',
                  color: 'var(--theme-secondary-text)',
                }}
              >
                <Users className="h-4 w-4" aria-hidden="true" />
              </div>
              <p className="mt-2 font-mono text-xs font-bold text-[var(--theme-text)] tabular-nums">
                {stats.activeFaculty}
              </p>
              <p className="text-[10px] text-[var(--theme-text-subtle)]">Faculty</p>
            </div>

            <div className="flex flex-col items-center">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-500/20 text-teal-600 dark:text-teal-300">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              </div>
              <p className="mt-2 font-mono text-xs font-bold text-[var(--theme-text)] tabular-nums">
                {stats.avgAttendance.toFixed(0)}%
              </p>
              <p className="text-[10px] text-[var(--theme-text-subtle)]">Presence</p>
            </div>
          </div>

          <div className="mt-5 border-t border-[var(--theme-border)] pt-3.5">
            <div className="mb-2 flex items-center justify-between text-[11px]">
              <span className="font-medium text-[var(--theme-text-subtle)]">This week</span>
              <span
                className="font-semibold"
                style={{ color: 'var(--theme-secondary-text)' }}
              >
                5-day streak
              </span>
            </div>
            <div className="grid grid-cols-7 items-end gap-2 pt-1">
              {WEEK_BARS.map((bar, idx) => (
                <div key={`${bar.day}-${idx}`} className="flex flex-col items-center gap-1.5">
                  <div className="flex h-11 w-2.5 items-end overflow-hidden rounded-full bg-[var(--theme-surface-alt)]">
                    <div
                      className="w-full rounded-full transition-all duration-300"
                      style={{
                        height: `${bar.pct}%`,
                        backgroundColor: bar.active
                          ? 'var(--theme-primary)'
                          : 'rgba(var(--theme-primary-rgb), 0.32)',
                      }}
                    />
                  </div>
                  <span
                    className={`font-mono text-[10px] ${
                      bar.active
                        ? 'font-bold text-[var(--theme-text)]'
                        : 'text-[var(--theme-text-subtle)]'
                    }`}
                  >
                    {bar.day}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Row 3: Campus Notices (with Full CRUD) + Live Timetable */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div
          style={{ animationDelay: '220ms' }}
          className="theme-surface-card card-enter min-w-0 rounded-2xl p-5 lg:col-span-6 motion-reduce:animate-none"
        >
          <div className="mb-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="font-display text-base font-semibold text-[var(--theme-text)]">
                  Campus Notices
                </h2>
                <p className="truncate text-xs text-[var(--theme-text-subtle)]">
                  Operational bulletins filtered by campus group
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingNotice(null);
                  setFormOpen(true);
                }}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[rgba(var(--theme-primary-rgb),0.15)] px-2.5 py-1.5 text-xs font-medium text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.35)] hover:bg-[rgba(var(--theme-primary-rgb),0.24)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Notice</span>
              </button>
            </div>

            <div
              role="group"
              aria-label="Filter notices by audience"
              className="flex max-w-full flex-wrap items-center gap-1 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] p-1"
            >
              {AUDIENCE_FILTERS.map((audience) => {
                const active = audienceFilter === audience;
                return (
                  <button
                    key={audience}
                    type="button"
                    onClick={() => setAudienceFilter(audience)}
                    aria-pressed={active}
                    className={`whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none ${
                      active
                        ? 'theme-segment-active'
                        : 'text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]'
                    }`}
                  >
                    {audience}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="divide-y divide-[var(--theme-border)]">
            {filteredNotices.map((notice, idx) => (
              <article
                key={notice.id}
                style={{ animationDelay: `${idx * 30}ms` }}
                className="animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 py-3.5 first:pt-1 last:pb-1"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="min-w-0 flex-1 text-sm font-medium text-[var(--theme-text)]">
                    {notice.title}
                  </h3>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span
                      className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${NOTICE_STATUS_CLASSES[notice.status]}`}
                    >
                      {notice.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNotice(notice);
                        setFormOpen(true);
                      }}
                      aria-label={`Edit ${notice.title}`}
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-primary-text)]"
                    >
                      <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingNotice(notice)}
                      aria-label={`Delete ${notice.title}`}
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--theme-text-subtle)] hover:bg-rose-500/15 hover:text-rose-700 dark:hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--theme-text-muted)]">
                  {notice.summary}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[var(--theme-text-subtle)]">
                  <span>{notice.postedBy}</span>
                  <span aria-hidden="true">·</span>
                  <span>{notice.timestamp}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                    <span>{notice.location}</span>
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div
          style={{ animationDelay: '260ms' }}
          className="theme-surface-card card-enter min-w-0 rounded-2xl p-5 lg:col-span-6 motion-reduce:animate-none"
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-display text-base font-semibold text-[var(--theme-text)]">
                Live Timetable
              </h2>
              <p className="truncate text-xs text-[var(--theme-text-subtle)]">
                Active and upcoming instructional blocks
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('timetable')}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--theme-primary-text)] transition-colors hover:bg-[rgba(var(--theme-primary-rgb),0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none"
            >
              <span>Full Schedule</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="divide-y divide-[var(--theme-border)]">
            {LIVE_TIMETABLE.map((session) => (
              <div
                key={session.id}
                className="flex flex-col gap-2 py-3.5 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-medium text-[var(--theme-text)]">
                      {session.courseTitle}
                    </p>
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${
                        session.status === 'Live'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-600/25 dark:ring-emerald-500/30'
                          : 'bg-[rgba(var(--theme-primary-rgb),0.14)] text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)]'
                      }`}
                    >
                      {session.status}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-[var(--theme-text-subtle)]">
                    {session.instructor} · {session.gradeLabel} · {session.room}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5 font-mono text-xs text-[var(--theme-text-muted)] tabular-nums">
                  <CalendarClock className="h-3.5 w-3.5 text-[var(--theme-text-subtle)]" aria-hidden="true" />
                  <span>{session.timeRange}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Row 4: Full Recharts Analytics */}
      <ChartsSection />

      <EntityFormModal<NoticeFormValues>
        open={formOpen}
        title={editingNotice ? 'Edit Campus Notice' : 'Post Campus Notice'}
        subtitle="Operational bulletin for overview dashboard"
        submitLabel={editingNotice ? 'Save Notice' : 'Post Notice'}
        fields={NOTICE_FIELDS}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingNotice(null);
        }}
        onSubmit={(values) => {
          if (editingNotice) {
            onUpdateNotice({
              ...editingNotice,
              title: values.title.trim(),
              summary: values.summary.trim(),
              audience: values.audience,
              status: values.status,
              postedBy: values.postedBy.trim(),
              location: values.location.trim(),
            });
          } else {
            onAddNotice({
              id: `not-${Date.now()}`,
              title: values.title.trim(),
              summary: values.summary.trim(),
              audience: values.audience,
              status: values.status,
              postedBy: values.postedBy.trim(),
              timestamp: 'Just now',
              location: values.location.trim(),
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingNotice !== null}
        entityType="Notice"
        itemLabel={deletingNotice ? deletingNotice.title : ''}
        onClose={() => setDeletingNotice(null)}
        onConfirm={() => {
          if (deletingNotice) {
            onDeleteNotice(deletingNotice.id, deletingNotice.title);
          }
        }}
      />
    </div>
  );
}
