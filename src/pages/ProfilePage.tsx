import React, { useState } from 'react';
import {
  User,
  Mail,
  Shield,
  Calendar,
  Save,
  CheckCircle,
  Database,
  Server,
  Layers,
  Sparkles,
  Award,
  HardDrive,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const ProfilePage: React.FC = () => {
  const { currentUser, userProfile, updateName } = useAuth();
  const { success, error } = useToast();

  const [name, setName] = useState(userProfile?.fullName || currentUser?.displayName || '');
  const [isUpdating, setIsUpdating] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      error('Validation Error', 'Name cannot be empty.');
      return;
    }

    setIsUpdating(true);
    try {
      await updateName(name.trim());
      success('Profile Updated', 'Your name has been updated in your profile.');
    } catch (err: any) {
      error('Update Failed', err.message || 'Could not update profile.');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div id="page-profile" className="max-w-4xl mx-auto space-y-6">
      {/* Profile Header */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-400 text-white flex items-center justify-center text-3xl font-extrabold shadow-lg shadow-indigo-500/20">
          {(name || currentUser?.email || 'U').charAt(0).toUpperCase()}
        </div>

        <div className="flex-1 space-y-1">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h2 className="text-xl font-bold text-slate-900">{name || 'Librarian User'}</h2>
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-semibold">
              {userProfile?.role || 'Librarian (Admin)'}
            </span>
          </div>
          <p className="text-sm text-slate-500">{currentUser?.email}</p>
          <p className="text-xs text-slate-400 font-mono pt-1">
            User UID: {currentUser?.uid}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Edit Profile Form */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <User className="w-4 h-4 text-indigo-600" /> Account Information
            </h3>
            <p className="text-xs text-slate-500">Update your profile display information</p>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                id="input-profile-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                id="input-profile-email"
                disabled
                value={currentUser?.email || ''}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50 text-slate-500 cursor-not-allowed"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                Authenticated account email managed via local session.
              </p>
            </div>

            <button
              type="submit"
              id="btn-save-profile"
              disabled={isUpdating}
              className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isUpdating ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving Profile...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" /> Save Profile Details
                </>
              )}
            </button>
          </form>
        </div>

        {/* System & Local Database Engine Details */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-indigo-600" /> Database & Storage Engine
            </h3>
            <p className="text-xs text-slate-500">Standalone offline architecture</p>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/60 flex items-center justify-between">
              <span className="text-slate-500 font-medium">Database Status:</span>
              <span className="font-bold text-emerald-600 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                Active & Persistent
              </span>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/60 space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500">Storage Type:</span>
                <span className="font-mono font-semibold text-slate-800">
                  Client LocalStorage Engine
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Network Dependency:</span>
                <span className="font-mono text-slate-700">
                  Zero Cloud / 100% Offline
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">API Keys Required:</span>
                <span className="font-mono text-slate-700">
                  None (Zero Configuration)
                </span>
              </div>
            </div>

            {/* Academic Project Credit */}
            <div className="p-4 bg-indigo-50/70 border border-indigo-100 rounded-xl space-y-1">
              <div className="flex items-center gap-1.5 text-indigo-900 font-bold text-xs">
                <Award className="w-4 h-4 text-indigo-600" />
                Software Validation & Verification
              </div>
              <p className="text-[11px] text-indigo-700 leading-relaxed">
                Semester project verifying client-side validation rules, data invariants,
                reactive store synchronization, and protected authentication routing.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
