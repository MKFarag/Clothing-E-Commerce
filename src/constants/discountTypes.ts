export const DiscountType = {
  PERCENT: 'percent',
  AMOUNT: 'amount',
} as const;

export type DiscountType = (typeof DiscountType)[keyof typeof DiscountType];

export const DISCOUNT_TYPE_LABELS: Record<DiscountType, string> = {
  [DiscountType.PERCENT]: 'نسبة مئوية',
  [DiscountType.AMOUNT]: 'مبلغ ثابت',
};
