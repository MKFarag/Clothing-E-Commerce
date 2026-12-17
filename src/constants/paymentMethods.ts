export const PaymentMethod = {
  CASH_ON_DELIVERY: 'CashOnDelivery',
  INSTAPAY: 'InstaPay',
  VODAFONE_CASH: 'VodafoneCash',
} as const;

export type PaymentMethod = (typeof PaymentMethod)[keyof typeof PaymentMethod];

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  [PaymentMethod.CASH_ON_DELIVERY]: 'الدفع عند الاستلام',
  [PaymentMethod.INSTAPAY]: 'إنستاباي',
  [PaymentMethod.VODAFONE_CASH]: 'فودافون كاش',
};

export const OWNER_PAYMENT_NUMBER = '01000000000';
