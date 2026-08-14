import React from 'react';
import { X, User, Mail, Phone, MapPin, Calendar, ShieldCheck, CheckCircle2, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Member } from '../../types';
import { Badge } from '../common/Badge';

interface MemberDetailModalProps {
  member: Member | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (member: Member) => void;
}

export const MemberDetailModal: React.FC<MemberDetailModalProps> = ({
  member,
  isOpen,
  onClose,
  onEdit,
}) => {
  if (!isOpen || !member) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        />

        <motion.div
          id="member-detail-modal"
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 sm:p-7 z-10 border border-slate-100"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-lg flex-shrink-0">
                {member.fullName.charAt(0).toUpperCase()}
              </div>
              <div>
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-indigo-600">
                  {member.memberId}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                  {member.fullName}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="primary" size="sm">
                    {member.membershipType}
                  </Badge>
                  <Badge
                    variant={member.status === 'Active' ? 'success' : 'danger'}
                    size="sm"
                    dot
                  >
                    {member.status}
                  </Badge>
                </div>
              </div>
            </div>

            <button
              type="button"
              id="btn-close-member-detail"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg transition-colors -mr-1 -mt-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="py-4 space-y-3.5 text-sm">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
              <Mail className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] text-slate-500 font-medium">Email Address</p>
                <p className="text-xs font-semibold text-slate-800 truncate">{member.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
              <Phone className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] text-slate-500 font-medium">Phone Number</p>
                <p className="text-xs font-semibold text-slate-800 font-mono">{member.phone}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
              <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] text-slate-500 font-medium">Department / Address</p>
                <p className="text-xs font-semibold text-slate-800">
                  {member.address || 'Campus Resident'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
              <Calendar className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] text-slate-500 font-medium">Registration Date</p>
                <p className="text-xs font-semibold text-slate-800">
                  {new Date(member.registrationDate).toLocaleDateString(undefined, {
                    dateStyle: 'long',
                  })}
                </p>
              </div>
            </div>

            <p className="text-[10px] text-slate-400 font-mono">
              Record ID: {member.id}
            </p>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
            {onEdit && (
              <button
                type="button"
                id="btn-edit-from-member-detail"
                onClick={() => {
                  onClose();
                  onEdit(member);
                }}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
              >
                Edit Details
              </button>
            )}
            <button
              type="button"
              id="btn-close-member-detail-btn"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
            >
              Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
