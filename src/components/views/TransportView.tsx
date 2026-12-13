import { useMemo, useState } from 'react';
import { Bus, Clock, Edit2, Plus, Search, Trash2 } from 'lucide-react';
import type { BusRoute, RouteStatus } from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';

export interface TransportViewProps {
  routes: BusRoute[];
  onAddRoute: (route: BusRoute) => void;
  onUpdateRoute: (route: BusRoute) => void;
  onDeleteRoute: (id: string, routeName: string) => void;
}

type RouteFormValues = {
  routeName: string;
  driver: string;
  capacity: number;
  assignedStudents: number;
  departureTime: string;
  status: RouteStatus;
};

const ROUTE_FIELDS: Array<FieldConfig<RouteFormValues>> = [
  { key: 'routeName', label: 'Bus Route Name', type: 'text', placeholder: 'e.g. Route 19 · Skyline Ridge' },
  { key: 'driver', label: 'Assigned Driver', type: 'text', placeholder: 'e.g. Arthur Pendelton' },
  { key: 'capacity', label: 'Seat Capacity', type: 'number', min: 10, max: 72 },
  { key: 'assignedStudents', label: 'Assigned Students', type: 'number', min: 0, max: 72 },
  { key: 'departureTime', label: 'Morning Departure', type: 'text', placeholder: '07:30 AM' },
  {
    key: 'status',
    label: 'Route Status',
    type: 'select',
    options: ['On Route', 'Boarding', 'Maintenance'],
  },
];

const EMPTY_FORM: RouteFormValues = {
  routeName: '',
  driver: '',
  capacity: 40,
  assignedStudents: 28,
  departureTime: '07:30 AM',
  status: 'On Route',
};

const STATUS_BADGE: Record<RouteStatus, string> = {
  'On Route': 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-600/25 dark:ring-emerald-500/30',
  Boarding: 'bg-[rgba(var(--theme-primary-rgb),0.14)] text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)]',
  Maintenance: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-600/25 dark:ring-rose-500/30',
};

export function TransportView({
  routes,
  onAddRoute,
  onUpdateRoute,
  onDeleteRoute,
}: TransportViewProps) {
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'All' | RouteStatus>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingRoute, setEditingRoute] = useState<BusRoute | null>(null);
  const [deletingRoute, setDeletingRoute] = useState<BusRoute | null>(null);

  const filteredRoutes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return routes.filter((route) => {
      const matchesStatus = statusFilter === 'All' || route.status === statusFilter;
      const matchesSearch =
        q.length === 0 ||
        route.routeName.toLowerCase().includes(q) ||
        route.driver.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [routes, search, statusFilter]);

  const initialValues: RouteFormValues = editingRoute
    ? {
        routeName: editingRoute.routeName,
        driver: editingRoute.driver,
        capacity: editingRoute.capacity,
        assignedStudents: editingRoute.assignedStudents,
        departureTime: editingRoute.departureTime,
        status: editingRoute.status,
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
              placeholder="Search bus route or driver name..."
              aria-label="Search bus routes"
              className="h-11 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] pl-10 pr-4 text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-text-subtle)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filter routes by status"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-1"
            >
              {(['All', 'On Route', 'Boarding', 'Maintenance'] as const).map((status) => {
                const active = statusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    aria-pressed={active}
                    className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none ${
                      active
                        ? 'theme-segment-active'
                        : 'text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]'
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>

            <NeuronButton
              variant="cyan"
              size="sm"
              onClick={() => {
                setEditingRoute(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add Route</span>
            </NeuronButton>
          </div>
        </div>
      </section>

      {filteredRoutes.length === 0 ? (
        <div className="animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 rounded-2xl theme-glass-panel p-10 text-center">
          <p className="font-display text-base font-semibold text-[var(--theme-text)]">No bus routes found</p>
          <p className="mt-1 text-xs text-[var(--theme-text-subtle)]">
            Adjust the status filter or register a new shuttle route.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredRoutes.map((route, index) => {
            const occupancyPct = Math.round(
              (route.assignedStudents / Math.max(1, route.capacity)) * 100
            );

            return (
              <article
                key={route.id}
                style={{ animationDelay: `${index * 30}ms` }}
                className="flex h-full flex-col justify-between rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[rgba(var(--theme-primary-rgb),0.55)] hover:shadow-[0_10px_28px_-8px_rgba(var(--theme-primary-rgb),0.22)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <div className="min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[rgba(var(--theme-primary-rgb),0.14)] text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)]">
                        <Bus className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-display text-base font-semibold text-[var(--theme-text)]">
                          {route.routeName}
                        </h3>
                        <p className="truncate text-xs text-[var(--theme-text-subtle)]">Driver: {route.driver}</p>
                      </div>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[route.status]}`}
                    >
                      {route.status}
                    </span>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate text-[var(--theme-text-subtle)]">Occupancy</span>
                      <span className="shrink-0 font-mono text-[var(--theme-text)] tabular-nums">
                        {route.assignedStudents}/{route.capacity} ({occupancyPct}%)
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--theme-chart-grid)]">
                      <div
                        style={{ width: `${Math.min(occupancyPct, 100)}%` }}
                        className="h-full rounded-full bg-gradient-to-r from-[var(--theme-primary)] to-emerald-500 transition-all duration-500 motion-reduce:transition-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--theme-border)] pt-3.5 text-xs">
                  <span className="inline-flex min-w-0 items-center gap-1.5 truncate font-mono text-[var(--theme-text-muted)] tabular-nums">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-[var(--theme-text-subtle)]" aria-hidden="true" />
                    <span className="truncate">{route.departureTime}</span>
                  </span>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingRoute(route);
                        setFormOpen(true);
                      }}
                      aria-label={`Edit ${route.routeName}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)]"
                    >
                      <Edit2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingRoute(route)}
                      aria-label={`Delete ${route.routeName}`}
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

      <EntityFormModal<RouteFormValues>
        open={formOpen}
        title={editingRoute ? 'Edit Bus Route' : 'Add Bus Route'}
        subtitle="Manage fleet assignment, capacity, and departure schedule"
        submitLabel={editingRoute ? 'Save Route' : 'Add Route'}
        fields={ROUTE_FIELDS}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingRoute(null);
        }}
        onSubmit={(values) => {
          const capacity = Math.max(1, values.capacity);
          const assignedStudents = Math.min(capacity, Math.max(0, values.assignedStudents));

          if (editingRoute) {
            onUpdateRoute({
              ...editingRoute,
              routeName: values.routeName.trim(),
              driver: values.driver.trim(),
              capacity,
              assignedStudents,
              departureTime: values.departureTime.trim(),
              status: values.status,
            });
          } else {
            onAddRoute({
              id: `bus-${Date.now()}`,
              routeName: values.routeName.trim(),
              driver: values.driver.trim(),
              capacity,
              assignedStudents,
              departureTime: values.departureTime.trim(),
              status: values.status,
            });
          }
        }}
      />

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
