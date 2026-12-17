import { readStoredList, writeStoredList } from './_mock/storage';

const FAVORITES_STORAGE_KEY = 'casual_store_demo_v1:favorites';

export const favoritesApi = {
  async list(): Promise<string[]> {
    return readStoredList<string>(FAVORITES_STORAGE_KEY, () => []);
  },

  async toggle(productId: string): Promise<string[]> {
    const current = readStoredList<string>(FAVORITES_STORAGE_KEY, () => []);
    const exists = current.includes(productId);
    const next = exists
      ? current.filter((id) => id !== productId)
      : [...current, productId];
    writeStoredList(FAVORITES_STORAGE_KEY, next);
    return next;
  },
};
