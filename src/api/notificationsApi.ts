import type { Notification } from '../types';
import { createSeedNotifications } from './_mock/seed';
import {
  delay,
  readStoredList,
  STORAGE_KEYS,
  writeStoredList,
} from './_mock/storage';

function sortByNewest(items: Notification[]): Notification[] {
  return [...items].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export const notificationsApi = {
  async list(): Promise<Notification[]> {
    await delay();
    const items = readStoredList(
      STORAGE_KEYS.NOTIFICATIONS,
      createSeedNotifications
    );
    return sortByNewest(items);
  },

  async markRead(id: string): Promise<Notification> {
    await delay();
    const items = readStoredList(
      STORAGE_KEYS.NOTIFICATIONS,
      createSeedNotifications
    );
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new Error('الإشعار غير موجود');
    }

    const updated: Notification = { ...items[index], isRead: true };
    const next = [...items];
    next[index] = updated;
    writeStoredList(STORAGE_KEYS.NOTIFICATIONS, next);
    return updated;
  },

  async markAllRead(): Promise<Notification[]> {
    await delay();
    const items = readStoredList(
      STORAGE_KEYS.NOTIFICATIONS,
      createSeedNotifications
    );
    const next = items.map((item) => ({ ...item, isRead: true }));
    writeStoredList(STORAGE_KEYS.NOTIFICATIONS, next);
    return sortByNewest(next);
  },
};
