import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { notificationsApi, ordersApi, productsApi } from '../../api';
import { useToast } from '../../components/ui';
import { EGYPT_GOVERNORATES, PaymentMethod } from '../../constants';
import type { Notification, Order } from '../../types';
import { toArabicDigits } from '../../utils/format';

interface DashboardContextValue {
  notifications: Notification[];
  unreadCount: number;
  loadingNotifications: boolean;
  notificationsError: string | null;
  dataVersion: number;
  simulatingOrder: boolean;
  refreshNotifications: () => Promise<void>;
  notifyDataChanged: () => void;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  simulateNewOrder: () => Promise<Order | null>;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

const DEMO_CUSTOMERS = [
  { name: 'سارة خالد', phone: '01098765432', city: 'المعادي', address: '١٤ شارع ١٠، المعادي الجديدة' },
  { name: 'ندى مصطفى', phone: '01155443322', city: 'الشيخ زايد', address: 'كمبوند الياسمين، فيلا ٢٢' },
  { name: 'ليلى حسن', phone: '01233445566', city: 'سموحة', address: '٣١ شارع فوزي معاذ، الدور الخامس' },
  { name: 'ملك عماد', phone: '01511223344', city: 'مصر الجديدة', address: '٩ شارع الميرغني، الدور الثالث' },
] as const;

const PAYMENT_CHOICES: PaymentMethod[] = [
  PaymentMethod.CASH_ON_DELIVERY,
  PaymentMethod.INSTAPAY,
  PaymentMethod.VODAFONE_CASH,
];

function pickRandom<T>(list: readonly T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

export function DashboardProvider({ children }: { children: ReactNode }) {
  const { showToast } = useToast();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loadingNotifications, setLoadingNotifications] = useState(true);
  const [notificationsError, setNotificationsError] = useState<string | null>(null);
  const [dataVersion, setDataVersion] = useState(0);
  const [simulatingOrder, setSimulatingOrder] = useState(false);

  const refreshNotifications = useCallback(async () => {
    setNotificationsError(null);
    try {
      const list = await notificationsApi.list();
      setNotifications(list);
    } catch {
      setNotificationsError('تعذر تحميل الإشعارات حالياً.');
    } finally {
      setLoadingNotifications(false);
    }
  }, []);

  useEffect(() => {
    void refreshNotifications();
  }, [refreshNotifications]);

  const notifyDataChanged = useCallback(() => {
    setDataVersion((prev) => prev + 1);
  }, []);

  const markNotificationRead = useCallback(async (id: string) => {
    const updated = await notificationsApi.markRead(id);
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? updated : item))
    );
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    const updated = await notificationsApi.markAllRead();
    setNotifications(updated);
  }, []);

  const simulateNewOrder = useCallback(async (): Promise<Order | null> => {
    setSimulatingOrder(true);
    try {
      const activeProducts = await productsApi.list({ onlyActive: true });
      const availableOptions = activeProducts.flatMap((product) =>
        product.variants
          .filter((variant) => variant.stock > 0)
          .map((variant) => ({ product, variant }))
      );

      if (availableOptions.length === 0) {
        showToast('لا توجد قطع متوفرة في المخزون لمحاكاة طلب جديد', 'error');
        return null;
      }

      const firstPick = pickRandom(availableOptions);
      const remainingOptions = availableOptions.filter(
        (opt) =>
          opt.product.id !== firstPick.product.id ||
          opt.variant.size !== firstPick.variant.size ||
          opt.variant.color !== firstPick.variant.color
      );

      const selectedItems = [
        {
          productId: firstPick.product.id,
          size: firstPick.variant.size,
          color: firstPick.variant.color,
          quantity: 1,
        },
      ];

      if (remainingOptions.length > 0 && Math.random() > 0.45) {
        const secondPick = pickRandom(remainingOptions);
        selectedItems.push({
          productId: secondPick.product.id,
          size: secondPick.variant.size,
          color: secondPick.variant.color,
          quantity: 1,
        });
      }

      const customer = pickRandom(DEMO_CUSTOMERS);
      const governorate = pickRandom(EGYPT_GOVERNORATES.slice(0, 6));
      const paymentMethod = pickRandom(PAYMENT_CHOICES);
      const paymentProofName =
        paymentMethod === PaymentMethod.INSTAPAY
          ? 'instapay-transfer.jpg'
          : paymentMethod === PaymentMethod.VODAFONE_CASH
            ? 'vodafone-receipt.png'
            : undefined;

      const created = await ordersApi.create({
        customerId: 'user-customer',
        items: selectedItems,
        paymentMethod,
        shippingAddress: {
          name: customer.name,
          phone: customer.phone,
          governorate,
          city: customer.city,
          address: customer.address,
        },
        paymentProofName,
      });

      await refreshNotifications();
      setDataVersion((prev) => prev + 1);
      showToast(
        `تمت محاكاة طلب جديد #${toArabicDigits(created.number)}`,
        'success'
      );
      return created;
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : 'تعذر محاكاة طلب جديد',
        'error'
      );
      return null;
    } finally {
      setSimulatingOrder(false);
    }
  }, [refreshNotifications, showToast]);

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.isRead).length,
    [notifications]
  );

  return (
    <DashboardContext.Provider
      value={{
        notifications,
        unreadCount,
        loadingNotifications,
        notificationsError,
        dataVersion,
        simulatingOrder,
        refreshNotifications,
        notifyDataChanged,
        markNotificationRead,
        markAllNotificationsRead,
        simulateNewOrder,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) {
    throw new Error('useDashboard must be used within DashboardProvider');
  }
  return ctx;
}
