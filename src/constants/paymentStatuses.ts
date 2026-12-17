export const PaymentStatus = {
  UNPAID: 'Unpaid',
  AWAITING_VERIFICATION: 'AwaitingVerification',
  PAID: 'Paid',
  FAILED: 'Failed',
} as const;

export type PaymentStatus = (typeof PaymentStatus)[keyof typeof PaymentStatus];

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  [PaymentStatus.UNPAID]: 'غير مدفوع',
  [PaymentStatus.AWAITING_VERIFICATION]: 'بانتظار مراجعة التحويل',
  [PaymentStatus.PAID]: 'تم الدفع',
  [PaymentStatus.FAILED]: 'فشل الدفع',
};
