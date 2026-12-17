import type { Category } from '../types';
import { createSeedCategories, createSeedProducts } from './_mock/seed';
import {
  delay,
  generateId,
  readStoredList,
  STORAGE_KEYS,
  writeStoredList,
} from './_mock/storage';

function toSlug(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-');
}

export const categoriesApi = {
  async list(): Promise<Category[]> {
    await delay();
    return readStoredList(STORAGE_KEYS.CATEGORIES, createSeedCategories);
  },

  async getById(id: string): Promise<Category | null> {
    await delay();
    const categories = readStoredList(
      STORAGE_KEYS.CATEGORIES,
      createSeedCategories
    );
    return categories.find((category) => category.id === id) ?? null;
  },

  async create(input: { name: string; description?: string }): Promise<Category> {
    await delay();
    const name = input.name.trim();
    if (!name) {
      throw new Error('اسم القسم مطلوب');
    }

    const categories = readStoredList(
      STORAGE_KEYS.CATEGORIES,
      createSeedCategories
    );
    if (categories.some((cat) => cat.name.trim() === name)) {
      throw new Error('هذا القسم موجود بالفعل');
    }

    const created: Category = {
      id: generateId('cat'),
      name,
      slug: toSlug(name) || generateId('slug'),
      description: input.description?.trim() ?? '',
    };
    writeStoredList(STORAGE_KEYS.CATEGORIES, [...categories, created]);
    return created;
  },

  async update(
    id: string,
    patch: { name?: string; description?: string }
  ): Promise<Category> {
    await delay();
    const categories = readStoredList(
      STORAGE_KEYS.CATEGORIES,
      createSeedCategories
    );
    const index = categories.findIndex((cat) => cat.id === id);
    if (index === -1) {
      throw new Error('القسم غير موجود');
    }

    const nextName = patch.name !== undefined ? patch.name.trim() : categories[index].name;
    if (!nextName) {
      throw new Error('اسم القسم مطلوب');
    }

    const duplicate = categories.some(
      (cat, idx) => idx !== index && cat.name.trim() === nextName
    );
    if (duplicate) {
      throw new Error('يوجد قسم آخر بنفس الاسم');
    }

    const updated: Category = {
      ...categories[index],
      name: nextName,
      slug: toSlug(nextName) || categories[index].slug,
      description:
        patch.description !== undefined
          ? patch.description.trim()
          : categories[index].description,
    };
    const next = [...categories];
    next[index] = updated;
    writeStoredList(STORAGE_KEYS.CATEGORIES, next);
    return updated;
  },

  async remove(id: string): Promise<void> {
    await delay();
    const categories = readStoredList(
      STORAGE_KEYS.CATEGORIES,
      createSeedCategories
    );
    const products = readStoredList(STORAGE_KEYS.PRODUCTS, createSeedProducts);
    if (products.some((product) => product.categoryId === id)) {
      throw new Error('لا يمكن حذف قسم يحتوي على منتجات حالية');
    }

    const next = categories.filter((cat) => cat.id !== id);
    writeStoredList(STORAGE_KEYS.CATEGORIES, next);
  },
};
