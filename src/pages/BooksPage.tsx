import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Search,
  Plus,
  Edit2,
  Trash2,
  Eye,
  Filter,
  ArrowUpDown,
  BookPlus,
  CheckCircle,
  AlertTriangle,
  Layers,
  Sparkles,
} from 'lucide-react';
import { Book } from '../types';
import { Badge } from '../components/common/Badge';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { deleteBook } from '../services/bookService';
import { useToast } from '../context/ToastContext';

interface BooksPageProps {
  books: Book[];
  isLoading: boolean;
  onOpenAddModal: () => void;
  onOpenEditModal: (book: Book) => void;
  onOpenDetailModal: (book: Book) => void;
  onOpenIssueModal: (book: Book) => void;
  onSeedDemoData?: () => void;
}

export const BooksPage: React.FC<BooksPageProps> = ({
  books,
  isLoading,
  onOpenAddModal,
  onOpenEditModal,
  onOpenDetailModal,
  onOpenIssueModal,
  onSeedDemoData,
}) => {
  const { success, error } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedAvailability, setSelectedAvailability] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'title' | 'author' | 'copies' | 'year'>('title');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Book to delete state
  const [bookToDelete, setBookToDelete] = useState<Book | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Extract unique categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    books.forEach((b) => {
      if (b.category) set.add(b.category);
    });
    return Array.from(set);
  }, [books]);

  // Filter and sort books
  const filteredBooks = useMemo(() => {
    return books
      .filter((book) => {
        const matchesSearch =
          book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
          book.isbn.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (book.bookId && book.bookId.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (book.shelfNumber && book.shelfNumber.toLowerCase().includes(searchTerm.toLowerCase()));

        const matchesCategory =
          selectedCategory === 'ALL' || book.category === selectedCategory;

        const avail = book.availableCopies ?? 0;
        let matchesAvailability = true;
        if (selectedAvailability === 'AVAILABLE') {
          matchesAvailability = avail > 0;
        } else if (selectedAvailability === 'OUT_OF_STOCK') {
          matchesAvailability = avail <= 0;
        } else if (selectedAvailability === 'PARTIAL') {
          matchesAvailability = avail > 0 && avail < book.quantity;
        }

        return matchesSearch && matchesCategory && matchesAvailability;
      })
      .sort((a, b) => {
        let result = 0;
        if (sortBy === 'title') {
          result = a.title.localeCompare(b.title);
        } else if (sortBy === 'author') {
          result = a.author.localeCompare(b.author);
        } else if (sortBy === 'copies') {
          result = (a.availableCopies ?? 0) - (b.availableCopies ?? 0);
        } else if (sortBy === 'year') {
          result = (a.publicationYear || 0) - (b.publicationYear || 0);
        }
        return sortOrder === 'asc' ? result : -result;
      });
  }, [books, searchTerm, selectedCategory, selectedAvailability, sortBy, sortOrder]);

  const handleDeleteConfirm = async () => {
    if (!bookToDelete) return;
    setIsDeleting(true);

    try {
      await deleteBook(bookToDelete.id);
      success(
        'Book Document Deleted',
        `"${bookToDelete.title}" has been permanently removed from Firestore.`
      );
      setBookToDelete(null);
    } catch (err: any) {
      console.error('Delete book error:', err);
      error('Delete Failed', err.message || 'Could not delete book document.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div id="page-books" className="space-y-5">
      {/* Top Header & Add Book Trigger */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" /> Books Catalog
          </h2>
          <p className="text-xs text-slate-500">
            {books.length} registered titles in Firestore database
          </p>
        </div>

        <div className="flex items-center gap-2">
          {books.length === 0 && onSeedDemoData && (
            <button
              type="button"
              id="btn-seed-books-top"
              onClick={onSeedDemoData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-xl transition-colors"
            >
              <Sparkles className="w-4 h-4 text-amber-600" />
              Load Demo Books
            </button>
          )}

          <button
            type="button"
            id="btn-add-book-main"
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-xl shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add New Book
          </button>
        </div>
      </div>

      {/* Filters, Search & Sorters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {/* Search Bar */}
          <div className="sm:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              id="input-search-books"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by title, author, ISBN, category, shelf..."
              className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50/50"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-slate-600"
              >
                Clear
              </button>
            )}
          </div>

          {/* Category Filter */}
          <div className="sm:col-span-3">
            <select
              id="filter-book-category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700"
            >
              <option value="ALL">All Categories ({categories.length})</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Stock Filter */}
          <div className="sm:col-span-3">
            <select
              id="filter-book-availability"
              value={selectedAvailability}
              onChange={(e) => setSelectedAvailability(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700"
            >
              <option value="ALL">All Availability Statuses</option>
              <option value="AVAILABLE">In Stock Only (Copies &gt; 0)</option>
              <option value="PARTIAL">Partially Issued</option>
              <option value="OUT_OF_STOCK">Out of Stock (0 Copies)</option>
            </select>
          </div>
        </div>

        {/* Active search summary */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-slate-500">
          <div>
            Showing <span className="font-semibold text-slate-800">{filteredBooks.length}</span> of{' '}
            <span className="font-semibold text-slate-800">{books.length}</span> books
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-400">Sort By:</span>
            <button
              type="button"
              onClick={() => {
                if (sortBy === 'title') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                else {
                  setSortBy('title');
                  setSortOrder('asc');
                }
              }}
              className={`px-2 py-1 rounded-lg font-medium transition-colors ${
                sortBy === 'title' ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-100'
              }`}
            >
              Title {sortBy === 'title' && (sortOrder === 'asc' ? '↑' : '↓')}
            </button>
            <button
              type="button"
              onClick={() => {
                if (sortBy === 'copies') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                else {
                  setSortBy('copies');
                  setSortOrder('desc');
                }
              }}
              className={`px-2 py-1 rounded-lg font-medium transition-colors ${
                sortBy === 'copies' ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-100'
              }`}
            >
              Stock {sortBy === 'copies' && (sortOrder === 'asc' ? '↑' : '↓')}
            </button>
          </div>
        </div>
      </div>

      {/* Books Table / Cards */}
      {filteredBooks.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={books.length === 0 ? 'No Books in Library' : 'No Matching Books Found'}
          description={
            books.length === 0
              ? 'Get started by adding your first book record to Cloud Firestore or loading sample demo data.'
              : `No book matches your search query "${searchTerm}". Try different keywords.`
          }
          actionLabel={books.length === 0 ? 'Add First Book' : undefined}
          onAction={books.length === 0 ? onOpenAddModal : undefined}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse" id="table-books">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Book ID</th>
                  <th className="py-3 px-4">Title & Author</th>
                  <th className="py-3 px-4 hidden md:table-cell">ISBN</th>
                  <th className="py-3 px-4 hidden sm:table-cell">Category</th>
                  <th className="py-3 px-4 text-center">Copies / Stock</th>
                  <th className="py-3 px-4 hidden lg:table-cell">Shelf</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredBooks.map((book) => {
                  const avail = book.availableCopies ?? 0;
                  const isAvailable = avail > 0;
                  const isFullyStocked = avail === book.quantity;

                  return (
                    <tr
                      key={book.id}
                      className="hover:bg-slate-50/70 transition-colors group"
                      id={`book-row-${book.id}`}
                    >
                      {/* Book ID */}
                      <td className="py-3.5 px-4 font-mono font-semibold text-indigo-600 whitespace-nowrap">
                        {book.bookId || `BK-${book.id.substring(0, 4)}`}
                      </td>

                      {/* Title & Author */}
                      <td className="py-3.5 px-4">
                        <div className="max-w-xs sm:max-w-sm">
                          <p className="font-bold text-slate-900 line-clamp-1 group-hover:text-indigo-600 transition-colors">
                            {book.title}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            by {book.author}{' '}
                            {book.publicationYear ? `(${book.publicationYear})` : ''}
                          </p>
                        </div>
                      </td>

                      {/* ISBN */}
                      <td className="py-3.5 px-4 hidden md:table-cell font-mono text-slate-600">
                        {book.isbn}
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4 hidden sm:table-cell">
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-medium whitespace-nowrap">
                          {book.category}
                        </span>
                      </td>

                      {/* Available / Quantity */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="inline-flex flex-col items-center">
                          <Badge
                            variant={!isAvailable ? 'danger' : isFullyStocked ? 'success' : 'info'}
                            size="sm"
                            dot
                          >
                            {avail} / {book.quantity} Available
                          </Badge>
                          <span className="text-[10px] text-slate-400 mt-0.5">
                            {!isAvailable
                              ? 'Out of Stock'
                              : isFullyStocked
                              ? 'Full Copies'
                              : `${book.quantity - avail} Issued`}
                          </span>
                        </div>
                      </td>

                      {/* Shelf */}
                      <td className="py-3.5 px-4 hidden lg:table-cell font-mono text-slate-600">
                        {book.shelfNumber || 'A-1'}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Quick Issue */}
                          {isAvailable && (
                            <button
                              type="button"
                              id={`btn-issue-book-${book.id}`}
                              onClick={() => onOpenIssueModal(book)}
                              title="Issue this book"
                              className="p-1.5 text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 rounded-lg transition-colors"
                            >
                              <BookPlus className="w-4 h-4" />
                            </button>
                          )}

                          {/* View Detail */}
                          <button
                            type="button"
                            id={`btn-view-book-${book.id}`}
                            onClick={() => onOpenDetailModal(book)}
                            title="View book document details"
                            className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {/* Edit Book */}
                          <button
                            type="button"
                            id={`btn-edit-book-${book.id}`}
                            onClick={() => onOpenEditModal(book)}
                            title="Edit book document"
                            className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          {/* Delete Book */}
                          <button
                            type="button"
                            id={`btn-delete-book-${book.id}`}
                            onClick={() => setBookToDelete(book)}
                            title="Delete book from Firestore"
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        id="modal-confirm-delete-book"
        isOpen={!!bookToDelete}
        title="Delete Book Document?"
        message={`Are you sure you want to remove "${bookToDelete?.title}" from Cloud Firestore? This operation cannot be undone.`}
        confirmLabel="Delete Permanently"
        cancelLabel="Keep Book"
        isDestructive={true}
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setBookToDelete(null)}
      />
    </div>
  );
};
