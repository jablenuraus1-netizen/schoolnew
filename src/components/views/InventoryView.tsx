import { useMemo, useState } from 'react';
import { Box, MapPin, Plus, RotateCcw, Search } from 'lucide-react';
import { PageLayout } from '../../layouts/PageLayout';
import type { InventoryCondition, InventoryItem } from '../../types/school';
import { Card, CardGrid } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EmptyState } from '../EmptyState';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { StatCard } from '../StatCard';
import { TableRowActions } from '../TableActionButtons';

export interface InventoryViewProps {
  items: InventoryItem[];
  onAddItem: (item: InventoryItem) => void;
  onUpdateItem: (item: InventoryItem) => void;
  onDeleteItem: (id: string, itemName: string) => void;
}

type InventoryFormValues = {
  itemName: string;
  category: string;
  quantity: number;
  location: string;
  condition: InventoryCondition;
};

const INVENTORY_FIELDS: Array<FieldConfig<InventoryFormValues>> = [
  { key: 'itemName', label: 'Asset / Equipment Name', type: 'text', placeholder: 'e.g. 3D Resin Printer' },
  { key: 'category', label: 'Category', type: 'text', placeholder: 'e.g. Lab Equipment' },
  { key: 'quantity', label: 'Quantity', type: 'number', min: 1, max: 1000 },
  { key: 'location', label: 'Campus Location', type: 'text', placeholder: 'e.g. Lab S-112' },
  {
    key: 'condition',
    label: 'Condition',
    type: 'select',
    options: ['New', 'Good', 'Needs Repair'],
  },
];

const EMPTY_FORM: InventoryFormValues = {
  itemName: '',
  category: 'Technology',
  quantity: 1,
  location: '',
  condition: 'New',
};

const CONDITION_BADGE: Record<InventoryCondition, string> = {
  New: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 ring-1 ring-blue-500/30',
  Good: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  'Needs Repair': 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-500/30',
};

export function InventoryView({
  items,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
}: InventoryViewProps) {
  const [search, setSearch] = useState<string>('');
  const [conditionFilter, setConditionFilter] = useState<'All' | InventoryCondition>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<InventoryItem | null>(null);

  const metrics = useMemo(() => {
    const totalUnits = items.reduce((sum, i) => sum + i.quantity, 0);
    const needsRepair = items.filter((i) => i.condition === 'Needs Repair').length;
    return { lines: items.length, totalUnits, needsRepair };
  }, [items]);

  const hasFilters = search.trim().length > 0 || conditionFilter !== 'All';
  const resetFilters = (): void => {
    setSearch('');
    setConditionFilter('All');
  };

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchesCondition =
        conditionFilter === 'All' || item.condition === conditionFilter;
      const matchesSearch =
        q.length === 0 ||
        item.itemName.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q);
      return matchesCondition && matchesSearch;
    });
  }, [items, search, conditionFilter]);

  const initialValues: InventoryFormValues = editingItem
    ? {
        itemName: editingItem.itemName,
        category: editingItem.category,
        quantity: editingItem.quantity,
        location: editingItem.location,
        condition: editingItem.condition,
      }
    : EMPTY_FORM;

  return (
    <PageLayout>
      <PageHeader
        title="Campus Inventory & Assets"
        subtitle="Audit laboratory equipment, classroom technology quantities, storage rooms, and maintenance condition"
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingItem(null);
              setFormOpen(true);
            }}
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Add Asset</span>
          </button>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Asset Categories"
          value={metrics.lines}
          icon={Box}
          tone="accent"
          active={conditionFilter === 'All'}
          onClick={() => setConditionFilter('All')}
        />
        <StatCard label="Total Units" value={metrics.totalUnits} icon={Box} tone="success" />
        <StatCard
          label="Needs Repair"
          value={metrics.needsRepair}
          icon={Box}
          tone="danger"
          active={conditionFilter === 'Needs Repair'}
          onClick={() =>
            setConditionFilter((prev) => (prev === 'Needs Repair' ? 'All' : 'Needs Repair'))
          }
        />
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
              placeholder="Search equipment, category, or room..."
              aria-label="Search inventory items"
              className="theme-input h-10 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-[14px]"
            />
          </div>

          <select
            value={conditionFilter}
            onChange={(e) => setConditionFilter(e.target.value as 'All' | InventoryCondition)}
            aria-label="Filter inventory by condition"
            className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
          >
            {(['All', 'New', 'Good', 'Needs Repair'] as const).map((cond) => (
              <option key={cond} value={cond}>
                {cond === 'All' ? 'All Conditions' : cond}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            Showing {filteredItems.length} of {items.length} asset lines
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

      {filteredItems.length === 0 ? (
        <EmptyState
          icon={Box}
          title="No inventory assets found"
          message="Adjust the condition filter or register a new campus asset."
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
          {filteredItems.map((item) => (
            <Card
              key={item.id}
              title={item.itemName}
              subtitle={item.category}
              action={
                <span
                  className={`inline-flex shrink-0 items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${CONDITION_BADGE[item.condition]}`}
                >
                  {item.condition}
                </span>
              }
              footer={
                <>
                  <div className="flex items-center gap-3 text-[12px] text-[var(--text-muted)] tabular-nums">
                    <span className="font-mono font-semibold text-[var(--accent-text)]">
                      {item.quantity}x
                    </span>
                    <span className="inline-flex items-center gap-1 wrap-anywhere">
                      <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{item.location}</span>
                    </span>
                  </div>
                  <TableRowActions
                    compact
                    entityLabel={item.itemName}
                    onEdit={() => {
                      setEditingItem(item);
                      setFormOpen(true);
                    }}
                    onDelete={() => setDeletingItem(item)}
                  />
                </>
              }
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] text-[var(--accent-text)]">
                  <Box className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="m-0 text-[12px] text-[var(--text-muted)] wrap-anywhere">
                  Stored at {item.location}
                </p>
              </div>
            </Card>
          ))}
        </CardGrid>
      )}

      <EntityFormModal<InventoryFormValues>
        open={formOpen}
        title={editingItem ? 'Edit Asset Record' : 'Register Campus Asset'}
        subtitle="Track equipment quantities, locations, and service condition"
        submitLabel={editingItem ? 'Save Asset' : 'Add Asset'}
        fields={INVENTORY_FIELDS}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingItem(null);
        }}
        onSubmit={(values) => {
          if (editingItem) {
            onUpdateItem({
              ...editingItem,
              itemName: values.itemName.trim(),
              category: values.category.trim(),
              quantity: values.quantity,
              location: values.location.trim(),
              condition: values.condition,
            });
          } else {
            onAddItem({
              id: `invt-${Date.now()}`,
              itemName: values.itemName.trim(),
              category: values.category.trim(),
              quantity: values.quantity,
              location: values.location.trim(),
              condition: values.condition,
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingItem !== null}
        entityType="Asset"
        itemLabel={deletingItem ? `${deletingItem.itemName} (${deletingItem.location})` : ''}
        onClose={() => setDeletingItem(null)}
        onConfirm={() => {
          if (deletingItem) {
            onDeleteItem(deletingItem.id, deletingItem.itemName);
          }
        }}
      />
    </PageLayout>
  );
}
