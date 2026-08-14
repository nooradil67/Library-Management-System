import React, { useState, useMemo } from 'react';
import {
  ArrowLeftRight,
  Search,
  BookOpen,
  User,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Plus,
  Trash2,
  FileText,
} from 'lucide-react';
import { IssueRecord, IssueStatus } from '../types';
import { Badge } from '../components/common/Badge';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { deleteIssueRecord } from '../services/issueService';
import { useToast } from '../context/ToastContext';

interface IssueReturnPageProps {
  issues: IssueRecord[];
  isLoading: boolean;
  onOpenIssueModal: () => void;
  onOpenReturnModal: (issue: IssueRecord) => void;
}

type TabType = 'ALL' | 'ACTIVE' | 'OVERDUE' | 'RETURNED';

export const IssueReturnPage: React.FC<IssueReturnPageProps> = ({
  issues,
  isLoading,
  onOpenIssueModal,
  onOpenReturnModal,
}) => {
  const { success, error } = useToast();

  const [activeTab, setActiveTab] = useState<TabType>('ACTIVE');
  const [searchTerm, setSearchTerm] = useState('');

  // Issue to delete
  const [issueToDelete, setIssueToDelete] = useState<IssueRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Tab counts
  const activeCount = issues.filter((i) => i.status === 'Issued' || i.status === 'Overdue').length;
  const overdueCount = issues.filter((i) => i.status === 'Overdue').length;
  const returnedCount = issues.filter((i) => i.status === 'Returned').length;

  const filteredIssues = useMemo(() => {
    return issues.filter((issue) => {
      // Tab filter
      if (activeTab === 'ACTIVE' && issue.status === 'Returned') return false;
      if (activeTab === 'OVERDUE' && issue.status !== 'Overdue') return false;
      if (activeTab === 'RETURNED' && issue.status !== 'Returned') return false;

      // Search
      const matchesSearch =
        issue.bookTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        issue.memberName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        issue.memberNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        issue.memberEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (issue.bookIsbn && issue.bookIsbn.toLowerCase().includes(searchTerm.toLowerCase()));

      return matchesSearch;
    });
  }, [issues, activeTab, searchTerm]);

  const handleDeleteConfirm = async () => {
    if (!issueToDelete) return;
    setIsDeleting(true);

    try {
      await deleteIssueRecord(issueToDelete.id);
      success('Record Removed', 'Issue transaction deleted from Firestore history.');
      setIssueToDelete(null);
    } catch (err: any) {
      error('Delete Failed', err.message || 'Could not delete transaction record.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div id="page-issue-return" className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <ArrowLeftRight className="w-5 h-5 text-indigo-600" /> Book Circulation (Issue & Return)
          </h2>
          <p className="text-xs text-slate-500">
            Real-time borrowing tracking, return validation & overdue monitoring
          </p>
        </div>

        <button
          type="button"
          id="btn-open-issue-modal-main"
          onClick={onOpenIssueModal}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-xl shadow-xs transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Issue Book to Member
        </button>
      </div>

      {/* Tabs & Search Filter */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-1.5 p-1 bg-slate-100/80 rounded-xl text-xs font-semibold">
            <button
              type="button"
              id="tab-active-issues"
              onClick={() => setActiveTab('ACTIVE')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeTab === 'ACTIVE'
                  ? 'bg-white text-slate-900 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Active Borrowings ({activeCount})
            </button>

            <button
              type="button"
              id="tab-overdue-issues"
              onClick={() => setActiveTab('OVERDUE')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                activeTab === 'OVERDUE'
                  ? 'bg-rose-600 text-white shadow-xs font-bold'
                  : overdueCount > 0
                  ? 'text-rose-600 hover:bg-rose-50'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>Overdue</span>
              {overdueCount > 0 && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    activeTab === 'OVERDUE' ? 'bg-rose-700 text-white' : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {overdueCount}
                </span>
              )}
            </button>

            <button
              type="button"
              id="tab-returned-issues"
              onClick={() => setActiveTab('RETURNED')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeTab === 'RETURNED'
                  ? 'bg-white text-slate-900 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Returned History ({returnedCount})
            </button>

            <button
              type="button"
              id="tab-all-issues"
              onClick={() => setActiveTab('ALL')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeTab === 'ALL'
                  ? 'bg-white text-slate-900 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Records ({issues.length})
            </button>
          </div>

          <p className="text-xs text-slate-500 hidden md:block">
            Showing <span className="font-semibold text-slate-800">{filteredIssues.length}</span> records
          </p>
        </div>

        {/* Search input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            id="input-search-issues"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by book title, member name, member ID, email, ISBN..."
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
      </div>

      {/* Issues Table */}
      {filteredIssues.length === 0 ? (
        <EmptyState
          icon={ArrowLeftRight}
          title="No Issue Records Found"
          description={
            activeTab === 'OVERDUE'
              ? 'Great! There are currently no overdue books in the library.'
              : activeTab === 'ACTIVE'
              ? 'No books are currently checked out. Click below to issue a book.'
              : 'No records match your selected criteria.'
          }
          actionLabel={activeTab === 'ACTIVE' ? 'Issue a Book' : undefined}
          onAction={activeTab === 'ACTIVE' ? onOpenIssueModal : undefined}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse" id="table-issues">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Transaction ID</th>
                  <th className="py-3 px-4">Book Title</th>
                  <th className="py-3 px-4">Borrower Details</th>
                  <th className="py-3 px-4">Issue Date</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4">Return Date</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredIssues.map((issue) => {
                  const isOverdue = issue.status === 'Overdue';
                  const isReturned = issue.status === 'Returned';

                  return (
                    <tr
                      key={issue.id}
                      className={`hover:bg-slate-50/70 transition-colors ${
                        isOverdue ? 'bg-rose-50/30' : ''
                      }`}
                      id={`issue-row-${issue.id}`}
                    >
                      {/* ID */}
                      <td className="py-3.5 px-4 font-mono font-semibold text-slate-600 whitespace-nowrap">
                        #{issue.id.substring(0, 6).toUpperCase()}
                      </td>

                      {/* Book */}
                      <td className="py-3.5 px-4">
                        <div className="max-w-xs">
                          <p className="font-bold text-slate-900 line-clamp-1">{issue.bookTitle}</p>
                          {issue.bookAuthor && (
                            <p className="text-[11px] text-slate-500 truncate">
                              by {issue.bookAuthor}
                            </p>
                          )}
                          {issue.bookIsbn && (
                            <p className="text-[10px] text-slate-400 font-mono">
                              ISBN: {issue.bookIsbn}
                            </p>
                          )}
                        </div>
                      </td>

                      {/* Member */}
                      <td className="py-3.5 px-4">
                        <div>
                          <p className="font-bold text-slate-900">{issue.memberName}</p>
                          <p className="text-[11px] font-mono text-indigo-600 font-semibold">
                            {issue.memberNumber}
                          </p>
                          <p className="text-[10px] text-slate-500 truncate">{issue.memberEmail}</p>
                        </div>
                      </td>

                      {/* Issue Date */}
                      <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                        {issue.issueDate}
                      </td>

                      {/* Due Date */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`font-semibold ${
                            isOverdue ? 'text-rose-600 font-bold' : 'text-slate-800'
                          }`}
                        >
                          {issue.dueDate}
                        </span>
                      </td>

                      {/* Return Date */}
                      <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                        {issue.returnDate ? (
                          <span className="text-emerald-700 font-medium">{issue.returnDate}</span>
                        ) : (
                          <span className="text-slate-400 italic">Not Returned</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        <Badge
                          variant={isReturned ? 'success' : isOverdue ? 'danger' : 'info'}
                          size="sm"
                          dot
                        >
                          {issue.status}
                        </Badge>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {!isReturned ? (
                            <button
                              type="button"
                              id={`btn-return-action-${issue.id}`}
                              onClick={() => onOpenReturnModal(issue)}
                              className="px-3 py-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 active:bg-emerald-200 border border-emerald-200 rounded-xl transition-colors shadow-2xs"
                            >
                              Return Book
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-400 font-medium px-2 py-1">
                              Completed
                            </span>
                          )}

                          <button
                            type="button"
                            id={`btn-delete-issue-${issue.id}`}
                            onClick={() => setIssueToDelete(issue)}
                            title="Delete transaction record"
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

      {/* Delete Record Modal */}
      <ConfirmModal
        id="modal-confirm-delete-issue"
        isOpen={!!issueToDelete}
        title="Delete Transaction Record?"
        message={`Are you sure you want to remove the circulation record for "${issueToDelete?.bookTitle}" issued to ${issueToDelete?.memberName}?`}
        confirmLabel="Delete Record"
        cancelLabel="Cancel"
        isDestructive={true}
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setIssueToDelete(null)}
      />
    </div>
  );
};
