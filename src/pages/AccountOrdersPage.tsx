import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ordersApi } from '../api';
import { ArrowLeftIcon } from '../components/icons/Icons';
import { Badge, Button, buttonClasses, Modal } from '../components/ui';
import {
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  ROUTES,
} from '../constants';
import { useAuth } from '../features/auth/AuthContext';
import type { Order } from '../types';
import { formatArabicDate, formatPrice, toArabicDigits } from '../utils/format';
import { getOrderStatusBadgeVariant } from '../utils/orderStatus';

export function AccountOrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const loadOrders = async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const list = await ordersApi.listMine(user.id);
      setOrders(list);
    } catch {
      setError('تعذر تحميل الطلبات حالياً، حاولي مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadOrders();
  }, [user?.id]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-line mb-8">
        <div>
          <p className="text-xs text-muted mb-2">
            <Link to={ROUTES.ACCOUNT} className="hover:text-ink transition-colors">
              حسابي
            </Link>{' '}
            / سجل الطلبات
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">
            طلباتي
          </h1>
        </div>
        {!loading && !error && (
          <p className="text-sm text-muted">
            {toArabicDigits(orders.length)} طلب
          </p>
        )}
      </div>

      {loading && (
        <div className="space-y-4">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="h-28 rounded-2xl bg-line/45 animate-pulse"
            />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="border border-line rounded-2xl p-10 text-center">
          <p className="text-sm text-muted mb-4">{error}</p>
          <Button variant="secondary" onClick={() => void loadOrders()}>
            إعادة المحاولة
          </Button>
        </div>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="border border-line rounded-2xl py-16 px-6 text-center">
          <h2 className="font-serif text-2xl font-bold text-ink mb-2">
            لا توجد طلبات حتى الآن
          </h2>
          <p className="text-sm text-muted mb-6">
            ابدئي التسوق الآن وستظهر جميع طلباتك هنا لمتابعتها بسهولة.
          </p>
          <Link
            to={ROUTES.PRODUCTS}
            className={buttonClasses({ variant: 'primary' })}
          >
            <span>تصفحي المنتجات</span>
            <ArrowLeftIcon />
          </Link>
        </div>
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="space-y-4">
          {orders.map((order) => {
            const itemsCount = order.items.reduce(
              (sum, item) => sum + item.quantity,
              0
            );
            return (
              <article
                key={order.id}
                className="border border-line rounded-2xl p-5 sm:p-6 bg-cream flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="font-serif text-lg font-bold text-ink">
                      طلب #{toArabicDigits(order.number)}
                    </h2>
                    <Badge variant={getOrderStatusBadgeVariant(order.status)}>
                      {ORDER_STATUS_LABELS[order.status]}
                    </Badge>
                    <Badge variant="outline">
                      {PAYMENT_STATUS_LABELS[order.paymentStatus]}
                    </Badge>
                  </div>

                  <p className="text-xs sm:text-sm text-muted">
                    {formatArabicDate(order.createdAt)} •{' '}
                    {toArabicDigits(itemsCount)} قطعة •{' '}
                    {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="text-start sm:text-end">
                    <p className="text-xs text-muted">الإجمالي</p>
                    <p className="text-base font-bold text-ink">
                      {formatPrice(order.total)}
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setSelectedOrder(order)}
                  >
                    عرض التفاصيل
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={
          selectedOrder
            ? `تفاصيل الطلب #${toArabicDigits(selectedOrder.number)}`
            : ''
        }
        size="lg"
        footer={
          <Button variant="secondary" onClick={() => setSelectedOrder(null)}>
            إغلاق
          </Button>
        }
      >
        {selectedOrder && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={getOrderStatusBadgeVariant(selectedOrder.status)}>
                {ORDER_STATUS_LABELS[selectedOrder.status]}
              </Badge>
              <Badge variant="outline">
                {PAYMENT_METHOD_LABELS[selectedOrder.paymentMethod]}
              </Badge>
              <Badge variant="outline">
                {PAYMENT_STATUS_LABELS[selectedOrder.paymentStatus]}
              </Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-blush/20 border border-line rounded-xl p-4">
              <div className="space-y-1">
                <p className="text-xs text-muted font-medium">عنوان التوصيل</p>
                <p className="font-medium text-ink">
                  {selectedOrder.shippingAddress.name}
                </p>
                <p className="text-muted">
                  {toArabicDigits(selectedOrder.shippingAddress.phone)}
                </p>
                <p className="text-muted">
                  {selectedOrder.shippingAddress.governorate} -{' '}
                  {selectedOrder.shippingAddress.city}
                </p>
                <p className="text-muted">
                  {selectedOrder.shippingAddress.address}
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-xs text-muted font-medium">الشحن والتتبع</p>
                <p className="text-muted">
                  تاريخ الطلب: {formatArabicDate(selectedOrder.createdAt)}
                </p>
                {selectedOrder.shippingCompany ? (
                  <>
                    <p className="text-ink">
                      شركة الشحن: {selectedOrder.shippingCompany}
                    </p>
                    {selectedOrder.trackingNumber && (
                      <p className="text-ink">
                        رقم التتبع: {selectedOrder.trackingNumber}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-muted">لم يتم تسجيل بيانات الشحن بعد</p>
                )}
                {selectedOrder.paymentProofName && (
                  <p className="text-muted">
                    مرفق التحويل: {selectedOrder.paymentProofName}
                  </p>
                )}
              </div>
            </div>

            <div>
              <h3 className="font-serif text-base font-bold text-ink mb-2">
                القطع المطلوبة
              </h3>
              <ul className="divide-y divide-line border-y border-line">
                {selectedOrder.items.map((item, idx) => (
                  <li
                    key={`${item.productId}-${item.size}-${item.color}-${idx}`}
                    className="py-3 flex items-center justify-between gap-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-ink">
                        {item.productName} × {toArabicDigits(item.quantity)}
                      </p>
                      <p className="text-xs text-muted">
                        المقاس: {item.size} • اللون: {item.color}
                      </p>
                    </div>
                    <span className="font-semibold text-ink">
                      {formatPrice(item.lineTotal)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted">المجموع الفرعي</span>
                <span>{formatPrice(selectedOrder.subtotal)}</span>
              </div>
              {selectedOrder.discountTotal > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-muted">خصم العروض</span>
                  <span>- {formatPrice(selectedOrder.discountTotal)}</span>
                </div>
              )}
              <div className="pt-2 border-t border-line flex items-center justify-between font-bold text-base">
                <span>الإجمالي</span>
                <span>{formatPrice(selectedOrder.total)}</span>
              </div>
              <p className="text-xs text-muted pt-1">
                التوصيل بيتحسب منفصل من شركة الشحن
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
