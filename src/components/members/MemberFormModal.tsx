import React, { useState, useEffect } from 'react';
import { X, UserPlus, UserCheck, AlertCircle, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Member } from '../../types';
import { addMember, updateMember } from '../../services/memberService';
import { useToast } from '../../context/ToastContext';

interface MemberFormModalProps {
  isOpen: boolean;
  memberToEdit?: Member | null;
  onClose: () => void;
  onSuccess?: () => void;
}

export const MemberFormModal: React.FC<MemberFormModalProps> = ({
  isOpen,
  memberToEdit,
  onClose,
  onSuccess,
}) => {
  const { success, error } = useToast();
  const isEditing = !!memberToEdit;

  const [formData, setFormData] = useState({
    memberId: '',
    fullName: '',
    email: '',
    phone: '',
    address: '',
    membershipType: 'Student' as 'Student' | 'Faculty' | 'General',
    status: 'Active' as 'Active' | 'Inactive',
    registrationDate: new Date().toISOString().split('T')[0],
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (memberToEdit) {
      setFormData({
        memberId: memberToEdit.memberId || '',
        fullName: memberToEdit.fullName || '',
        email: memberToEdit.email || '',
        phone: memberToEdit.phone || '',
        address: memberToEdit.address || '',
        membershipType: memberToEdit.membershipType || 'Student',
        status: memberToEdit.status || 'Active',
        registrationDate: memberToEdit.registrationDate || new Date().toISOString().split('T')[0],
      });
    } else {
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      setFormData({
        memberId: `MEM-${randomNum}`,
        fullName: '',
        email: '',
        phone: '',
        address: '',
        membershipType: 'Student',
        status: 'Active',
        registrationDate: new Date().toISOString().split('T')[0],
      });
    }
    setErrors({});
  }, [memberToEdit, isOpen]);

  const validate = (): boolean => {
    const errs: Record<string, string> = {};

    if (!formData.fullName.trim()) {
      errs.fullName = 'Full Name is required.';
    }
    if (!formData.email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errs.email = 'Please provide a valid email address.';
    }

    if (!formData.phone.trim()) {
      errs.phone = 'Phone number is required.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      if (isEditing && memberToEdit) {
        await updateMember(memberToEdit.id, {
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          address: formData.address.trim(),
          membershipType: formData.membershipType,
          status: formData.status,
          registrationDate: formData.registrationDate,
        });
        success('Member Updated', `Patron profile for "${formData.fullName}" updated in Firestore.`);
      } else {
        await addMember({
          memberId: formData.memberId.trim() || `MEM-${Math.floor(1000 + Math.random() * 9000)}`,
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          address: formData.address.trim(),
          membershipType: formData.membershipType,
          status: formData.status,
          registrationDate: formData.registrationDate,
        });
        success('Member Registered', `New member "${formData.fullName}" created in Cloud Firestore.`);
      }

      onClose();
      if (onSuccess) onSuccess();
    } catch (err: any) {
      console.error('Member save error:', err);
      error('Operation Failed', err.message || 'Could not save member record to database.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={isSubmitting ? undefined : onClose}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        />

        <motion.div
          id="member-form-modal"
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 sm:p-8 z-10 border border-slate-100 max-h-[90vh] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                {isEditing ? <UserCheck className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {isEditing ? 'Edit Member Information' : 'Register New Library Member'}
                </h3>
                <p className="text-xs text-slate-500">
                  {isEditing
                    ? `Updating Firestore document: ${memberToEdit?.memberId}`
                    : 'Create and assign a patron profile in Firestore'}
                </p>
              </div>
            </div>

            <button
              type="button"
              id="btn-close-member-modal"
              onClick={onClose}
              disabled={isSubmitting}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
            {/* Member ID & Registration Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Member ID Card #
                </label>
                <input
                  type="text"
                  id="input-member-id"
                  value={formData.memberId}
                  onChange={(e) => setFormData({ ...formData, memberId: e.target.value })}
                  placeholder="e.g. MEM-1001"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Registration Date
                </label>
                <input
                  type="date"
                  id="input-member-date"
                  value={formData.registrationDate}
                  onChange={(e) => setFormData({ ...formData, registrationDate: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* Full Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                id="input-member-name"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                placeholder="e.g. Ahmad Raza / Prof. Sarah"
                className={`w-full px-3.5 py-2 text-sm rounded-xl border ${
                  errors.fullName ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
                } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
              />
              {errors.fullName && (
                <p className="text-[11px] text-rose-500 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.fullName}
                </p>
              )}
            </div>

            {/* Email & Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  id="input-member-email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="student@university.edu"
                  className={`w-full px-3.5 py-2 text-sm rounded-xl border ${
                    errors.email ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
                  } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                />
                {errors.email && (
                  <p className="text-[11px] text-rose-500 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  id="input-member-phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+92 300 1234567"
                  className={`w-full px-3.5 py-2 text-sm rounded-xl border ${
                    errors.phone ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
                  } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                />
                {errors.phone && (
                  <p className="text-[11px] text-rose-500 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.phone}
                  </p>
                )}
              </div>
            </div>

            {/* Membership Type & Status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Membership Type <span className="text-rose-500">*</span>
                </label>
                <select
                  id="select-member-type"
                  value={formData.membershipType}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      membershipType: e.target.value as 'Student' | 'Faculty' | 'General',
                    })
                  }
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="Student">Student (Standard privileges)</option>
                  <option value="Faculty">Faculty (Extended borrowing period)</option>
                  <option value="General">General / Alumni</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Account Status <span className="text-rose-500">*</span>
                </label>
                <select
                  id="select-member-status"
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      status: e.target.value as 'Active' | 'Inactive',
                    })
                  }
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="Active">Active (Eligible to borrow books)</option>
                  <option value="Inactive">Inactive (Suspended / On Hold)</option>
                </select>
              </div>
            </div>

            {/* Address */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Department / Address
              </label>
              <input
                type="text"
                id="input-member-address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="e.g. Department of Computer Science / Hostel 4"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Modal Footer Controls */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                id="btn-cancel-member-form"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 rounded-xl transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="btn-submit-member-form"
                disabled={isSubmitting}
                className="px-5 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-xl shadow-xs transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Saving to Firestore...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    {isEditing ? 'Save Changes' : 'Register Member'}
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
