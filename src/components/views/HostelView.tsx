import { useMemo, useState } from 'react';
import { Edit2, Home, Plus, Search, Trash2 } from 'lucide-react';
import type { DormRoom } from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';

export interface HostelViewProps {
  dormRooms: DormRoom[];
  onAddDormRoom: (room: DormRoom) => void;
  onUpdateDormRoom: (room: DormRoom) => void;
  onDeleteDormRoom: (id: string, roomNumber: string) => void;
}

type DormFormValues = {
  roomNumber: string;
  building: string;
  capacity: number;
  assignedStudents: number;
  warden: string;
};

const DORM_FIELDS: Array<FieldConfig<DormFormValues>> = [
  { key: 'roomNumber', label: 'Room Number', type: 'text', placeholder: 'e.g. Cedar 212' },
  { key: 'building', label: 'Residence Hall', type: 'text', placeholder: 'e.g. Cedar North Residence' },
  { key: 'capacity', label: 'Bed Capacity', type: 'number', min: 1, max: 8 },
  { key: 'assignedStudents', label: 'Assigned Students', type: 'number', min: 0, max: 8 },
  { key: 'warden', label: 'Hall Warden', type: 'text', placeholder: 'e.g. Claire Whitaker' },
];

const EMPTY_FORM: DormFormValues = {
  roomNumber: '',
  building: 'Cedar North Residence',
  capacity: 4,
  assignedStudents: 2,
  warden: '',
};

export function HostelView({
  dormRooms,
  onAddDormRoom,
  onUpdateDormRoom,
  onDeleteDormRoom,
}: HostelViewProps) {
  const [search, setSearch] = useState<string>('');
  const [buildingFilter, setBuildingFilter] = useState<string>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingRoom, setEditingRoom] = useState<DormRoom | null>(null);
  const [deletingRoom, setDeletingRoom] = useState<DormRoom | null>(null);

  const buildings = useMemo(() => {
    const unique = Array.from(new Set(dormRooms.map((r) => r.building)));
    return ['All', ...unique];
  }, [dormRooms]);

  const filteredRooms = useMemo(() => {
    const q = search.trim().toLowerCase();
    return dormRooms.filter((room) => {
      const matchesBuilding = buildingFilter === 'All' || room.building === buildingFilter;
      const matchesSearch =
        q.length === 0 ||
        room.roomNumber.toLowerCase().includes(q) ||
        room.building.toLowerCase().includes(q) ||
        room.warden.toLowerCase().includes(q);
      return matchesBuilding && matchesSearch;
    });
  }, [dormRooms, search, buildingFilter]);

  const initialValues: DormFormValues = editingRoom
    ? {
        roomNumber: editingRoom.roomNumber,
        building: editingRoom.building,
        capacity: editingRoom.capacity,
        assignedStudents: editingRoom.assignedStudents,
        warden: editingRoom.warden,
      }
    : EMPTY_FORM;

  return (
    <div className="space-y-5">
      <section className="card-enter rounded-2xl theme-glass-panel p-4 sm:p-5 motion-reduce:animate-none">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--theme-text-subtle)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search room number, building, or warden..."
              aria-label="Search dorm rooms"
              className="h-11 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] pl-10 pr-4 text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-text-subtle)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filter dorm rooms by building"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-1"
            >
              {buildings.map((building) => {
                const active = buildingFilter === building;
                return (
                  <button
                    key={building}
                    type="button"
                    onClick={() => setBuildingFilter(building)}
                    aria-pressed={active}
                    className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none ${
                      active
                        ? 'theme-segment-active'
                        : 'text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]'
                    }`}
                  >
                    {building}
                  </button>
                );
              })}
            </div>

            <NeuronButton
              variant="cyan"
              size="sm"
              onClick={() => {
                setEditingRoom(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add Room</span>
            </NeuronButton>
          </div>
        </div>
      </section>

      {filteredRooms.length === 0 ? (
        <div className="animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 rounded-2xl theme-glass-panel p-10 text-center">
          <p className="font-display text-base font-semibold text-[var(--theme-text)]">No dorm rooms found</p>
          <p className="mt-1 text-xs text-[var(--theme-text-subtle)]">
            Adjust the building filter or register a new residence hall room.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredRooms.map((room, index) => {
            const isFull = room.assignedStudents >= room.capacity;
            const pct = Math.round((room.assignedStudents / Math.max(1, room.capacity)) * 100);

            return (
              <article
                key={room.id}
                style={{ animationDelay: `${index * 30}ms` }}
                className="flex h-full flex-col justify-between rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[rgba(var(--theme-primary-rgb),0.55)] hover:shadow-[0_10px_28px_-8px_rgba(var(--theme-primary-rgb),0.22)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <div className="min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[rgba(var(--theme-secondary-rgb),0.14)] text-[var(--theme-secondary-text)] ring-1 ring-[rgba(var(--theme-secondary-rgb),0.32)]">
                        <Home className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-display text-base font-semibold text-[var(--theme-text)]">
                          {room.roomNumber}
                        </h3>
                        <p className="truncate text-xs text-[var(--theme-text-subtle)]">{room.building}</p>
                      </div>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${
                        isFull
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-600/25 dark:ring-amber-500/30'
                          : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-600/25 dark:ring-emerald-500/30'
                      }`}
                    >
                      {isFull ? 'Full' : 'Available'}
                    </span>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate text-[var(--theme-text-subtle)]">Beds Occupied</span>
                      <span className="shrink-0 font-mono text-[var(--theme-text)] tabular-nums">
                        {room.assignedStudents}/{room.capacity} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--theme-chart-grid)]">
                      <div
                        style={{ width: `${Math.min(pct, 100)}%` }}
                        className="h-full rounded-full bg-gradient-to-r from-[var(--theme-secondary)] to-[var(--theme-primary)] transition-all duration-500 motion-reduce:transition-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--theme-border)] pt-3.5 text-xs">
                  <span className="min-w-0 truncate text-[var(--theme-text-muted)]">Warden: {room.warden}</span>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingRoom(room);
                        setFormOpen(true);
                      }}
                      aria-label={`Edit ${room.roomNumber}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)]"
                    >
                      <Edit2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingRoom(room)}
                      aria-label={`Delete ${room.roomNumber}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--theme-text-subtle)] hover:bg-rose-500/15 hover:text-rose-700 dark:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <EntityFormModal<DormFormValues>
        open={formOpen}
        title={editingRoom ? 'Edit Dorm Room' : 'Add Dorm Room'}
        subtitle="Residential capacity and warden assignment"
        submitLabel={editingRoom ? 'Save Room' : 'Add Room'}
        fields={DORM_FIELDS}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingRoom(null);
        }}
        onSubmit={(values) => {
          const capacity = Math.max(1, values.capacity);
          const assignedStudents = Math.min(capacity, Math.max(0, values.assignedStudents));

          if (editingRoom) {
            onUpdateDormRoom({
              ...editingRoom,
              roomNumber: values.roomNumber.trim(),
              building: values.building.trim(),
              capacity,
              assignedStudents,
              warden: values.warden.trim(),
            });
          } else {
            onAddDormRoom({
              id: `drm-${Date.now()}`,
              roomNumber: values.roomNumber.trim(),
              building: values.building.trim(),
              capacity,
              assignedStudents,
              warden: values.warden.trim(),
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingRoom !== null}
        entityType="Dorm Room"
        itemLabel={
          deletingRoom ? `${deletingRoom.roomNumber} · ${deletingRoom.building}` : ''
        }
        onClose={() => setDeletingRoom(null)}
        onConfirm={() => {
          if (deletingRoom) {
            onDeleteDormRoom(deletingRoom.id, deletingRoom.roomNumber);
          }
        }}
      />
    </div>
  );
}
