import { useMemo, useState } from 'react';
import { Coffee, Edit2, Plus, Search, Trash2 } from 'lucide-react';
import type { MealMenu, MealPeriod } from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';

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
  Breakfast: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-600/25 dark:ring-amber-500/30',
  Lunch: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-600/25 dark:ring-emerald-500/30',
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
              placeholder="Search day, main dish, or allergen..."
              aria-label="Search cafeteria menus"
              className="h-11 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] pl-10 pr-4 text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-text-subtle)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filter menus by meal period"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-1"
            >
              {(['All', 'Breakfast', 'Lunch'] as const).map((meal) => {
                const active = mealFilter === meal;
                return (
                  <button
                    key={meal}
                    type="button"
                    onClick={() => setMealFilter(meal)}
                    aria-pressed={active}
                    className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] motion-reduce:transition-none ${
                      active
                        ? 'theme-segment-active'
                        : 'text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-text)]'
                    }`}
                  >
                    {meal}
                  </button>
                );
              })}
            </div>

            <NeuronButton
              variant="cyan"
              size="sm"
              onClick={() => {
                setEditingMenu(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add Menu</span>
            </NeuronButton>
          </div>
        </div>
      </section>

      {filteredMenus.length === 0 ? (
        <div className="animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 rounded-2xl theme-glass-panel p-10 text-center">
          <p className="font-display text-base font-semibold text-[var(--theme-text)]">No meal menus found</p>
          <p className="mt-1 text-xs text-[var(--theme-text-subtle)]">
            Adjust the meal filter or add a new dining hall menu entry.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredMenus.map((menu, index) => (
            <article
              key={menu.id}
              style={{ animationDelay: `${index * 30}ms` }}
              className="flex h-full flex-col justify-between rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[rgba(var(--theme-primary-rgb),0.55)] hover:shadow-[0_10px_28px_-8px_rgba(var(--theme-primary-rgb),0.22)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <div className="min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-400/30">
                      <Coffee className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <span className="truncate font-display text-sm font-semibold text-[var(--theme-text)]">
                      {menu.day}
                    </span>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${MEAL_BADGE[menu.meal]}`}
                  >
                    {menu.meal}
                  </span>
                </div>

                <h3 className="mt-3 line-clamp-2 font-display text-base font-semibold text-[var(--theme-text)]">
                  {menu.mainDish}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--theme-text-muted)]">
                  Sides: {menu.sideItems}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--theme-border)] pt-3 text-xs">
                <span className="min-w-0 truncate text-[var(--theme-text-subtle)]">
                  Allergens:{' '}
                  <span className={menu.allergens === 'None' ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}>
                    {menu.allergens}
                  </span>
                </span>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingMenu(menu);
                      setFormOpen(true);
                    }}
                    aria-label={`Edit ${menu.mainDish}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--theme-text-subtle)] hover:bg-[var(--theme-surface-hover)] hover:text-[var(--theme-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)]"
                  >
                    <Edit2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingMenu(menu)}
                    aria-label={`Delete ${menu.mainDish}`}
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
    </div>
  );
}
