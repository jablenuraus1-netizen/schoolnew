import { useMemo, useState } from 'react';
import { BookOpenCheck, Mail, MapPin, Plus, RotateCcw, Search, Users } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { PageLayout } from '../../layouts/PageLayout';
import type { Department, FacultyMember, PrintDocumentPayload } from '../../types/school';
import { getEntityPhoto, removeEntityPhoto, saveEntityPhoto } from '../../lib/mediaStorage';
import { Card, CardGrid } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EmptyState } from '../EmptyState';
import { EntityAvatar } from '../EntityAvatar';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { AnimatedProgressBar } from '../ProgressBar';
import { NeuralKpiGrid, StatCard } from '../StatCard';
import { TableRowActions } from '../TableActionButtons';

export interface FacultyViewProps {
  faculty: FacultyMember[];
  onAddFaculty: (member: FacultyMember) => void;
  onUpdateFaculty: (member: FacultyMember) => void;
  onDeleteFaculty: (id: string, name: string) => void;
  onPrintDocument?: (payload: PrintDocumentPayload) => void;
}

type DepartmentFilter = 'All' | Department;

type FacultyFormValues = {
  photo: string;
  name: string;
  role: string;
  department: Department;
  email: string;
  room: string;
  subjects: string[];
  weeklyPeriods: number;
  maxWeeklyPeriods: number;
};

const EMPTY_FORM: FacultyFormValues = {
  photo: '',
  name: '',
  role: '',
  department: 'STEM',
  email: '',
  room: '',
  subjects: [],
  weeklyPeriods: 18,
  maxWeeklyPeriods: 24,
};

const DEPARTMENT_FILTERS: DepartmentFilter[] = [
  'All',
  'STEM',
  'Humanities',
  'Commerce',
  'Arts',
  'Athletics',
];

const DEPARTMENT_ACCENTS: Record<Department, string> = {
  STEM: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 ring-1 ring-sky-500/30',
  Humanities: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-500/30',
  Arts: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  Athletics: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/30',
  Commerce: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 ring-1 ring-violet-500/30',
};

export function FacultyView({
  faculty,
  onAddFaculty,
  onUpdateFaculty,
  onDeleteFaculty,
  onPrintDocument,
}: FacultyViewProps) {
  const { b, n, formatPercent, localizeValue } = useLanguage();

  const [search, setSearch] = useState<string>('');
  const [departmentFilter, setDepartmentFilter] = useState<DepartmentFilter>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingMember, setEditingMember] = useState<FacultyMember | null>(null);
  const [deletingMember, setDeletingMember] = useState<FacultyMember | null>(null);

  const facultyFields = useMemo<Array<FieldConfig<FacultyFormValues>>>(
    () => [
      { key: 'photo', label: b('Faculty Portrait', 'শিক্ষকের ছবি'), type: 'photo', required: false },
      {
        key: 'name',
        label: b('Faculty Name', 'শিক্ষকের নাম'),
        type: 'text',
        placeholder: b('e.g. Dr. Anisur Rahman', 'যেমন: ড. আনিসুর রহমান'),
      },
      {
        key: 'role',
        label: b('Academic Title', 'পদবি'),
        type: 'text',
        placeholder: b('e.g. Senior Professor, Physics', 'যেমন: জ্যেষ্ঠ অধ্যাপক, পদার্থবিজ্ঞান'),
      },
      {
        key: 'department',
        label: b('Department', 'বিভাগ'),
        type: 'select',
        options: ['STEM', 'Humanities', 'Commerce', 'Arts', 'Athletics'],
      },
      {
        key: 'room',
        label: b('Assigned Room', 'নির্ধারিত কক্ষ'),
        type: 'text',
        placeholder: b('e.g. Lab S-210', 'যেমন: ল্যাব এস-২১০'),
      },
      {
        key: 'email',
        label: b('Campus Email', 'প্রাতিষ্ঠানিক ইমেইল'),
        type: 'text',
        placeholder: 'faculty@gemrus.edu.bd',
      },
      {
        key: 'subjects',
        label: b('Assigned Subjects (comma separated)', 'নির্ধারিত বিষয়সমূহ (কমা দিয়ে)'),
        type: 'array',
        placeholder: b('Physics, Higher Mathematics', 'পদার্থবিজ্ঞান, উচ্চতর গণিত'),
      },
      {
        key: 'weeklyPeriods',
        label: b('Weekly Periods', 'সাপ্তাহিক পিরিয়ড'),
        type: 'number',
        min: 1,
        max: 35,
      },
      {
        key: 'maxWeeklyPeriods',
        label: b('Max Weekly Capacity', 'সর্বোচ্চ সাপ্তাহিক পিরিয়ড'),
        type: 'number',
        min: 5,
        max: 40,
      },
    ],
    [b]
  );

  const filteredFaculty = useMemo(() => {
    const q = search.trim().toLowerCase();
    return faculty.filter((member) => {
      const matchesDept = departmentFilter === 'All' || member.department === departmentFilter;
      const matchesSearch =
        q.length === 0 ||
        member.name.toLowerCase().includes(q) ||
        member.role.toLowerCase().includes(q) ||
        member.room.toLowerCase().includes(q) ||
        member.email.toLowerCase().includes(q) ||
        member.subjects.some((subj) => subj.toLowerCase().includes(q));
      return matchesDept && matchesSearch;
    });
  }, [faculty, search, departmentFilter]);

  const hasFilters = search.trim().length > 0 || departmentFilter !== 'All';
  const resetFilters = (): void => {
    setSearch('');
    setDepartmentFilter('All');
  };

  const totalWeeklyPeriods = useMemo(
    () => faculty.reduce((sum, f) => sum + f.weeklyPeriods, 0),
    [faculty]
  );

  const initialValues: FacultyFormValues = editingMember
    ? {
        photo: getEntityPhoto(editingMember.id) ?? '',
        name: editingMember.name,
        role: editingMember.role,
        department: editingMember.department,
        email: editingMember.email,
        room: editingMember.room,
        subjects: editingMember.subjects,
        weeklyPeriods: editingMember.weeklyPeriods,
        maxWeeklyPeriods: editingMember.maxWeeklyPeriods,
      }
    : EMPTY_FORM;

  return (
    <PageLayout>
      <PageHeader
        title={b('Department Faculty', 'বিভাগীয় শিক্ষকমণ্ডলী')}
        subtitle={b(
          'Manage weekly teaching periods, homeroom advisory load, portraits, and ID badges',
          'সাপ্তাহিক পাঠদান পিরিয়ড, শ্রেণি পরামর্শদাতা দায়িত্ব, ছবি ও পরিচয়পত্র পরিচালনা করুন'
        )}
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingMember(null);
              setFormOpen(true);
            }}
            className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{b('Add Faculty', 'নতুন শিক্ষক')}</span>
          </button>
        }
      />

      <NeuralKpiGrid totalNeurons={3}>
        <StatCard
          neuronNumber={1}
          label={b('Active Instructors', 'সক্রিয় শিক্ষক')}
          value={faculty.length}
          line1={b('All departments', 'সকল বিভাগ')}
          line2={b('Reset department filter', 'বিভাগীয় ফিল্টার রিসেট করুন')}
          icon={Users}
          tone="teal"
          active={departmentFilter === 'All'}
          onClick={() => setDepartmentFilter('All')}
        />
        <StatCard
          neuronNumber={2}
          label={b('Weekly Teaching Load', 'সাপ্তাহিক পাঠদান ভার')}
          value={b(`${totalWeeklyPeriods} periods`, `${n(totalWeeklyPeriods)} পিরিয়ড`)}
          line1={b('Scheduled blocks', 'নির্ধারিত ক্লাস')}
          line2={b('Faculty aggregate load', 'সকল শিক্ষকের মোট পিরিয়ড')}
          icon={BookOpenCheck}
          tone="violet"
        />
        <StatCard
          neuronNumber={3}
          label={b('STEM Faculty', 'বিজ্ঞান ও প্রযুক্তি শিক্ষক')}
          value={faculty.filter((f) => f.department === 'STEM').length}
          line1={b('Science & math', 'বিজ্ঞান ও গণিত')}
          line2={b('Click to filter STEM', 'বিজ্ঞান বিভাগ দেখতে ক্লিক করুন')}
          caption={b('Click to filter STEM', 'বিজ্ঞান বিভাগ')}
          tone="gold"
          active={departmentFilter === 'STEM'}
          onClick={() => setDepartmentFilter((prev) => (prev === 'STEM' ? 'All' : 'STEM'))}
        />
      </NeuralKpiGrid>

      <Card>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={b(
                'Search name, role, subject, room, or email...',
                'নাম, পদবি, বিষয়, কক্ষ বা ইমেইল খুঁজুন...'
              )}
              aria-label={b('Search faculty', 'শিক্ষক অনুসন্ধান')}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-base sm:text-[14px]"
            />
          </div>

          <select
            id="faculty-dept-filter"
            aria-label={b('Filter faculty by department', 'বিভাগ অনুযায়ী শিক্ষক ছাঁকুন')}
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value as DepartmentFilter)}
            className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full sm:w-auto rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
          >
            {DEPARTMENT_FILTERS.map((dept) => (
              <option key={dept} value={dept}>
                {dept === 'All' ? b('All Departments', 'সকল বিভাগ') : localizeValue(dept)}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            {b(
              `Showing ${filteredFaculty.length} of ${faculty.length} faculty members`,
              `${n(faculty.length)} জনের মধ্যে ${n(filteredFaculty.length)} জন শিক্ষক প্রদর্শিত`
            )}
          </span>
          {hasFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-[40px] items-center gap-1 font-medium text-[var(--accent-text)] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{b('Reset filters', 'ফিল্টার মুছুন')}</span>
            </button>
          ) : null}
        </div>
      </Card>

      {filteredFaculty.length === 0 ? (
        <EmptyState
          title={b('No faculty members found', 'কোনো শিক্ষক পাওয়া যায়নি')}
          message={b(
            'Adjust your search or department filter, or enroll a new faculty instructor.',
            'অনুসন্ধান বা বিভাগীয় ফিল্টার পরিবর্তন করুন অথবা নতুন শিক্ষক যুক্ত করুন।'
          )}
          action={
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[48px] sm:min-h-[38px] rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[14px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
            >
              {b('Reset Filters', 'ফিল্টার মুছুন')}
            </button>
          }
        />
      ) : (
        <CardGrid>
          {filteredFaculty.map((member) => {
            const loadPct = Math.round(
              (member.weeklyPeriods / Math.max(1, member.maxWeeklyPeriods)) * 100
            );

            return (
              <Card
                key={member.id}
                footer={
                  <div className="flex w-full flex-wrap items-center justify-between gap-2">
                    <a
                      href={`mailto:${member.email}`}
                      className="inline-flex min-h-[40px] min-w-0 flex-1 items-center gap-1.5 text-[12px] text-[var(--accent-text)] hover:underline wrap-anywhere"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{member.email}</span>
                    </a>
                    <TableRowActions
                      compact
                      entityLabel={member.name}
                      onPrint={
                        onPrintDocument
                          ? () =>
                              onPrintDocument({
                                kind: 'id-card',
                                roleLabel: 'Faculty',
                                entityId: member.id,
                                personName: member.name,
                                codeOrId: member.id.toUpperCase(),
                                departmentOrGrade: `${localizeValue(member.department)} · ${localizeValue(member.room)}`,
                                subtitle: localizeValue(member.role),
                                validThru: '2027-08-31',
                                secondaryLine: `${b('Subjects', 'বিষয়সমূহ')}: ${member.subjects.map(localizeValue).join(', ')}`,
                                tertiaryLine: member.email,
                              })
                          : undefined
                      }
                      printKind="id"
                      printLabel={b('ID Card', 'পরিচয়পত্র')}
                      onEdit={() => {
                        setEditingMember(member);
                        setFormOpen(true);
                      }}
                      onDelete={() => setDeletingMember(member)}
                    />
                  </div>
                }
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <EntityAvatar entityId={member.id} name={member.name} size="md" />
                    <div className="min-w-0 flex-1">
                      <h3 className="m-0 text-[16px] font-semibold text-[var(--text)] wrap-anywhere">
                        {member.name}
                      </h3>
                      <p className="m-0 mt-0.5 text-[12px] text-[var(--text-muted)] wrap-anywhere">
                        {localizeValue(member.role)}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${DEPARTMENT_ACCENTS[member.department]}`}
                  >
                    {localizeValue(member.department)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{localizeValue(member.room)}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <BookOpenCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {b(`${member.adviseeCount} advisees`, `${n(member.adviseeCount)} জন তত্ত্বাবধানে`)}
                    </span>
                  </span>
                </div>

                <div className="border-t border-[var(--border)] pt-3">
                  <p className="m-0 text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                    {b('Assigned Subjects', 'নির্ধারিত বিষয়সমূহ')}
                  </p>
                  <p className="m-0 mt-1 text-[14px] text-[var(--text)] wrap-anywhere">
                    {member.subjects.map(localizeValue).join(' · ')}
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 text-[12px]">
                    <span className="text-[var(--text-muted)]">
                      {b('Weekly Load', 'সাপ্তাহিক পিরিয়ড')}
                    </span>
                    <span className="font-mono font-semibold text-[var(--text)] tabular-nums">
                      {n(member.weeklyPeriods)}/{n(member.maxWeeklyPeriods)} ({formatPercent(loadPct)})
                    </span>
                  </div>
                  <div className="mt-2">
                    <AnimatedProgressBar
                      value={loadPct}
                      color="var(--accent)"
                      ariaLabel={`${member.name} ${b('weekly teaching load', 'সাপ্তাহিক পাঠদান ভার')}`}
                    />
                  </div>
                </div>
              </Card>
            );
          })}
        </CardGrid>
      )}

      <EntityFormModal<FacultyFormValues>
        open={formOpen}
        title={
          editingMember
            ? b('Edit Faculty Assignment', 'শিক্ষকের তথ্য সম্পাদনা')
            : b('Add Faculty Member', 'নতুন শিক্ষক যুক্ত করুন')
        }
        subtitle={b(
          'Manage department roster, portrait, and comma-separated subjects',
          'বিভাগ, ছবি এবং নির্ধারিত বিষয়সমূহ ব্যবস্থাপনা করুন'
        )}
        submitLabel={editingMember ? b('Save Changes', 'সংরক্ষণ করুন') : b('Add Faculty', 'শিক্ষক যোগ করুন')}
        fields={facultyFields}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingMember(null);
        }}
        onSubmit={(values) => {
          const subjects = values.subjects.length > 0 ? values.subjects : ['General Studies'];

          if (editingMember) {
            if (values.photo) saveEntityPhoto(editingMember.id, values.photo);
            else removeEntityPhoto(editingMember.id);

            onUpdateFaculty({
              ...editingMember,
              name: values.name.trim(),
              role: values.role.trim(),
              department: values.department,
              email: values.email.trim(),
              room: values.room.trim(),
              subjects,
              weeklyPeriods: values.weeklyPeriods,
              maxWeeklyPeriods: Math.max(values.weeklyPeriods, values.maxWeeklyPeriods),
            });
          } else {
            const newId = `fac-${Date.now()}`;
            if (values.photo) saveEntityPhoto(newId, values.photo);

            onAddFaculty({
              id: newId,
              name: values.name.trim(),
              role: values.role.trim(),
              department: values.department,
              email: values.email.trim(),
              phone: '+880 1712-345678',
              room: values.room.trim(),
              subjects,
              weeklyPeriods: values.weeklyPeriods,
              maxWeeklyPeriods: Math.max(values.weeklyPeriods, values.maxWeeklyPeriods),
              adviseeCount: 14,
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingMember !== null}
        entityType={b('Faculty Member', 'শিক্ষক')}
        itemLabel={deletingMember ? deletingMember.name : ''}
        onClose={() => setDeletingMember(null)}
        onConfirm={() => {
          if (deletingMember) {
            removeEntityPhoto(deletingMember.id);
            onDeleteFaculty(deletingMember.id, deletingMember.name);
          }
        }}
      />
    </PageLayout>
  );
}
