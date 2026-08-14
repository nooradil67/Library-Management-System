export interface Book {
  id: string;
  bookId?: string; // Custom display ID like BK-1001
  title: string;
  author: string;
  isbn: string;
  category: string;
  publisher: string;
  publicationYear: number;
  quantity: number;
  availableCopies: number;
  shelfNumber: string;
  description: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Member {
  id: string;
  memberId: string; // Display ID like MEM-1001
  fullName: string;
  email: string;
  phone: string;
  address: string;
  membershipType: 'Student' | 'Faculty' | 'General';
  registrationDate: string;
  status: 'Active' | 'Inactive';
  createdAt: string;
  updatedAt?: string;
}

export type IssueStatus = 'Issued' | 'Returned' | 'Overdue';

export interface IssueRecord {
  id: string;
  bookId: string;
  bookTitle: string;
  bookAuthor?: string;
  bookIsbn?: string;
  memberId: string;
  memberNumber: string; // e.g. MEM-1001
  memberName: string;
  memberEmail: string;
  issueDate: string; // ISO date YYYY-MM-DD
  dueDate: string;   // ISO date YYYY-MM-DD
  returnDate: string | null; // ISO date YYYY-MM-DD or null
  status: IssueStatus;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  role: 'Admin' | 'Librarian' | 'Staff';
  createdAt: string;
}

export interface DashboardStats {
  totalBooks: number;
  totalMembers: number;
  issuedBooks: number;
  availableBooks: number;
  overdueBooks: number;
}
