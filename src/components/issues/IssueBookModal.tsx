import React, { useState, useEffect } from 'react';
import { X, ArrowRight, BookOpen, User, Calendar, AlertCircle, CheckCircle2, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { Book, Member } from '../../types';
import { issueBook } from '../../services/issueService';
import { useToast } from '../../context/ToastContext';

interface IssueBookModalProps {
  isOpen: boolean;
  books: Book[];
  members: Member[];
  initialSelectedBook?: Book | null;
  initialSelectedMember?: Member | null;
  onClose: () => void;
  onSuccess?: () => void;
}

export const IssueBookModal: React.FC<IssueBookModalProps> = ({
  isOpen,
  books,
  members,
  initialSelectedBook,
  initialSelectedMember,
  onClose,
  onSuccess,
}) => {
  const { success, error } = useToast();

  const [selectedBookId, setSelectedBookId] = useState<string>('');
  const [selectedMemberId, setSelectedMemberId] = useState<string>('');

  const [bookSearch, setBookSearch] = useState('');
  const [memberSearch, setMemberSearch] = useState('');

  const today = new Date().toISOString().split('T')[0];
  const [issueDate, setIssueDate] = useState<string>(today);

  // Default 14 days due date
  const defaultDue = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split('T')[0];
  const [dueDate, setDueDate] = useState<string>(defaultDue);
  const [notes, setNotes] = useState('');

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialSelectedBook) {
      setSelectedBookId(initialSelectedBook.id);
    } else {
      setSelectedBookId('');
    }

    if (initialSelectedMember) {
      setSelectedMemberId(initialSelectedMember.id);
    } else {
      setSelectedMemberId('');
    }

    setIssueDate(today);
    setDueDate(defaultDue);
    setNotes('');
    setBookSearch('');
    setMemberSearch('');
    setFormErrors({});
  }, [initialSelectedBook, initialSelectedMember, isOpen]);

  const selectedBook = books.find((b) => b.id === selectedBookId);
  const selectedMember = members.find((m) => m.id === selectedMemberId);

  // Adjust default due date based on membership type (Faculty gets 30 days, Students get 14)
  useEffect(() => {
    if (selectedMember) {
      const days = selectedMember.membershipType === 'Faculty' ? 30 : 14;
      const calculated = new Date(
        new Date(issueDate).getTime() + days * 24 * 60 * 60 * 1000
      )
        .toISOString()
        .split('T')[0];
      setDueDate(calculated);
    }
  }, [selectedMember, issueDate]);

  const filteredBooks = books.filter(
    (b) =>
      b.title.toLowerCase().includes(bookSearch.toLowerCase()) ||
      b.author.toLowerCase().includes(bookSearch.toLowerCase()) ||
      b.isbn.toLowerCase().includes(bookSearch.toLowerCase()) ||
      (b.bookId && b.bookId.toLowerCase().includes(bookSearch.toLowerCase()))
  );

  const filteredMembers = members.filter(
    (m) =>
      m.fullName.toLowerCase().includes(memberSearch.toLowerCase()) ||
      m.email.toLowerCase().includes(memberSearch.toLowerCase()) ||
      m.memberId.toLowerCase().includes(memberSearch.toLowerCase())
  );

  const validate = (): boolean => {
    const errs: Record<string, string> = {};

    if (!selectedBookId) {
      errs.book = 'Please select a book to issue.';
    } else if (selectedBook && (selectedBook.availableCopies ?? 0) <= 0) {
      errs.book = 'This book currently has 0 available copies in stock.';
    }

    if (!selectedMemberId) {
      errs.member = 'Please select a library member.';
    } else if (selectedMember && selectedMember.status === 'Inactive') {
      errs.member = 'Selected member is marked as Inactive. Cannot issue books to inactive members.';
    }

    if (!issueDate) {
      errs.issueDate = 'Issue date is required.';
    }

    if (!dueDate) {
      errs.dueDate = 'Due date is required.';
    } else if (dueDate < issueDate) {
      errs.dueDate = 'Due date cannot be before issue date.';
    }

    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleIssueSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    if (!selectedBook || !selectedMember) return;

    setIsSubmitting(true);
    try {
      await issueBook({
        bookId: selectedBook.id,
        bookTitle: selectedBook.title,
        bookAuthor: selectedBook.author,
        bookIsbn: selectedBook.isbn,
        memberId: selectedMember.id,
        memberNumber: selectedMember.memberId,
        memberName: selectedMember.fullName,
        memberEmail: selectedMember.email,
        issueDate,
        dueDate,
        notes: notes.trim(),
      });

      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.7 },
      });

      success(
        'Book Issued Successfully',
        `"${selectedBook.title}" has been issued to ${selectedMember.fullName} (Due: ${dueDate}).`
      );

      onClose();
      if (onSuccess) onSuccess();
    } catch (err: any) {
      console.error('Issue error:', err);
      error('Failed to Issue Book', err.message || 'Firestore transaction failed.');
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

        {/* Modal */}
        <motion.div
          id="issue-book-modal"
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 sm:p-8 z-10 border border-slate-100 max-h-[90vh] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Issue Book to Patron</h3>
                <p className="text-xs text-slate-500">
                  Select book and member to initiate an atomic borrowing transaction in Firestore
                </p>
              </div>
            </div>

            <button
              type="button"
              id="btn-close-issue-modal"
              onClick={onClose}
              disabled={isSubmitting}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleIssueSubmit} className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
            {/* Step 1: Select Book */}
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1 flex items-center justify-between">
                <span>
                  1. Select Book <span className="text-rose-500">*</span>
                </span>
                {selectedBook && (
                  <span
                    className={`text-[11px] font-semibold ${
                      (selectedBook.availableCopies ?? 0) > 0
                        ? 'text-emerald-600'
                        : 'text-rose-600'
                    }`}
                  >
                    {selectedBook.availableCopies} of {selectedBook.quantity} available
                  </span>
                )}
              </label>

              <div className="relative mb-2">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Type to filter books by title, author, ISBN..."
                  value={bookSearch}
                  onChange={(e) => setBookSearch(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
                />
              </div>

              <select
                id="select-issue-book"
                value={selectedBookId}
                onChange={(e) => setSelectedBookId(e.target.value)}
                className={`w-full px-3.5 py-2 text-sm rounded-xl border ${
                  formErrors.book ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
                } bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
              >
                <option value="">-- Choose a book from catalog --</option>
                {filteredBooks.map((b) => {
                  const avail = b.availableCopies ?? 0;
                  return (
                    <option key={b.id} value={b.id} disabled={avail <= 0}>
                      {b.title} — by {b.author} ({avail}/{b.quantity} copies in stock)
                    </option>
                  );
                })}
              </select>
              {formErrors.book && (
                <p className="text-[11px] text-rose-500 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {formErrors.book}
                </p>
              )}
            </div>

            {/* Step 2: Select Member */}
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1 flex items-center justify-between">
                <span>
                  2. Select Member <span className="text-rose-500">*</span>
                </span>
                {selectedMember && (
                  <span className="text-[11px] text-indigo-600 font-semibold">
                    {selectedMember.membershipType} &bull; {selectedMember.status}
                  </span>
                )}
              </label>

              <div className="relative mb-2">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Type to filter members by name, ID, email..."
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
                />
              </div>

              <select
                id="select-issue-member"
                value={selectedMemberId}
                onChange={(e) => setSelectedMemberId(e.target.value)}
                className={`w-full px-3.5 py-2 text-sm rounded-xl border ${
                  formErrors.member ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
                } bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
              >
                <option value="">-- Choose a registered member --</option>
                {filteredMembers.map((m) => (
                  <option key={m.id} value={m.id} disabled={m.status === 'Inactive'}>
                    {m.memberId}: {m.fullName} ({m.membershipType} - {m.email})
                    {m.status === 'Inactive' ? ' [INACTIVE]' : ''}
                  </option>
                ))}
              </select>
              {formErrors.member && (
                <p className="text-[11px] text-rose-500 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {formErrors.member}
                </p>
              )}
            </div>

            {/* Dates: Issue Date & Due Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200/70">
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Issue Date <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  id="input-issue-date"
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-xl bg-white border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {formErrors.issueDate && (
                  <p className="text-[11px] text-rose-500 mt-1">{formErrors.issueDate}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Due Date <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  id="input-due-date"
                  value={dueDate}
                  min={issueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className={`w-full px-3.5 py-2 text-sm rounded-xl bg-white border ${
                    formErrors.dueDate ? 'border-rose-400' : 'border-slate-300'
                  } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                />
                {formErrors.dueDate && (
                  <p className="text-[11px] text-rose-500 mt-1">{formErrors.dueDate}</p>
                )}
                <p className="text-[10px] text-slate-500 mt-1">
                  Standard borrowing duration: 14 days (Students) / 30 days (Faculty).
                </p>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Circulation Notes / Remarks (Optional)
              </label>
              <input
                type="text"
                id="input-issue-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Reference only copy, Semester project loan, etc."
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Footer */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                id="btn-cancel-issue"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="btn-confirm-issue"
                disabled={isSubmitting}
                className="px-5 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-xl shadow-xs transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Executing Transaction...
                  </>
                ) : (
                  <>
                    <ArrowRight className="w-4 h-4" />
                    Confirm & Issue Book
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
