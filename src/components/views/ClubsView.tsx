import { useMemo, useState } from 'react';
import { Clock, Edit2, MapPin, Plus, Search, Trash2, Trophy, Users } from 'lucide-react';
import type { Club } from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';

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
    <div className="space-y-5">
      <section className="card-enter rounded-2xl bg-white/5 p-4 backdrop-blur ring-1 ring-white/10 sm:p-5 motion-reduce:animate-none">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search club name, advisor, or meeting day..."
              aria-label="Search clubs"
              className="h-11 w-full rounded-xl border border-slate-800 bg-[#0d1322] pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
            />
          </div>

          <NeuronButton
            variant="cyan"
            size="sm"
            onClick={() => {
              setEditingClub(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Add Club</span>
          </NeuronButton>
        </div>
      </section>

      {filteredClubs.length === 0 ? (
        <div className="animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 rounded-2xl bg-white/5 p-10 text-center ring-1 ring-white/10">
          <p className="font-display text-base font-semibold text-white">No clubs found</p>
          <p className="mt-1 text-xs text-slate-400">
            Adjust the search term or add a new student organization.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredClubs.map((club, index) => (
            <article
              key={club.id}
              style={{ animationDelay: `${index * 30}ms` }}
              className="flex h-full flex-col justify-between rounded-xl border border-slate-800 bg-[#0d1322] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#00f0ff]/50 hover:shadow-[0_0_20px_rgba(0,240,255,0.15)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <div className="min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30">
                    <Trophy className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-white/5 px-2.5 py-1 font-mono text-xs text-cyan-200 tabular-nums ring-1 ring-white/10">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{club.memberCount}</span>
                  </span>
                </div>

                <h3 className="mt-3 line-clamp-2 font-display text-base font-semibold text-white">
                  {club.name}
                </h3>
                <p className="mt-1 truncate text-xs text-slate-400">Advisor: {club.advisor}</p>

                <div className="mt-4 space-y-1.5 text-xs text-slate-300">
                  <p className="flex min-w-0 items-center gap-2">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                    <span className="truncate">{club.meetingDay}</span>
                  </p>
                  <p className="flex min-w-0 items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                    <span className="truncate">{club.location}</span>
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-end gap-1 border-t border-slate-800/80 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setEditingClub(club);
                    setFormOpen(true);
                  }}
                  aria-label={`Edit ${club.name}`}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                >
                  <Edit2 className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeletingClub(club)}
                  aria-label={`Delete ${club.name}`}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-500/15 hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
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
    </div>
  );
}
