export const OrderStatus = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  PREPARING: 'Preparing',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
} as const;

export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  [OrderStatus.PENDING]: 'قيد المراجعة',
  [OrderStatus.CONFIRMED]: 'تم التأكيد',
  [OrderStatus.PREPARING]: 'جاري التجهيز',
  [OrderStatus.SHIPPED]: 'تم الشحن',
  [OrderStatus.DELIVERED]: 'تم التوصيل',
  [OrderStatus.CANCELLED]: 'ملغي',
};
