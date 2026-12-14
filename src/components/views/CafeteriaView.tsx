import { useMemo, useState } from 'react';
import { Coffee, Plus, RotateCcw, Search, Utensils } from 'lucide-react';
import { PageLayout } from '../../layouts/PageLayout';
import type { MealMenu, MealPeriod } from '../../types/school';
import { Card, CardGrid } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EmptyState } from '../EmptyState';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { StatCard } from '../StatCard';
import { TableRowActions } from '../TableActionButtons';

export interface CafeteriaViewProps {
  menus: MealMenu[];
  onAddMenu: (menu: MealMenu) => void;
  onUpdateMenu: (menu: MealMenu) => void;
  onDeleteMenu: (id: string, dish: string) => void;
}

type MealFormValues = {
  day: string;
  meal: MealPeriod;
  mainDish: string;
  sideItems: string;
  allergens: string;
};

const MENU_FIELDS: Array<FieldConfig<MealFormValues>> = [
  {
    key: 'day',
    label: 'Day of Week',
    type: 'select',
    options: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  },
  {
    key: 'meal',
    label: 'Meal Service',
    type: 'select',
    options: ['Breakfast', 'Lunch'],
  },
  {
    key: 'mainDish',
    label: 'Main Dish',
    type: 'text',
    placeholder: 'e.g. Maple Glazed Turkey & Rice',
  },
  {
    key: 'sideItems',
    label: 'Accompaniments',
    type: 'text',
    placeholder: 'e.g. Roasted carrots, seasonal fruit',
  },
  {
    key: 'allergens',
    label: 'Allergens',
    type: 'text',
    placeholder: 'e.g. None, or Gluten, Dairy',
  },
];

const EMPTY_FORM: MealFormValues = {
  day: 'Friday',
  meal: 'Lunch',
  mainDish: '',
  sideItems: '',
  allergens: 'None',
};

const MEAL_BADGE: Record<MealPeriod, string> = {
  Breakfast: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/30',
  Lunch: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30',
};

export function CafeteriaView({
  menus,
  onAddMenu,
  onUpdateMenu,
  onDeleteMenu,
}: CafeteriaViewProps) {
  const [search, setSearch] = useState<string>('');
  const [mealFilter, setMealFilter] = useState<'All' | MealPeriod>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingMenu, setEditingMenu] = useState<MealMenu | null>(null);
  const [deletingMenu, setDeletingMenu] = useState<MealMenu | null>(null);

  const counts = useMemo(
    () => ({
      total: menus.length,
      breakfast: menus.filter((m) => m.meal === 'Breakfast').length,
      lunch: menus.filter((m) => m.meal === 'Lunch').length,
    }),
    [menus]
  );

  const hasFilters = search.trim().length > 0 || mealFilter !== 'All';
  const resetFilters = (): void => {
    setSearch('');
    setMealFilter('All');
  };

  const filteredMenus = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menus.filter((item) => {
      const matchesMeal = mealFilter === 'All' || item.meal === mealFilter;
      const matchesSearch =
        q.length === 0 ||
        item.day.toLowerCase().includes(q) ||
        item.mainDish.toLowerCase().includes(q) ||
        item.allergens.toLowerCase().includes(q);
      return matchesMeal && matchesSearch;
    });
  }, [menus, search, mealFilter]);

  const initialValues: MealFormValues = editingMenu
    ? {
        day: editingMenu.day,
        meal: editingMenu.meal,
        mainDish: editingMenu.mainDish,
        sideItems: editingMenu.sideItems,
        allergens: editingMenu.allergens,
      }
    : EMPTY_FORM;

  return (
    <PageLayout>
      <PageHeader
        title="Cafeteria & Dining Menus"
        subtitle="Publish daily breakfast and lunch entrees, accompaniments, and dietary allergen disclosures"
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingMenu(null);
              setFormOpen(true);
            }}
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Add Menu</span>
          </button>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Weekly Menu Items"
          value={counts.total}
          icon={Utensils}
          tone="accent"
          active={mealFilter === 'All'}
          onClick={() => setMealFilter('All')}
        />
        <StatCard
          label="Breakfast Menus"
          value={counts.breakfast}
          icon={Coffee}
          tone="warning"
          active={mealFilter === 'Breakfast'}
          onClick={() => setMealFilter((prev) => (prev === 'Breakfast' ? 'All' : 'Breakfast'))}
        />
        <StatCard
          label="Lunch Menus"
          value={counts.lunch}
          icon={Utensils}
          tone="success"
          active={mealFilter === 'Lunch'}
          onClick={() => setMealFilter((prev) => (prev === 'Lunch' ? 'All' : 'Lunch'))}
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
              placeholder="Search day, main dish, or allergen..."
              aria-label="Search cafeteria menus"
              className="theme-input h-10 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-[14px]"
            />
          </div>

          <select
            value={mealFilter}
            onChange={(e) => setMealFilter(e.target.value as 'All' | MealPeriod)}
            aria-label="Filter menus by meal period"
            className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
          >
            {(['All', 'Breakfast', 'Lunch'] as const).map((meal) => (
              <option key={meal} value={meal}>
                {meal === 'All' ? 'All Meal Services' : meal}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            Showing {filteredMenus.length} of {menus.length} menu entries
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

      {filteredMenus.length === 0 ? (
        <EmptyState
          icon={Coffee}
          title="No meal menus found"
          message="Adjust the meal filter or add a new dining hall menu entry."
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
          {filteredMenus.map((menu) => (
            <Card
              key={menu.id}
              title={menu.mainDish}
              subtitle={menu.day}
              action={
                <span
                  className={`inline-flex shrink-0 items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${MEAL_BADGE[menu.meal]}`}
                >
                  {menu.meal}
                </span>
              }
              footer={
                <>
                  <span className="text-[12px] text-[var(--text-muted)] wrap-anywhere">
                    Allergens:{' '}
                    <span
                      className={
                        menu.allergens === 'None'
                          ? 'font-medium text-[var(--success)]'
                          : 'font-medium text-[var(--danger)]'
                      }
                    >
                      {menu.allergens}
                    </span>
                  </span>
                  <TableRowActions
                    compact
                    entityLabel={menu.mainDish}
                    onEdit={() => {
                      setEditingMenu(menu);
                      setFormOpen(true);
                    }}
                    onDelete={() => setDeletingMenu(menu)}
                  />
                </>
              }
            >
              <p className="m-0 text-[14px] text-[var(--text-muted)] wrap-anywhere">
                Sides: {menu.sideItems}
              </p>
            </Card>
          ))}
        </CardGrid>
      )}

      <EntityFormModal<MealFormValues>
        open={formOpen}
        title={editingMenu ? 'Edit Meal Menu' : 'Add Meal Menu'}
        subtitle="Daily dining schedule and dietary allergen labels"
        submitLabel={editingMenu ? 'Save Menu' : 'Add Menu'}
        fields={MENU_FIELDS}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingMenu(null);
        }}
        onSubmit={(values) => {
          if (editingMenu) {
            onUpdateMenu({
              ...editingMenu,
              day: values.day,
              meal: values.meal,
              mainDish: values.mainDish.trim(),
              sideItems: values.sideItems.trim(),
              allergens: values.allergens.trim(),
            });
          } else {
            onAddMenu({
              id: `mel-${Date.now()}`,
              day: values.day,
              meal: values.meal,
              mainDish: values.mainDish.trim(),
              sideItems: values.sideItems.trim(),
              allergens: values.allergens.trim(),
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingMenu !== null}
        entityType="Menu Item"
        itemLabel={
          deletingMenu
            ? `${deletingMenu.day} ${deletingMenu.meal} · ${deletingMenu.mainDish}`
            : ''
        }
        onClose={() => setDeletingMenu(null)}
        onConfirm={() => {
          if (deletingMenu) {
            onDeleteMenu(deletingMenu.id, deletingMenu.mainDish);
          }
        }}
      />
    </PageLayout>
  );
}
