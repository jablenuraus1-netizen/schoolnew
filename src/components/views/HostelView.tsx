import { useMemo, useState } from 'react';
import { Home, Plus, RotateCcw, Search, Users } from 'lucide-react';
import { PageLayout } from '../../layouts/PageLayout';
import type { DormRoom } from '../../types/school';
import { Card, CardGrid } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EmptyState } from '../EmptyState';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { AnimatedProgressBar } from '../ProgressBar';
import { StatCard } from '../StatCard';
import { TableRowActions } from '../TableActionButtons';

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

  const metrics = useMemo(() => {
    const totalBeds = dormRooms.reduce((sum, r) => sum + r.capacity, 0);
    const occupied = dormRooms.reduce((sum, r) => sum + r.assignedStudents, 0);
    return {
      rooms: dormRooms.length,
      occupied,
      openBeds: Math.max(0, totalBeds - occupied),
    };
  }, [dormRooms]);

  const hasFilters = search.trim().length > 0 || buildingFilter !== 'All';
  const resetFilters = (): void => {
    setSearch('');
    setBuildingFilter('All');
  };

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
    <PageLayout>
      <PageHeader
        title="Campus Housing & Dormitories"
        subtitle="Track residential hall bed occupancy, open vacancies, and hall warden assignments"
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingRoom(null);
              setFormOpen(true);
            }}
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Add Room</span>
          </button>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Dormitory Rooms"
          value={metrics.rooms}
          icon={Home}
          tone="accent"
          active={buildingFilter === 'All'}
          onClick={() => setBuildingFilter('All')}
        />
        <StatCard label="Assigned Boarders" value={metrics.occupied} icon={Users} tone="success" />
        <StatCard label="Available Beds" value={metrics.openBeds} icon={Home} tone="warning" />
      </section>

      <Card>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search room number, building, or warden..."
              aria-label="Search dorm rooms"
              className="theme-input h-10 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-[14px]"
            />
          </div>

          <select
            value={buildingFilter}
            onChange={(e) => setBuildingFilter(e.target.value)}
            aria-label="Filter dorm rooms by building"
            className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
          >
            {buildings.map((building) => (
              <option key={building} value={building}>
                {building === 'All' ? 'All Residence Halls' : building}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            Showing {filteredRooms.length} of {dormRooms.length} rooms
          </span>
          {hasFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 font-medium text-[var(--accent-text)] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          ) : null}
        </div>
      </Card>

      {filteredRooms.length === 0 ? (
        <EmptyState
          icon={Home}
          title="No dorm rooms found"
          message="Adjust the building filter or register a new residence hall room."
          action={
            hasFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[13px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
              >
                Reset Filters
              </button>
            ) : undefined
          }
        />
      ) : (
        <CardGrid>
          {filteredRooms.map((room) => {
            const isFull = room.assignedStudents >= room.capacity;
            const pct = Math.round((room.assignedStudents / Math.max(1, room.capacity)) * 100);

            return (
              <Card
                key={room.id}
                title={room.roomNumber}
                subtitle={room.building}
                action={
                  <span
                    className={`inline-flex shrink-0 items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${
                      isFull
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/30'
                        : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30'
                    }`}
                  >
                    {isFull ? 'Full' : 'Available'}
                  </span>
                }
                footer={
                  <>
                    <span className="text-[12px] text-[var(--text-muted)] wrap-anywhere">
                      Warden: {room.warden}
                    </span>
                    <TableRowActions
                      compact
                      entityLabel={room.roomNumber}
                      onEdit={() => {
                        setEditingRoom(room);
                        setFormOpen(true);
                      }}
                      onDelete={() => setDeletingRoom(room)}
                    />
                  </>
                }
              >
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="text-[var(--text-muted)]">Beds Occupied</span>
                  <span className="font-mono font-semibold text-[var(--text)] tabular-nums">
                    {room.assignedStudents}/{room.capacity} ({pct}%)
                  </span>
                </div>
                <AnimatedProgressBar
                  value={pct}
                  color="var(--accent)"
                  trackClassName="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-2)]"
                  fillClassName="h-full rounded-full"
                  ariaLabel={`${room.roomNumber} occupancy`}
                />
              </Card>
            );
          })}
        </CardGrid>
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
    </PageLayout>
  );
}
