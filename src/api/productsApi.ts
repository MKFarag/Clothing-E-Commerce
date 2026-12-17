import type { Product } from '../types';
import { calculateEffectivePrice } from '../utils/pricing';
import { createSeedOffers, createSeedProducts } from './_mock/seed';
import {
  delay,
  generateId,
  readStoredList,
  STORAGE_KEYS,
  writeStoredList,
} from './_mock/storage';

export interface ProductListParams {
  categoryId?: string;
  search?: string;
  onlyActive?: boolean;
  onlyOffers?: boolean;
  sort?: 'newest' | 'price_asc' | 'price_desc';
}

export const productsApi = {
  async list(params: ProductListParams = {}): Promise<Product[]> {
    await delay();
    let products = readStoredList(STORAGE_KEYS.PRODUCTS, createSeedProducts);
    const offers = readStoredList(STORAGE_KEYS.OFFERS, createSeedOffers);

    if (params.onlyActive) {
      products = products.filter((product) => product.isActive);
    }

    if (params.categoryId) {
      products = products.filter(
        (product) => product.categoryId === params.categoryId
      );
    }

    if (params.search?.trim()) {
      const term = params.search.trim().toLowerCase();
      products = products.filter(
        (product) =>
          product.name.toLowerCase().includes(term) ||
          product.description.toLowerCase().includes(term)
      );
    }

    if (params.onlyOffers) {
      products = products.filter(
        (product) => calculateEffectivePrice(product, offers).hasDiscount
      );
    }

    if (params.sort === 'newest') {
      products = [...products].reverse();
    } else if (params.sort === 'price_asc') {
      products = [...products].sort(
        (a, b) =>
          calculateEffectivePrice(a, offers).finalPrice -
          calculateEffectivePrice(b, offers).finalPrice
      );
    } else if (params.sort === 'price_desc') {
      products = [...products].sort(
        (a, b) =>
          calculateEffectivePrice(b, offers).finalPrice -
          calculateEffectivePrice(a, offers).finalPrice
      );
    }

    return products;
  },

  async getById(id: string): Promise<Product> {
    await delay();
    const products = readStoredList(STORAGE_KEYS.PRODUCTS, createSeedProducts);
    const found = products.find((product) => product.id === id);
    if (!found) {
      throw new Error('المنتج غير موجود');
    }
    return found;
  },

  async create(input: Omit<Product, 'id'>): Promise<Product> {
    await delay();
    if (!input.name.trim()) {
      throw new Error('اسم المنتج مطلوب');
    }
    if (input.price < 0) {
      throw new Error('السعر غير صالح');
    }

    const products = readStoredList(STORAGE_KEYS.PRODUCTS, createSeedProducts);
    const created: Product = {
      ...input,
      id: generateId('prod'),
      name: input.name.trim(),
    };
    const next = [...products, created];
    writeStoredList(STORAGE_KEYS.PRODUCTS, next);
    return created;
  },

  async update(
    id: string,
    patch: Partial<Omit<Product, 'id'>>
  ): Promise<Product> {
    await delay();
    const products = readStoredList(STORAGE_KEYS.PRODUCTS, createSeedProducts);
    const index = products.findIndex((product) => product.id === id);
    if (index === -1) {
      throw new Error('المنتج غير موجود');
    }

    const updated: Product = { ...products[index], ...patch };
    const next = [...products];
    next[index] = updated;
    writeStoredList(STORAGE_KEYS.PRODUCTS, next);
    return updated;
  },

  async remove(id: string): Promise<void> {
    await delay();
    const products = readStoredList(STORAGE_KEYS.PRODUCTS, createSeedProducts);
    const next = products.filter((product) => product.id !== id);
    writeStoredList(STORAGE_KEYS.PRODUCTS, next);
  },
};
