import { useMemo, useState } from 'react';
import { Home, Plus, RotateCcw, Search, Users } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { PageLayout } from '../../layouts/PageLayout';
import type { DormRoom } from '../../types/school';
import { Card, CardGrid } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EmptyState } from '../EmptyState';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { AnimatedProgressBar } from '../ProgressBar';
import { NeuralKpiGrid, StatCard } from '../StatCard';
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

const EMPTY_FORM: DormFormValues = {
  roomNumber: '',
  building: 'Boys Residential Hall',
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
  const { b, n, formatPercent, localizeValue } = useLanguage();
  const [search, setSearch] = useState<string>('');
  const [buildingFilter, setBuildingFilter] = useState<string>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingRoom, setEditingRoom] = useState<DormRoom | null>(null);
  const [deletingRoom, setDeletingRoom] = useState<DormRoom | null>(null);

  const dormFields = useMemo<Array<FieldConfig<DormFormValues>>>(
    () => [
      {
        key: 'roomNumber',
        label: b('Room Number', 'কক্ষ নম্বর'),
        type: 'text',
        placeholder: b('e.g. Padma Block 102', 'যেমন: পদ্মা ভবন ১০২'),
      },
      {
        key: 'building',
        label: b('Residence Hall', 'আবাসিক হল'),
        type: 'text',
        placeholder: b('e.g. Boys Residential Hall', 'যেমন: ছাত্র আবাসিক হল'),
      },
      { key: 'capacity', label: b('Bed Capacity', 'আসন / শয্যা সংখ্যা'), type: 'number', min: 1, max: 12 },
      { key: 'assignedStudents', label: b('Assigned Students', 'আবাসিক শিক্ষার্থী'), type: 'number', min: 0, max: 12 },
      {
        key: 'warden',
        label: b('Hall Warden', 'হল তত্ত্বাবধায়ক'),
        type: 'text',
        placeholder: b('e.g. Prof. Kamrul Islam', 'যেমন: অধ্যাপক কামরুল ইসলাম'),
      },
    ],
    [b]
  );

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
        title={b('Campus Housing & Dormitories', 'ছাত্রাবাস ও আবাসন ব্যবস্থাপনা')}
        subtitle={b(
          'Track residential hall bed occupancy, open vacancies, and hall warden assignments',
          'আবাসিক হলের শয্যা বরাদ্দ, শূন্য আসন এবং হল তত্ত্বাবধায়কের দায়িত্ব পরিচালনা করুন'
        )}
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingRoom(null);
              setFormOpen(true);
            }}
            className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{b('Add Room', 'নতুন কক্ষ যোগ')}</span>
          </button>
        }
      />

      <NeuralKpiGrid totalNeurons={3}>
        <StatCard
          neuronNumber={1}
          label={b('Dormitory Rooms', 'আবাসিক কক্ষ সংখ্যা')}
          value={n(metrics.rooms)}
          line1={b('Residential units', 'মোট আবাসিক কক্ষ')}
          line2={b('Show all buildings', 'সকল আবাসিক হল দেখুন')}
          icon={Home}
          tone="teal"
          active={buildingFilter === 'All'}
          onClick={() => setBuildingFilter('All')}
        />
        <StatCard
          neuronNumber={2}
          label={b('Assigned Boarders', 'আবাসিক শিক্ষার্থী')}
          value={n(metrics.occupied)}
          line1={b('Active residents', 'বর্তমান অবস্থানকারী')}
          line2={b('Verified occupancy', 'যাচাইকৃত আসন')}
          icon={Users}
          tone="violet"
        />
        <StatCard
          neuronNumber={3}
          label={b('Available Beds', 'ফাঁকা আসন সংখ্যা')}
          value={n(metrics.openBeds)}
          line1={b('Open housing', 'বরাদ্দযোগ্য শয্যা')}
          line2={b('Ready for assignment', 'বরাদ্দের জন্য প্রস্তুত')}
          icon={Home}
          tone="gold"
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
              placeholder={b('Search room number, building, or warden...', 'কক্ষ নম্বর, হল বা তত্ত্বাবধায়ক খুঁজুন...')}
              aria-label={b('Search dorm rooms', 'আবাসিক কক্ষ অনুসন্ধান')}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-base sm:text-[14px]"
            />
          </div>

          <select
            value={buildingFilter}
            onChange={(e) => setBuildingFilter(e.target.value)}
            aria-label={b('Filter dorm rooms by building', 'আবাসিক হল অনুযায়ী কক্ষ ছাঁকুন')}
            className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full sm:w-auto rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
          >
            {buildings.map((building) => (
              <option key={building} value={building}>
                {building === 'All' ? b('All Residence Halls', 'সকল আবাসিক হল') : localizeValue(building)}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            {b(
              `Showing ${filteredRooms.length} of ${dormRooms.length} rooms`,
              `${n(dormRooms.length)}টি কক্ষের মধ্যে ${n(filteredRooms.length)}টি প্রদর্শিত`
            )}
          </span>
          {hasFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-[40px] items-center gap-1 font-medium text-[var(--accent-text)] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{b('Reset filters', 'ছাঁকনি মুছুন')}</span>
            </button>
          ) : null}
        </div>
      </Card>

      {filteredRooms.length === 0 ? (
        <EmptyState
          icon={Home}
          title={b('No dorm rooms found', 'কোনো আবাসিক কক্ষ পাওয়া যায়নি')}
          message={b(
            'Adjust the building filter or register a new residence hall room.',
            'ছাঁকনি পরিবর্তন করুন অথবা নতুন আবাসিক কক্ষ নিবন্ধন করুন।'
          )}
          action={
            hasFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[48px] sm:min-h-[38px] rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[13px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
              >
                {b('Reset Filters', 'ছাঁকনি মুছুন')}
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
                title={localizeValue(room.roomNumber)}
                subtitle={localizeValue(room.building)}
                action={
                  <span
                    className={`inline-flex shrink-0 items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${
                      isFull
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/30'
                        : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30'
                    }`}
                  >
                    {isFull ? b('Full', 'পূর্ণ') : localizeValue('Available')}
                  </span>
                }
                footer={
                  <>
                    <span className="text-[12px] text-[var(--text-muted)] wrap-anywhere">
                      {b('Warden', 'তত্ত্বাবধায়ক')}: {room.warden}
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
                  <span className="text-[var(--text-muted)]">{b('Beds Occupied', 'বরাদ্দকৃত আসন')}</span>
                  <span className="font-mono font-semibold text-[var(--text)] tabular-nums">
                    {n(room.assignedStudents)}/{n(room.capacity)} ({formatPercent(pct)})
                  </span>
                </div>
                <AnimatedProgressBar
                  value={pct}
                  color="var(--accent)"
                  trackClassName="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-2)]"
                  fillClassName="h-full rounded-full"
                  ariaLabel={`${room.roomNumber} ${b('occupancy', 'ধারণক্ষমতা')}`}
                />
              </Card>
            );
          })}
        </CardGrid>
      )}

      <EntityFormModal<DormFormValues>
        open={formOpen}
        title={editingRoom ? b('Edit Dorm Room', 'আবাসিক কক্ষ সম্পাদনা') : b('Add Dorm Room', 'নতুন আবাসিক কক্ষ যোগ')}
        subtitle={b('Residential capacity and warden assignment', 'কক্ষের আসন সংখ্যা ও তত্ত্বাবধায়ক নির্ধারণ')}
        submitLabel={editingRoom ? b('Save Room', 'সংরক্ষণ করুন') : b('Add Room', 'কক্ষ যোগ করুন')}
        fields={dormFields}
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
        entityType={b('Dorm Room', 'আবাসিক কক্ষ')}
        itemLabel={
          deletingRoom
            ? `${localizeValue(deletingRoom.roomNumber)} · ${localizeValue(deletingRoom.building)}`
            : ''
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
