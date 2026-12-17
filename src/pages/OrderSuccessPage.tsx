import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ordersApi } from '../api';
import { ArrowLeftIcon, CheckCircleIcon } from '../components/icons/Icons';
import { Badge, buttonClasses } from '../components/ui';
import {
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  ROUTES,
} from '../constants';
import type { Order } from '../types';
import { formatPrice, toArabicDigits } from '../utils/format';

export function OrderSuccessPage() {
  const { id } = useParams();
  const location = useLocation();
  const initialOrder = (location.state as { order?: Order } | null)?.order ?? null;

  const [order, setOrder] = useState<Order | null>(initialOrder);
  const [loading, setLoading] = useState(!initialOrder);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setError('الطلب غير موجود');
      setLoading(false);
      return;
    }

    let cancelled = false;
    ordersApi
      .get(id)
      .then((loaded) => {
        if (!cancelled) {
          setOrder(loaded);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled && !initialOrder) {
          setError(
            err instanceof Error ? err.message : 'تعذر تحميل بيانات الطلب.'
          );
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
  }, [id, initialOrder]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="h-96 bg-line/45 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="border border-line rounded-2xl p-8 text-center">
          <h1 className="font-serif text-3xl font-bold text-ink mb-3">
            {error ?? 'الطلب غير موجود'}
          </h1>
          <Link
            to={ROUTES.PRODUCTS}
            className={buttonClasses({ variant: 'secondary' })}
          >
            تصفحي المنتجات
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="border border-line rounded-2xl p-6 sm:p-10 bg-cream space-y-8">
        <div className="flex flex-col items-start gap-3 pb-6 border-b border-line">
          <div className="inline-flex items-center gap-2 text-ink">
            <CheckCircleIcon className="w-6 h-6" />
            <Badge variant="blush">{ORDER_STATUS_LABELS[order.status]}</Badge>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">
            تم تأكيد طلبك بنجاح
          </h1>
          <p className="text-sm sm:text-base text-muted">
            رقم الطلب:{' '}
            <span className="font-bold text-ink">
              #{toArabicDigits(order.number)}
            </span>
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          <div className="space-y-1.5">
            <h2 className="font-sans text-xs font-semibold text-muted">
              عنوان التوصيل
            </h2>
            <p className="font-medium text-ink">{order.shippingAddress.name}</p>
            <p className="text-muted">
              {toArabicDigits(order.shippingAddress.phone)}
            </p>
            <p className="text-muted">
              {order.shippingAddress.governorate} - {order.shippingAddress.city}
            </p>
            <p className="text-muted">{order.shippingAddress.address}</p>
          </div>

          <div className="space-y-1.5">
            <h2 className="font-sans text-xs font-semibold text-muted">
              تفاصيل الدفع
            </h2>
            <p className="font-medium text-ink">
              {PAYMENT_METHOD_LABELS[order.paymentMethod]}
            </p>
            <p className="text-muted">
              حالة الدفع: {PAYMENT_STATUS_LABELS[order.paymentStatus]}
            </p>
            {order.paymentProofName && (
              <p className="text-muted">
                مرفق التحويل: {order.paymentProofName}
              </p>
            )}
          </div>
        </div>

        <div>
          <h2 className="font-serif text-xl font-bold text-ink mb-3">
            ملخص القطع
          </h2>
          <ul className="divide-y divide-line border-y border-line">
            {order.items.map((item, idx) => (
              <li
                key={`${item.productId}-${item.size}-${item.color}-${idx}`}
                className="py-3 flex items-center justify-between gap-4 text-sm"
              >
                <div>
                  <p className="font-medium text-ink">
                    {item.productName} × {toArabicDigits(item.quantity)}
                  </p>
                  <p className="text-xs text-muted mt-0.5">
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

        <div className="space-y-2.5 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted">المجموع الفرعي</span>
            <span className="font-medium text-ink">
              {formatPrice(order.subtotal)}
            </span>
          </div>

          {order.discountTotal > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-muted">خصم العروض</span>
              <span className="font-medium text-ink">
                - {formatPrice(order.discountTotal)}
              </span>
            </div>
          )}

          <div className="pt-3 border-t border-line flex items-center justify-between text-base font-bold text-ink">
            <span>الإجمالي</span>
            <span>{formatPrice(order.total)}</span>
          </div>

          <p className="bg-blush/35 border border-line rounded-xl p-3.5 text-xs sm:text-sm text-ink">
            التوصيل بيتحسب منفصل من شركة الشحن
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link
            to={ROUTES.PRODUCTS}
            className={buttonClasses({ variant: 'primary' })}
          >
            <span>متابعة التسوق</span>
            <ArrowLeftIcon />
          </Link>
          <Link
            to={ROUTES.ACCOUNT_ORDERS}
            className={buttonClasses({ variant: 'secondary' })}
          >
            عرض طلباتي
          </Link>
        </div>
      </div>
    </div>
  );
}
