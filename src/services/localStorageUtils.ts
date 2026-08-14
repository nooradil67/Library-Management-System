/**
 * Local Storage Database Layer for LibriVerse
 * 
 * Provides a structured, robust, offline key-value storage engine
 * with pub-sub event notifications for real-time reactivity across components.
 */

const STORAGE_PREFIX = 'libriverse_';
const DB_EVENT_NAME = 'libriverse_db_sync';

export const STORAGE_KEYS = {
  BOOKS: `${STORAGE_PREFIX}books`,
  MEMBERS: `${STORAGE_PREFIX}members`,
  ISSUES: `${STORAGE_PREFIX}issues`,
  USERS: `${STORAGE_PREFIX}users`,
  CURRENT_USER: `${STORAGE_PREFIX}current_user`,
};

// Event dispatcher for reactive updates across the application
const dbEventTarget = new EventTarget();

export function notifyDbChange(key: string) {
  const event = new CustomEvent(DB_EVENT_NAME, { detail: { key } });
  dbEventTarget.dispatchEvent(event);
}

export function subscribeToDbKey(key: string, callback: () => void): () => void {
  const handler = (e: Event) => {
    const customEvent = e as CustomEvent<{ key: string }>;
    if (!customEvent.detail || customEvent.detail.key === key || customEvent.detail.key === 'ALL') {
      callback();
    }
  };

  dbEventTarget.addEventListener(DB_EVENT_NAME, handler);

  // Also listen to cross-tab storage events if multiple windows are open
  const storageListener = (e: StorageEvent) => {
    if (e.key === key || e.key === null) {
      callback();
    }
  };
  window.addEventListener('storage', storageListener);

  return () => {
    dbEventTarget.removeEventListener(DB_EVENT_NAME, handler);
    window.removeEventListener('storage', storageListener);
  };
}

/**
 * Generates a unique 9-character alphanumeric ID
 */
export function generateLocalId(prefix: string = 'id'): string {
  const timestamp = Date.now().toString(36);
  const randomStr = Math.random().toString(36).substring(2, 7);
  return `${prefix}_${timestamp}${randomStr}`;
}

/**
 * Reads a typed array collection from localStorage
 */
export function getCollection<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    return JSON.parse(raw) as T[];
  } catch (err) {
    console.error(`Failed to read localStorage collection for key "${key}":`, err);
    return [];
  }
}

/**
 * Saves a typed array collection to localStorage and broadcasts an update
 */
export function setCollection<T>(key: string, data: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    notifyDbChange(key);
  } catch (err) {
    console.error(`Failed to save localStorage collection for key "${key}":`, err);
  }
}

/**
 * Reads a single item or config object from localStorage
 */
export function getStoredItem<T>(key: string, defaultValue: T | null = null): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return defaultValue;
    return JSON.parse(raw) as T;
  } catch (err) {
    console.error(`Failed to get stored item for key "${key}":`, err);
    return defaultValue;
  }
}

/**
 * Saves a single item to localStorage
 */
export function setStoredItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    notifyDbChange(key);
  } catch (err) {
    console.error(`Failed to set stored item for key "${key}":`, err);
  }
}

/**
 * Removes an item from localStorage
 */
export function removeStoredItem(key: string): void {
  try {
    localStorage.removeItem(key);
    notifyDbChange(key);
  } catch (err) {
    console.error(`Failed to remove stored item for key "${key}":`, err);
  }
}
