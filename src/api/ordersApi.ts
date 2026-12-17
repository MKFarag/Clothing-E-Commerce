import {
  NotificationType,
  OrderStatus,
  PAYMENT_METHOD_LABELS,
  PaymentMethod,
  PaymentStatus,
  UserRole,
} from '../constants';
import type {
  EmailLog,
  Notification,
  Order,
  OrderItem,
  ShippingAddress,
} from '../types';
import { formatPrice, normalizeDigits, toArabicDigits } from '../utils/format';
import { calculateEffectivePrice } from '../utils/pricing';
import {
  createSeedEmailLogs,
  createSeedNotifications,
  createSeedOffers,
  createSeedOrders,
  createSeedProducts,
  createSeedUsers,
} from './_mock/seed';
import {
  delay,
  generateId,
  readSessionUserId,
  readStoredList,
  STORAGE_KEYS,
  writeStoredList,
} from './_mock/storage';

export interface CreateOrderItemInput {
  productId: string;
  size: string;
  color: string;
  quantity: number;
}

export interface CreateOrderInput {
  customerId?: string;
  items: CreateOrderItemInput[];
  paymentMethod: PaymentMethod;
  shippingAddress: ShippingAddress;
  paymentProofName?: string;
}

export interface OrderListParams {
  status?: OrderStatus;
  search?: string;
}

function sortOrdersNewest(orders: Order[]): Order[] {
  return [...orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

function nextOrderNumber(orders: Order[]): string {
  const maxNumber = orders.reduce((max, order) => {
    const parsed = Number.parseInt(order.number, 10);
    return Number.isNaN(parsed) ? max : Math.max(max, parsed);
  }, 1000);
  return String(maxNumber + 1);
}

export const ordersApi = {
  async create(input: CreateOrderInput): Promise<Order> {
    await delay();
    const customerId = input.customerId ?? readSessionUserId();
    if (!customerId) {
      throw new Error('يجب تسجيل الدخول أولاً لإتمام الطلب');
    }

    if (!input.items.length) {
      throw new Error('سلة التسوق فارغة');
    }

    const { name, phone, governorate, city, address } = input.shippingAddress;
    if (!name.trim() || !phone.trim() || !governorate.trim() || !city.trim() || !address.trim()) {
      throw new Error('يرجى استكمال بيانات عنوان التوصيل');
    }

    const products = readStoredList(STORAGE_KEYS.PRODUCTS, createSeedProducts).map(
      (product) => ({
        ...product,
        variants: product.variants.map((variant) => ({ ...variant })),
      })
    );
    const offers = readStoredList(STORAGE_KEYS.OFFERS, createSeedOffers);
    const orders = readStoredList(STORAGE_KEYS.ORDERS, createSeedOrders);
    const users = readStoredList(STORAGE_KEYS.USERS, createSeedUsers);
    const notifications = readStoredList(
      STORAGE_KEYS.NOTIFICATIONS,
      createSeedNotifications
    );
    const emailLogs = readStoredList(
      STORAGE_KEYS.EMAIL_LOGS,
      createSeedEmailLogs
    );

    const orderItems: OrderItem[] = [];

    for (const reqItem of input.items) {
      const product = products.find((p) => p.id === reqItem.productId);
      if (!product || !product.isActive) {
        throw new Error('أحد المنتجات المختارة غير متاح حالياً');
      }

      const variant = product.variants.find(
        (v) => v.size === reqItem.size && v.color === reqItem.color
      );
      if (!variant) {
        throw new Error(`المقاس أو اللون المختار غير متوفر للمنتج: ${product.name}`);
      }

      if (reqItem.quantity < 1 || variant.stock < reqItem.quantity) {
        throw new Error(`الكمية المطلوبة غير متوفرة حالياً للمنتج: ${product.name}`);
      }

      variant.stock -= reqItem.quantity;

      const pricing = calculateEffectivePrice(product, offers);
      orderItems.push({
        productId: product.id,
        productName: product.name,
        size: reqItem.size,
        color: reqItem.color,
        unitPrice: pricing.originalPrice,
        effectiveUnitPrice: pricing.finalPrice,
        quantity: reqItem.quantity,
        lineTotal: pricing.finalPrice * reqItem.quantity,
      });
    }

    const subtotal = orderItems.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );
    // Shipping fee is intentionally excluded; handled separately by an external courier.
    const total = orderItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const discountTotal = Math.max(0, subtotal - total);

    const orderNumber = nextOrderNumber(orders);
    const createdAt = new Date().toISOString();
    const paymentStatus =
      input.paymentMethod === PaymentMethod.CASH_ON_DELIVERY
        ? PaymentStatus.UNPAID
        : PaymentStatus.AWAITING_VERIFICATION;

    const newOrder: Order = {
      id: generateId('ord'),
      number: orderNumber,
      customerId,
      items: orderItems,
      subtotal,
      discountTotal,
      total,
      paymentMethod: input.paymentMethod,
      paymentStatus,
      status: OrderStatus.PENDING,
      shippingAddress: {
        name: name.trim(),
        phone: phone.trim(),
        governorate: governorate.trim(),
        city: city.trim(),
        address: address.trim(),
      },
      paymentProofName: input.paymentProofName?.trim() || undefined,
      createdAt,
    };

    const newNotification: Notification = {
      id: generateId('notif'),
      type: NotificationType.NEW_ORDER,
      message: `طلب جديد #${toArabicDigits(orderNumber)} بقيمة ${formatPrice(total)}`,
      orderId: newOrder.id,
      isRead: false,
      createdAt,
    };

    const ownerEmail =
      users.find((u) => u.role === UserRole.OWNER)?.email ?? 'owner@demo.com';
    const newEmailLog: EmailLog = {
      id: generateId('email'),
      to: ownerEmail,
      subject: `طلب جديد #${orderNumber}`,
      body: `تم تسجيل طلب جديد #${toArabicDigits(orderNumber)} من ${newOrder.shippingAddress.name} بقيمة ${formatPrice(total)} عبر ${PAYMENT_METHOD_LABELS[input.paymentMethod]} (رسوم الشحن تُحدد وتُحصل بواسطة شركة الشحن).`,
      createdAt,
    };

    writeStoredList(STORAGE_KEYS.PRODUCTS, products);
    writeStoredList(STORAGE_KEYS.ORDERS, [newOrder, ...orders]);
    writeStoredList(STORAGE_KEYS.NOTIFICATIONS, [newNotification, ...notifications]);
    writeStoredList(STORAGE_KEYS.EMAIL_LOGS, [newEmailLog, ...emailLogs]);

    return newOrder;
  },

  async listMine(customerId?: string): Promise<Order[]> {
    await delay();
    const targetId = customerId ?? readSessionUserId();
    if (!targetId) {
      return [];
    }

    const orders = readStoredList(STORAGE_KEYS.ORDERS, createSeedOrders);
    return sortOrdersNewest(
      orders.filter((order) => order.customerId === targetId)
    );
  },

  async listAll(params: OrderListParams = {}): Promise<Order[]> {
    await delay();
    let orders = readStoredList(STORAGE_KEYS.ORDERS, createSeedOrders);

    if (params.status) {
      orders = orders.filter((order) => order.status === params.status);
    }

    if (params.search?.trim()) {
      const term = normalizeDigits(params.search.trim())
        .replace(/^#/, '')
        .toLowerCase();
      orders = orders.filter(
        (order) =>
          order.number.toLowerCase().includes(term) ||
          order.shippingAddress.name.toLowerCase().includes(term) ||
          normalizeDigits(order.shippingAddress.phone)
            .toLowerCase()
            .includes(term)
      );
    }

    return sortOrdersNewest(orders);
  },

  async get(id: string): Promise<Order> {
    await delay();
    const orders = readStoredList(STORAGE_KEYS.ORDERS, createSeedOrders);
    const found = orders.find((order) => order.id === id);
    if (!found) {
      throw new Error('الطلب غير موجود');
    }
    return found;
  },

  async updateStatus(id: string, status: OrderStatus): Promise<Order> {
    await delay();
    const orders = readStoredList(STORAGE_KEYS.ORDERS, createSeedOrders);
    const index = orders.findIndex((order) => order.id === id);
    if (index === -1) {
      throw new Error('الطلب غير موجود');
    }

    const current = orders[index];
    if (
      status === OrderStatus.CANCELLED &&
      current.status !== OrderStatus.CANCELLED
    ) {
      const products = readStoredList(STORAGE_KEYS.PRODUCTS, createSeedProducts).map(
        (product) => ({
          ...product,
          variants: product.variants.map((variant) => ({ ...variant })),
        })
      );
      for (const item of current.items) {
        const product = products.find((p) => p.id === item.productId);
        const variant = product?.variants.find(
          (v) => v.size === item.size && v.color === item.color
        );
        if (variant) {
          variant.stock += item.quantity;
        }
      }
      writeStoredList(STORAGE_KEYS.PRODUCTS, products);
    }

    const updated: Order = { ...current, status };
    const next = [...orders];
    next[index] = updated;
    writeStoredList(STORAGE_KEYS.ORDERS, next);
    return updated;
  },

  async setShipping(
    id: string,
    shippingCompany: string,
    trackingNumber: string
  ): Promise<Order> {
    await delay();
    if (!shippingCompany.trim() || !trackingNumber.trim()) {
      throw new Error('يرجى إدخال اسم شركة الشحن ورقم التتبع');
    }

    const orders = readStoredList(STORAGE_KEYS.ORDERS, createSeedOrders);
    const index = orders.findIndex((order) => order.id === id);
    if (index === -1) {
      throw new Error('الطلب غير موجود');
    }

    const updated: Order = {
      ...orders[index],
      shippingCompany: shippingCompany.trim(),
      trackingNumber: trackingNumber.trim(),
    };
    const next = [...orders];
    next[index] = updated;
    writeStoredList(STORAGE_KEYS.ORDERS, next);
    return updated;
  },

  async confirmPayment(
    id: string,
    paymentStatus: PaymentStatus = PaymentStatus.PAID
  ): Promise<Order> {
    await delay();
    const orders = readStoredList(STORAGE_KEYS.ORDERS, createSeedOrders);
    const index = orders.findIndex((order) => order.id === id);
    if (index === -1) {
      throw new Error('الطلب غير موجود');
    }

    const updated: Order = { ...orders[index], paymentStatus };
    const next = [...orders];
    next[index] = updated;
    writeStoredList(STORAGE_KEYS.ORDERS, next);
    return updated;
  },
};
