import { DiscountType } from '../constants';
import type { EffectivePriceResult, Offer, Product } from '../types';
import { formatPrice, toArabicDigits } from './format';

export type OfferStatusKind = 'active' | 'upcoming' | 'expired';

function parseOfferBoundary(value: string, boundary: 'start' | 'end'): number {
  const trimmed = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const suffix = boundary === 'start' ? 'T00:00:00.000' : 'T23:59:59.999';
    return new Date(`${trimmed}${suffix}`).getTime();
  }
  return new Date(trimmed).getTime();
}

export function getOfferStatus(
  offer: Offer,
  now: Date = new Date()
): OfferStatusKind {
  const start = parseOfferBoundary(offer.startDate, 'start');
  const end = parseOfferBoundary(offer.endDate, 'end');
  const current = now.getTime();

  if (Number.isNaN(start) || Number.isNaN(end)) return 'expired';
  if (current < start) return 'upcoming';
  if (current > end) return 'expired';
  return 'active';
}

export function isOfferActive(offer: Offer, now: Date = new Date()): boolean {
  return getOfferStatus(offer, now) === 'active';
}

export function calculateEffectivePrice(
  product: Product,
  offers: Offer[],
  now: Date = new Date()
): EffectivePriceResult {
  const originalPrice = Math.max(0, product.price);
  const matchingOffers = offers.filter(
    (offer) => isOfferActive(offer, now) && offer.productIds.includes(product.id)
  );

  let bestPrice = originalPrice;
  let appliedOffer: Offer | null = null;

  for (const offer of matchingOffers) {
    const rawDiscounted =
      offer.discountType === DiscountType.PERCENT
        ? Math.round(originalPrice * (1 - offer.value / 100))
        : originalPrice - offer.value;

    const candidatePrice = Math.max(0, rawDiscounted);
    if (candidatePrice < bestPrice) {
      bestPrice = candidatePrice;
      appliedOffer = offer;
    }
  }

  const discountAmount = Math.max(0, originalPrice - bestPrice);
  const discountPercent =
    originalPrice > 0 ? Math.round((discountAmount / originalPrice) * 100) : 0;

  return {
    originalPrice,
    finalPrice: bestPrice,
    discountAmount,
    discountPercent,
    hasDiscount: bestPrice < originalPrice,
    offer: appliedOffer,
  };
}

export function formatOfferBadge(pricing: EffectivePriceResult): string {
  if (!pricing.hasDiscount || !pricing.offer) return '';
  if (pricing.offer.discountType === DiscountType.PERCENT) {
    return `خصم ${toArabicDigits(pricing.offer.value)}٪`;
  }
  return `خصم ${formatPrice(pricing.offer.value)}`;
}
