import { useMemo, useState } from 'react';
import { Library, Plus, Search } from 'lucide-react';
import { PageLayout } from '../../layouts/PageLayout';
import type { Book, BookAvailability } from '../../types/school';
import { Card, CardGrid } from '../Card';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { EmptyState } from '../EmptyState';
import { EntityFormModal } from '../EntityFormModal';
import type { FieldConfig } from '../EntityFormModal';
import { PageHeader } from '../PageHeader';
import { StatCard } from '../StatCard';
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
  Available: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 ring-1 ring-emerald-500/30',
  'Checked Out': 'bg-amber-500/15 text-amber-600 dark:text-amber-300 ring-1 ring-amber-500/30',
  Reserved: 'bg-blue-500/15 text-blue-600 dark:text-blue-300 ring-1 ring-blue-500/30',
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

  const counts = useMemo(() => {
    const available = books.filter((b) => b.status === 'Available').length;
    const checkedOut = books.filter((b) => b.status === 'Checked Out').length;
    return { total: books.length, available, checkedOut };
  }, [books]);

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
        title="Library Circulation Catalog"
        subtitle="Manage ISBN volumes, shelf categories, and lending status across campus reading rooms"
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingBook(null);
              setFormOpen(true);
            }}
            className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-white hover:opacity-95"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Book</span>
          </button>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Catalog Volumes" value={counts.total} icon={Library} tone="accent" />
        <StatCard label="Available on Shelf" value={counts.available} icon={Library} tone="success" />
        <StatCard label="Checked Out" value={counts.checkedOut} icon={Library} tone="warning" />
      </section>

      <Card>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, author, ISBN, or category..."
              aria-label="Search library books"
              className="theme-input h-10 w-full rounded-[var(--radius-sm)] pl-10 pr-4 text-[14px]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | BookAvailability)}
            aria-label="Filter library books by availability"
            className="theme-input h-10 rounded-[var(--radius-sm)] px-3 text-[14px]"
          >
            {(['All', 'Available', 'Checked Out', 'Reserved'] as const).map((status) => (
              <option key={status} value={status}>
                {status === 'All' ? 'All Availability' : status}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {filteredBooks.length === 0 ? (
        <EmptyState
          icon={Library}
          title="No catalog volumes found"
          message="Adjust your availability filter or add a new book to the collection."
        />
      ) : (
        <CardGrid>
          {filteredBooks.map((book) => (
            <Card
              key={book.id}
              title={book.title}
              subtitle={book.author}
              action={
                <span
                  className={`inline-flex shrink-0 items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium ${STATUS_BADGE[book.status]}`}
                >
                  {book.status}
                </span>
              }
              footer={
                <>
                  <span className="text-[12px] text-[var(--text-muted)] wrap-anywhere">
                    {book.category}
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
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] text-[var(--accent)]">
                  <Library className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="m-0 font-mono text-[12px] text-[var(--text-muted)] tabular-nums wrap-anywhere">
                  ISBN {book.isbn}
                </p>
              </div>
            </Card>
          ))}
        </CardGrid>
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
    </PageLayout>
  );
}
