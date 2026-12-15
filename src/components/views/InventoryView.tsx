import { useMemo, useState } from 'react';
import { Box, MapPin, Plus, RotateCcw, Search } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { PageLayout } from '../../layouts/PageLayout';
import type { InventoryCondition, InventoryItem } from '../../types/school';
import { Card, CardGrid } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EmptyState } from '../EmptyState';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { NeuralKpiGrid, StatCard } from '../StatCard';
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
  const { b, n, localizeValue } = useLanguage();
  const [search, setSearch] = useState<string>('');
  const [conditionFilter, setConditionFilter] = useState<'All' | InventoryCondition>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<InventoryItem | null>(null);

  const inventoryFields = useMemo<Array<FieldConfig<InventoryFormValues>>>(
    () => [
      {
        key: 'itemName',
        label: b('Asset / Equipment Name', 'সরঞ্জাম / সম্পদের নাম'),
        type: 'text',
        placeholder: b('e.g. Core i5 Computer Workstations', 'যেমন: তথ্যপ্রযুক্তি ল্যাব কম্পিউটার'),
      },
      {
        key: 'category',
        label: b('Category', 'শ্রেণি / খাত'),
        type: 'text',
        placeholder: b('e.g. Lab Equipment', 'যেমন: পরীক্ষাগার যন্ত্রপাতি'),
      },
      { key: 'quantity', label: b('Quantity', 'পরিমাণ'), type: 'number', min: 1, max: 1000 },
      {
        key: 'location',
        label: b('Campus Location', 'অবস্থান / কক্ষ'),
        type: 'text',
        placeholder: b('e.g. ICT Lab 2', 'যেমন: তথ্যপ্রযুক্তি ল্যাব ২'),
      },
      {
        key: 'condition',
        label: b('Condition', 'বর্তমান অবস্থা'),
        type: 'select',
        options: ['New', 'Good', 'Needs Repair'],
      },
    ],
    [b]
  );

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
        title={b('Campus Inventory & Assets', 'ক্যাম্পাস সম্পদ ও সরঞ্জাম')}
        subtitle={b(
          'Audit laboratory equipment, classroom technology quantities, storage rooms, and maintenance condition',
          'পরীক্ষাগারের যন্ত্রপাতি, শ্রেণিকক্ষের প্রযুক্তি সরঞ্জাম, সংরক্ষণ কক্ষ এবং মেরামত অবস্থা তদারকি করুন'
        )}
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingItem(null);
              setFormOpen(true);
            }}
            className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{b('Add Asset', 'নতুন সম্পদ যোগ')}</span>
          </button>
        }
      />

      <NeuralKpiGrid totalNeurons={3}>
        <StatCard
          neuronNumber={1}
          label={b('Asset Categories', 'সরঞ্জাম তালিকা সংখ্যা')}
          value={n(metrics.lines)}
          line1={b('Equipment ledger', 'সম্পদ খতিয়ান')}
          line2={b('Show all assets', 'সকল সম্পদ দেখুন')}
          icon={Box}
          tone="teal"
          active={conditionFilter === 'All'}
          onClick={() => setConditionFilter('All')}
        />
        <StatCard
          neuronNumber={2}
          label={b('Total Units', 'মোট সরঞ্জাম সংখ্যা')}
          value={n(metrics.totalUnits)}
          line1={b('Counted stock', 'মজুদকৃত সামগ্রী')}
          line2={b('Verified inventory', 'যাচাইকৃত মজুদ')}
          icon={Box}
          tone="violet"
        />
        <StatCard
          neuronNumber={3}
          label={b('Needs Repair', 'মেরামত প্রয়োজন')}
          value={n(metrics.needsRepair)}
          line1={b('Maintenance queue', 'রক্ষণাবেক্ষণ তালিকা')}
          line2={b('Filter repair items', 'মেরামতযোগ্য দেখুন')}
          icon={Box}
          tone="gold"
          active={conditionFilter === 'Needs Repair'}
          onClick={() =>
            setConditionFilter((prev) => (prev === 'Needs Repair' ? 'All' : 'Needs Repair'))
          }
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
              placeholder={b('Search equipment, category, or room...', 'সরঞ্জাম, খাত বা কক্ষ খুঁজুন...')}
              aria-label={b('Search inventory items', 'সম্পদ অনুসন্ধান')}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-base sm:text-[14px]"
            />
          </div>

          <select
            value={conditionFilter}
            onChange={(e) => setConditionFilter(e.target.value as 'All' | InventoryCondition)}
            aria-label={b('Filter inventory by condition', 'অবস্থা অনুযায়ী সম্পদ ছাঁকুন')}
            className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full sm:w-auto rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
          >
            {(['All', 'New', 'Good', 'Needs Repair'] as const).map((cond) => (
              <option key={cond} value={cond}>
                {cond === 'All' ? b('All Conditions', 'সকল অবস্থা') : localizeValue(cond)}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            {b(
              `Showing ${filteredItems.length} of ${items.length} asset lines`,
              `${n(items.length)}টি খাতের মধ্যে ${n(filteredItems.length)}টি প্রদর্শিত`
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

      {filteredItems.length === 0 ? (
        <EmptyState
          icon={Box}
          title={b('No inventory assets found', 'কোনো সম্পদ পাওয়া যায়নি')}
          message={b(
            'Adjust the condition filter or register a new campus asset.',
            'ছাঁকনি পরিবর্তন করুন অথবা নতুন ক্যাম্পাস সম্পদ নিবন্ধন করুন।'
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
          {filteredItems.map((item) => (
            <Card
              key={item.id}
              title={localizeValue(item.itemName)}
              subtitle={localizeValue(item.category)}
              action={
                <span
                  className={`inline-flex shrink-0 items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${CONDITION_BADGE[item.condition]}`}
                >
                  {localizeValue(item.condition)}
                </span>
              }
              footer={
                <>
                  <div className="flex items-center gap-3 text-[12px] text-[var(--text-muted)] tabular-nums">
                    <span className="font-mono font-semibold text-[var(--accent-text)]">
                      {n(item.quantity)} {b('pcs', 'টি')}
                    </span>
                    <span className="inline-flex items-center gap-1 wrap-anywhere">
                      <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{localizeValue(item.location)}</span>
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
                  {b('Stored at', 'সংরক্ষিত স্থান:')} {localizeValue(item.location)}
                </p>
              </div>
            </Card>
          ))}
        </CardGrid>
      )}

      <EntityFormModal<InventoryFormValues>
        open={formOpen}
        title={editingItem ? b('Edit Asset Record', 'সম্পদের তথ্য সম্পাদনা') : b('Register Campus Asset', 'নতুন সম্পদ নিবন্ধন')}
        subtitle={b(
          'Track equipment quantities, locations, and service condition',
          'সরঞ্জামের সংখ্যা, অবস্থান ও কার্যকারিতার বিবরণ'
        )}
        submitLabel={editingItem ? b('Save Asset', 'সংরক্ষণ করুন') : b('Add Asset', 'সম্পদ যোগ করুন')}
        fields={inventoryFields}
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
        entityType={b('Asset', 'সম্পদ')}
        itemLabel={
          deletingItem
            ? `${localizeValue(deletingItem.itemName)} (${localizeValue(deletingItem.location)})`
            : ''
        }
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
