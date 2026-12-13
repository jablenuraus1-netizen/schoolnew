import { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Edit2,
  GraduationCap,
  MapPin,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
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
import { MetricCard } from '../MetricCard';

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
  Live: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30',
  Upcoming: 'bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-500/30',
  Urgent: 'bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/30',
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
  const [audienceFilter, setAudienceFilter] = useState<NoticeAudience>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingNotice, setEditingNotice] = useState<NoticeItem | null>(null);
  const [deletingNotice, setDeletingNotice] = useState<NoticeItem | null>(null);

  const stats = useMemo(() => {
    const totalStudents = students.length;
    const activeFaculty = faculty.length;
    const avgAttendance =
      totalStudents > 0
        ? students.reduce((sum, s) => sum + s.attendanceRate, 0) / totalStudents
        : 0;
    const readyCount = students.filter(
      (s) => s.status !== 'Probation' && s.attendanceRate >= 88
    ).length;
    const termReadiness =
      totalStudents > 0 ? Math.round((readyCount / totalStudents) * 100) : 0;

    return {
      totalStudents,
      activeFaculty,
      avgAttendance,
      termReadiness,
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

  return (
    <div className="space-y-6">
      <section
        aria-label="Key Campus Metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <MetricCard
          title="Total Students"
          value={stats.totalStudents}
          deltaText="+4.2%"
          deltaPositive
          caption="Enrolled across grades 6–12"
          icon={GraduationCap}
          accent="cyan"
          index={0}
        />
        <MetricCard
          title="Active Faculty"
          value={stats.activeFaculty}
          deltaText="100%"
          deltaPositive
          caption="Full department coverage"
          icon={Users}
          accent="violet"
          index={1}
        />
        <MetricCard
          title="Attendance Rate"
          value={stats.avgAttendance}
          suffix="%"
          decimals={1}
          deltaText="+1.4%"
          deltaPositive
          caption="Rolling 30-day average"
          icon={CheckCircle2}
          accent="emerald"
          index={2}
        />
        <MetricCard
          title="Term Readiness"
          value={stats.termReadiness}
          suffix="%"
          deltaText="+2.8%"
          deltaPositive
          caption="Academic standing on track"
          icon={Activity}
          accent="cyan"
          index={3}
        />
      </section>

      <ChartsSection />

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div
          style={{ animationDelay: '300ms' }}
          className="card-enter min-w-0 rounded-2xl bg-white/5 p-5 backdrop-blur ring-1 ring-white/10 lg:col-span-6 motion-reduce:animate-none"
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-display text-base font-semibold text-white">
                Live Timetable
              </h2>
              <p className="truncate text-xs text-slate-400">
                Active and upcoming instructional blocks
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('timetable')}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium text-cyan-300 transition-colors hover:bg-cyan-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 motion-reduce:transition-none"
            >
              <span>Full Schedule</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="divide-y divide-slate-800/80">
            {LIVE_TIMETABLE.map((session) => (
              <div
                key={session.id}
                className="flex flex-col gap-2 py-3.5 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-medium text-white">
                      {session.courseTitle}
                    </p>
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${
                        session.status === 'Live'
                          ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30'
                          : 'bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-500/30'
                      }`}
                    >
                      {session.status}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-slate-400">
                    {session.instructor} · {session.gradeLabel} · {session.room}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5 font-mono text-xs text-slate-300 tabular-nums">
                  <CalendarClock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span>{session.timeRange}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{ animationDelay: '360ms' }}
          className="card-enter min-w-0 rounded-2xl bg-white/5 p-5 backdrop-blur ring-1 ring-white/10 lg:col-span-6 motion-reduce:animate-none"
        >
          <div className="mb-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="font-display text-base font-semibold text-white">
                  Campus Notices
                </h2>
                <p className="truncate text-xs text-slate-400">
                  Operational bulletins filtered by campus group
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingNotice(null);
                  setFormOpen(true);
                }}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-cyan-500/15 px-2.5 py-1.5 text-xs font-medium text-cyan-200 ring-1 ring-cyan-400/35 hover:bg-cyan-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Notice</span>
              </button>
            </div>

            <div
              role="group"
              aria-label="Filter notices by audience"
              className="flex max-w-full flex-wrap items-center gap-1 rounded-xl border border-slate-800 bg-[#0d1322]/90 p-1"
            >
              {AUDIENCE_FILTERS.map((audience) => {
                const active = audienceFilter === audience;
                return (
                  <button
                    key={audience}
                    type="button"
                    onClick={() => setAudienceFilter(audience)}
                    aria-pressed={active}
                    className={`whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 motion-reduce:transition-none ${
                      active
                        ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40'
                        : 'text-slate-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {audience}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="divide-y divide-slate-800/80">
            {filteredNotices.map((notice, idx) => (
              <article
                key={notice.id}
                style={{ animationDelay: `${idx * 30}ms` }}
                className="animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 py-3.5 first:pt-1 last:pb-1"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="min-w-0 flex-1 text-sm font-medium text-white">{notice.title}</h3>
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
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-cyan-300"
                    >
                      <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingNotice(notice)}
                      aria-label={`Delete ${notice.title}`}
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  {notice.summary}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-400">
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
      </section>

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
