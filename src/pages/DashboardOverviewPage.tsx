import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { offersApi, ordersApi } from '../api';
import { ArrowLeftIcon } from '../components/icons/Icons';
import { Badge, Button, buttonClasses } from '../components/ui';
import {
  ORDER_STATUS_LABELS,
  OrderStatus,
  PAYMENT_METHOD_LABELS,
  ROUTES,
} from '../constants';
import { useDashboard } from '../features/dashboard/DashboardContext';
import { SalesBarChart } from '../features/dashboard/SalesBarChart';
import type { Offer, Order } from '../types';
import {
  formatArabicDate,
  formatPrice,
  toArabicDigits,
} from '../utils/format';
import { getOrderStatusBadgeVariant } from '../utils/orderStatus';

function isSameLocalDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function DashboardOverviewPage() {
  const { dataVersion } = useDashboard();
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeOffers, setActiveOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    Promise.all([ordersApi.listAll(), offersApi.listActive()])
      .then(([ordersList, offersList]) => {
        if (!cancelled) {
          setOrders(ordersList);
          setActiveOffers(offersList);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('تعذر تحميل بيانات لوحة التحكم حالياً.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [dataVersion, reloadTick]);

  const today = new Date();
  const ordersTodayCount = orders.filter((order) => {
    const created = new Date(order.createdAt);
    return !Number.isNaN(created.getTime()) && isSameLocalDay(created, today);
  }).length;

  const pendingCount = orders.filter(
    (order) => order.status === OrderStatus.PENDING
  ).length;

  const totalSales = orders
    .filter((order) => order.status !== OrderStatus.CANCELLED)
    .reduce((sum, order) => sum + order.total, 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-line">
        <div>
          <p className="text-xs text-muted mb-1">ملخص المتجر</p>
          <h1 className="font-serif text-3xl font-bold text-ink">نظرة عامة</h1>
        </div>
        <Link
          to={ROUTES.DASHBOARD_ORDERS}
          className={buttonClasses({ variant: 'secondary', size: 'sm' })}
        >
          <span>إدارة الطلبات</span>
          <ArrowLeftIcon />
        </Link>
      </div>

      {loading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-28 rounded-2xl bg-line/45 animate-pulse"
              />
            ))}
          </div>
          <div className="h-64 rounded-2xl bg-line/45 animate-pulse" />
        </div>
      ) : error ? (
        <div className="border border-line rounded-2xl p-10 text-center">
          <p className="text-sm text-muted mb-4">{error}</p>
          <Button
            variant="secondary"
            onClick={() => setReloadTick((prev) => prev + 1)}
          >
            إعادة المحاولة
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="border border-line rounded-2xl p-5 bg-cream">
              <p className="text-xs text-muted mb-2">طلبات اليوم</p>
              <p className="font-serif text-3xl font-bold text-ink">
                {toArabicDigits(ordersTodayCount)}
              </p>
            </div>
            <div className="border border-line rounded-2xl p-5 bg-cream">
              <p className="text-xs text-muted mb-2">طلبات قيد المراجعة</p>
              <p className="font-serif text-3xl font-bold text-ink">
                {toArabicDigits(pendingCount)}
              </p>
            </div>
            <div className="border border-line rounded-2xl p-5 bg-cream">
              <p className="text-xs text-muted mb-2">إجمالي المبيعات</p>
              <p className="font-serif text-2xl sm:text-3xl font-bold text-ink">
                {formatPrice(totalSales)}
              </p>
            </div>
            <Link
              to={ROUTES.DASHBOARD_OFFERS}
              className="border border-line rounded-2xl p-5 bg-blush/30 hover:bg-blush/50 transition-colors block"
            >
              <p className="text-xs text-muted mb-2">العروض النشطة</p>
              <p className="font-serif text-3xl font-bold text-ink">
                {toArabicDigits(activeOffers.length)}
              </p>
            </Link>
          </div>

          <SalesBarChart orders={orders} />
        </>
      )}

      {!error && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-serif text-xl font-bold text-ink">أحدث الطلبات</h2>
            <Link
              to={ROUTES.DASHBOARD_ORDERS}
              className="min-h-11 inline-flex items-center text-sm font-medium text-ink underline underline-offset-4 hover:text-muted"
            >
              عرض الكل
            </Link>
          </div>

          <div className="border border-line rounded-2xl bg-cream overflow-hidden">
            {loading ? (
              <div className="h-56 bg-line/35 animate-pulse" />
            ) : orders.length === 0 ? (
              <p className="p-8 text-center text-sm text-muted">
                لا توجد طلبات مسجلة حتى الآن.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-start">
                  <thead className="border-b border-line bg-blush/20 text-xs text-muted">
                    <tr>
                      <th className="py-3.5 px-4 font-medium">رقم الطلب</th>
                      <th className="py-3.5 px-4 font-medium">العميلة</th>
                      <th className="py-3.5 px-4 font-medium">التاريخ</th>
                      <th className="py-3.5 px-4 font-medium">الدفع</th>
                      <th className="py-3.5 px-4 font-medium">الحالة</th>
                      <th className="py-3.5 px-4 font-medium">الإجمالي</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {orders.slice(0, 5).map((order) => (
                      <tr
                        key={order.id}
                        className="hover:bg-blush/15 transition-colors"
                      >
                        <td className="py-3.5 px-4 font-semibold text-ink">
                          <Link
                            to={ROUTES.DASHBOARD_ORDER_DETAILS.replace(
                              ':id',
                              order.id
                            )}
                            className="underline underline-offset-4 hover:text-muted"
                          >
                            #{toArabicDigits(order.number)}
                          </Link>
                        </td>
                        <td className="py-3.5 px-4 text-ink">
                          {order.shippingAddress.name}
                        </td>
                        <td className="py-3.5 px-4 text-muted">
                          {formatArabicDate(order.createdAt)}
                        </td>
                        <td className="py-3.5 px-4 text-muted">
                          {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge variant={getOrderStatusBadgeVariant(order.status)}>
                            {ORDER_STATUS_LABELS[order.status]}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-ink">
                          {formatPrice(order.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
