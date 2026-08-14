import React, { useState } from 'react';
import {
  BookOpen,
  Users,
  ArrowLeftRight,
  BookmarkCheck,
  AlertTriangle,
  PlusCircle,
  UserPlus,
  Sparkles,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { Book, Member, IssueRecord } from '../types';
import { StatCard } from '../components/common/StatCard';
import { Badge } from '../components/common/Badge';
import { EmptyState } from '../components/common/EmptyState';
import { seedSampleBooks } from '../services/bookService';
import { seedSampleMembers } from '../services/memberService';
import { useToast } from '../context/ToastContext';
import { ConfirmModal } from '../components/common/ConfirmModal';

interface DashboardProps {
  books: Book[];
  members: Member[];
  issues: IssueRecord[];
  onOpenAddBook: () => void;
  onOpenAddMember: () => void;
  onOpenIssueBook: () => void;
  onNavigateToBooks: () => void;
  onNavigateToMembers: () => void;
  onNavigateToIssues: () => void;
  onOpenReturnBook: (issue: IssueRecord) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  books,
  members,
  issues,
  onOpenAddBook,
  onOpenAddMember,
  onOpenIssueBook,
  onNavigateToBooks,
  onNavigateToMembers,
  onNavigateToIssues,
  onOpenReturnBook,
}) => {
  const { success, error } = useToast();
  const [isSeeding, setIsSeeding] = useState(false);
  const [showSeedConfirm, setShowSeedConfirm] = useState(false);

  // Dynamic statistics calculated directly from local collections
  const totalBooksCount = books.length;
  const totalInventoryCopies = books.reduce((acc, b) => acc + (Number(b.quantity) || 0), 0);
  const availableCopiesCount = books.reduce((acc, b) => acc + (Number(b.availableCopies) || 0), 0);

  const totalMembersCount = members.length;
  const activeMembersCount = members.filter((m) => m.status === 'Active').length;

  const activeIssues = issues.filter((i) => i.status === 'Issued' || i.status === 'Overdue');
  const overdueIssues = issues.filter((i) => i.status === 'Overdue');
  const returnedIssues = issues.filter((i) => i.status === 'Returned');

  const recentBooks = books.slice(0, 5);
  const recentIssues = issues.slice(0, 6);

  const handleSeedDemoData = async () => {
    setIsSeeding(true);
    try {
      const addedBooks = await seedSampleBooks();
      const addedMembers = await seedSampleMembers();
      success(
        'Demo Catalog Populated!',
        `Successfully populated ${addedBooks} academic books & ${addedMembers} members into local database.`
      );
      setShowSeedConfirm(false);
    } catch (err: any) {
      error('Failed to seed demo data', err.message);
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <div id="page-dashboard" className="space-y-6">
      {/* Overdue Warning Alert Banner */}
      {overdueIssues.length > 0 && (
        <div
          id="banner-overdue-alert"
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-900 shadow-xs"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-rose-100 text-rose-600 flex-shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold">
                {overdueIssues.length} {overdueIssues.length === 1 ? 'Book is' : 'Books are'} currently Overdue!
              </p>
              <p className="text-xs text-rose-700">
                Borrowers have exceeded their return due dates. Review issue records to take action.
              </p>
            </div>
          </div>

          <button
            type="button"
            id="btn-view-overdue"
            onClick={onNavigateToIssues}
            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 active:bg-rose-800 rounded-xl transition-colors whitespace-nowrap self-end sm:self-auto"
          >
            View Overdue Issues
          </button>
        </div>
      )}

      {/* Quick Actions & Demo Seeder Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            id="btn-quick-add-book"
            onClick={onOpenAddBook}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-xl shadow-xs transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            Add New Book
          </button>

          <button
            type="button"
            id="btn-quick-add-member"
            onClick={onOpenAddMember}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 rounded-xl transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            Register Member
          </button>

          <button
            type="button"
            id="btn-quick-issue-book"
            onClick={onOpenIssueBook}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 active:bg-indigo-200 rounded-xl border border-indigo-200/60 transition-colors"
          >
            <ArrowLeftRight className="w-4 h-4" />
            Issue Book
          </button>
        </div>

        {/* 1-Click Demo Data Button */}
        {books.length === 0 && (
          <button
            type="button"
            id="btn-seed-demo-data"
            onClick={() => setShowSeedConfirm(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 active:bg-amber-200 rounded-xl border border-amber-200 transition-colors"
          >
            <Sparkles className="w-4 h-4 text-amber-600" />
            Populate Demo Catalog (Sample Data)
          </button>
        )}
      </div>

      {/* 5 Real-Time Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          id="stat-total-books"
          title="Total Titles"
          value={totalBooksCount}
          subtitle={`${totalInventoryCopies} total physical copies`}
          icon={BookOpen}
          colorClass={{
            bg: 'bg-indigo-50',
            text: 'text-indigo-600',
            border: 'border-indigo-100',
            iconBg: 'bg-indigo-50',
          }}
          onClick={onNavigateToBooks}
        />

        <StatCard
          id="stat-available-copies"
          title="Available Copies"
          value={availableCopiesCount}
          subtitle="Ready on shelves to issue"
          icon={BookmarkCheck}
          colorClass={{
            bg: 'bg-emerald-50',
            text: 'text-emerald-600',
            border: 'border-emerald-100',
            iconBg: 'bg-emerald-50',
          }}
          onClick={onNavigateToBooks}
        />

        <StatCard
          id="stat-issued-books"
          title="Issued Books"
          value={activeIssues.length}
          subtitle={`${returnedIssues.length} returned in history`}
          icon={ArrowLeftRight}
          colorClass={{
            bg: 'bg-sky-50',
            text: 'text-sky-600',
            border: 'border-sky-100',
            iconBg: 'bg-sky-50',
          }}
          onClick={onNavigateToIssues}
        />

        <StatCard
          id="stat-total-members"
          title="Registered Members"
          value={totalMembersCount}
          subtitle={`${activeMembersCount} active accounts`}
          icon={Users}
          colorClass={{
            bg: 'bg-purple-50',
            text: 'text-purple-600',
            border: 'border-purple-100',
            iconBg: 'bg-purple-50',
          }}
          onClick={onNavigateToMembers}
        />

        <StatCard
          id="stat-overdue-books"
          title="Overdue Books"
          value={overdueIssues.length}
          subtitle={overdueIssues.length === 0 ? 'All loans up-to-date' : 'Requires librarian notice'}
          icon={AlertTriangle}
          colorClass={{
            bg: 'bg-rose-50',
            text: 'text-rose-600',
            border: 'border-rose-100',
            iconBg: 'bg-rose-50',
          }}
          onClick={onNavigateToIssues}
        />
      </div>

      {/* Main Dual Grid: Recent Circulation & Recent Books */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Recent Circulation Activity */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900">Recent Circulation Activity</h3>
              <p className="text-xs text-slate-500">Live book issues & returns from circulation records</p>
            </div>
            <button
              type="button"
              id="btn-view-all-issues"
              onClick={onNavigateToIssues}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentIssues.length === 0 ? (
            <EmptyState
              icon={ArrowLeftRight}
              title="No Issue Records Yet"
              description="Issue a book to a registered member to start tracking circulation records."
              actionLabel="Issue First Book"
              onAction={onOpenIssueBook}
            />
          ) : (
            <div className="space-y-2.5">
              {recentIssues.map((issue) => {
                const isOverdue = issue.status === 'Overdue';
                const isReturned = issue.status === 'Returned';

                return (
                  <div
                    key={issue.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200/50 transition-colors"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 ${
                          isReturned
                            ? 'bg-emerald-100 text-emerald-700'
                            : isOverdue
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-indigo-100 text-indigo-700'
                        }`}
                      >
                        {isReturned ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : isOverdue ? (
                          <AlertTriangle className="w-4 h-4" />
                        ) : (
                          <BookOpen className="w-4 h-4" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {issue.bookTitle}
                        </p>
                        <p className="text-[11px] text-slate-600">
                          Borrower: <span className="font-semibold">{issue.memberName}</span> ({issue.memberNumber})
                        </p>
                        <div className="flex items-center gap-3 text-[10px] text-slate-500 mt-1">
                          <span>Issued: {issue.issueDate}</span>
                          <span>Due: {issue.dueDate}</span>
                          {issue.returnDate && <span>Returned: {issue.returnDate}</span>}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <Badge
                        variant={isReturned ? 'success' : isOverdue ? 'danger' : 'info'}
                        size="sm"
                        dot
                      >
                        {issue.status}
                      </Badge>

                      {!isReturned && (
                        <button
                          type="button"
                          id={`btn-return-quick-${issue.id}`}
                          onClick={() => onOpenReturnBook(issue)}
                          className="px-2.5 py-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 active:bg-emerald-200 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap"
                        >
                          Return Book
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Recent Books Added */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900">Latest Catalog Entries</h3>
              <p className="text-xs text-slate-500">Recently registered library books</p>
            </div>
            <button
              type="button"
              id="btn-view-all-books"
              onClick={onNavigateToBooks}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
            >
              Catalog <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentBooks.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No Books Found"
              description="Your library database is currently empty. Add books or load sample data."
              actionLabel="Add First Book"
              onAction={onOpenAddBook}
            />
          ) : (
            <div className="space-y-2.5">
              {recentBooks.map((book) => {
                const avail = book.availableCopies ?? 0;
                const isOut = avail <= 0;

                return (
                  <div
                    key={book.id}
                    className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200/50 transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold text-indigo-600">
                          {book.bookId || 'BK'}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200/70 text-slate-600 font-medium">
                          {book.category}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-slate-900 truncate mt-0.5">
                        {book.title}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">by {book.author}</p>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <Badge variant={isOut ? 'danger' : avail === book.quantity ? 'success' : 'info'} size="sm">
                        {avail}/{book.quantity} Avail
                      </Badge>
                      <p className="text-[10px] text-slate-400 font-mono mt-1">
                        Shelf: {book.shelfNumber || 'N/A'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Modal for Demo Data Seed */}
      <ConfirmModal
        id="modal-confirm-seed"
        isOpen={showSeedConfirm}
        title="Populate Demo Catalog Data?"
        message="This will insert 6 academic Computer Science & Software Engineering books and 4 sample university members directly into your local database for presentation and testing."
        confirmLabel="Populate Sample Data"
        cancelLabel="Cancel"
        isLoading={isSeeding}
        onConfirm={handleSeedDemoData}
        onCancel={() => setShowSeedConfirm(false)}
      />
    </div>
  );
};
