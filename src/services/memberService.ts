import { Member } from '../types';
import {
  STORAGE_KEYS,
  getCollection,
  setCollection,
  subscribeToDbKey,
  generateLocalId,
} from './localStorageUtils';

/**
 * Subscribes to Members changes in localStorage.
 * Invokes callback immediately with initial data and on every subsequent change.
 */
export const subscribeToMembers = (
  callback: (members: Member[]) => void,
  onError?: (err: Error) => void
): (() => void) => {
  const fetchAndEmit = () => {
    try {
      const members = getCollection<Member>(STORAGE_KEYS.MEMBERS);
      members.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      callback(members);
    } catch (err: any) {
      console.error('subscribeToMembers error:', err);
      if (onError) onError(err);
    }
  };

  fetchAndEmit();
  return subscribeToDbKey(STORAGE_KEYS.MEMBERS, fetchAndEmit);
};

export const getAllMembers = async (): Promise<Member[]> => {
  const members = getCollection<Member>(STORAGE_KEYS.MEMBERS);
  members.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return members;
};

export const getMemberById = async (id: string): Promise<Member | null> => {
  const members = getCollection<Member>(STORAGE_KEYS.MEMBERS);
  return members.find((m) => m.id === id) || null;
};

export const addMember = async (
  memberData: Omit<Member, 'id' | 'createdAt'> & { createdAt?: string }
): Promise<string> => {
  const members = getCollection<Member>(STORAGE_KEYS.MEMBERS);
  const newId = generateLocalId('mem');

  const newMember: Member = {
    ...memberData,
    id: newId,
    memberId: memberData.memberId || `MEM-${newId.substring(newId.length - 4).toUpperCase()}`,
    registrationDate: memberData.registrationDate || new Date().toISOString().split('T')[0],
    status: memberData.status || 'Active',
    createdAt: memberData.createdAt || new Date().toISOString(),
  };

  members.unshift(newMember);
  setCollection(STORAGE_KEYS.MEMBERS, members);
  return newId;
};

export const updateMember = async (
  id: string,
  memberData: Partial<Member>
): Promise<void> => {
  const members = getCollection<Member>(STORAGE_KEYS.MEMBERS);
  const index = members.findIndex((m) => m.id === id);
  if (index === -1) {
    throw new Error(`Member with id "${id}" not found.`);
  }

  const existing = members[index];
  const updatedMember: Member = {
    ...existing,
    ...memberData,
    id,
    updatedAt: new Date().toISOString(),
  };

  members[index] = updatedMember;
  setCollection(STORAGE_KEYS.MEMBERS, members);
};

export const deleteMember = async (id: string): Promise<void> => {
  const members = getCollection<Member>(STORAGE_KEYS.MEMBERS);
  const filtered = members.filter((m) => m.id !== id);
  setCollection(STORAGE_KEYS.MEMBERS, filtered);
};

export const seedSampleMembers = async (): Promise<number> => {
  const sampleMembers: Array<Omit<Member, 'id' | 'createdAt'>> = [
    {
      memberId: 'MEM-2001',
      fullName: 'Ahmad Raza',
      email: 'ahmad.raza@university.edu.pk',
      phone: '+92 300 1234567',
      address: 'Department of Computer Science, Room 302',
      membershipType: 'Student',
      registrationDate: '2025-09-10',
      status: 'Active',
    },
    {
      memberId: 'MEM-2002',
      fullName: 'Dr. Sarah Tariq',
      email: 's.tariq@faculty.university.edu',
      phone: '+92 312 9876543',
      address: 'Software Engineering Faculty Block B',
      membershipType: 'Faculty',
      registrationDate: '2024-01-15',
      status: 'Active',
    },
    {
      memberId: 'MEM-2003',
      fullName: 'Zainab Fatima',
      email: 'zainab.fatima@student.edu.pk',
      phone: '+92 333 4567890',
      address: 'Hostel No. 4, Room 12',
      membershipType: 'Student',
      registrationDate: '2025-10-01',
      status: 'Active',
    },
    {
      memberId: 'MEM-2004',
      fullName: 'Muhammad Usman',
      email: 'usman.research@alumni.org',
      phone: '+92 345 6789012',
      address: 'Alumni House, Main Campus',
      membershipType: 'General',
      registrationDate: '2025-02-20',
      status: 'Active',
    },
  ];

  let added = 0;
  for (const m of sampleMembers) {
    await addMember(m);
    added++;
  }
  return added;
};
