import { useMemo, useState } from 'react';
import { Clock, MapPin, Plus, RotateCcw, Search, Trophy, Users } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { PageLayout } from '../../layouts/PageLayout';
import type { Club } from '../../types/school';
import { Card, CardGrid } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EmptyState } from '../EmptyState';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { NeuralKpiGrid, StatCard } from '../StatCard';
import { TableRowActions } from '../TableActionButtons';

export interface ClubsViewProps {
  clubs: Club[];
  onAddClub: (club: Club) => void;
  onUpdateClub: (club: Club) => void;
  onDeleteClub: (id: string, name: string) => void;
}

type ClubFormValues = {
  name: string;
  advisor: string;
  meetingDay: string;
  memberCount: number;
  location: string;
};

const EMPTY_FORM: ClubFormValues = {
  name: '',
  advisor: '',
  meetingDay: '',
  memberCount: 16,
  location: '',
};

export function ClubsView({
  clubs,
  onAddClub,
  onUpdateClub,
  onDeleteClub,
}: ClubsViewProps) {
  const { b, n, localizeValue } = useLanguage();
  const [search, setSearch] = useState<string>('');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingClub, setEditingClub] = useState<Club | null>(null);
  const [deletingClub, setDeletingClub] = useState<Club | null>(null);

  const clubFields = useMemo<Array<FieldConfig<ClubFormValues>>>(
    () => [
      {
        key: 'name',
        label: b('Club Name', 'ক্লাব / সংগঠনের নাম'),
        type: 'text',
        placeholder: b('e.g. Bangla & English Debate Society', 'যেমন: বাংলা ও ইংরেজি বিতর্ক সংসদ'),
      },
      {
        key: 'advisor',
        label: b('Faculty Advisor', 'উপদেষ্টা শিক্ষক'),
        type: 'text',
        placeholder: b('e.g. Nazmul Huda', 'যেমন: নাজমুল হুদা'),
      },
      {
        key: 'meetingDay',
        label: b('Meeting Schedule', 'সভার সময়সূচি'),
        type: 'text',
        placeholder: b('e.g. Thursday · 03:00 PM', 'যেমন: বৃহস্পতিবার · বিকাল ৩:০০'),
      },
      {
        key: 'memberCount',
        label: b('Active Members', 'সক্রিয় সদস্য সংখ্যা'),
        type: 'number',
        min: 1,
        max: 200,
      },
      {
        key: 'location',
        label: b('Meeting Room', 'সভার স্থান / কক্ষ'),
        type: 'text',
        placeholder: b('e.g. Auditorium Hall', 'যেমন: মিলনায়তন কক্ষ'),
      },
    ],
    [b]
  );

  const metrics = useMemo(() => {
    const totalMembers = clubs.reduce((sum, c) => sum + c.memberCount, 0);
    return { totalClubs: clubs.length, totalMembers };
  }, [clubs]);

  const filteredClubs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return clubs.filter(
      (club) =>
        q.length === 0 ||
        club.name.toLowerCase().includes(q) ||
        club.advisor.toLowerCase().includes(q) ||
        club.meetingDay.toLowerCase().includes(q)
    );
  }, [clubs, search]);

  const initialValues: ClubFormValues = editingClub
    ? {
        name: editingClub.name,
        advisor: editingClub.advisor,
        meetingDay: editingClub.meetingDay,
        memberCount: editingClub.memberCount,
        location: editingClub.location,
      }
    : EMPTY_FORM;

  return (
    <PageLayout>
      <PageHeader
        title={b('Student Clubs & Societies', 'শিক্ষার্থী ক্লাব ও সহশিক্ষা সংগঠন')}
        subtitle={b(
          'Coordinate co-curricular organizations, faculty advisors, meeting times, and membership enrollment',
          'সহশিক্ষা কার্যক্রম, উপদেষ্টা শিক্ষক, সভার সময়সূচি এবং সদস্য নিবন্ধন সমন্বয় করুন'
        )}
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingClub(null);
              setFormOpen(true);
            }}
            className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{b('Add Club', 'নতুন ক্লাব যোগ')}</span>
          </button>
        }
      />

      <NeuralKpiGrid totalNeurons={2}>
        <StatCard
          neuronNumber={1}
          label={b('Active Organizations', 'সক্রিয় ক্লাব সংখ্যা')}
          value={n(metrics.totalClubs)}
          line1={b('Student societies', 'সহশিক্ষা সংগঠন')}
          line2={b('Show all clubs', 'সকল ক্লাব দেখুন')}
          icon={Trophy}
          tone="teal"
          onClick={() => setSearch('')}
        />
        <StatCard
          neuronNumber={2}
          label={b('Total Members Enrolled', 'মোট নিবন্ধিত সদস্য')}
          value={n(metrics.totalMembers)}
          line1={b('Active participation', 'সক্রিয় অংশগ্রহণ')}
          line2={b('Weekly club roster', 'সাপ্তাহিক ক্লাব তালিকা')}
          icon={Users}
          tone="violet"
        />
      </NeuralKpiGrid>

      <Card>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={b('Search club name, advisor, or meeting day...', 'ক্লাবের নাম, উপদেষ্টা বা সভার দিন খুঁজুন...')}
            aria-label={b('Search clubs', 'ক্লাব অনুসন্ধান')}
            className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-base sm:text-[14px]"
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            {b(
              `Showing ${filteredClubs.length} of ${clubs.length} organizations`,
              `${n(clubs.length)}টি সংগঠনের মধ্যে ${n(filteredClubs.length)}টি প্রদর্শিত`
            )}
          </span>
          {search.trim().length > 0 ? (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="inline-flex min-h-[40px] items-center gap-1 font-medium text-[var(--accent-text)] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{b('Reset search', 'অনুসন্ধান মুছুন')}</span>
            </button>
          ) : null}
        </div>
      </Card>

      {filteredClubs.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title={b('No clubs found', 'কোনো ক্লাব পাওয়া যায়নি')}
          message={b(
            'Adjust the search term or add a new student organization.',
            'অনুসন্ধান শব্দ পরিবর্তন করুন অথবা নতুন ক্লাব যোগ করুন।'
          )}
          action={
            search.trim().length > 0 ? (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="min-h-[48px] sm:min-h-[38px] rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[13px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
              >
                {b('Reset Search', 'অনুসন্ধান মুছুন')}
              </button>
            ) : undefined
          }
        />
      ) : (
        <CardGrid>
          {filteredClubs.map((club) => (
            <Card
              key={club.id}
              title={localizeValue(club.name)}
              subtitle={`${b('Advisor:', 'উপদেষ্টা:')} ${club.advisor}`}
              action={
                <span className="inline-flex shrink-0 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-2 py-0.5 font-mono text-[12px] font-semibold text-[var(--accent-text)] tabular-nums">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{n(club.memberCount)}</span>
                </span>
              }
              footer={
                <>
                  <span className="text-[12px] text-[var(--text-muted)] wrap-anywhere">
                    {localizeValue(club.location)}
                  </span>
                  <TableRowActions
                    compact
                    entityLabel={club.name}
                    onEdit={() => {
                      setEditingClub(club);
                      setFormOpen(true);
                    }}
                    onDelete={() => setDeletingClub(club)}
                  />
                </>
              }
            >
              <div className="space-y-2 text-[12px] text-[var(--text-muted)]">
                <p className="m-0 flex items-center gap-2 wrap-anywhere">
                  <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{localizeValue(club.meetingDay)}</span>
                </p>
                <p className="m-0 flex items-center gap-2 wrap-anywhere">
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{localizeValue(club.location)}</span>
                </p>
              </div>
            </Card>
          ))}
        </CardGrid>
      )}

      <EntityFormModal<ClubFormValues>
        open={formOpen}
        title={editingClub ? b('Edit Student Club', 'ক্লাব তথ্য সম্পাদনা') : b('Create Student Club', 'নতুন ক্লাব তৈরি')}
        subtitle={b(
          'Club advisor, meeting cadence, and membership count',
          'উপদেষ্টা শিক্ষক, সভার সময়সূচি এবং সদস্য সংখ্যা নির্ধারণ করুন'
        )}
        submitLabel={editingClub ? b('Save Club', 'সংরক্ষণ করুন') : b('Add Club', 'ক্লাব যোগ করুন')}
        fields={clubFields}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingClub(null);
        }}
        onSubmit={(values) => {
          if (editingClub) {
            onUpdateClub({
              ...editingClub,
              name: values.name.trim(),
              advisor: values.advisor.trim(),
              meetingDay: values.meetingDay.trim(),
              memberCount: values.memberCount,
              location: values.location.trim(),
            });
          } else {
            onAddClub({
              id: `clb-${Date.now()}`,
              name: values.name.trim(),
              advisor: values.advisor.trim(),
              meetingDay: values.meetingDay.trim(),
              memberCount: values.memberCount,
              location: values.location.trim(),
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingClub !== null}
        entityType={b('Club', 'ক্লাব')}
        itemLabel={deletingClub ? localizeValue(deletingClub.name) : ''}
        onClose={() => setDeletingClub(null)}
        onConfirm={() => {
          if (deletingClub) {
            onDeleteClub(deletingClub.id, deletingClub.name);
          }
        }}
      />
    </PageLayout>
  );
}
