import { IssueRecord, IssueStatus, Book } from '../types';
import {
  STORAGE_KEYS,
  getCollection,
  setCollection,
  subscribeToDbKey,
  generateLocalId,
} from './localStorageUtils';

/**
 * Calculates current status considering dueDate vs current date
 */
export const computeEffectiveStatus = (
  storedStatus: IssueStatus,
  dueDate: string,
  returnDate: string | null
): IssueStatus => {
  if (storedStatus === 'Returned' || returnDate) {
    return 'Returned';
  }
  const today = new Date().toISOString().split('T')[0];
  if (dueDate < today) {
    return 'Overdue';
  }
  return 'Issued';
};

export const subscribeToIssues = (
  callback: (issues: IssueRecord[]) => void,
  onError?: (err: Error) => void
): (() => void) => {
  const fetchAndEmit = () => {
    try {
      const records = getCollection<IssueRecord>(STORAGE_KEYS.ISSUES);
      const computedRecords = records.map((record) => {
        const storedStatus = (record.status || 'Issued') as IssueStatus;
        const dueDate = record.dueDate || new Date().toISOString().split('T')[0];
        const returnDate = record.returnDate || null;
        const effectiveStatus = computeEffectiveStatus(storedStatus, dueDate, returnDate);

        return {
          ...record,
          status: effectiveStatus,
        };
      });

      computedRecords.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      callback(computedRecords);
    } catch (err: any) {
      console.error('subscribeToIssues error:', err);
      if (onError) onError(err);
    }
  };

  fetchAndEmit();
  return subscribeToDbKey(STORAGE_KEYS.ISSUES, fetchAndEmit);
};

export const getAllIssues = async (): Promise<IssueRecord[]> => {
  const records = getCollection<IssueRecord>(STORAGE_KEYS.ISSUES);
  const computed = records.map((r) => ({
    ...r,
    status: computeEffectiveStatus(r.status, r.dueDate, r.returnDate),
  }));
  computed.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return computed;
};

export interface IssueBookParams {
  bookId: string;
  bookTitle: string;
  bookAuthor?: string;
  bookIsbn?: string;
  memberId: string;
  memberNumber: string;
  memberName: string;
  memberEmail: string;
  issueDate: string;
  dueDate: string;
  notes?: string;
}

/**
 * Issues a book transactionally in localStorage: decrements availableCopies in books, creates issue record.
 */
export const issueBook = async (params: IssueBookParams): Promise<string> => {
  const books = getCollection<Book>(STORAGE_KEYS.BOOKS);
  const bookIndex = books.findIndex((b) => b.id === params.bookId);

  if (bookIndex === -1) {
    throw new Error('Book not found in library catalog.');
  }

  const targetBook = books[bookIndex];
  const available = Number(targetBook.availableCopies ?? targetBook.quantity ?? 0);

  if (available <= 0) {
    throw new Error(
      `Cannot issue "${targetBook.title}": No available copies in stock (${available} remaining).`
    );
  }

  // Decrement book available copies
  targetBook.availableCopies = available - 1;
  targetBook.updatedAt = new Date().toISOString();
  books[bookIndex] = targetBook;
  setCollection(STORAGE_KEYS.BOOKS, books);

  // Create issue record
  const issues = getCollection<IssueRecord>(STORAGE_KEYS.ISSUES);
  const newIssueId = generateLocalId('iss');

  const newIssue: IssueRecord = {
    id: newIssueId,
    bookId: params.bookId,
    bookTitle: params.bookTitle,
    bookAuthor: params.bookAuthor || targetBook.author || '',
    bookIsbn: params.bookIsbn || targetBook.isbn || '',
    memberId: params.memberId,
    memberNumber: params.memberNumber,
    memberName: params.memberName,
    memberEmail: params.memberEmail,
    issueDate: params.issueDate,
    dueDate: params.dueDate,
    returnDate: null,
    status: 'Issued',
    notes: params.notes || '',
    createdAt: new Date().toISOString(),
  };

  issues.unshift(newIssue);
  setCollection(STORAGE_KEYS.ISSUES, issues);

  return newIssueId;
};

/**
 * Returns an issued book transactionally in localStorage: marks issue as Returned, increments book availableCopies.
 */
export const returnBook = async (
  issueId: string,
  bookId: string,
  returnDateOverride?: string
): Promise<void> => {
  const issues = getCollection<IssueRecord>(STORAGE_KEYS.ISSUES);
  const issueIndex = issues.findIndex((i) => i.id === issueId);

  if (issueIndex === -1) {
    throw new Error('Issue record not found in circulation database.');
  }

  const issue = issues[issueIndex];
  if (issue.status === 'Returned' || issue.returnDate) {
    throw new Error('This book has already been recorded as returned.');
  }

  const returnDate = returnDateOverride || new Date().toISOString().split('T')[0];

  // Update issue record
  issue.status = 'Returned';
  issue.returnDate = returnDate;
  issue.updatedAt = new Date().toISOString();
  issues[issueIndex] = issue;
  setCollection(STORAGE_KEYS.ISSUES, issues);

  // Increment book available copies
  const books = getCollection<Book>(STORAGE_KEYS.BOOKS);
  const bookIndex = books.findIndex((b) => b.id === bookId);
  if (bookIndex !== -1) {
    const book = books[bookIndex];
    const currentAvailable = Number(book.availableCopies ?? 0);
    const totalQuantity = Number(book.quantity ?? 1);
    book.availableCopies = Math.min(totalQuantity, currentAvailable + 1);
    book.updatedAt = new Date().toISOString();
    books[bookIndex] = book;
    setCollection(STORAGE_KEYS.BOOKS, books);
  }
};

export const deleteIssueRecord = async (id: string): Promise<void> => {
  const issues = getCollection<IssueRecord>(STORAGE_KEYS.ISSUES);
  const filtered = issues.filter((i) => i.id !== id);
  setCollection(STORAGE_KEYS.ISSUES, filtered);
};
