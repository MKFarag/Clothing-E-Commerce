export const NotificationType = {
  NEW_ORDER: 'NewOrder',
  ORDER_STATUS_CHANGED: 'OrderStatusChanged',
  PAYMENT_CONFIRMED: 'PaymentConfirmed',
} as const;

export type NotificationType =
  (typeof NotificationType)[keyof typeof NotificationType];

export const NOTIFICATION_TYPE_LABELS: Record<NotificationType, string> = {
  [NotificationType.NEW_ORDER]: 'طلب جديد',
  [NotificationType.ORDER_STATUS_CHANGED]: 'تحديث حالة الطلب',
  [NotificationType.PAYMENT_CONFIRMED]: 'تأكيد الدفع',
};
