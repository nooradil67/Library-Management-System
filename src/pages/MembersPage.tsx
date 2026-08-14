import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Plus,
  Edit2,
  Trash2,
  Eye,
  UserPlus,
  BookPlus,
  Sparkles,
  Phone,
  Mail,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { Member } from '../types';
import { Badge } from '../components/common/Badge';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { deleteMember } from '../services/memberService';
import { useToast } from '../context/ToastContext';

interface MembersPageProps {
  members: Member[];
  isLoading: boolean;
  onOpenAddModal: () => void;
  onOpenEditModal: (member: Member) => void;
  onOpenDetailModal: (member: Member) => void;
  onOpenIssueModalForMember: (member: Member) => void;
  onSeedDemoData?: () => void;
}

export const MembersPage: React.FC<MembersPageProps> = ({
  members,
  isLoading,
  onOpenAddModal,
  onOpenEditModal,
  onOpenDetailModal,
  onOpenIssueModalForMember,
  onSeedDemoData,
}) => {
  const { success, error } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  // Member to delete
  const [memberToDelete, setMemberToDelete] = useState<Member | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredMembers = useMemo(() => {
    return members.filter((m) => {
      const matchesSearch =
        m.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.phone.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.memberId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (m.address && m.address.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesType = selectedType === 'ALL' || m.membershipType === selectedType;
      const matchesStatus = selectedStatus === 'ALL' || m.status === selectedStatus;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [members, searchTerm, selectedType, selectedStatus]);

  const handleDeleteConfirm = async () => {
    if (!memberToDelete) return;
    setIsDeleting(true);

    try {
      await deleteMember(memberToDelete.id);
      success(
        'Member Deleted',
        `Patron profile for "${memberToDelete.fullName}" removed from Firestore.`
      );
      setMemberToDelete(null);
    } catch (err: any) {
      console.error('Delete member error:', err);
      error('Delete Failed', err.message || 'Could not delete member record.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div id="page-members" className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600" /> Members Directory
          </h2>
          <p className="text-xs text-slate-500">
            {members.length} patrons registered in Cloud Firestore
          </p>
        </div>

        <div className="flex items-center gap-2">
          {members.length === 0 && onSeedDemoData && (
            <button
              type="button"
              id="btn-seed-members-top"
              onClick={onSeedDemoData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-xl transition-colors"
            >
              <Sparkles className="w-4 h-4 text-amber-600" />
              Load Sample Members
            </button>
          )}

          <button
            type="button"
            id="btn-add-member-main"
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-xl shadow-xs transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            Register New Member
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {/* Search Box */}
          <div className="sm:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              id="input-search-members"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, ID, email, phone, department..."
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

          {/* Membership Type */}
          <div className="sm:col-span-3">
            <select
              id="filter-member-type"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700"
            >
              <option value="ALL">All Membership Types</option>
              <option value="Student">Students Only</option>
              <option value="Faculty">Faculty Only</option>
              <option value="General">General / Alumni</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="sm:col-span-3">
            <select
              id="filter-member-status"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700"
            >
              <option value="ALL">All Statuses</option>
              <option value="Active">Active Patrons Only</option>
              <option value="Inactive">Inactive / On Hold</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
          <p>
            Showing <span className="font-semibold text-slate-800">{filteredMembers.length}</span> of{' '}
            <span className="font-semibold text-slate-800">{members.length}</span> members
          </p>
        </div>
      </div>

      {/* Members Table */}
      {filteredMembers.length === 0 ? (
        <EmptyState
          icon={Users}
          title={members.length === 0 ? 'No Members Registered' : 'No Matching Members Found'}
          description={
            members.length === 0
              ? 'Register student or faculty members to begin issuing books and tracking circulation.'
              : `No member record matches "${searchTerm}".`
          }
          actionLabel={members.length === 0 ? 'Register First Member' : undefined}
          onAction={members.length === 0 ? onOpenAddModal : undefined}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse" id="table-members">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Member ID</th>
                  <th className="py-3 px-4">Full Name</th>
                  <th className="py-3 px-4 hidden md:table-cell">Email Address</th>
                  <th className="py-3 px-4 hidden sm:table-cell">Phone</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredMembers.map((member) => {
                  const isActive = member.status === 'Active';

                  return (
                    <tr
                      key={member.id}
                      className="hover:bg-slate-50/70 transition-colors group"
                      id={`member-row-${member.id}`}
                    >
                      {/* ID */}
                      <td className="py-3.5 px-4 font-mono font-semibold text-indigo-600 whitespace-nowrap">
                        {member.memberId}
                      </td>

                      {/* Full Name & department */}
                      <td className="py-3.5 px-4">
                        <div>
                          <p className="font-bold text-slate-900 line-clamp-1 group-hover:text-indigo-600 transition-colors">
                            {member.fullName}
                          </p>
                          {member.address && (
                            <p className="text-[11px] text-slate-500 truncate">{member.address}</p>
                          )}
                        </div>
                      </td>

                      {/* Email */}
                      <td className="py-3.5 px-4 hidden md:table-cell text-slate-600">
                        {member.email}
                      </td>

                      {/* Phone */}
                      <td className="py-3.5 px-4 hidden sm:table-cell font-mono text-slate-600">
                        {member.phone}
                      </td>

                      {/* Membership Type */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <Badge variant="primary" size="sm">
                          {member.membershipType}
                        </Badge>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        <Badge variant={isActive ? 'success' : 'danger'} size="sm" dot>
                          {member.status}
                        </Badge>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Quick Issue */}
                          {isActive && (
                            <button
                              type="button"
                              id={`btn-issue-to-${member.id}`}
                              onClick={() => onOpenIssueModalForMember(member)}
                              title="Issue a book to this member"
                              className="p-1.5 text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 rounded-lg transition-colors"
                            >
                              <BookPlus className="w-4 h-4" />
                            </button>
                          )}

                          {/* View Detail */}
                          <button
                            type="button"
                            id={`btn-view-member-${member.id}`}
                            onClick={() => onOpenDetailModal(member)}
                            title="View member details"
                            className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {/* Edit */}
                          <button
                            type="button"
                            id={`btn-edit-member-${member.id}`}
                            onClick={() => onOpenEditModal(member)}
                            title="Edit member details"
                            className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          {/* Delete */}
                          <button
                            type="button"
                            id={`btn-delete-member-${member.id}`}
                            onClick={() => setMemberToDelete(member)}
                            title="Delete member from Firestore"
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

      {/* Delete Member Confirmation Modal */}
      <ConfirmModal
        id="modal-confirm-delete-member"
        isOpen={!!memberToDelete}
        title="Delete Member Profile?"
        message={`Are you sure you want to delete member "${memberToDelete?.fullName}" (${memberToDelete?.memberId}) from Cloud Firestore?`}
        confirmLabel="Delete Member"
        cancelLabel="Cancel"
        isDestructive={true}
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setMemberToDelete(null)}
      />
    </div>
  );
};
