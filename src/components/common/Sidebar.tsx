import React from 'react';
import {
  LayoutDashboard,
  BookOpen,
  Users,
  ArrowLeftRight,
  UserCheck,
  CheckCheck,
  LogOut,
  Library,
  Sparkles,
  HardDrive,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export type NavSection =
  | 'dashboard'
  | 'books'
  | 'members'
  | 'issue-return'
  | 'profile'
  | 'validation-demo';

interface SidebarProps {
  currentSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  badgeCounts?: {
    totalBooks?: number;
    totalMembers?: number;
    activeIssues?: number;
    overdueCount?: number;
  };
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentSection,
  onSelectSection,
  isOpenMobile,
  onCloseMobile,
  badgeCounts,
}) => {
  const { currentUser, userProfile, logout } = useAuth();
  const { info, error } = useToast();

  const handleLogout = async () => {
    try {
      await logout();
      info('Logged Out', 'You have been signed out of your library session.');
    } catch (err: any) {
      error('Logout Failed', err.message);
    }
  };

  const navItems = [
    {
      id: 'dashboard' as NavSection,
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'books' as NavSection,
      label: 'Books Catalog',
      icon: BookOpen,
      badge: badgeCounts?.totalBooks !== undefined ? `${badgeCounts.totalBooks}` : null,
    },
    {
      id: 'members' as NavSection,
      label: 'Members Directory',
      icon: Users,
      badge: badgeCounts?.totalMembers !== undefined ? `${badgeCounts.totalMembers}` : null,
    },
    {
      id: 'issue-return' as NavSection,
      label: 'Issue / Return',
      icon: ArrowLeftRight,
      badge: badgeCounts?.overdueCount ? `${badgeCounts.overdueCount} Overdue` : null,
      badgeColor: badgeCounts?.overdueCount ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-700',
    },
    {
      id: 'validation-demo' as NavSection,
      label: 'V&V Test Suite',
      icon: CheckCheck,
      badge: 'Academic',
      badgeColor: 'bg-emerald-100 text-emerald-700',
    },
    {
      id: 'profile' as NavSection,
      label: 'Admin Profile',
      icon: UserCheck,
      badge: null,
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar Container */}
      <aside
        id="app-sidebar"
        className={`fixed top-0 left-0 bottom-0 z-40 w-64 bg-slate-900 text-slate-100 flex flex-col border-r border-slate-800 transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="p-5 border-b border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
            <Library className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-base tracking-tight text-white flex items-center gap-1.5">
              LibriVerse <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300">v2.5</span>
            </h1>
            <p className="text-xs text-slate-400 font-medium">Library Management System</p>
          </div>
        </div>

        {/* Navigation items */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <p className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Main Navigation
          </p>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentSection === item.id;

            return (
              <button
                key={item.id}
                type="button"
                id={`nav-item-${item.id}`}
                onClick={() => {
                  onSelectSection(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-xs font-semibold'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      item.badgeColor || (isActive ? 'bg-indigo-700 text-white' : 'bg-slate-800 text-slate-300')
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Live Local DB Indicator */}
        <div className="p-3 mx-3 mb-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
          <div className="flex items-center gap-2 mb-1">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-semibold text-slate-200">Local Database Engine</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-tight">
            Persistent storage active. Zero external API keys or cloud dependencies.
          </p>
        </div>

        {/* User profile & Logout */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/40">
          <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-800/40">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-300 flex items-center justify-center font-bold text-xs">
                {(userProfile?.fullName || currentUser?.email || 'U').charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  {userProfile?.fullName || 'Librarian'}
                </p>
                <p className="text-[11px] text-slate-400 truncate">
                  {currentUser?.email}
                </p>
              </div>
            </div>

            <button
              type="button"
              id="btn-logout"
              onClick={handleLogout}
              title="Sign Out"
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
