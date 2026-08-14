import React, { createContext, useContext, useEffect, useState } from 'react';
import { UserProfile } from '../types';
import {
  STORAGE_KEYS,
  getCollection,
  setCollection,
  getStoredItem,
  setStoredItem,
  removeStoredItem,
  generateLocalId,
} from '../services/localStorageUtils';

export interface LocalUser {
  uid: string;
  email: string;
  displayName: string;
  password?: string;
  role: 'Admin' | 'Librarian' | 'Staff';
  createdAt: string;
}

interface AuthContextType {
  currentUser: { uid: string; email: string; displayName: string } | null;
  userProfile: UserProfile | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (fullName: string, email: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;
  updateName: (fullName: string) => Promise<void>;
}

const DEFAULT_USERS: LocalUser[] = [
  {
    uid: 'usr_librarian_admin',
    email: 'librarian@university.edu',
    displayName: 'Head Librarian (Admin)',
    password: 'lib123456',
    role: 'Librarian',
    createdAt: '2025-01-01T00:00:00.000Z',
  },
];

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<{ uid: string; email: string; displayName: string } | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Initialize and check persistent session on mount
  useEffect(() => {
    try {
      // Ensure default users list exists in localStorage
      let storedUsers = getCollection<LocalUser>(STORAGE_KEYS.USERS);
      if (storedUsers.length === 0) {
        setCollection(STORAGE_KEYS.USERS, DEFAULT_USERS);
        storedUsers = DEFAULT_USERS;
      }

      // Check if session was active
      const sessionUser = getStoredItem<LocalUser>(STORAGE_KEYS.CURRENT_USER);
      if (sessionUser) {
        // Verify user still exists in database
        const match = storedUsers.find((u) => u.email.toLowerCase() === sessionUser.email.toLowerCase());
        if (match) {
          setCurrentUser({
            uid: match.uid,
            email: match.email,
            displayName: match.displayName,
          });
          setUserProfile({
            uid: match.uid,
            fullName: match.displayName,
            email: match.email,
            role: match.role || 'Librarian',
            createdAt: match.createdAt,
          });
        } else {
          removeStoredItem(STORAGE_KEYS.CURRENT_USER);
        }
      }
    } catch (err) {
      console.error('Error restoring local auth session:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, pass: string) => {
    // Artificial small async pause for natural UI responsiveness
    await new Promise((r) => setTimeout(r, 150));

    const cleanEmail = email.trim().toLowerCase();
    let users = getCollection<LocalUser>(STORAGE_KEYS.USERS);

    if (users.length === 0) {
      setCollection(STORAGE_KEYS.USERS, DEFAULT_USERS);
      users = DEFAULT_USERS;
    }

    const matchedUser = users.find((u) => u.email.toLowerCase() === cleanEmail);

    if (!matchedUser) {
      throw new Error('No user account found with this email address.');
    }

    if (matchedUser.password && matchedUser.password !== pass) {
      throw new Error('Incorrect password. Please verify your credentials.');
    }

    const authPayload: LocalUser = {
      uid: matchedUser.uid,
      email: matchedUser.email,
      displayName: matchedUser.displayName,
      role: matchedUser.role,
      createdAt: matchedUser.createdAt,
    };

    setStoredItem(STORAGE_KEYS.CURRENT_USER, authPayload);

    setCurrentUser({
      uid: matchedUser.uid,
      email: matchedUser.email,
      displayName: matchedUser.displayName,
    });

    setUserProfile({
      uid: matchedUser.uid,
      fullName: matchedUser.displayName,
      email: matchedUser.email,
      role: matchedUser.role || 'Librarian',
      createdAt: matchedUser.createdAt,
    });
  };

  const register = async (fullName: string, email: string, pass: string) => {
    await new Promise((r) => setTimeout(r, 150));

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = fullName.trim();

    const users = getCollection<LocalUser>(STORAGE_KEYS.USERS);
    const existing = users.find((u) => u.email.toLowerCase() === cleanEmail);

    if (existing) {
      throw new Error('An account with this email address is already registered. Please sign in.');
    }

    const newUid = generateLocalId('usr');
    const newUser: LocalUser = {
      uid: newUid,
      email: email.trim(),
      displayName: cleanName,
      password: pass,
      role: 'Librarian',
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    setCollection(STORAGE_KEYS.USERS, users);

    // Automatically sign in
    const authPayload: LocalUser = {
      uid: newUser.uid,
      email: newUser.email,
      displayName: newUser.displayName,
      role: newUser.role,
      createdAt: newUser.createdAt,
    };
    setStoredItem(STORAGE_KEYS.CURRENT_USER, authPayload);

    setCurrentUser({
      uid: newUser.uid,
      email: newUser.email,
      displayName: newUser.displayName,
    });

    setUserProfile({
      uid: newUser.uid,
      fullName: newUser.displayName,
      email: newUser.email,
      role: newUser.role,
      createdAt: newUser.createdAt,
    });
  };

  const logout = async () => {
    removeStoredItem(STORAGE_KEYS.CURRENT_USER);
    setCurrentUser(null);
    setUserProfile(null);
  };

  const updateName = async (fullName: string) => {
    if (!currentUser) throw new Error('User not authenticated');
    const trimmed = fullName.trim();
    if (!trimmed) throw new Error('Name cannot be empty');

    const users = getCollection<LocalUser>(STORAGE_KEYS.USERS);
    const userIndex = users.findIndex((u) => u.uid === currentUser.uid);

    if (userIndex !== -1) {
      users[userIndex].displayName = trimmed;
      setCollection(STORAGE_KEYS.USERS, users);
    }

    const updatedUser = { ...currentUser, displayName: trimmed };
    setCurrentUser(updatedUser);
    setStoredItem(STORAGE_KEYS.CURRENT_USER, updatedUser);

    setUserProfile((prev) => (prev ? { ...prev, fullName: trimmed } : null));
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userProfile,
        loading,
        login,
        register,
        logout,
        updateName,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
