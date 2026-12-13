import { useMemo, useState } from 'react';
import { Box, Edit2, MapPin, Plus, Search, Trash2 } from 'lucide-react';
import type { InventoryCondition, InventoryItem } from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';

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
  New: 'bg-[rgba(var(--theme-primary-rgb),0.14)] text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)]',
  Good: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-600/25 dark:ring-emerald-500/30',
  'Needs Repair': 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-600/25 dark:ring-rose-500/30',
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
              placeholder="Search equipment, category, or room..."
              aria-label="Search inventory items"
              className="h-11 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] pl-10 pr-4 text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-text-subtle)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filter inventory by condition"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-1"
            >
              {(['All', 'New', 'Good', 'Needs Repair'] as const).map((cond) => {
                const active = conditionFilter === cond;
                return (
                  <button
                    key={cond}
                    type="button"
                    onClick={() => setConditionFilter(cond)}
                    aria-pressed={active}
                    className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none ${
                      active
                        ? 'theme-segment-active'
                        : 'text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]'
                    }`}
                  >
                    {cond}
                  </button>
                );
              })}
            </div>

            <NeuronButton
              variant="cyan"
              size="sm"
              onClick={() => {
                setEditingItem(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add Asset</span>
            </NeuronButton>
          </div>
        </div>
      </section>

      {filteredItems.length === 0 ? (
        <div className="animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 rounded-2xl theme-glass-panel p-10 text-center">
          <p className="font-display text-base font-semibold text-[var(--theme-text)]">No inventory assets found</p>
          <p className="mt-1 text-xs text-[var(--theme-text-subtle)]">
            Adjust the condition filter or register a new campus asset.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredItems.map((item, index) => (
            <article
              key={item.id}
              style={{ animationDelay: `${index * 30}ms` }}
              className="flex h-full flex-col justify-between rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[rgba(var(--theme-primary-rgb),0.55)] hover:shadow-[0_10px_28px_-8px_rgba(var(--theme-primary-rgb),0.22)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <div className="min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[rgba(var(--theme-primary-rgb),0.14)] text-[var(--theme-primary-text)] ring-1 ring-[rgba(var(--theme-primary-rgb),0.32)]">
                    <Box className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center rounded-md px-2.5 py-0.5 text-xs font-medium ${CONDITION_BADGE[item.condition]}`}
                  >
                    {item.condition}
                  </span>
                </div>

                <h3 className="mt-3 line-clamp-2 font-display text-base font-semibold text-[var(--theme-text)]">
                  {item.itemName}
                </h3>
                <p className="mt-1 truncate text-xs text-[var(--theme-text-subtle)]">{item.category}</p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--theme-border)] pt-3.5 text-xs">
                <div className="flex min-w-0 items-center gap-2.5 text-[var(--theme-text-muted)] tabular-nums">
                  <span className="shrink-0 font-mono font-semibold text-[var(--theme-primary-text)]">
                    {item.quantity}x
                  </span>
                  <span className="inline-flex min-w-0 items-center gap-1 text-[var(--theme-text-subtle)]">
                    <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.location}</span>
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingItem(item);
                      setFormOpen(true);
                    }}
                    aria-label={`Edit ${item.itemName}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)]"
                  >
                    <Edit2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingItem(item)}
                    aria-label={`Delete ${item.itemName}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--theme-text-subtle)] hover:bg-rose-500/15 hover:text-rose-700 dark:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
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
    </div>
  );
}
