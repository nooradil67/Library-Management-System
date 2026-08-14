import React, { useState, useEffect } from 'react';
import { X, BookPlus, BookOpen, AlertCircle, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Book } from '../../types';
import { addBook, updateBook } from '../../services/bookService';
import { useToast } from '../../context/ToastContext';

interface BookFormModalProps {
  isOpen: boolean;
  bookToEdit?: Book | null;
  onClose: () => void;
  onSuccess?: () => void;
}

const CATEGORIES = [
  'Computer Science',
  'Software Engineering',
  'Databases',
  'Artificial Intelligence',
  'Information Technology',
  'Mathematics & Statistics',
  'Physics & Sciences',
  'Literature & Humanities',
  'Business & Management',
  'General Reference',
];

export const BookFormModal: React.FC<BookFormModalProps> = ({
  isOpen,
  bookToEdit,
  onClose,
  onSuccess,
}) => {
  const { success, error } = useToast();
  const isEditing = !!bookToEdit;

  const [formData, setFormData] = useState({
    bookId: '',
    title: '',
    author: '',
    isbn: '',
    category: 'Computer Science',
    publisher: '',
    publicationYear: new Date().getFullYear(),
    quantity: 3,
    availableCopies: 3,
    shelfNumber: 'A-101',
    description: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (bookToEdit) {
      setFormData({
        bookId: bookToEdit.bookId || '',
        title: bookToEdit.title || '',
        author: bookToEdit.author || '',
        isbn: bookToEdit.isbn || '',
        category: bookToEdit.category || 'Computer Science',
        publisher: bookToEdit.publisher || '',
        publicationYear: Number(bookToEdit.publicationYear) || new Date().getFullYear(),
        quantity: Number(bookToEdit.quantity) || 1,
        availableCopies: Number(bookToEdit.availableCopies ?? bookToEdit.quantity ?? 1),
        shelfNumber: bookToEdit.shelfNumber || '',
        description: bookToEdit.description || '',
      });
    } else {
      // New book defaults
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      setFormData({
        bookId: `BK-${randomNum}`,
        title: '',
        author: '',
        isbn: '',
        category: 'Computer Science',
        publisher: '',
        publicationYear: new Date().getFullYear(),
        quantity: 3,
        availableCopies: 3,
        shelfNumber: 'CS-01',
        description: '',
      });
    }
    setErrors({});
  }, [bookToEdit, isOpen]);

  const validate = (): boolean => {
    const errs: Record<string, string> = {};

    if (!formData.title.trim()) {
      errs.title = 'Book title is required.';
    }
    if (!formData.author.trim()) {
      errs.author = 'Author name is required.';
    }
    if (!formData.isbn.trim()) {
      errs.isbn = 'ISBN code is required.';
    }
    if (!formData.category.trim()) {
      errs.category = 'Category is required.';
    }
    if (!formData.shelfNumber.trim()) {
      errs.shelfNumber = 'Shelf number is required.';
    }

    const currentYear = new Date().getFullYear();
    if (
      !formData.publicationYear ||
      formData.publicationYear < 1500 ||
      formData.publicationYear > currentYear + 1
    ) {
      errs.publicationYear = `Year must be between 1500 and ${currentYear + 1}.`;
    }

    if (!formData.quantity || formData.quantity < 1) {
      errs.quantity = 'Total quantity must be at least 1.';
    }

    if (
      formData.availableCopies < 0 ||
      formData.availableCopies > formData.quantity
    ) {
      errs.availableCopies = `Available copies cannot exceed total quantity (${formData.quantity}).`;
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleQuantityChange = (newQty: number) => {
    const qty = Math.max(1, newQty);
    setFormData((prev) => {
      // If we are adding a new book, available copies default to total quantity
      const newAvail = !isEditing
        ? qty
        : Math.min(prev.availableCopies, qty);
      return {
        ...prev,
        quantity: qty,
        availableCopies: newAvail,
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      if (isEditing && bookToEdit) {
        await updateBook(bookToEdit.id, {
          title: formData.title.trim(),
          author: formData.author.trim(),
          isbn: formData.isbn.trim(),
          category: formData.category,
          publisher: formData.publisher.trim(),
          publicationYear: Number(formData.publicationYear),
          quantity: Number(formData.quantity),
          availableCopies: Number(formData.availableCopies),
          shelfNumber: formData.shelfNumber.trim(),
          description: formData.description.trim(),
        });
        success('Book Updated Successfully', `"${formData.title}" details saved to Firestore.`);
      } else {
        await addBook({
          bookId: formData.bookId.trim() || `BK-${Math.floor(1000 + Math.random() * 9000)}`,
          title: formData.title.trim(),
          author: formData.author.trim(),
          isbn: formData.isbn.trim(),
          category: formData.category,
          publisher: formData.publisher.trim(),
          publicationYear: Number(formData.publicationYear),
          quantity: Number(formData.quantity),
          availableCopies: Number(formData.availableCopies),
          shelfNumber: formData.shelfNumber.trim(),
          description: formData.description.trim(),
        });
        success('Book Added Successfully', `"${formData.title}" has been saved to Cloud Firestore.`);
      }

      onClose();
      if (onSuccess) onSuccess();
    } catch (err: any) {
      console.error('Book save error:', err);
      error('Database Operation Failed', err.message || 'Could not save book record to Firestore.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={isSubmitting ? undefined : onClose}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        />

        {/* Modal Window */}
        <motion.div
          id="book-form-modal"
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 sm:p-8 z-10 border border-slate-100 max-h-[90vh] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                {isEditing ? <BookOpen className="w-5 h-5" /> : <BookPlus className="w-5 h-5" />}
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {isEditing ? 'Edit Book Document' : 'Add New Book to Library'}
                </h3>
                <p className="text-xs text-slate-500">
                  {isEditing
                    ? `Updating Firestore document ID: ${bookToEdit?.id}`
                    : 'Records are permanently stored in Cloud Firestore'}
                </p>
              </div>
            </div>

            <button
              type="button"
              id="btn-close-book-modal"
              onClick={onClose}
              disabled={isSubmitting}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form Form Body */}
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
            {/* Title & Author */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Book Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  id="input-book-title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Clean Architecture"
                  className={`w-full px-3.5 py-2 text-sm rounded-xl border ${
                    errors.title ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
                  } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                />
                {errors.title && (
                  <p className="text-[11px] text-rose-500 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.title}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Author(s) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  id="input-book-author"
                  value={formData.author}
                  onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                  placeholder="e.g. Robert C. Martin"
                  className={`w-full px-3.5 py-2 text-sm rounded-xl border ${
                    errors.author ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
                  } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                />
                {errors.author && (
                  <p className="text-[11px] text-rose-500 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.author}
                  </p>
                )}
              </div>
            </div>

            {/* ISBN & Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ISBN Code <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  id="input-book-isbn"
                  value={formData.isbn}
                  onChange={(e) => setFormData({ ...formData, isbn: e.target.value })}
                  placeholder="e.g. 978-0134494166"
                  className={`w-full px-3.5 py-2 text-sm rounded-xl border ${
                    errors.isbn ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
                  } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                />
                {errors.isbn && (
                  <p className="text-[11px] text-rose-500 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.isbn}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Category / Subject <span className="text-rose-500">*</span>
                </label>
                <select
                  id="select-book-category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Publisher, Publication Year, Shelf */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Publisher</label>
                <input
                  type="text"
                  id="input-book-publisher"
                  value={formData.publisher}
                  onChange={(e) => setFormData({ ...formData, publisher: e.target.value })}
                  placeholder="e.g. Prentice Hall"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Publication Year <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  id="input-book-year"
                  value={formData.publicationYear}
                  onChange={(e) =>
                    setFormData({ ...formData, publicationYear: parseInt(e.target.value, 10) || 0 })
                  }
                  className={`w-full px-3.5 py-2 text-sm rounded-xl border ${
                    errors.publicationYear ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
                  } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                />
                {errors.publicationYear && (
                  <p className="text-[11px] text-rose-500 mt-1">{errors.publicationYear}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Shelf Location <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  id="input-book-shelf"
                  value={formData.shelfNumber}
                  onChange={(e) => setFormData({ ...formData, shelfNumber: e.target.value })}
                  placeholder="e.g. CS-03"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* Total Quantity & Available Copies */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200/70">
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Total Copies Quantity <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  id="input-book-quantity"
                  min="1"
                  value={formData.quantity}
                  onChange={(e) => handleQuantityChange(parseInt(e.target.value, 10) || 1)}
                  className={`w-full px-3.5 py-2 text-sm rounded-xl bg-white border ${
                    errors.quantity ? 'border-rose-400' : 'border-slate-300'
                  } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                />
                {errors.quantity && (
                  <p className="text-[11px] text-rose-500 mt-1">{errors.quantity}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Available in Stock <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  id="input-book-available"
                  min="0"
                  max={formData.quantity}
                  value={formData.availableCopies}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      availableCopies: parseInt(e.target.value, 10) || 0,
                    })
                  }
                  className={`w-full px-3.5 py-2 text-sm rounded-xl bg-white border ${
                    errors.availableCopies ? 'border-rose-400' : 'border-slate-300'
                  } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                />
                {errors.availableCopies && (
                  <p className="text-[11px] text-rose-500 mt-1">{errors.availableCopies}</p>
                )}
                <p className="text-[10px] text-slate-500 mt-1">
                  Automatically tracks when books are issued or returned.
                </p>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Book Summary / Description
              </label>
              <textarea
                id="input-book-description"
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Brief synopsis, topics covered, target audience, or condition notes..."
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              />
            </div>

            {/* Modal Footer Controls */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                id="btn-cancel-book-form"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 rounded-xl transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="btn-submit-book-form"
                disabled={isSubmitting}
                className="px-5 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-xl shadow-xs transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Saving to Firestore...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    {isEditing ? 'Save Changes' : 'Add Book'}
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
