import { useMemo, useState } from 'react';
import { Coffee, Plus, RotateCcw, Search, Utensils } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { PageLayout } from '../../layouts/PageLayout';
import type { MealMenu, MealPeriod } from '../../types/school';
import { Card, CardGrid } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EmptyState } from '../EmptyState';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { NeuralKpiGrid, StatCard } from '../StatCard';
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

const EMPTY_FORM: MealFormValues = {
  day: 'Sunday',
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
  const { b, n, localizeValue } = useLanguage();
  const [search, setSearch] = useState<string>('');
  const [mealFilter, setMealFilter] = useState<'All' | MealPeriod>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingMenu, setEditingMenu] = useState<MealMenu | null>(null);
  const [deletingMenu, setDeletingMenu] = useState<MealMenu | null>(null);

  const menuFields = useMemo<Array<FieldConfig<MealFormValues>>>(
    () => [
      {
        key: 'day',
        label: b('Day of Week', 'সপ্তাহের বার'),
        type: 'select',
        options: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Saturday'],
      },
      {
        key: 'meal',
        label: b('Meal Service', 'খাবারের সময়'),
        type: 'select',
        options: ['Breakfast', 'Lunch'],
      },
      {
        key: 'mainDish',
        label: b('Main Dish', 'প্রধান খাবার'),
        type: 'text',
        placeholder: b('e.g. Steamed Rice & Rui Fish Curry', 'যেমন: সাদা ভাত ও রুই মাছের ঝোল'),
      },
      {
        key: 'sideItems',
        label: b('Accompaniments', 'সহযোগী পদ'),
        type: 'text',
        placeholder: b('e.g. Dal, Salad, Yogurt', 'যেমন: ডাল, সালাদ, দই'),
      },
      {
        key: 'allergens',
        label: b('Allergens', 'অ্যালার্জি সতর্কতা'),
        type: 'text',
        placeholder: b('e.g. None, or Eggs, Dairy', 'যেমন: নেই, অথবা ডিম, দুগ্ধজাত'),
      },
    ],
    [b]
  );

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
        title={b('Cafeteria & Dining Menus', 'ক্যাফেটেরিয়া ও খাদ্যতালিকা')}
        subtitle={b(
          'Publish daily breakfast and lunch entrees, accompaniments, and dietary allergen disclosures',
          'দৈনিক সকালের নাশতা, দুপুরের খাবার, সহযোগী পদ এবং খাদ্য অ্যালার্জি তথ্য প্রকাশ করুন'
        )}
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingMenu(null);
              setFormOpen(true);
            }}
            className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{b('Add Menu', 'নতুন পদ যোগ')}</span>
          </button>
        }
      />

      <NeuralKpiGrid totalNeurons={3}>
        <StatCard
          neuronNumber={1}
          label={b('Weekly Menu Items', 'সাপ্তাহিক খাদ্যতালিকা')}
          value={n(counts.total)}
          line1={b('Active meal plans', 'সক্রিয় খাদ্য তালিকা')}
          line2={b('Show all menus', 'সকল খাবার দেখুন')}
          icon={Utensils}
          tone="teal"
          active={mealFilter === 'All'}
          onClick={() => setMealFilter('All')}
        />
        <StatCard
          neuronNumber={2}
          label={b('Breakfast Menus', 'সকালের নাশতা')}
          value={n(counts.breakfast)}
          line1={b('Morning service', 'সকালের পরিবেশনা')}
          line2={b('Filter breakfast', 'সকালের নাশতা দেখুন')}
          icon={Coffee}
          tone="gold"
          active={mealFilter === 'Breakfast'}
          onClick={() => setMealFilter((prev) => (prev === 'Breakfast' ? 'All' : 'Breakfast'))}
        />
        <StatCard
          neuronNumber={3}
          label={b('Lunch Menus', 'দুপুরের খাবার')}
          value={n(counts.lunch)}
          line1={b('Midday service', 'মধ্যাহ্নভোজ পরিবেশনা')}
          line2={b('Filter lunch', 'দুপুরের খাবার দেখুন')}
          icon={Utensils}
          tone="violet"
          active={mealFilter === 'Lunch'}
          onClick={() => setMealFilter((prev) => (prev === 'Lunch' ? 'All' : 'Lunch'))}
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
              placeholder={b('Search day, main dish, or allergen...', 'বার, খাবার বা অ্যালার্জি তথ্য খুঁজুন...')}
              aria-label={b('Search cafeteria menus', 'খাদ্যতালিকা অনুসন্ধান')}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-base sm:text-[14px]"
            />
          </div>

          <select
            value={mealFilter}
            onChange={(e) => setMealFilter(e.target.value as 'All' | MealPeriod)}
            aria-label={b('Filter menus by meal period', 'খাবারের সময় অনুযায়ী ছাঁকুন')}
            className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full sm:w-auto rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
          >
            {(['All', 'Breakfast', 'Lunch'] as const).map((meal) => (
              <option key={meal} value={meal}>
                {meal === 'All' ? b('All Meal Services', 'সকল বেলা') : localizeValue(meal)}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            {b(
              `Showing ${filteredMenus.length} of ${menus.length} menu entries`,
              `${n(menus.length)}টি পদের মধ্যে ${n(filteredMenus.length)}টি প্রদর্শিত`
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

      {filteredMenus.length === 0 ? (
        <EmptyState
          icon={Coffee}
          title={b('No meal menus found', 'কোনো খাদ্যতালিকা পাওয়া যায়নি')}
          message={b(
            'Adjust the meal filter or add a new dining hall menu entry.',
            'ছাঁকনি পরিবর্তন করুন অথবা নতুন খাবারের তালিকা যোগ করুন।'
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
          {filteredMenus.map((menu) => (
            <Card
              key={menu.id}
              title={localizeValue(menu.mainDish)}
              subtitle={localizeValue(menu.day)}
              action={
                <span
                  className={`inline-flex shrink-0 items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${MEAL_BADGE[menu.meal]}`}
                >
                  {localizeValue(menu.meal)}
                </span>
              }
              footer={
                <>
                  <span className="text-[12px] text-[var(--text-muted)] wrap-anywhere">
                    {b('Allergens:', 'অ্যালার্জি:')}{' '}
                    <span
                      className={
                        menu.allergens === 'None'
                          ? 'font-medium text-[var(--success)]'
                          : 'font-medium text-[var(--danger)]'
                      }
                    >
                      {menu.allergens === 'None' ? b('None', 'নেই') : localizeValue(menu.allergens)}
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
                {b('Sides:', 'সহযোগী পদ:')} {localizeValue(menu.sideItems)}
              </p>
            </Card>
          ))}
        </CardGrid>
      )}

      <EntityFormModal<MealFormValues>
        open={formOpen}
        title={editingMenu ? b('Edit Meal Menu', 'খাদ্যতালিকা সম্পাদনা') : b('Add Meal Menu', 'নতুন খাদ্যতালিকা যোগ')}
        subtitle={b(
          'Daily dining schedule and dietary allergen labels',
          'দৈনিক খাবারের সময়সূচি ও অ্যালার্জি সংক্রান্ত তথ্য'
        )}
        submitLabel={editingMenu ? b('Save Menu', 'সংরক্ষণ করুন') : b('Add Menu', 'যোগ করুন')}
        fields={menuFields}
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
        entityType={b('Menu Item', 'খাদ্যতালিকা')}
        itemLabel={
          deletingMenu
            ? `${localizeValue(deletingMenu.day)} ${localizeValue(deletingMenu.meal)} · ${localizeValue(deletingMenu.mainDish)}`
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
