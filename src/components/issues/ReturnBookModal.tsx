import React, { useState } from 'react';
import { X, CheckCircle, AlertTriangle, ArrowLeftRight, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { IssueRecord } from '../../types';
import { returnBook } from '../../services/issueService';
import { useToast } from '../../context/ToastContext';

interface ReturnBookModalProps {
  isOpen: boolean;
  issue: IssueRecord | null;
  onClose: () => void;
  onSuccess?: () => void;
}

export const ReturnBookModal: React.FC<ReturnBookModalProps> = ({
  isOpen,
  issue,
  onClose,
  onSuccess,
}) => {
  const { success, error } = useToast();
  const today = new Date().toISOString().split('T')[0];
  const [returnDate, setReturnDate] = useState<string>(today);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !issue) return null;

  const isOverdue = issue.status === 'Overdue' || (issue.dueDate < today && !issue.returnDate);

  const handleReturnSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await returnBook(issue.id, issue.bookId, returnDate);

      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.8 },
      });

      success(
        'Book Returned Successfully',
        `"${issue.bookTitle}" returned by ${issue.memberName}. Inventory copy restored in Firestore.`
      );

      onClose();
      if (onSuccess) onSuccess();
    } catch (err: any) {
      console.error('Return book error:', err);
      error('Return Failed', err.message || 'Could not process book return in Firestore.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={isSubmitting ? undefined : onClose}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        />

        <motion.div
          id="return-book-modal"
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 sm:p-7 z-10 border border-slate-100"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <ArrowLeftRight className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  Process Book Return
                </h3>
                <p className="text-xs text-slate-500">
                  Restore 1 available copy back to Firestore book catalog
                </p>
              </div>
            </div>

            <button
              type="button"
              id="btn-close-return-modal"
              onClick={onClose}
              disabled={isSubmitting}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Details */}
          <form onSubmit={handleReturnSubmit} className="py-4 space-y-4 text-sm">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/70 space-y-2">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-[11px] text-slate-500 font-semibold uppercase">Book</p>
                  <p className="font-bold text-slate-900 text-sm">{issue.bookTitle}</p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200/50 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-500">Borrower: </span>
                  <span className="font-semibold text-slate-800">{issue.memberName}</span>
                </div>
                <div>
                  <span className="text-slate-500">Member ID: </span>
                  <span className="font-semibold text-slate-800 font-mono">{issue.memberNumber}</span>
                </div>
                <div>
                  <span className="text-slate-500">Issued On: </span>
                  <span className="font-medium text-slate-700">{issue.issueDate}</span>
                </div>
                <div>
                  <span className="text-slate-500">Due Date: </span>
                  <span
                    className={`font-semibold ${isOverdue ? 'text-rose-600' : 'text-slate-700'}`}
                  >
                    {issue.dueDate} {isOverdue && '(OVERDUE)'}
                  </span>
                </div>
              </div>
            </div>

            {isOverdue && (
              <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs">
                <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                <span>
                  This book is overdue by{' '}
                  {Math.floor(
                    (new Date().getTime() - new Date(issue.dueDate).getTime()) /
                      (1000 * 60 * 60 * 24)
                  )}{' '}
                  days.
                </span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" /> Return Date
              </label>
              <input
                type="date"
                id="input-return-date"
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Actions */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                id="btn-cancel-return"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="btn-confirm-return"
                disabled={isSubmitting}
                className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 rounded-xl shadow-xs transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Updating Firestore...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    Complete Return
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
