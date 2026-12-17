import type {
  DiscountType,
  NotificationType,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  UserRole,
} from '../constants';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
}

export interface ProductVariant {
  size: string;
  color: string;
  stock: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  price: number;
  images: string[];
  variants: ProductVariant[];
  isActive: boolean;
}

export interface Offer {
  id: string;
  title: string;
  discountType: DiscountType;
  value: number;
  startDate: string;
  endDate: string;
  productIds: string[];
}

export interface ShippingAddress {
  name: string;
  phone: string;
  governorate: string;
  city: string;
  address: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  size: string;
  color: string;
  unitPrice: number;
  effectiveUnitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  number: string;
  customerId: string;
  items: OrderItem[];
  subtotal: number;
  discountTotal: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  shippingAddress: ShippingAddress;
  shippingCompany?: string;
  trackingNumber?: string;
  paymentProofName?: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  type: NotificationType;
  message: string;
  orderId?: string;
  isRead: boolean;
  createdAt: string;
}

export interface EmailLog {
  id: string;
  to: string;
  subject: string;
  body: string;
  createdAt: string;
}

export interface EffectivePriceResult {
  originalPrice: number;
  finalPrice: number;
  discountAmount: number;
  discountPercent: number;
  hasDiscount: boolean;
  offer: Offer | null;
}
