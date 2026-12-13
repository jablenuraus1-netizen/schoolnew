import { useMemo, useState } from 'react';
import { Library, Plus, Search } from 'lucide-react';
import type { Book, BookAvailability } from '../../types/school';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { NeuronButton } from '../NeuronButton';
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

const BOOK_FIELDS: Array<FieldConfig<BookFormValues>> = [
  { key: 'title', label: 'Book Title', type: 'text', placeholder: 'e.g. Calculus of Variations' },
  { key: 'author', label: 'Author', type: 'text', placeholder: 'e.g. I. M. Gelfand' },
  { key: 'isbn', label: 'ISBN', type: 'text', placeholder: '978-0-486-41448-5' },
  { key: 'category', label: 'Subject Shelf', type: 'text', placeholder: 'e.g. Mathematics' },
  {
    key: 'status',
    label: 'Availability',
    type: 'select',
    options: ['Available', 'Checked Out', 'Reserved'],
  },
];

const EMPTY_FORM: BookFormValues = {
  title: '',
  author: '',
  isbn: '',
  category: '',
  status: 'Available',
};

const STATUS_BADGE: Record<BookAvailability, string> = {
  Available: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-600/25 dark:ring-emerald-500/30',
  'Checked Out': 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-600/25 dark:ring-amber-500/30',
  Reserved: 'bg-[rgba(var(--theme-secondary-rgb),0.14)] text-[var(--theme-secondary-text)] ring-1 ring-[rgba(var(--theme-secondary-rgb),0.32)]',
};

export function LibraryView({
  books,
  onAddBook,
  onUpdateBook,
  onDeleteBook,
}: LibraryViewProps) {
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'All' | BookAvailability>('All');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [deletingBook, setDeletingBook] = useState<Book | null>(null);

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
              placeholder="Search title, author, ISBN, or category..."
              aria-label="Search library books"
              className="h-11 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] pl-10 pr-4 text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-text-subtle)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--theme-primary-rgb),0.25)]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | BookAvailability)}
              aria-label="Filter library books by availability"
              className="theme-input h-10 min-w-[175px] rounded-xl px-3 text-xs font-medium"
            >
              {(['All', 'Available', 'Checked Out', 'Reserved'] as const).map((status) => (
                <option key={status} value={status}>
                  {status === 'All' ? 'All Availability' : status}
                </option>
              ))}
            </select>

            <NeuronButton
              variant="cyan"
              size="sm"
              onClick={() => {
                setEditingBook(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add Book</span>
            </NeuronButton>
          </div>
        </div>
      </section>

      {filteredBooks.length === 0 ? (
        <div className="animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 rounded-2xl theme-glass-panel p-10 text-center">
          <p className="font-display text-base font-semibold text-[var(--theme-text)]">No catalog volumes found</p>
          <p className="mt-1 text-xs text-[var(--theme-text-subtle)]">
            Adjust your availability filter or add a new book to the collection.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredBooks.map((book, index) => (
            <article
              key={book.id}
              style={{ animationDelay: `${index * 30}ms` }}
              className="flex h-full flex-col justify-between rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-5 transition-colors hover:border-[rgba(var(--theme-primary-rgb),0.45)] animate-fade-in-up opacity-0 motion-reduce:animate-none motion-reduce:opacity-100 motion-reduce:transition-none"
            >
              <div className="min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[rgba(var(--theme-secondary-rgb),0.14)] text-[var(--theme-secondary-text)] ring-1 ring-[rgba(var(--theme-secondary-rgb),0.32)]">
                    <Library className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[book.status]}`}
                  >
                    {book.status}
                  </span>
                </div>

                <h3 className="mt-3 line-clamp-2 font-display text-base font-semibold text-[var(--theme-text)]">
                  {book.title}
                </h3>
                <p className="mt-1 truncate text-xs text-[var(--theme-text-muted)]">{book.author}</p>
                <p className="mt-2 truncate font-mono text-xs text-[var(--theme-text-subtle)] tabular-nums">
                  ISBN {book.isbn}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between gap-2 border-t border-[var(--theme-border)] pt-3.5 text-xs">
                <span className="min-w-0 truncate text-[var(--theme-text-subtle)]">{book.category}</span>
                <TableRowActions
                  compact
                  entityLabel={book.title}
                  onEdit={() => {
                    setEditingBook(book);
                    setFormOpen(true);
                  }}
                  onDelete={() => setDeletingBook(book)}
                />
              </div>
            </article>
          ))}
        </div>
      )}

      <EntityFormModal<BookFormValues>
        open={formOpen}
        title={editingBook ? 'Edit Library Volume' : 'Catalog New Book'}
        subtitle="Update ISBN metadata and circulation status"
        submitLabel={editingBook ? 'Save Volume' : 'Add Book'}
        fields={BOOK_FIELDS}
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
        entityType="Book"
        itemLabel={deletingBook ? `${deletingBook.title} (${deletingBook.isbn})` : ''}
        onClose={() => setDeletingBook(null)}
        onConfirm={() => {
          if (deletingBook) {
            onDeleteBook(deletingBook.id, deletingBook.title);
          }
        }}
      />
    </div>
  );
}
