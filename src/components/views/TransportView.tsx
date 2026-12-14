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
  Users,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { PageLayout } from '../../layouts/PageLayout';
import { getRouteExtra, saveRouteExtra } from '../../lib/mediaStorage';
import type {
  BusRoute,
  PrintDocumentPayload,
  RouteStatus,
  RouteStop,
  TransportRouteExtra,
} from '../../types/school';
import { Card, CardGrid } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EmptyState } from '../EmptyState';
import {
  ChartDrilldownBanner,
  InteractiveChartTooltip,
  InteractiveLegend,
} from '../InteractiveChart';
import { PageHeader } from '../PageHeader';
import { AnimatedProgressBar } from '../ProgressBar';
import { StatCard } from '../StatCard';
import { LovelyActionButton } from '../TableActionButtons';

export interface TransportViewProps {
  routes: BusRoute[];
  onAddRoute: (route: BusRoute) => void;
  onUpdateRoute: (route: BusRoute) => void;
  onDeleteRoute: (id: string, routeName: string) => void;
  onPrintDocument?: (payload: PrintDocumentPayload) => void;
}

const STATUS_BADGE: Record<RouteStatus, string> = {
  'On Route': 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  Boarding: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 ring-1 ring-blue-500/30',
  Maintenance: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-500/30',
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
  const prefersReducedMotion = usePrefersReducedMotion();

  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'All' | RouteStatus>('All');
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [hiddenSeries, setHiddenSeries] = useState<Set<string>>(() => new Set());
  const [builderOpen, setBuilderOpen] = useState<boolean>(false);
  const [editingRoute, setEditingRoute] = useState<BusRoute | null>(null);
  const [deletingRoute, setDeletingRoute] = useState<BusRoute | null>(null);
  const [builder, setBuilder] = useState<RouteBuilderState>(() => makeDefaultBuilderState(null));
  const [newStopName, setNewStopName] = useState<string>('');
  const [newStopEta, setNewStopEta] = useState<string>('07:45 AM');
  const [newStopCount, setNewStopCount] = useState<number>(8);
  const [builderError, setBuilderError] = useState<string | null>(null);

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
    setBuilderError(null);
    setBuilderOpen(true);
  };

  const openEditBuilder = (route: BusRoute): void => {
    setEditingRoute(route);
    setBuilder(makeDefaultBuilderState(route));
    setNewStopName('');
    setBuilderError(null);
    setBuilderOpen(true);
  };

  const filteredRoutes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return routes.filter((route) => {
      const extra = getRouteExtra(route.id);
      const matchesStatus = statusFilter === 'All' || route.status === statusFilter;
      const matchesSelected = !selectedRouteId || route.id === selectedRouteId;
      const matchesSearch =
        q.length === 0 ||
        route.routeName.toLowerCase().includes(q) ||
        route.driver.toLowerCase().includes(q) ||
        extra.zone.toLowerCase().includes(q) ||
        extra.vehicleNumber.toLowerCase().includes(q) ||
        extra.stops.some((st) => st.stopName.toLowerCase().includes(q));
      return matchesStatus && matchesSelected && matchesSearch;
    });
  }, [routes, search, statusFilter, selectedRouteId]);

  const metrics = useMemo(() => {
    const totalRiders = routes.reduce((sum, r) => sum + r.assignedStudents, 0);
    const totalCapacity = routes.reduce((sum, r) => sum + r.capacity, 0);
    const totalStops = routes.reduce((sum, r) => sum + getRouteExtra(r.id).stops.length, 0);
    return { totalRiders, totalCapacity, totalStops };
  }, [routes]);

  const utilizationChartData = useMemo(() => {
    return routes.map((route) => {
      const shortName = route.routeName.split('·')[0]?.trim() || route.routeName;
      const openSeats = Math.max(0, route.capacity - route.assignedStudents);
      const pct = Math.round((route.assignedStudents / Math.max(1, route.capacity)) * 100);
      return {
        routeId: route.id,
        shortName,
        routeName: route.routeName,
        riders: route.assignedStudents,
        openSeats,
        detail: `${route.driver} · ${pct}% full · Departs ${route.departureTime}`,
      };
    });
  }, [routes]);

  const toggleSeries = (key: string): void => {
    setHiddenSeries((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else if (next.size < 1) next.add(key);
      return next;
    });
  };

  const resetFilters = (): void => {
    setSearch('');
    setStatusFilter('All');
    setSelectedRouteId(null);
  };

  const hasActiveFilters =
    search.trim().length > 0 || statusFilter !== 'All' || selectedRouteId !== null;

  const selectedRouteChart = useMemo(
    () =>
      selectedRouteId
        ? utilizationChartData.find((u) => u.routeId === selectedRouteId) ?? null
        : null,
    [utilizationChartData, selectedRouteId]
  );

  const handleAddStop = (): void => {
    const trimmed = newStopName.trim();
    if (!trimmed) {
      setBuilderError('Enter a stop name before clicking Add.');
      return;
    }
    setBuilderError(null);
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
      setBuilderError('Route Name and Driver Name are required.');
      return;
    }
    setBuilderError(null);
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
    <PageLayout>
      <PageHeader
        title="Transport Routes & Fleet"
        subtitle="Dispatch campus shuttles, order pickup waypoints, monitor seat capacity, and print driver manifests"
        actions={
          <button
            type="button"
            onClick={openCreateBuilder}
            className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Create Route</span>
          </button>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Active Shuttle Fleet"
          value={`${routes.length} Routes`}
          caption="Show all routes"
          icon={Bus}
          tone="accent"
          active={!hasActiveFilters}
          onClick={resetFilters}
        />
        <StatCard
          label="Assigned Riders / Seats"
          value={`${metrics.totalRiders} / ${metrics.totalCapacity}`}
          caption="Filter On Route"
          icon={Users}
          tone="success"
          active={statusFilter === 'On Route'}
          onClick={() => setStatusFilter((p) => (p === 'On Route' ? 'All' : 'On Route'))}
        />
        <StatCard
          label="Mapped Pickup Waypoints"
          value={`${metrics.totalStops} Stops`}
          icon={MapPin}
          tone="warning"
        />
      </section>

      {routes.length > 0 ? (
        <Card
          title="Fleet Seat Utilization"
          subtitle="Click any shuttle bar to inspect that route card below"
          action={
            <InteractiveLegend
              items={[
                { key: 'riders', label: 'Assigned Riders', color: 'var(--accent)' },
                { key: 'openSeats', label: 'Open Seats', color: 'var(--success)' },
              ]}
              hiddenKeys={hiddenSeries}
              onToggle={toggleSeries}
            />
          }
        >
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart
                data={utilizationChartData}
                margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                onClick={(state) => {
                  const match = utilizationChartData.find(
                    (u) => u.shortName === String(state?.activeLabel ?? '')
                  );
                  if (match) {
                    setSelectedRouteId((prev) =>
                      prev === match.routeId ? null : match.routeId
                    );
                  }
                }}
              >
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="shortName"
                  stroke="var(--text-muted)"
                  tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  stroke="var(--text-muted)"
                  tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'var(--accent-soft)' }}
                  content={
                    <InteractiveChartTooltip
                      valueFormatter={(val) => `${val} seats`}
                      subtitle={(p) => (typeof p.detail === 'string' ? p.detail : undefined)}
                      hint="Click route bar to isolate route card"
                    />
                  }
                />
                {!hiddenSeries.has('riders') ? (
                  <Bar
                    dataKey="riders"
                    stackId="fleet"
                    name="Assigned Riders"
                    radius={hiddenSeries.has('openSeats') ? [6, 6, 0, 0] : [0, 0, 0, 0]}
                    cursor="pointer"
                    isAnimationActive={!prefersReducedMotion}
                    animationDuration={440}
                  >
                    {utilizationChartData.map((entry) => (
                      <Cell
                        key={entry.routeId}
                        fill="var(--accent)"
                        fillOpacity={
                          selectedRouteId && selectedRouteId !== entry.routeId ? 0.35 : 0.95
                        }
                      />
                    ))}
                  </Bar>
                ) : null}
                {!hiddenSeries.has('openSeats') ? (
                  <Bar
                    dataKey="openSeats"
                    stackId="fleet"
                    name="Open Seats"
                    radius={[6, 6, 0, 0]}
                    cursor="pointer"
                    isAnimationActive={!prefersReducedMotion}
                    animationDuration={480}
                  >
                    {utilizationChartData.map((entry) => (
                      <Cell
                        key={entry.routeId}
                        fill="var(--success)"
                        fillOpacity={
                          selectedRouteId && selectedRouteId !== entry.routeId ? 0.25 : 0.45
                        }
                      />
                    ))}
                  </Bar>
                ) : null}
              </BarChart>
            </ResponsiveContainer>
          </div>

          {selectedRouteChart ? (
            <ChartDrilldownBanner
              label={selectedRouteChart.routeName}
              detail={selectedRouteChart.detail}
              onClear={() => setSelectedRouteId(null)}
            />
          ) : null}
        </Card>
      ) : null}

      <Card>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search route, driver, bus plate, zone, or waypoint..."
              aria-label="Search bus routes"
              className="theme-input h-10 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-[14px]"
            />
          </div>

          <select
            id="route-status-filter"
            aria-label="Filter routes by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | RouteStatus)}
            className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
          >
            <option value="All">All Route Statuses</option>
            <option value="On Route">On Route</option>
            <option value="Boarding">Boarding</option>
            <option value="Maintenance">Maintenance</option>
          </select>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span className="tabular-nums">
            Showing {filteredRoutes.length} of {routes.length} routes
          </span>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="font-medium text-[var(--accent-text)] hover:underline"
            >
              Reset filters
            </button>
          ) : null}
        </div>
      </Card>

      {filteredRoutes.length === 0 ? (
        <EmptyState
          icon={Bus}
          title="No bus routes found"
          message="Adjust the status dropdown or create a new shuttle route with stops."
          action={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[14px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
              >
                Clear Filters
              </button>
            ) : undefined
          }
        />
      ) : (
        <CardGrid>
          {filteredRoutes.map((route) => {
            const extra = getRouteExtra(route.id);
            const occupancyPct = Math.round(
              (route.assignedStudents / Math.max(1, route.capacity)) * 100
            );

            return (
              <Card
                key={route.id}
                title={route.routeName}
                subtitle={`${extra.vehicleNumber} · ${extra.zone}`}
                action={
                  <span
                    className={`inline-flex shrink-0 items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[route.status]}`}
                  >
                    {route.status}
                  </span>
                }
                footer={
                  <>
                    {onPrintDocument ? (
                      <LovelyActionButton
                        onClick={() => onPrintDocument({ kind: 'route-manifest', route, extra })}
                        ariaLabel={`Print manifest for ${route.routeName}`}
                        tone="secondary"
                        icon={Printer}
                        label="Manifest"
                      />
                    ) : (
                      <span />
                    )}
                    <div className="flex items-center gap-2">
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
                  </>
                }
              >
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[var(--text-muted)]">
                  <span className="font-semibold text-[var(--text)] wrap-anywhere">{route.driver}</span>
                  <span className="inline-flex items-center gap-1 font-mono">
                    <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{extra.driverPhone}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono">
                    <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{route.departureTime}</span>
                  </span>
                </div>

                <div className="border-t border-[var(--border)] pt-3">
                  <div className="flex items-center justify-between gap-2 text-[12px]">
                    <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-muted)]">
                      <Navigation className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
                      <span>Route Waypoints ({extra.stops.length})</span>
                    </span>
                    <span className="font-mono text-[var(--text-muted)] tabular-nums">
                      {route.assignedStudents}/{route.capacity} ({occupancyPct}%)
                    </span>
                  </div>

                  <div className="mt-2 space-y-1 border-l border-[var(--border)] pl-2">
                    {extra.stops.map((stop) => (
                      <div key={stop.id} className="ui-list-item flex items-center justify-between gap-2 px-2 py-1 text-[12px]">
                        <span className="inline-flex min-w-0 items-center gap-1.5 text-[var(--text)] wrap-anywhere">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                          <span>{stop.stopName}</span>
                        </span>
                        <span className="shrink-0 font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
                          {stop.eta} · {stop.studentsCount}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-3">
                    <AnimatedProgressBar
                      value={occupancyPct}
                      color="var(--accent)"
                      trackClassName="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-2)]"
                      fillClassName="h-full rounded-full"
                      ariaLabel={`${route.routeName} capacity`}
                    />
                  </div>
                </div>
              </Card>
            );
          })}
        </CardGrid>
      )}

      {builderOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="route-builder-title"
          className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
        >
          <div
            onClick={() => setBuilderOpen(false)}
            className="ui-modal-backdrop fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <div className="ui-modal-panel relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 text-[var(--text)] shadow-[var(--shadow)] sm:p-6">
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] pb-4">
              <div className="min-w-0">
                <h2
                  id="route-builder-title"
                  className="m-0 text-[18px] font-semibold text-[var(--text)] wrap-anywhere"
                >
                  {editingRoute ? 'Edit Bus Route & Stops' : 'Create Bus Route & Waypoints'}
                </h2>
                <p className="m-0 mt-1 text-[12px] text-[var(--text-muted)] wrap-anywhere">
                  Configure fleet assignment, departure schedule, and ordered pickup stops
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBuilderOpen(false)}
                aria-label="Close route builder"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-muted)] hover:text-[var(--text)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveBuilder} className="mt-4 space-y-4">
              {builderError ? (
                <div
                  role="alert"
                  className="rounded-[var(--radius-sm)] border border-rose-500/35 bg-rose-500/12 px-3 py-2 text-[12px] font-medium text-rose-700 dark:text-rose-200"
                >
                  {builderError}
                </div>
              ) : null}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                    Route Name
                  </label>
                  <input
                    type="text"
                    required
                    value={builder.routeName}
                    onChange={(e) => setBuilder((p) => ({ ...p, routeName: e.target.value }))}
                    placeholder="e.g. Route 19 · Skyline Ridge"
                    className="theme-input mt-2 h-10 w-full rounded-[var(--radius-sm)] px-3 text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                    Service Zone
                  </label>
                  <input
                    type="text"
                    value={builder.zone}
                    onChange={(e) => setBuilder((p) => ({ ...p, zone: e.target.value }))}
                    placeholder="West Hills Corridor"
                    className="theme-input mt-2 h-10 w-full rounded-[var(--radius-sm)] px-3 text-[14px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                    Driver Name
                  </label>
                  <input
                    type="text"
                    required
                    value={builder.driver}
                    onChange={(e) => setBuilder((p) => ({ ...p, driver: e.target.value }))}
                    placeholder="Arthur Pendelton"
                    className="theme-input mt-2 h-10 w-full rounded-[var(--radius-sm)] px-3 text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                    Driver Phone
                  </label>
                  <input
                    type="text"
                    value={builder.driverPhone}
                    onChange={(e) => setBuilder((p) => ({ ...p, driverPhone: e.target.value }))}
                    className="theme-input mt-2 h-10 w-full rounded-[var(--radius-sm)] px-3 font-mono text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                    Vehicle Plate / Code
                  </label>
                  <input
                    type="text"
                    value={builder.vehicleNumber}
                    onChange={(e) => setBuilder((p) => ({ ...p, vehicleNumber: e.target.value }))}
                    className="theme-input mt-2 h-10 w-full rounded-[var(--radius-sm)] px-3 font-mono text-[14px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                  <label className="block text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                    Departure
                  </label>
                  <input
                    type="text"
                    value={builder.departureTime}
                    onChange={(e) => setBuilder((p) => ({ ...p, departureTime: e.target.value }))}
                    className="theme-input mt-2 h-10 w-full rounded-[var(--radius-sm)] px-3 font-mono text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                    Seats
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={80}
                    value={builder.capacity}
                    onChange={(e) => setBuilder((p) => ({ ...p, capacity: Number(e.target.value) || 1 }))}
                    className="theme-input mt-2 h-10 w-full rounded-[var(--radius-sm)] px-3 font-mono text-[14px] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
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
                    className="theme-input mt-2 h-10 w-full rounded-[var(--radius-sm)] px-3 font-mono text-[14px] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                    Status
                  </label>
                  <select
                    value={builder.status}
                    onChange={(e) =>
                      setBuilder((p) => ({ ...p, status: e.target.value as RouteStatus }))
                    }
                    className="theme-input mt-2 h-10 w-full rounded-[var(--radius-sm)] px-3 text-[14px]"
                  >
                    <option value="On Route">On Route</option>
                    <option value="Boarding">Boarding</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </div>
              </div>

              <div className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] p-4">
                <p className="m-0 text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text)]">
                  Ordered Route Stops ({builder.stops.length})
                </p>

                <div className="mt-3 space-y-2">
                  {builder.stops.map((stop, idx) => (
                    <div
                      key={stop.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[12px]"
                    >
                      <div className="flex min-w-0 items-center gap-2 wrap-anywhere">
                        <span className="font-mono font-bold text-[var(--accent-text)] tabular-nums">
                          {idx + 1}.
                        </span>
                        <span className="font-semibold text-[var(--text)]">{stop.stopName}</span>
                        <span className="font-mono text-[var(--text-muted)]">
                          {stop.eta} · {stop.studentsCount} riders
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => moveStop(idx, -1)}
                          disabled={idx === 0}
                          aria-label="Move stop earlier"
                          className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)] disabled:opacity-35"
                        >
                          <ArrowUp className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveStop(idx, 1)}
                          disabled={idx === builder.stops.length - 1}
                          aria-label="Move stop later"
                          className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)] disabled:opacity-35"
                        >
                          <ArrowDown className="h-4 w-4" aria-hidden="true" />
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
                          className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-rose-500/30 text-rose-500 hover:bg-rose-500/15"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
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
                    aria-label="New stop name"
                    className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[12px] sm:col-span-5"
                  />
                  <input
                    type="text"
                    value={newStopEta}
                    onChange={(e) => setNewStopEta(e.target.value)}
                    placeholder="ETA (07:45 AM)"
                    aria-label="New stop ETA"
                    className="theme-input h-10 rounded-[var(--radius-sm)] px-3 font-mono text-[12px] sm:col-span-3"
                  />
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={newStopCount}
                    onChange={(e) => setNewStopCount(Number(e.target.value) || 0)}
                    placeholder="Riders"
                    aria-label="New stop rider count"
                    className="theme-input h-10 rounded-[var(--radius-sm)] px-3 font-mono text-[12px] tabular-nums sm:col-span-2"
                  />
                  <button
                    type="button"
                    onClick={handleAddStop}
                    className="inline-flex h-10 items-center justify-center gap-1 rounded-[var(--radius-sm)] border border-[var(--accent)] bg-[var(--surface)] px-3 text-[12px] font-semibold text-[var(--accent-text)] hover:bg-[var(--accent)] hover:text-[var(--on-accent)] sm:col-span-2"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[var(--border)] pt-4">
                <button
                  type="button"
                  onClick={() => setBuilderOpen(false)}
                  className="h-10 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 text-[14px] font-medium text-[var(--text-muted)] hover:text-[var(--text)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
                >
                  {editingRoute ? 'Save Route & Stops' : 'Publish Route'}
                </button>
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
    </PageLayout>
  );
}
