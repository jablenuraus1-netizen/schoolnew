import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Bus,
  Clock,
  Edit2,
  MapPin,
  Navigation,
  Phone,
  Plus,
  Printer,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { getRouteExtra, saveRouteExtra } from '../../lib/mediaStorage';
import type {
  BusRoute,
  PrintDocumentPayload,
  RouteStatus,
  RouteStop,
  TransportRouteExtra,
} from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { NeuronButton } from '../NeuronButton';
import { LovelyActionButton } from '../TableActionButtons';

export interface TransportViewProps {
  routes: BusRoute[];
  onAddRoute: (route: BusRoute) => void;
  onUpdateRoute: (route: BusRoute) => void;
  onDeleteRoute: (id: string, routeName: string) => void;
  onPrintDocument?: (payload: PrintDocumentPayload) => void;
}

const STATUS_BADGE: Record<RouteStatus, string> = {
  'On Route':
    'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-600/25 dark:ring-emerald-500/30',
  Boarding:
    'bg-[rgba(var(--theme-primary-rgb),0.14)] text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)]',
  Maintenance:
    'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-600/25 dark:ring-rose-500/30',
};

interface RouteBuilderState {
  routeName: string;
  driver: string;
  driverPhone: string;
  vehicleNumber: string;
  zone: string;
  capacity: number;
  assignedStudents: number;
  departureTime: string;
  status: RouteStatus;
  stops: RouteStop[];
}

function makeDefaultBuilderState(route: BusRoute | null): RouteBuilderState {
  if (route) {
    const extra = getRouteExtra(route.id);
    return {
      routeName: route.routeName,
      driver: route.driver,
      driverPhone: extra.driverPhone,
      vehicleNumber: extra.vehicleNumber,
      zone: extra.zone,
      capacity: route.capacity,
      assignedStudents: route.assignedStudents,
      departureTime: route.departureTime,
      status: route.status,
      stops: extra.stops.map((s) => ({ ...s })),
    };
  }
  return {
    routeName: '',
    driver: '',
    driverPhone: '(503) 555-0240',
    vehicleNumber: `OR-BUS-${Math.floor(418 + Math.random() * 60)}`,
    zone: 'North Corridor',
    capacity: 40,
    assignedStudents: 24,
    departureTime: '07:30 AM',
    status: 'Boarding',
    stops: [
      { id: `stop-${Date.now()}-1`, stopName: 'Timberline Commons', eta: '07:30 AM', studentsCount: 12 },
      { id: `stop-${Date.now()}-2`, stopName: 'Oakridge Main Gate', eta: '07:55 AM', studentsCount: 12 },
    ],
  };
}

export function TransportView({
  routes,
  onAddRoute,
  onUpdateRoute,
  onDeleteRoute,
  onPrintDocument,
}: TransportViewProps) {
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'All' | RouteStatus>('All');
  const [builderOpen, setBuilderOpen] = useState<boolean>(false);
  const [editingRoute, setEditingRoute] = useState<BusRoute | null>(null);
  const [deletingRoute, setDeletingRoute] = useState<BusRoute | null>(null);
  const [builder, setBuilder] = useState<RouteBuilderState>(() => makeDefaultBuilderState(null));
  const [newStopName, setNewStopName] = useState<string>('');
  const [newStopEta, setNewStopEta] = useState<string>('07:45 AM');
  const [newStopCount, setNewStopCount] = useState<number>(8);

  useEffect(() => {
    if (!builderOpen) {
      return;
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        setBuilderOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [builderOpen]);

  const openCreateBuilder = (): void => {
    setEditingRoute(null);
    setBuilder(makeDefaultBuilderState(null));
    setNewStopName('');
    setBuilderOpen(true);
  };

  const openEditBuilder = (route: BusRoute): void => {
    setEditingRoute(route);
    setBuilder(makeDefaultBuilderState(route));
    setNewStopName('');
    setBuilderOpen(true);
  };

  const filteredRoutes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return routes.filter((route) => {
      const extra = getRouteExtra(route.id);
      const matchesStatus = statusFilter === 'All' || route.status === statusFilter;
      const matchesSearch =
        q.length === 0 ||
        route.routeName.toLowerCase().includes(q) ||
        route.driver.toLowerCase().includes(q) ||
        extra.zone.toLowerCase().includes(q) ||
        extra.vehicleNumber.toLowerCase().includes(q) ||
        extra.stops.some((st) => st.stopName.toLowerCase().includes(q));
      return matchesStatus && matchesSearch;
    });
  }, [routes, search, statusFilter]);

  const metrics = useMemo(() => {
    const totalRiders = routes.reduce((sum, r) => sum + r.assignedStudents, 0);
    const totalCapacity = routes.reduce((sum, r) => sum + r.capacity, 0);
    const totalStops = routes.reduce((sum, r) => sum + getRouteExtra(r.id).stops.length, 0);
    return { totalRiders, totalCapacity, totalStops };
  }, [routes]);

  const handleAddStop = (): void => {
    const trimmed = newStopName.trim();
    if (!trimmed) {
      return;
    }
    setBuilder((prev) => ({
      ...prev,
      stops: [
        ...prev.stops,
        {
          id: `stop-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          stopName: trimmed,
          eta: newStopEta.trim() || '07:45 AM',
          studentsCount: Math.max(0, newStopCount),
        },
      ],
    }));
    setNewStopName('');
  };

  const moveStop = (idx: number, dir: -1 | 1): void => {
    setBuilder((prev) => {
      const targetIdx = idx + dir;
      if (targetIdx < 0 || targetIdx >= prev.stops.length) {
        return prev;
      }
      const nextStops = [...prev.stops];
      const temp = nextStops[idx];
      nextStops[idx] = nextStops[targetIdx];
      nextStops[targetIdx] = temp;
      return { ...prev, stops: nextStops };
    });
  };

  const handleSaveBuilder = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    if (!builder.routeName.trim() || !builder.driver.trim()) {
      return;
    }
    const capacity = Math.max(1, builder.capacity);
    const assignedStudents = Math.min(capacity, Math.max(0, builder.assignedStudents));
    const routeId = editingRoute ? editingRoute.id : `bus-${Date.now()}`;

    const extra: TransportRouteExtra = {
      vehicleNumber: builder.vehicleNumber.trim() || 'OR-BUS-01',
      driverPhone: builder.driverPhone.trim() || '(503) 555-0199',
      zone: builder.zone.trim() || 'Main Zone',
      stops: builder.stops,
    };
    saveRouteExtra(routeId, extra);

    if (editingRoute) {
      onUpdateRoute({
        ...editingRoute,
        routeName: builder.routeName.trim(),
        driver: builder.driver.trim(),
        capacity,
        assignedStudents,
        departureTime: builder.departureTime.trim(),
        status: builder.status,
      });
    } else {
      onAddRoute({
        id: routeId,
        routeName: builder.routeName.trim(),
        driver: builder.driver.trim(),
        capacity,
        assignedStudents,
        departureTime: builder.departureTime.trim(),
        status: builder.status,
      });
    }
    setBuilderOpen(false);
    setEditingRoute(null);
  };

  return (
    <div className="space-y-5">
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4">
          <p className="text-xs text-[var(--theme-text-subtle)]">Active Shuttle Fleet</p>
          <p className="mt-1 font-display text-2xl font-semibold text-[var(--theme-text)] tabular-nums">
            {routes.length} Routes
          </p>
        </div>
        <div className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4">
          <p className="text-xs text-[var(--theme-text-subtle)]">Assigned Riders / Seats</p>
          <p className="mt-1 font-display text-2xl font-semibold text-[var(--theme-primary-text)] tabular-nums">
            {metrics.totalRiders} / {metrics.totalCapacity}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4">
          <p className="text-xs text-[var(--theme-text-subtle)]">Mapped Pickup Waypoints</p>
          <p className="mt-1 font-display text-2xl font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">
            {metrics.totalStops} Stops
          </p>
        </div>
      </section>

      <section className="card-enter rounded-2xl theme-glass-panel p-4 sm:p-5 motion-reduce:animate-none">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--theme-text-subtle)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search route, driver, bus plate, zone, or waypoint..."
                aria-label="Search bus routes"
                className="h-11 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] pl-10 pr-4 text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-text-subtle)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
              />
            </div>

            <div className="shrink-0">
              <label htmlFor="route-status-filter" className="sr-only">
                Filter routes by status
              </label>
              <select
                id="route-status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'All' | RouteStatus)}
                className="theme-input h-11 w-full rounded-xl px-3.5 text-sm sm:w-44"
              >
                <option value="All">All Route Statuses</option>
                <option value="On Route">On Route</option>
                <option value="Boarding">Boarding</option>
                <option value="Maintenance">Maintenance</option>
              </select>
            </div>
          </div>

          <NeuronButton variant="cyan" size="sm" onClick={openCreateBuilder}>
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Create Route</span>
          </NeuronButton>
        </div>
      </section>

      {filteredRoutes.length === 0 ? (
        <div className="rounded-2xl theme-glass-panel p-10 text-center">
          <p className="font-display text-base font-semibold text-[var(--theme-text)]">No bus routes found</p>
          <p className="mt-1 text-xs text-[var(--theme-text-subtle)]">
            Adjust the status dropdown or create a new shuttle route with stops.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredRoutes.map((route, index) => {
            const extra = getRouteExtra(route.id);
            const occupancyPct = Math.round(
              (route.assignedStudents / Math.max(1, route.capacity)) * 100
            );

            return (
              <article
                key={route.id}
                style={{ animationDelay: `${index * 30}ms` }}
                className="flex h-full flex-col justify-between rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-5 transition-colors hover:border-[rgba(var(--theme-primary-rgb),0.45)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100"
              >
                <div className="min-w-0">
                  {/* Editorial Card Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[rgba(var(--theme-primary-rgb),0.12)] text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.28)]">
                        <Bus className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-base font-semibold text-[var(--theme-text)]">
                          {route.routeName}
                        </h3>
                        <p className="truncate text-xs text-[var(--theme-text-subtle)]">
                          {extra.vehicleNumber} · {extra.zone}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[route.status]}`}
                    >
                      {route.status}
                    </span>
                  </div>

                  {/* Key Metadata Strip */}
                  <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--theme-text-muted)]">
                    <span className="truncate font-medium">{route.driver}</span>
                    <span className="inline-flex items-center gap-1 font-mono text-[var(--theme-text-subtle)]">
                      <Phone className="h-3 w-3" aria-hidden="true" />
                      <span>{extra.driverPhone}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[var(--theme-text-subtle)]">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      <span>{route.departureTime}</span>
                    </span>
                  </div>

                  {/* Ordered Route Stops Timeline */}
                  <div className="mt-4 border-t border-[var(--theme-border)] pt-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1 font-medium text-[var(--theme-text-muted)]">
                        <Navigation className="h-3.5 w-3.5 text-[var(--theme-primary-text)]" aria-hidden="true" />
                        <span>Route Waypoints ({extra.stops.length})</span>
                      </span>
                      <span className="font-mono text-[var(--theme-text-subtle)] tabular-nums">
                        {route.assignedStudents}/{route.capacity} ({occupancyPct}%)
                      </span>
                    </div>

                    <div className="mt-2.5 space-y-2 border-l border-[var(--theme-border-strong)] pl-3">
                      {extra.stops.map((stop) => (
                        <div key={stop.id} className="flex items-center justify-between gap-2 text-xs">
                          <span className="inline-flex min-w-0 items-center gap-1.5 truncate text-[var(--theme-text)]">
                            <MapPin className="h-3 w-3 shrink-0 text-[var(--theme-primary-text)]" aria-hidden="true" />
                            <span className="truncate">{stop.stopName}</span>
                          </span>
                          <span className="shrink-0 font-mono text-[11px] text-[var(--theme-text-subtle)] tabular-nums">
                            {stop.eta} · {stop.studentsCount}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--theme-chart-grid)]">
                      <div
                        style={{ width: `${Math.min(occupancyPct, 100)}%` }}
                        className="h-full rounded-full bg-[var(--theme-primary)]"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--theme-border)] pt-3">
                  {onPrintDocument ? (
                    <LovelyActionButton
                      onClick={() =>
                        onPrintDocument({ kind: 'route-manifest', route, extra })
                      }
                      ariaLabel={`Print manifest for ${route.routeName}`}
                      tone="secondary"
                      icon={Printer}
                      label="Manifest"
                    />
                  ) : (
                    <span />
                  )}

                  <div className="flex items-center gap-1.5">
                    <LovelyActionButton
                      onClick={() => openEditBuilder(route)}
                      ariaLabel={`Edit ${route.routeName}`}
                      tone="primary"
                      icon={Edit2}
                      label="Edit Stops"
                    />
                    <LovelyActionButton
                      onClick={() => setDeletingRoute(route)}
                      ariaLabel={`Delete ${route.routeName}`}
                      tone="danger"
                      icon={Trash2}
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Route & Waypoint Builder Modal */}
      {builderOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="route-builder-title"
          className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
        >
          <div
            onClick={() => setBuilderOpen(false)}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm animate-fade-in motion-reduce:animate-none"
          />

          <div className="theme-surface-card relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-5 shadow-2xl animate-fade-in-up opacity-0 sm:p-6 motion-reduce:animate-none motion-reduce:opacity-100">
            <div className="flex items-start justify-between gap-4 border-b border-[var(--theme-border)] pb-4">
              <div>
                <h2
                  id="route-builder-title"
                  className="font-display text-lg font-semibold text-[var(--theme-text)]"
                >
                  {editingRoute ? 'Edit Bus Route & Stops' : 'Create Bus Route & Waypoints'}
                </h2>
                <p className="text-xs text-[var(--theme-text-subtle)]">
                  Configure fleet assignment, departure schedule, and ordered pickup stops
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBuilderOpen(false)}
                aria-label="Close route builder"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] text-[var(--theme-text-subtle)] hover:text-[var(--theme-text)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveBuilder} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[var(--theme-text-muted)]">
                    Route Name
                  </label>
                  <input
                    type="text"
                    required
                    value={builder.routeName}
                    onChange={(e) => setBuilder((p) => ({ ...p, routeName: e.target.value }))}
                    placeholder="e.g. Route 19 · Skyline Ridge"
                    className="theme-input mt-1 h-10 w-full rounded-xl px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--theme-text-muted)]">
                    Service Zone
                  </label>
                  <input
                    type="text"
                    value={builder.zone}
                    onChange={(e) => setBuilder((p) => ({ ...p, zone: e.target.value }))}
                    placeholder="West Hills Corridor"
                    className="theme-input mt-1 h-10 w-full rounded-xl px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--theme-text-muted)]">
                    Driver Name
                  </label>
                  <input
                    type="text"
                    required
                    value={builder.driver}
                    onChange={(e) => setBuilder((p) => ({ ...p, driver: e.target.value }))}
                    placeholder="Arthur Pendelton"
                    className="theme-input mt-1 h-10 w-full rounded-xl px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--theme-text-muted)]">
                    Driver Phone
                  </label>
                  <input
                    type="text"
                    value={builder.driverPhone}
                    onChange={(e) => setBuilder((p) => ({ ...p, driverPhone: e.target.value }))}
                    className="theme-input mt-1 h-10 w-full rounded-xl px-3 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--theme-text-muted)]">
                    Vehicle Plate / Code
                  </label>
                  <input
                    type="text"
                    value={builder.vehicleNumber}
                    onChange={(e) => setBuilder((p) => ({ ...p, vehicleNumber: e.target.value }))}
                    className="theme-input mt-1 h-10 w-full rounded-xl px-3 font-mono text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <label className="block text-xs font-medium text-[var(--theme-text-muted)]">
                    Departure
                  </label>
                  <input
                    type="text"
                    value={builder.departureTime}
                    onChange={(e) => setBuilder((p) => ({ ...p, departureTime: e.target.value }))}
                    className="theme-input mt-1 h-10 w-full rounded-xl px-3 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--theme-text-muted)]">
                    Seats
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={80}
                    value={builder.capacity}
                    onChange={(e) => setBuilder((p) => ({ ...p, capacity: Number(e.target.value) || 1 }))}
                    className="theme-input mt-1 h-10 w-full rounded-xl px-3 font-mono text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--theme-text-muted)]">
                    Riders
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={80}
                    value={builder.assignedStudents}
                    onChange={(e) =>
                      setBuilder((p) => ({ ...p, assignedStudents: Number(e.target.value) || 0 }))
                    }
                    className="theme-input mt-1 h-10 w-full rounded-xl px-3 font-mono text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--theme-text-muted)]">
                    Status
                  </label>
                  <select
                    value={builder.status}
                    onChange={(e) =>
                      setBuilder((p) => ({ ...p, status: e.target.value as RouteStatus }))
                    }
                    className="theme-input mt-1 h-10 w-full rounded-xl px-3 text-sm"
                  >
                    <option value="On Route">On Route</option>
                    <option value="Boarding">Boarding</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </div>
              </div>

              {/* Waypoint Builder */}
              <div className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] p-4">
                <p className="text-xs font-semibold text-[var(--theme-text)]">
                  Ordered Route Stops ({builder.stops.length})
                </p>

                <div className="mt-3 space-y-2">
                  {builder.stops.map((stop, idx) => (
                    <div
                      key={stop.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3 py-2 text-xs"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="font-mono font-bold text-[var(--theme-primary-text)] tabular-nums">
                          {idx + 1}.
                        </span>
                        <span className="truncate font-medium text-[var(--theme-text)]">
                          {stop.stopName}
                        </span>
                        <span className="font-mono text-[var(--theme-text-subtle)]">
                          {stop.eta} · {stop.studentsCount} riders
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveStop(idx, -1)}
                          aria-label="Move stop earlier"
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-[var(--theme-border)] text-[var(--theme-text-subtle)] hover:text-[var(--theme-text)]"
                        >
                          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveStop(idx, 1)}
                          aria-label="Move stop later"
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-[var(--theme-border)] text-[var(--theme-text-subtle)] hover:text-[var(--theme-text)]"
                        >
                          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setBuilder((prev) => ({
                              ...prev,
                              stops: prev.stops.filter((s) => s.id !== stop.id),
                            }))
                          }
                          aria-label={`Remove stop ${stop.stopName}`}
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-rose-500/25 text-rose-600 hover:bg-rose-500/15"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-12">
                  <input
                    type="text"
                    value={newStopName}
                    onChange={(e) => setNewStopName(e.target.value)}
                    placeholder="Add stop name..."
                    className="theme-input h-9 rounded-lg px-3 text-xs sm:col-span-5"
                  />
                  <input
                    type="text"
                    value={newStopEta}
                    onChange={(e) => setNewStopEta(e.target.value)}
                    placeholder="ETA (07:45 AM)"
                    className="theme-input h-9 rounded-lg px-3 font-mono text-xs sm:col-span-3"
                  />
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={newStopCount}
                    onChange={(e) => setNewStopCount(Number(e.target.value) || 0)}
                    placeholder="Riders"
                    className="theme-input h-9 rounded-lg px-3 font-mono text-xs tabular-nums sm:col-span-2"
                  />
                  <button
                    type="button"
                    onClick={handleAddStop}
                    className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-[rgba(var(--theme-primary-rgb),0.32)] bg-[rgba(var(--theme-primary-rgb),0.12)] px-3 text-xs font-semibold text-[var(--theme-primary-text)] hover:bg-[rgba(var(--theme-primary-rgb),0.2)] sm:col-span-2"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-[var(--theme-border)] pt-4">
                <button
                  type="button"
                  onClick={() => setBuilderOpen(false)}
                  className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] px-4 py-2 text-sm font-medium text-[var(--theme-text-muted)]"
                >
                  Cancel
                </button>
                <NeuronButton type="submit" variant="emerald" size="md">
                  {editingRoute ? 'Save Route & Stops' : 'Publish Route'}
                </NeuronButton>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <DeleteConfirmModal
        open={deletingRoute !== null}
        entityType="Bus Route"
        itemLabel={deletingRoute ? deletingRoute.routeName : ''}
        onClose={() => setDeletingRoute(null)}
        onConfirm={() => {
          if (deletingRoute) {
            onDeleteRoute(deletingRoute.id, deletingRoute.routeName);
          }
        }}
      />
    </div>
  );
}
