const STORAGE_PREFIX = 'casual_store_demo_v1:';
const memoryFallback = new Map<string, string>();

export const STORAGE_KEYS = {
  USERS: `${STORAGE_PREFIX}users`,
  CATEGORIES: `${STORAGE_PREFIX}categories`,
  PRODUCTS: `${STORAGE_PREFIX}products`,
  OFFERS: `${STORAGE_PREFIX}offers`,
  ORDERS: `${STORAGE_PREFIX}orders`,
  NOTIFICATIONS: `${STORAGE_PREFIX}notifications`,
  EMAIL_LOGS: `${STORAGE_PREFIX}email_logs`,
  SESSION_USER_ID: `${STORAGE_PREFIX}session_user_id`,
} as const;

export function delay(ms = 300): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function getRawItem(key: string): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
  } catch {
    // Fallback to in-memory store when localStorage is unavailable
  }
  return memoryFallback.get(key) ?? null;
}

function setRawItem(key: string, value: string): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
      return;
    }
  } catch {
    // Fallback to in-memory store when localStorage is unavailable
  }
  memoryFallback.set(key, value);
}

function removeRawItem(key: string): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage removal errors
  }
  memoryFallback.delete(key);
}

export function readStoredList<T>(key: string, seedFactory: () => T[]): T[] {
  const raw = getRawItem(key);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        return parsed as T[];
      }
    } catch {
      // Re-seed if stored JSON is corrupted
    }
  }

  const seeded = seedFactory();
  setRawItem(key, JSON.stringify(seeded));
  return seeded;
}

export function writeStoredList<T>(key: string, items: T[]): void {
  setRawItem(key, JSON.stringify(items));
}

export function readSessionUserId(): string | null {
  return getRawItem(STORAGE_KEYS.SESSION_USER_ID);
}

export function writeSessionUserId(userId: string | null): void {
  if (userId) {
    setRawItem(STORAGE_KEYS.SESSION_USER_ID, userId);
  } else {
    removeRawItem(STORAGE_KEYS.SESSION_USER_ID);
  }
}

export function generateId(prefix: string): string {
  const randomPart = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${randomPart}`;
}
