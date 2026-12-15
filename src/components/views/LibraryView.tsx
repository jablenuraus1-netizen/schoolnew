import { useMemo, useState } from 'react';
import { Library, Plus, RotateCcw, Search } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { PageLayout } from '../../layouts/PageLayout';
import type { Book, BookAvailability } from '../../types/school';
import { Card, CardGrid } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EmptyState } from '../EmptyState';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { NeuralKpiGrid, StatCard } from '../StatCard';
import { TableRowActions } from '../TableActionButtons';

export interface LibraryViewProps {
  books: Book[];
  onAddBook: (book: Book) => void;
  onUpdateBook: (book: Book) => void;
  onDeleteBook: (id: string, title: string) => void;
}

type BookFormValues = {
  title: string;
  author: string;
  isbn: string;
  category: string;
  status: BookAvailability;
};

const EMPTY_FORM: BookFormValues = {
  title: '',
  author: '',
  isbn: '',
  category: '',
  status: 'Available',
};

const STATUS_BADGE: Record<BookAvailability, string> = {
  Available: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  'Checked Out': 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/30',
  Reserved: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 ring-1 ring-blue-500/30',
};

export function LibraryView({
  books,
  onAddBook,
  onUpdateBook,
  onDeleteBook,
}: LibraryViewProps) {
  const { b, n, localizeValue } = useLanguage();
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'All' | BookAvailability>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [deletingBook, setDeletingBook] = useState<Book | null>(null);

  const bookFields = useMemo<Array<FieldConfig<BookFormValues>>>(
    () => [
      {
        key: 'title',
        label: b('Book Title', 'বইয়ের নাম'),
        type: 'text',
        placeholder: b('e.g. Higher Mathematics XI-XII', 'যেমন: উচ্চতর গণিত একাদশ–দ্বাদশ'),
      },
      {
        key: 'author',
        label: b('Author / Publisher', 'লেখক / প্রকাশক'),
        type: 'text',
        placeholder: b('e.g. NCTB Curriculum Board', 'যেমন: জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড'),
      },
      { key: 'isbn', label: b('ISBN', 'আইএসবিএন নম্বর'), type: 'text', placeholder: '978-984-33-0012-1' },
      {
        key: 'category',
        label: b('Subject Shelf', 'বিষয়ভিত্তিক তাক'),
        type: 'text',
        placeholder: b('e.g. Mathematics', 'যেমন: গণিত'),
      },
      {
        key: 'status',
        label: b('Availability', 'প্রাপ্যতা'),
        type: 'select',
        options: ['Available', 'Checked Out', 'Reserved'],
      },
    ],
    [b]
  );

  const counts = useMemo(() => {
    const available = books.filter((bk) => bk.status === 'Available').length;
    const checkedOut = books.filter((bk) => bk.status === 'Checked Out').length;
    return { total: books.length, available, checkedOut };
  }, [books]);

  const hasFilters = search.trim().length > 0 || statusFilter !== 'All';
  const resetFilters = (): void => {
    setSearch('');
    setStatusFilter('All');
  };

  const filteredBooks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return books.filter((book) => {
      const matchesStatus = statusFilter === 'All' || book.status === statusFilter;
      const matchesSearch =
        q.length === 0 ||
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.isbn.toLowerCase().includes(q) ||
        book.category.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [books, search, statusFilter]);

  const initialValues: BookFormValues = editingBook
    ? {
        title: editingBook.title,
        author: editingBook.author,
        isbn: editingBook.isbn,
        category: editingBook.category,
        status: editingBook.status,
      }
    : EMPTY_FORM;

  return (
    <PageLayout>
      <PageHeader
        title={b('Library Circulation Catalog', 'গ্রন্থাগার ও বই ব্যবস্থাপনা')}
        subtitle={b(
          'Manage ISBN volumes, shelf categories, and lending status across campus reading rooms',
          'আইএসবিএন বইয়ের তালিকা, বিষয়ভিত্তিক তাক এবং পাঠকক্ষে বই লেনদেনের অবস্থা পরিচালনা করুন'
        )}
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingBook(null);
              setFormOpen(true);
            }}
            className="inline-flex min-h-[48px] sm:h-10 sm:min-h-0 shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{b('Add Book', 'নতুন বই যোগ')}</span>
          </button>
        }
      />

      <NeuralKpiGrid totalNeurons={3}>
        <StatCard
          neuronNumber={1}
          label={b('Catalog Volumes', 'মোট সংগৃহীত বই')}
          value={n(counts.total)}
          line1={b('Total holdings', 'গ্রন্থাগারের মোট সংগ্রহ')}
          line2={b('Show all catalog', 'সকল বই দেখুন')}
          icon={Library}
          tone="teal"
          active={statusFilter === 'All'}
          onClick={() => setStatusFilter('All')}
        />
        <StatCard
          neuronNumber={2}
          label={b('Available on Shelf', 'তাকে উপলব্ধ বই')}
          value={n(counts.available)}
          line1={b('Ready for loan', 'ধার নেওয়ার জন্য প্রস্তুত')}
          line2={b('Filter available', 'উপলব্ধ বই দেখুন')}
          icon={Library}
          tone="violet"
          active={statusFilter === 'Available'}
          onClick={() => setStatusFilter((prev) => (prev === 'Available' ? 'All' : 'Available'))}
        />
        <StatCard
          neuronNumber={3}
          label={b('Checked Out', 'ধারকৃত বই')}
          value={n(counts.checkedOut)}
          line1={b('Active circulation', 'চলমান বই লেনদেন')}
          line2={b('Filter checked out', 'ধারকৃত বই দেখুন')}
          icon={Library}
          tone="gold"
          active={statusFilter === 'Checked Out'}
          onClick={() => setStatusFilter((prev) => (prev === 'Checked Out' ? 'All' : 'Checked Out'))}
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
              placeholder={b('Search title, author, ISBN, or category...', 'বইয়ের নাম, লেখক, আইএসবিএন বা বিষয় খুঁজুন...')}
              aria-label={b('Search library books', 'গ্রন্থাগারের বই অনুসন্ধান')}
              className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-base sm:text-[14px]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | BookAvailability)}
            aria-label={b('Filter library books by availability', 'প্রাপ্যতা অনুযায়ী বই ছাঁকুন')}
            className="theme-input min-h-[48px] sm:h-10 sm:min-h-0 w-full sm:w-auto rounded-[var(--radius-sm)] px-3 text-base sm:text-[14px]"
          >
            {(['All', 'Available', 'Checked Out', 'Reserved'] as const).map((status) => (
              <option key={status} value={status}>
                {status === 'All' ? b('All Availability', 'সকল অবস্থা') : localizeValue(status)}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>
            {b(
              `Showing ${filteredBooks.length} of ${books.length} volumes`,
              `${n(books.length)}টি বইয়ের মধ্যে ${n(filteredBooks.length)}টি প্রদর্শিত`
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

      {filteredBooks.length === 0 ? (
        <EmptyState
          icon={Library}
          title={b('No catalog volumes found', 'কোনো বই পাওয়া যায়নি')}
          message={b(
            'Adjust your availability filter or add a new book to the collection.',
            'ছাঁকনি পরিবর্তন করুন অথবা গ্রন্থাগারে নতুন বই যোগ করুন।'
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
          {filteredBooks.map((book) => (
            <Card
              key={book.id}
              title={localizeValue(book.title)}
              subtitle={localizeValue(book.author)}
              action={
                <span
                  className={`inline-flex shrink-0 items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[book.status]}`}
                >
                  {localizeValue(book.status)}
                </span>
              }
              footer={
                <>
                  <span className="text-[12px] text-[var(--text-muted)] wrap-anywhere">
                    {localizeValue(book.category)}
                  </span>
                  <TableRowActions
                    compact
                    entityLabel={book.title}
                    onEdit={() => {
                      setEditingBook(book);
                      setFormOpen(true);
                    }}
                    onDelete={() => setDeletingBook(book)}
                  />
                </>
              }
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] text-[var(--accent-text)]">
                  <Library className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="m-0 font-mono text-[12px] text-[var(--text-muted)] tabular-nums wrap-anywhere">
                  {b('ISBN', 'আইএসবিএন')} {n(book.isbn)}
                </p>
              </div>
            </Card>
          ))}
        </CardGrid>
      )}

      <EntityFormModal<BookFormValues>
        open={formOpen}
        title={editingBook ? b('Edit Library Volume', 'বইয়ের তথ্য সম্পাদনা') : b('Catalog New Book', 'নতুন বই তালিকাভুক্তি')}
        subtitle={b('Update ISBN metadata and circulation status', 'আইএসবিএন তথ্য ও লেনদেন অবস্থা হালনাগাদ করুন')}
        submitLabel={editingBook ? b('Save Volume', 'সংরক্ষণ করুন') : b('Add Book', 'বই যোগ করুন')}
        fields={bookFields}
        initialValues={initialValues}
        onClose={() => {
          setFormOpen(false);
          setEditingBook(null);
        }}
        onSubmit={(values) => {
          if (editingBook) {
            onUpdateBook({
              ...editingBook,
              title: values.title.trim(),
              author: values.author.trim(),
              isbn: values.isbn.trim(),
              category: values.category.trim(),
              status: values.status,
            });
          } else {
            onAddBook({
              id: `bk-${Date.now()}`,
              title: values.title.trim(),
              author: values.author.trim(),
              isbn: values.isbn.trim(),
              category: values.category.trim(),
              status: values.status,
            });
          }
        }}
      />

      <DeleteConfirmModal
        open={deletingBook !== null}
        entityType={b('Book', 'বই')}
        itemLabel={
          deletingBook ? `${localizeValue(deletingBook.title)} (${n(deletingBook.isbn)})` : ''
        }
        onClose={() => setDeletingBook(null)}
        onConfirm={() => {
          if (deletingBook) {
            onDeleteBook(deletingBook.id, deletingBook.title);
          }
        }}
      />
    </PageLayout>
  );
}
