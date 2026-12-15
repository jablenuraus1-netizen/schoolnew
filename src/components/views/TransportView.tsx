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
import { useLanguage } from '../../context/LanguageContext';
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
import { NeuralKpiGrid, StatCard } from '../StatCard';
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
    driverPhone: '+880 1711-000240',
    vehicleNumber: `DHAKA-METRO-GA-11-${Math.floor(418 + Math.random() * 60)}`,
    zone: 'Uttara – Banani Corridor',
    capacity: 40,
    assignedStudents: 24,
    departureTime: '07:30 AM',
    status: 'Boarding',
    stops: [
      { id: `stop-${Date.now()}-1`, stopName: 'Uttara Sector 7 Moor', eta: '07:30 AM', studentsCount: 12 },
      { id: `stop-${Date.now()}-2`, stopName: 'GemRus Gulshan North Gate', eta: '07:55 AM', studentsCount: 12 },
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
  const { b, n, formatPercent, localizeValue } = useLanguage();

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
      const shortRaw = route.routeName.split('·')[0]?.trim() || route.routeName;
      const shortName = localizeValue(shortRaw);
      const openSeats = Math.max(0, route.capacity - route.assignedStudents);
      const pct = Math.round((route.assignedStudents / Math.max(1, route.capacity)) * 100);
      return {
        routeId: route.id,
        shortName,
        routeName: localizeValue(route.routeName),
        riders: route.assignedStudents,
        openSeats,
        detail: b(
          `${route.driver} · ${pct}% full · Departs ${route.departureTime}`,
          `${route.driver} · ${formatPercent(pct)} পূর্ণ · যাত্রা ${localizeValue(route.departureTime)}`
        ),
      };
    });
  }, [routes, localizeValue, b, formatPercent]);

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
      setBuilderError(b('Enter a stop name before clicking Add.', 'যোগ করার আগে স্টপেজের নাম লিখুন।'));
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
      setBuilderError(b('Route Name and Driver Name are required.', 'রুটের নাম ও চালকের নাম আবশ্যক।'));
      return;
    }
    setBuilderError(null);
    const capacity = Math.max(1, builder.capacity);
    const assignedStudents = Math.min(capacity, Math.max(0, builder.assignedStudents));
    const routeId = editingRoute ? editingRoute.id : `bus-${Date.now()}`;

    const extra: TransportRouteExtra = {
      vehicleNumber: builder.vehicleNumber.trim() || 'DHAKA-METRO-GA-01',
      driverPhone: builder.driverPhone.trim() || '+880 1711-000199',
      zone: builder.zone.trim() || 'Dhaka Main Corridor',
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
        title={b('Transport Routes & Fleet', 'পরিবহন রুট ও বাস বহর')}
        subtitle={b(
          'Dispatch campus shuttles, order pickup waypoints, monitor seat capacity, and print driver manifests',
          'বিদ্যালয়ের বাস পরিচালনা, স্টপেজ ক্রম বিন্যাস, আসন ধারণক্ষমতা ও চালকের তালিকা মুদ্রণ করুন'
        )}
        actions={
          <button
            type="button"
            onClick={openCreateBuilder}
            className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{b('Create Route', 'নতুন রুট তৈরি')}</span>
          </button>
        }
      />

      <NeuralKpiGrid totalNeurons={3}>
        <StatCard
          neuronNumber={1}
          label={b('Active Shuttle Fleet', 'সচল বাস বহর')}
          value={b(`${routes.length} Routes`, `${n(routes.length)}টি রুট`)}
          line1={b('Dispatched buses', 'পরিচালিত বাসসমূহ')}
          line2={b('Show all routes', 'সকল রুট দেখুন')}
          caption={b('Show all routes', 'সকল রুট')}
          icon={Bus}
          tone="teal"
          active={!hasActiveFilters}
          onClick={resetFilters}
        />
        <StatCard
          neuronNumber={2}
          label={b('Assigned Riders / Seats', 'যাত্রী ও মোট আসন')}
          value={`${n(metrics.totalRiders)} / ${n(metrics.totalCapacity)}`}
          line1={b('Seat utilization', 'আসন ব্যবহারের হার')}
          line2={b('Filter On Route', 'চলমান রুট দেখুন')}
          caption={b('Filter On Route', 'পথে থাকা রুট')}
          icon={Users}
          tone="violet"
          active={statusFilter === 'On Route'}
          onClick={() => setStatusFilter((p) => (p === 'On Route' ? 'All' : 'On Route'))}
        />
        <StatCard
          neuronNumber={3}
          label={b('Mapped Pickup Waypoints', 'নির্ধারিত স্টপেজ সংখ্যা')}
          value={b(`${metrics.totalStops} Stops`, `${n(metrics.totalStops)}টি স্টপেজ`)}
          line1={b('Campus corridor', 'যাতায়াত পথসমূহ')}
          line2={b('Active route stops', 'সক্রিয় যাত্রা বিরতি')}
          icon={MapPin}
          tone="gold"
        />
      </NeuralKpiGrid>

      {routes.length > 0 ? (
        <Card
          title={b('Fleet Seat Utilization', 'বাসগুলোর আসন ব্যবহারচিত্র')}
          subtitle={b(
            'Click any shuttle bar to inspect that route card below',
            'নিচের রুট কার্ড দেখতে যেকোনো বাসের স্তম্ভে ক্লিক করুন'
          )}
          action={
            <InteractiveLegend
              items={[
                { key: 'riders', label: b('Assigned Riders', 'নির্ধারিত যাত্রী'), color: 'var(--accent)' },
                { key: 'openSeats', label: b('Open Seats', 'খালি আসন'), color: 'var(--success)' },
              ]}
              hiddenKeys={hiddenSeries}
              onToggle={toggleSeries}
            />
          }
        >
          <div className="h-[205px] min-w-0 w-full">
            <ResponsiveContainer width="100%" height={205}>
              <BarChart
                data={utilizationChartData}
                margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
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
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  width={36}
                  allowDecimals={false}
                  stroke="var(--text-muted)"
                  tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v: number) => n(v)}
                />
                <Tooltip
                  cursor={{ fill: 'var(--accent-soft)' }}
                  content={
                    <InteractiveChartTooltip
                      valueFormatter={(val) => `${n(val)} ${b('seats', 'আসন')}`}
                      subtitle={(p) => (typeof p.detail === 'string' ? p.detail : undefined)}
                      hint={b('Click route bar to isolate route card', 'রুট আলাদা করে দেখতে ক্লিক করুন')}
                    />
                  }
                />
                {!hiddenSeries.has('riders') ? (
                  <Bar
                    dataKey="riders"
                    stackId="fleet"
                    name={b('Assigned Riders', 'নির্ধারিত যাত্রী')}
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
                    name={b('Open Seats', 'খালি আসন')}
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
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={b(
                'Search route, driver, bus plate, zone, or waypoint...',
                'রুট, চালক, গাড়ির নম্বর, এলাকা বা স্টপেজ খুঁজুন...'
              )}
              aria-label={b('Search bus routes', 'বাস রুট অনুসন্ধান')}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-base sm:text-[14px]"
            />
          </div>

          <select
            id="route-status-filter"
            aria-label={b('Filter routes by status', 'অবস্থা অনুযায়ী রুট ছাঁকুন')}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | RouteStatus)}
            className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full sm:w-auto rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
          >
            <option value="All">{b('All Route Statuses', 'সকল রুটের অবস্থা')}</option>
            <option value="On Route">{localizeValue('On Route')}</option>
            <option value="Boarding">{localizeValue('Boarding')}</option>
            <option value="Maintenance">{localizeValue('Maintenance')}</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span className="tabular-nums">
            {b(
              `Showing ${filteredRoutes.length} of ${routes.length} routes`,
              `${n(routes.length)}টি রুটের মধ্যে ${n(filteredRoutes.length)}টি প্রদর্শিত`
            )}
          </span>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-[40px] items-center font-medium text-[var(--accent-text)] hover:underline"
            >
              {b('Reset filters', 'ছাঁকনি মুছুন')}
            </button>
          ) : null}
        </div>
      </Card>

      {filteredRoutes.length === 0 ? (
        <EmptyState
          icon={Bus}
          title={b('No bus routes found', 'কোনো বাস রুট পাওয়া যায়নি')}
          message={b(
            'Adjust the status dropdown or create a new shuttle route with stops.',
            'অবস্থা ছাঁকনি পরিবর্তন করুন অথবা স্টপেজসহ নতুন বাস রুট তৈরি করুন।'
          )}
          action={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[48px] sm:min-h-[38px] rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-[14px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
              >
                {b('Clear Filters', 'সব ছাঁকনি মুছুন')}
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
                title={localizeValue(route.routeName)}
                subtitle={`${n(extra.vehicleNumber)} · ${localizeValue(extra.zone)}`}
                action={
                  <span
                    className={`inline-flex shrink-0 items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[route.status]}`}
                  >
                    {localizeValue(route.status)}
                  </span>
                }
                footer={
                  <>
                    {onPrintDocument ? (
                      <LovelyActionButton
                        onClick={() => onPrintDocument({ kind: 'route-manifest', route, extra })}
                        ariaLabel={`${b('Print manifest for', 'তালিকা মুদ্রণ করুন:')} ${route.routeName}`}
                        tone="secondary"
                        icon={Printer}
                        label={b('Manifest', 'তালিকা')}
                      />
                    ) : (
                      <span />
                    )}
                    <div className="flex items-center gap-2">
                      <LovelyActionButton
                        onClick={() => openEditBuilder(route)}
                        ariaLabel={`${b('Edit', 'সম্পাদনা করুন')} ${route.routeName}`}
                        tone="primary"
                        icon={Edit2}
                        label={b('Edit Stops', 'স্টপেজ সম্পাদনা')}
                      />
                      <LovelyActionButton
                        onClick={() => setDeletingRoute(route)}
                        ariaLabel={`${b('Delete', 'মুছুন')} ${route.routeName}`}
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
                    <span>{n(extra.driverPhone)}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono">
                    <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{localizeValue(route.departureTime)}</span>
                  </span>
                </div>

                <div className="border-t border-[var(--border)] pt-3">
                  <div className="flex items-center justify-between gap-2 text-[12px]">
                    <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-muted)]">
                      <Navigation className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
                      <span>
                        {b(
                          `Route Waypoints (${extra.stops.length})`,
                          `নির্ধারিত স্টপেজ (${n(extra.stops.length)}টি)`
                        )}
                      </span>
                    </span>
                    <span className="font-mono text-[var(--text-muted)] tabular-nums">
                      {n(route.assignedStudents)}/{n(route.capacity)} ({formatPercent(occupancyPct)})
                    </span>
                  </div>

                  <div className="mt-2 space-y-1 border-l border-[var(--border)] pl-2">
                    {extra.stops.map((stop) => (
                      <div key={stop.id} className="ui-list-item flex items-center justify-between gap-2 px-2 py-1 text-[12px]">
                        <span className="inline-flex min-w-0 items-center gap-1.5 text-[var(--text)] wrap-anywhere">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                          <span>{localizeValue(stop.stopName)}</span>
                        </span>
                        <span className="shrink-0 font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
                          {localizeValue(stop.eta)} · {n(stop.studentsCount)}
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
                      ariaLabel={`${route.routeName} ${b('capacity', 'ধারণক্ষমতা')}`}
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
          className="fixed inset-0 z-50 flex items-end justify-center p-2 sm:p-4 sm:items-center"
        >
          <div
            onClick={() => setBuilderOpen(false)}
            className="ui-modal-backdrop fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <div className="ui-modal-panel relative z-10 max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 text-[var(--text)] shadow-[var(--shadow)] sm:p-6">
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] pb-4">
              <div className="min-w-0">
                <h2
                  id="route-builder-title"
                  className="m-0 text-[18px] font-semibold text-[var(--text)] wrap-anywhere"
                >
                  {editingRoute
                    ? b('Edit Bus Route & Stops', 'বাস রুট ও স্টপেজ সম্পাদনা')
                    : b('Create Bus Route & Waypoints', 'নতুন বাস রুট ও স্টপেজ তৈরি')}
                </h2>
                <p className="m-0 mt-1 text-[12px] text-[var(--text-muted)] wrap-anywhere">
                  {b(
                    'Configure fleet assignment, departure schedule, and ordered pickup stops',
                    'বাস নির্ধারণ, যাত্রার সময়সূচি এবং ক্রমানুযায়ী স্টপেজ নির্ধারণ করুন'
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBuilderOpen(false)}
                aria-label={b('Close route builder', 'রুট সম্পাদক বন্ধ করুন')}
                className="flex h-12 w-12 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-muted)] hover:text-[var(--text)]"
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
                    {b('Route Name', 'রুটের নাম')}
                  </label>
                  <input
                    type="text"
                    required
                    value={builder.routeName}
                    onChange={(e) => setBuilder((p) => ({ ...p, routeName: e.target.value }))}
                    placeholder={b('e.g. Uttara – Banani Express', 'যেমন: উত্তরা – বনানী এক্সপ্রেস')}
                    className="theme-input mt-2 min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                    {b('Service Zone', 'সেবা অঞ্চল')}
                  </label>
                  <input
                    type="text"
                    value={builder.zone}
                    onChange={(e) => setBuilder((p) => ({ ...p, zone: e.target.value }))}
                    placeholder={b('Uttara – Banani Corridor', 'উত্তরা – বনানী করিডর')}
                    className="theme-input mt-2 min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                    {b('Driver Name', 'চালকের নাম')}
                  </label>
                  <input
                    type="text"
                    required
                    value={builder.driver}
                    onChange={(e) => setBuilder((p) => ({ ...p, driver: e.target.value }))}
                    placeholder={b('Belayet Hossain', 'বেলায়েত হোসেন')}
                    className="theme-input mt-2 min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                    {b('Driver Phone', 'চালকের মোবাইল')}
                  </label>
                  <input
                    type="text"
                    value={builder.driverPhone}
                    onChange={(e) => setBuilder((p) => ({ ...p, driverPhone: e.target.value }))}
                    className="theme-input mt-2 min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] px-3 font-mono text-base sm:text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                    {b('Vehicle Plate / Code', 'গাড়ির নম্বর')}
                  </label>
                  <input
                    type="text"
                    value={builder.vehicleNumber}
                    onChange={(e) => setBuilder((p) => ({ ...p, vehicleNumber: e.target.value }))}
                    className="theme-input mt-2 min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] px-3 font-mono text-base sm:text-[14px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div>
                  <label className="block text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                    {b('Departure', 'ছাড়ার সময়')}
                  </label>
                  <input
                    type="text"
                    value={builder.departureTime}
                    onChange={(e) => setBuilder((p) => ({ ...p, departureTime: e.target.value }))}
                    className="theme-input mt-2 min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] px-3 font-mono text-base sm:text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                    {b('Seats', 'মোট আসন')}
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={80}
                    value={builder.capacity}
                    onChange={(e) => setBuilder((p) => ({ ...p, capacity: Number(e.target.value) || 1 }))}
                    className="theme-input mt-2 min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] px-3 font-mono text-base sm:text-[14px] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                    {b('Riders', 'যাত্রী সংখ্যা')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={80}
                    value={builder.assignedStudents}
                    onChange={(e) =>
                      setBuilder((p) => ({ ...p, assignedStudents: Number(e.target.value) || 0 }))
                    }
                    className="theme-input mt-2 min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] px-3 font-mono text-base sm:text-[14px] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                    {b('Status', 'অবস্থা')}
                  </label>
                  <select
                    value={builder.status}
                    onChange={(e) =>
                      setBuilder((p) => ({ ...p, status: e.target.value as RouteStatus }))
                    }
                    className="theme-input mt-2 min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
                  >
                    <option value="On Route">{localizeValue('On Route')}</option>
                    <option value="Boarding">{localizeValue('Boarding')}</option>
                    <option value="Maintenance">{localizeValue('Maintenance')}</option>
                  </select>
                </div>
              </div>

              <div className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] p-4">
                <p className="m-0 text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--text)]">
                  {b(
                    `Ordered Route Stops (${builder.stops.length})`,
                    `রুটের ক্রমানুযায়ী স্টপেজ (${n(builder.stops.length)}টি)`
                  )}
                </p>

                <div className="mt-3 space-y-2">
                  {builder.stops.map((stop, idx) => (
                    <div
                      key={stop.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[12px]"
                    >
                      <div className="flex min-w-0 items-center gap-2 wrap-anywhere">
                        <span className="font-mono font-bold text-[var(--accent-text)] tabular-nums">
                          {n(idx + 1)}.
                        </span>
                        <span className="font-semibold text-[var(--text)]">
                          {localizeValue(stop.stopName)}
                        </span>
                        <span className="font-mono text-[var(--text-muted)]">
                          {localizeValue(stop.eta)} · {n(stop.studentsCount)} {b('riders', 'যাত্রী')}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => moveStop(idx, -1)}
                          disabled={idx === 0}
                          aria-label={b('Move stop earlier', 'স্টপেজ উপরে নিন')}
                          className="flex h-12 w-12 sm:h-9 sm:w-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)] disabled:opacity-35"
                        >
                          <ArrowUp className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveStop(idx, 1)}
                          disabled={idx === builder.stops.length - 1}
                          aria-label={b('Move stop later', 'স্টপেজ নিচে নিন')}
                          className="flex h-12 w-12 sm:h-9 sm:w-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)] disabled:opacity-35"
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
                          aria-label={`${b('Remove stop', 'স্টপেজ মুছুন')} ${stop.stopName}`}
                          className="flex h-12 w-12 sm:h-9 sm:w-9 items-center justify-center rounded-[var(--radius-sm)] border border-rose-500/30 text-rose-500 hover:bg-rose-500/15"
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
                    placeholder={b('Add stop name...', 'নতুন স্টপেজের নাম...')}
                    aria-label={b('New stop name', 'নতুন স্টপেজের নাম')}
                    className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 rounded-[var(--radius-sm)] px-3 text-base sm:text-[12px] sm:col-span-5"
                  />
                  <input
                    type="text"
                    value={newStopEta}
                    onChange={(e) => setNewStopEta(e.target.value)}
                    placeholder={b('ETA (07:45 AM)', 'সম্ভাব্য সময় (07:45 AM)')}
                    aria-label={b('New stop ETA', 'স্টপেজের সময়')}
                    className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 rounded-[var(--radius-sm)] px-3 font-mono text-base sm:text-[12px] sm:col-span-3"
                  />
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={newStopCount}
                    onChange={(e) => setNewStopCount(Number(e.target.value) || 0)}
                    placeholder={b('Riders', 'যাত্রী')}
                    aria-label={b('New stop rider count', 'যাত্রী সংখ্যা')}
                    className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 rounded-[var(--radius-sm)] px-3 font-mono text-base sm:text-[12px] tabular-nums sm:col-span-2"
                  />
                  <button
                    type="button"
                    onClick={handleAddStop}
                    className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 items-center justify-center gap-1 rounded-[var(--radius-sm)] border border-[var(--accent)] bg-[var(--surface)] px-3 text-[12px] font-semibold text-[var(--accent-text)] hover:bg-[var(--accent)] hover:text-[var(--on-accent)] sm:col-span-2"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{b('Add', 'যোগ')}</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 border-t border-[var(--border)] pt-4">
                <button
                  type="button"
                  onClick={() => setBuilderOpen(false)}
                  className="min-h-[48px] sm:h-10 sm:min-h-0 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-4 text-[14px] font-medium text-[var(--text-muted)] hover:text-[var(--text)]"
                >
                  {b('Cancel', 'বাতিল')}
                </button>
                <button
                  type="submit"
                  className="min-h-[48px] sm:h-10 sm:min-h-0 rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
                >
                  {editingRoute ? b('Save Route & Stops', 'রুট সংরক্ষণ করুন') : b('Publish Route', 'রুট প্রকাশ করুন')}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <DeleteConfirmModal
        open={deletingRoute !== null}
        entityType={b('Bus Route', 'বাস রুট')}
        itemLabel={deletingRoute ? localizeValue(deletingRoute.routeName) : ''}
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
