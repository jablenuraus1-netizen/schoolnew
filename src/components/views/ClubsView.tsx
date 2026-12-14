import { useMemo, useState } from 'react';
import { Clock, MapPin, Plus, RotateCcw, Search, Trophy, Users } from 'lucide-react';
import { PageLayout } from '../../layouts/PageLayout';
import type { Club } from '../../types/school';
import { Card, CardGrid } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EmptyState } from '../EmptyState';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { StatCard } from '../StatCard';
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

const CLUB_FIELDS: Array<FieldConfig<ClubFormValues>> = [
  { key: 'name', label: 'Club Name', type: 'text', placeholder: 'e.g. Debate & Forensics Society' },
  { key: 'advisor', label: 'Faculty Advisor', type: 'text', placeholder: 'e.g. Claire Whitaker' },
  { key: 'meetingDay', label: 'Meeting Schedule', type: 'text', placeholder: 'e.g. Thursdays · 15:45' },
  { key: 'memberCount', label: 'Active Members', type: 'number', min: 1, max: 200 },
  { key: 'location', label: 'Meeting Room', type: 'text', placeholder: 'e.g. Room H-305' },
];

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
  const [search, setSearch] = useState<string>('');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingClub, setEditingClub] = useState<Club | null>(null);
  const [deletingClub, setDeletingClub] = useState<Club | null>(null);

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
        title="Student Clubs & Societies"
        subtitle="Coordinate co-curricular organizations, faculty advisors, meeting times, and membership enrollment"
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingClub(null);
              setFormOpen(true);
            }}
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Add Club</span>
          </button>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard
          label="Active Organizations"
          value={metrics.totalClubs}
          icon={Trophy}
          tone="accent"
          onClick={() => setSearch('')}
        />
        <StatCard label="Total Members Enrolled" value={metrics.totalMembers} icon={Users} tone="success" />
      </section>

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
            placeholder="Search club name, advisor, or meeting day..."
            aria-label="Search clubs"
            className="theme-input h-10 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-[14px]"
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            Showing {filteredClubs.length} of {clubs.length} organizations
          </span>
          {search.trim().length > 0 ? (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="inline-flex items-center gap-1 font-medium text-[var(--accent-text)] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset search</span>
            </button>
          ) : null}
        </div>
      </Card>

      {filteredClubs.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title="No clubs found"
          message="Adjust the search term or add a new student organization."
          action={
            search.trim().length > 0 ? (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[13px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
              >
                Reset Search
              </button>
            ) : undefined
          }
        />
      ) : (
        <CardGrid>
          {filteredClubs.map((club) => (
            <Card
              key={club.id}
              title={club.name}
              subtitle={`Advisor: ${club.advisor}`}
              action={
                <span className="inline-flex shrink-0 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-2 py-0.5 font-mono text-[12px] font-semibold text-[var(--accent-text)] tabular-nums">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{club.memberCount}</span>
                </span>
              }
              footer={
                <>
                  <span className="text-[12px] text-[var(--text-muted)] wrap-anywhere">
                    {club.location}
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
                  <span>{club.meetingDay}</span>
                </p>
                <p className="m-0 flex items-center gap-2 wrap-anywhere">
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{club.location}</span>
                </p>
              </div>
            </Card>
          ))}
        </CardGrid>
      )}

      <EntityFormModal<ClubFormValues>
        open={formOpen}
        title={editingClub ? 'Edit Student Club' : 'Create Student Club'}
        subtitle="Club advisor, meeting cadence, and membership count"
        submitLabel={editingClub ? 'Save Club' : 'Add Club'}
        fields={CLUB_FIELDS}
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
        entityType="Club"
        itemLabel={deletingClub ? deletingClub.name : ''}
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
