import type { EffectivePriceResult, Offer, Product } from '../types';
import { calculateEffectivePrice, isOfferActive } from '../utils/pricing';
import { createSeedOffers } from './_mock/seed';
import {
  delay,
  generateId,
  readStoredList,
  STORAGE_KEYS,
  writeStoredList,
} from './_mock/storage';

export function getEffectivePrice(
  product: Product,
  offers?: Offer[]
): EffectivePriceResult {
  const activeOffersSource =
    offers ?? readStoredList(STORAGE_KEYS.OFFERS, createSeedOffers);
  return calculateEffectivePrice(product, activeOffersSource);
}

export const offersApi = {
  async list(): Promise<Offer[]> {
    await delay();
    return readStoredList(STORAGE_KEYS.OFFERS, createSeedOffers);
  },

  async listActive(): Promise<Offer[]> {
    await delay();
    const offers = readStoredList(STORAGE_KEYS.OFFERS, createSeedOffers);
    return offers.filter((offer) => isOfferActive(offer));
  },

  async getById(id: string): Promise<Offer> {
    await delay();
    const offers = readStoredList(STORAGE_KEYS.OFFERS, createSeedOffers);
    const found = offers.find((offer) => offer.id === id);
    if (!found) {
      throw new Error('العرض غير موجود');
    }
    return found;
  },

  async create(input: Omit<Offer, 'id'>): Promise<Offer> {
    await delay();
    if (!input.title.trim()) {
      throw new Error('عنوان العرض مطلوب');
    }
    if (input.value <= 0) {
      throw new Error('قيمة الخصم يجب أن تكون أكبر من صفر');
    }

    const offers = readStoredList(STORAGE_KEYS.OFFERS, createSeedOffers);
    const created: Offer = {
      ...input,
      id: generateId('offer'),
      title: input.title.trim(),
    };
    const next = [created, ...offers];
    writeStoredList(STORAGE_KEYS.OFFERS, next);
    return created;
  },

  async update(id: string, patch: Partial<Omit<Offer, 'id'>>): Promise<Offer> {
    await delay();
    const offers = readStoredList(STORAGE_KEYS.OFFERS, createSeedOffers);
    const index = offers.findIndex((offer) => offer.id === id);
    if (index === -1) {
      throw new Error('العرض غير موجود');
    }

    const updated: Offer = { ...offers[index], ...patch };
    const next = [...offers];
    next[index] = updated;
    writeStoredList(STORAGE_KEYS.OFFERS, next);
    return updated;
  },

  async remove(id: string): Promise<void> {
    await delay();
    const offers = readStoredList(STORAGE_KEYS.OFFERS, createSeedOffers);
    const next = offers.filter((offer) => offer.id !== id);
    writeStoredList(STORAGE_KEYS.OFFERS, next);
  },
};
