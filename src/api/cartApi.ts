import { readStoredList, writeStoredList } from './_mock/storage';

export interface StoredCartItem {
  productId: string;
  size: string;
  color: string;
  quantity: number;
}

const CART_STORAGE_KEY = 'casual_store_demo_v1:cart';

export const cartApi = {
  async list(): Promise<StoredCartItem[]> {
    return readStoredList<StoredCartItem>(CART_STORAGE_KEY, () => []);
  },

  async save(items: StoredCartItem[]): Promise<StoredCartItem[]> {
    writeStoredList(CART_STORAGE_KEY, items);
    return items;
  },

  async clear(): Promise<void> {
    writeStoredList<StoredCartItem>(CART_STORAGE_KEY, []);
  },
};
