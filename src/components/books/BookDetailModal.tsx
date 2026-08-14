import React from 'react';
import { X, BookOpen, MapPin, Calendar, Hash, Building, Layers, CheckCircle, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Book } from '../../types';
import { Badge } from '../common/Badge';

interface BookDetailModalProps {
  book: Book | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (book: Book) => void;
  onIssue?: (book: Book) => void;
}

export const BookDetailModal: React.FC<BookDetailModalProps> = ({
  book,
  isOpen,
  onClose,
  onEdit,
  onIssue,
}) => {
  if (!isOpen || !book) return null;

  const isAvailable = (book.availableCopies ?? 0) > 0;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        />

        <motion.div
          id="book-detail-modal"
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 sm:p-7 z-10 border border-slate-100"
        >
          {/* Close Header */}
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                  {book.bookId || 'BOOK'}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                  {book.title}
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">by {book.author}</p>
              </div>
            </div>

            <button
              type="button"
              id="btn-close-book-detail"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg transition-colors -mr-1 -mt-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Details Body */}
          <div className="py-4 space-y-4 text-sm">
            {/* Status pill & availability */}
            <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-200/60">
              <div className="flex items-center gap-2">
                {isAvailable ? (
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                )}
                <span className="font-semibold text-xs text-slate-700">Stock Status:</span>
              </div>
              <Badge variant={isAvailable ? (book.availableCopies === book.quantity ? 'success' : 'info') : 'danger'} dot>
                {book.availableCopies} of {book.quantity} Copies Available
              </Badge>
            </div>

            {/* Grid of metadata */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-slate-500 font-medium flex items-center gap-1.5 mb-1">
                  <Hash className="w-3.5 h-3.5 text-slate-400" /> ISBN
                </p>
                <p className="font-semibold text-slate-800 font-mono">{book.isbn}</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-slate-500 font-medium flex items-center gap-1.5 mb-1">
                  <Layers className="w-3.5 h-3.5 text-slate-400" /> Category
                </p>
                <p className="font-semibold text-slate-800">{book.category}</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-slate-500 font-medium flex items-center gap-1.5 mb-1">
                  <Building className="w-3.5 h-3.5 text-slate-400" /> Publisher
                </p>
                <p className="font-semibold text-slate-800 truncate">{book.publisher || 'N/A'}</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-slate-500 font-medium flex items-center gap-1.5 mb-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" /> Publication Year
                </p>
                <p className="font-semibold text-slate-800">{book.publicationYear || 'N/A'}</p>
              </div>

              <div className="col-span-2 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-slate-500 font-medium flex items-center gap-1.5 mb-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" /> Shelf Location
                </p>
                <p className="font-semibold text-slate-800 font-mono">
                  Shelf: {book.shelfNumber || 'Standard Stacks'}
                </p>
              </div>
            </div>

            {/* Description */}
            {book.description && (
              <div className="p-3.5 bg-slate-50/50 rounded-xl border border-slate-200/50">
                <p className="text-xs font-semibold text-slate-700 mb-1">Description / Notes</p>
                <p className="text-xs text-slate-600 leading-relaxed">{book.description}</p>
              </div>
            )}

            <p className="text-[10px] text-slate-400 font-mono">
              Record ID: {book.id} &bull; Created:{' '}
              {new Date(book.createdAt).toLocaleDateString()}
            </p>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
            {onEdit && (
              <button
                type="button"
                id="btn-edit-from-detail"
                onClick={() => {
                  onClose();
                  onEdit(book);
                }}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
              >
                Edit Book
              </button>
            )}

            {onIssue && isAvailable && (
              <button
                type="button"
                id="btn-issue-from-detail"
                onClick={() => {
                  onClose();
                  onIssue(book);
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition-colors"
              >
                Issue This Book
              </button>
            )}

            <button
              type="button"
              id="btn-close-detail"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
            >
              Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
