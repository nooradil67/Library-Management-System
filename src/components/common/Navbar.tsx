import React from 'react';
import { Menu, Bell, Database, ShieldCheck, Sparkles, User, HardDrive } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { NavSection } from './Sidebar';

interface NavbarProps {
  onToggleMobileMenu: () => void;
  currentSection: NavSection;
  onOpenQuickIssue?: () => void;
  onOpenQuickAddBook?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onToggleMobileMenu,
  currentSection,
}) => {
  const { userProfile, currentUser } = useAuth();

  const sectionTitles: Record<NavSection, { title: string; subtitle: string }> = {
    dashboard: {
      title: 'Library Overview',
      subtitle: 'Real-time statistics & catalog activity from local database',
    },
    books: {
      title: 'Books Management',
      subtitle: 'Inventory, copies, cataloging, search & shelf positions',
    },
    members: {
      title: 'Members Directory',
      subtitle: 'Students, faculty & general registered library patrons',
    },
    'issue-return': {
      title: 'Issue & Return System',
      subtitle: 'Circulation desk, active borrowings, return processing & overdue tracking',
    },
    'validation-demo': {
      title: 'Software V&V Test Panel',
      subtitle: 'Automated live test runner for university project demonstration',
    },
    profile: {
      title: 'User Profile & System',
      subtitle: 'Librarian account details, database storage engine & metadata',
    },
  };

  const currentInfo = sectionTitles[currentSection] || {
    title: 'Library Management',
    subtitle: 'System',
  };

  return (
    <header
      id="app-header"
      className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-8 py-3.5"
    >
      <div className="flex items-center justify-between gap-4">
        {/* Left Side: Mobile Menu Button & Breadcrumb */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            id="btn-mobile-menu"
            onClick={onToggleMobileMenu}
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
            aria-label="Toggle navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div>
            <h2 className="text-lg font-bold text-slate-900 leading-tight">
              {currentInfo.title}
            </h2>
            <p className="text-xs text-slate-500 hidden sm:block">
              {currentInfo.subtitle}
            </p>
          </div>
        </div>

        {/* Right Side: Badges & Profile */}
        <div className="flex items-center gap-3">
          {/* Live DB indicator tag */}
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Local DB Active
          </div>

          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            Auth Verified
          </div>

          {/* User Avatar */}
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
            <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
              {(userProfile?.fullName || currentUser?.email || 'A').charAt(0).toUpperCase()}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-xs font-bold text-slate-800 leading-tight">
                {userProfile?.fullName || 'Librarian'}
              </p>
              <p className="text-[10px] text-slate-500 font-medium">Administrator</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
