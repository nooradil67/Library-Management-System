import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider, useToast } from './context/ToastContext';
import { Sidebar, NavSection } from './components/common/Sidebar';
import { Navbar } from './components/common/Navbar';
import { LoadingSpinner } from './components/common/LoadingSpinner';

// Pages
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { BooksPage } from './pages/BooksPage';
import { MembersPage } from './pages/MembersPage';
import { IssueReturnPage } from './pages/IssueReturnPage';
import { ProfilePage } from './pages/ProfilePage';
import { ValidationDemoPage } from './pages/ValidationDemoPage';

// Modals
import { BookFormModal } from './components/books/BookFormModal';
import { BookDetailModal } from './components/books/BookDetailModal';
import { MemberFormModal } from './components/members/MemberFormModal';
import { MemberDetailModal } from './components/members/MemberDetailModal';
import { IssueBookModal } from './components/issues/IssueBookModal';
import { ReturnBookModal } from './components/issues/ReturnBookModal';

// Services & Types
import { Book, Member, IssueRecord } from './types';
import { subscribeToBooks, seedSampleBooks } from './services/bookService';
import { subscribeToMembers, seedSampleMembers } from './services/memberService';
import { subscribeToIssues } from './services/issueService';

function MainAppContent() {
  const { currentUser, loading: authLoading } = useAuth();
  const { success, error } = useToast();

  // Auth screen toggle
  const [authView, setAuthView] = useState<'login' | 'register'>('login');

  // Navigation
  const [currentSection, setCurrentSection] = useState<NavSection>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Local Storage Database Collections
  const [books, setBooks] = useState<Book[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [issues, setIssues] = useState<IssueRecord[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  // Modal States
  // 1. Book Form (Add / Edit)
  const [isBookFormOpen, setIsBookFormOpen] = useState(false);
  const [bookToEdit, setBookToEdit] = useState<Book | null>(null);

  // 2. Book Detail
  const [isBookDetailOpen, setIsBookDetailOpen] = useState(false);
  const [selectedBookForDetail, setSelectedBookForDetail] = useState<Book | null>(null);

  // 3. Member Form (Add / Edit)
  const [isMemberFormOpen, setIsMemberFormOpen] = useState(false);
  const [memberToEdit, setMemberToEdit] = useState<Member | null>(null);

  // 4. Member Detail
  const [isMemberDetailOpen, setIsMemberDetailOpen] = useState(false);
  const [selectedMemberForDetail, setSelectedMemberForDetail] = useState<Member | null>(null);

  // 5. Issue Book Modal
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [preselectedBookForIssue, setPreselectedBookForIssue] = useState<Book | null>(null);
  const [preselectedMemberForIssue, setPreselectedMemberForIssue] = useState<Member | null>(null);

  // 6. Return Book Modal
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [selectedIssueForReturn, setSelectedIssueForReturn] = useState<IssueRecord | null>(null);

  // Database Subscriptions
  useEffect(() => {
    if (!currentUser) {
      setBooks([]);
      setMembers([]);
      setIssues([]);
      setDataLoading(false);
      return;
    }

    setDataLoading(true);

    const unsubBooks = subscribeToBooks(
      (newBooks) => {
        setBooks(newBooks);
        setDataLoading(false);
      },
      (err) => {
        console.error('Books listener failed:', err);
        setDataLoading(false);
      }
    );

    const unsubMembers = subscribeToMembers(
      (newMembers) => {
        setMembers(newMembers);
      },
      (err) => console.error('Members listener failed:', err)
    );

    const unsubIssues = subscribeToIssues(
      (newIssues) => {
        setIssues(newIssues);
      },
      (err) => console.error('Issues listener failed:', err)
    );

    return () => {
      unsubBooks();
      unsubMembers();
      unsubIssues();
    };
  }, [currentUser]);

  // Auth Loading
  if (authLoading) {
    return <LoadingSpinner fullScreen label="Initializing LibriVerse Database..." />;
  }

  // Unauthenticated State -> Show Login / Register
  if (!currentUser) {
    if (authView === 'register') {
      return <Register onSwitchToLogin={() => setAuthView('login')} />;
    }
    return <Login onSwitchToRegister={() => setAuthView('register')} />;
  }

  // Helper actions
  const handleOpenAddBook = () => {
    setBookToEdit(null);
    setIsBookFormOpen(true);
  };

  const handleOpenEditBook = (book: Book) => {
    setBookToEdit(book);
    setIsBookFormOpen(true);
  };

  const handleOpenBookDetail = (book: Book) => {
    setSelectedBookForDetail(book);
    setIsBookDetailOpen(true);
  };

  const handleOpenAddMember = () => {
    setMemberToEdit(null);
    setIsMemberFormOpen(true);
  };

  const handleOpenEditMember = (member: Member) => {
    setMemberToEdit(member);
    setIsMemberFormOpen(true);
  };

  const handleOpenMemberDetail = (member: Member) => {
    setSelectedMemberForDetail(member);
    setIsMemberDetailOpen(true);
  };

  const handleOpenIssueModal = (book?: Book, member?: Member) => {
    setPreselectedBookForIssue(book || null);
    setPreselectedMemberForIssue(member || null);
    setIsIssueModalOpen(true);
  };

  const handleOpenReturnModal = (issue: IssueRecord) => {
    setSelectedIssueForReturn(issue);
    setIsReturnModalOpen(true);
  };

  const handleSeedDemoData = async () => {
    try {
      const addedBooks = await seedSampleBooks();
      const addedMembers = await seedSampleMembers();
      success(
        'Sample Catalog Generated',
        `Added ${addedBooks} books and ${addedMembers} members to local database.`
      );
    } catch (err: any) {
      error('Seeding Error', err.message);
    }
  };

  const overdueCount = issues.filter((i) => i.status === 'Overdue').length;

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-800 flex font-sans antialiased">
      {/* Sidebar Navigation */}
      <Sidebar
        currentSection={currentSection}
        onSelectSection={setCurrentSection}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        badgeCounts={{
          totalBooks: books.length,
          totalMembers: members.length,
          overdueCount: overdueCount,
        }}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <Navbar
          onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          currentSection={currentSection}
          onOpenQuickIssue={() => handleOpenIssueModal()}
          onOpenQuickAddBook={handleOpenAddBook}
        />

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {dataLoading && books.length === 0 && members.length === 0 ? (
            <LoadingSpinner label="Loading database records..." />
          ) : (
            <>
              {currentSection === 'dashboard' && (
                <Dashboard
                  books={books}
                  members={members}
                  issues={issues}
                  onOpenAddBook={handleOpenAddBook}
                  onOpenAddMember={handleOpenAddMember}
                  onOpenIssueBook={() => handleOpenIssueModal()}
                  onNavigateToBooks={() => setCurrentSection('books')}
                  onNavigateToMembers={() => setCurrentSection('members')}
                  onNavigateToIssues={() => setCurrentSection('issue-return')}
                  onOpenReturnBook={handleOpenReturnModal}
                />
              )}

              {currentSection === 'books' && (
                <BooksPage
                  books={books}
                  isLoading={dataLoading}
                  onOpenAddModal={handleOpenAddBook}
                  onOpenEditModal={handleOpenEditBook}
                  onOpenDetailModal={handleOpenBookDetail}
                  onOpenIssueModal={(book) => handleOpenIssueModal(book)}
                  onSeedDemoData={handleSeedDemoData}
                />
              )}

              {currentSection === 'members' && (
                <MembersPage
                  members={members}
                  isLoading={dataLoading}
                  onOpenAddModal={handleOpenAddMember}
                  onOpenEditModal={handleOpenEditMember}
                  onOpenDetailModal={handleOpenMemberDetail}
                  onOpenIssueModalForMember={(member) => handleOpenIssueModal(undefined, member)}
                  onSeedDemoData={handleSeedDemoData}
                />
              )}

              {currentSection === 'issue-return' && (
                <IssueReturnPage
                  issues={issues}
                  isLoading={dataLoading}
                  onOpenIssueModal={() => handleOpenIssueModal()}
                  onOpenReturnModal={handleOpenReturnModal}
                />
              )}

              {currentSection === 'validation-demo' && (
                <ValidationDemoPage
                  books={books}
                  members={members}
                  issues={issues}
                />
              )}

              {currentSection === 'profile' && <ProfilePage />}
            </>
          )}
        </main>
      </div>

      {/* --- MODALS --- */}
      {/* 1. Book Form Modal */}
      <BookFormModal
        isOpen={isBookFormOpen}
        bookToEdit={bookToEdit}
        onClose={() => {
          setIsBookFormOpen(false);
          setBookToEdit(null);
        }}
      />

      {/* 2. Book Detail Modal */}
      <BookDetailModal
        isOpen={isBookDetailOpen}
        book={selectedBookForDetail}
        onClose={() => {
          setIsBookDetailOpen(false);
          setSelectedBookForDetail(null);
        }}
        onEdit={(b) => handleOpenEditBook(b)}
        onIssue={(b) => handleOpenIssueModal(b)}
      />

      {/* 3. Member Form Modal */}
      <MemberFormModal
        isOpen={isMemberFormOpen}
        memberToEdit={memberToEdit}
        onClose={() => {
          setIsMemberFormOpen(false);
          setMemberToEdit(null);
        }}
      />

      {/* 4. Member Detail Modal */}
      <MemberDetailModal
        isOpen={isMemberDetailOpen}
        member={selectedMemberForDetail}
        onClose={() => {
          setIsMemberDetailOpen(false);
          setSelectedMemberForDetail(null);
        }}
        onEdit={(m) => handleOpenEditMember(m)}
      />

      {/* 5. Issue Book Modal */}
      <IssueBookModal
        isOpen={isIssueModalOpen}
        books={books}
        members={members}
        initialSelectedBook={preselectedBookForIssue}
        initialSelectedMember={preselectedMemberForIssue}
        onClose={() => {
          setIsIssueModalOpen(false);
          setPreselectedBookForIssue(null);
          setPreselectedMemberForIssue(null);
        }}
      />

      {/* 6. Return Book Modal */}
      <ReturnBookModal
        isOpen={isReturnModalOpen}
        issue={selectedIssueForReturn}
        onClose={() => {
          setIsReturnModalOpen(false);
          setSelectedIssueForReturn(null);
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <MainAppContent />
      </AuthProvider>
    </ToastProvider>
  );
}
