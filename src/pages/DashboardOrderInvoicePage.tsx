import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ordersApi } from '../api';
import { PrinterIcon } from '../components/icons/Icons';
import { Button, buttonClasses } from '../components/ui';
import { BRAND_NAME } from '../config/brand';
import {
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  ROUTES,
} from '../constants';
import type { Order } from '../types';
import {
  formatArabicDate,
  formatPrice,
  toArabicDigits,
} from '../utils/format';

export function DashboardOrderInvoicePage() {
  const { id } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setError('الطلب غير موجود');
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    ordersApi
      .get(id)
      .then((loaded) => {
        if (!cancelled) {
          setOrder(loaded);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : 'تعذر تحميل الفاتورة.'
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
  }, [id]);

  if (loading) {
    return <div className="h-96 max-w-3xl mx-auto rounded-2xl bg-line/45 animate-pulse" />;
  }

  if (error || !order) {
    return (
      <div className="max-w-xl mx-auto border border-line rounded-2xl p-10 text-center">
        <h1 className="font-serif text-2xl font-bold text-ink mb-3">
          {error ?? 'الفاتورة غير متاحة'}
        </h1>
        <Link
          to={ROUTES.DASHBOARD_ORDERS}
          className={buttonClasses({ variant: 'secondary' })}
        >
          العودة للطلبات
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="print:hidden flex flex-wrap items-center justify-between gap-3">
        <Link
          to={ROUTES.DASHBOARD_ORDER_DETAILS.replace(':id', order.id)}
          className={buttonClasses({ variant: 'secondary', size: 'sm' })}
        >
          العودة لتفاصيل الطلب
        </Link>
        <Button
          variant="primary"
          size="sm"
          onClick={() => window.print()}
        >
          <PrinterIcon />
          <span>طباعة</span>
        </Button>
      </div>

      <article className="bg-white text-ink border border-line rounded-2xl p-6 sm:p-10 print:border-0 print:rounded-none print:p-0 space-y-8">
        <header className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-line">
          <div>
            <p className="font-serif text-2xl font-bold tracking-wider text-ink">
              {BRAND_NAME}
            </p>
            <p className="text-xs text-muted mt-1">فاتورة طلب إلكتروني</p>
          </div>
          <div className="text-start sm:text-end space-y-1">
            <h1 className="font-serif text-xl font-bold text-ink">
              فاتورة رقم #{toArabicDigits(order.number)}
            </h1>
            <p className="text-xs text-muted">
              تاريخ الطلب: {formatArabicDate(order.createdAt)}
            </p>
          </div>
        </header>

        <section className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          <div className="space-y-1">
            <h2 className="font-sans text-xs font-semibold text-muted mb-2">
              بيانات العميلة والتوصيل
            </h2>
            <p className="font-semibold text-ink">{order.shippingAddress.name}</p>
            <p className="text-muted">
              {toArabicDigits(order.shippingAddress.phone)}
            </p>
            <p className="text-muted">
              {order.shippingAddress.governorate} - {order.shippingAddress.city}
            </p>
            <p className="text-muted">{order.shippingAddress.address}</p>
          </div>

          <div className="space-y-1">
            <h2 className="font-sans text-xs font-semibold text-muted mb-2">
              تفاصيل الدفع والشحن
            </h2>
            <p className="text-ink">
              طريقة الدفع: {PAYMENT_METHOD_LABELS[order.paymentMethod]}
            </p>
            <p className="text-ink">
              حالة الدفع: {PAYMENT_STATUS_LABELS[order.paymentStatus]}
            </p>
            <p className="text-ink">
              حالة الطلب: {ORDER_STATUS_LABELS[order.status]}
            </p>
            {order.shippingCompany && (
              <p className="text-ink">
                شركة الشحن: {order.shippingCompany}
                {order.trackingNumber ? ` (${order.trackingNumber})` : ''}
              </p>
            )}
          </div>
        </section>

        <section>
          <table className="w-full text-sm text-start border-collapse">
            <thead>
              <tr className="border-y border-line text-xs text-muted">
                <th className="py-3 px-2 font-medium">المنتج</th>
                <th className="py-3 px-2 font-medium">المقاس / اللون</th>
                <th className="py-3 px-2 font-medium">السعر</th>
                <th className="py-3 px-2 font-medium">الكمية</th>
                <th className="py-3 px-2 font-medium">الإجمالي</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {order.items.map((item, idx) => (
                <tr key={`${item.productId}-${item.size}-${item.color}-${idx}`}>
                  <td className="py-3 px-2 font-medium text-ink">
                    {item.productName}
                  </td>
                  <td className="py-3 px-2 text-muted">
                    {item.size} / {item.color}
                  </td>
                  <td className="py-3 px-2 text-ink">
                    {formatPrice(item.effectiveUnitPrice)}
                  </td>
                  <td className="py-3 px-2 text-ink">
                    {toArabicDigits(item.quantity)}
                  </td>
                  <td className="py-3 px-2 font-semibold text-ink">
                    {formatPrice(item.lineTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <footer className="border-t border-line pt-6 space-y-2 text-sm max-w-xs ms-auto">
          <div className="flex items-center justify-between">
            <span className="text-muted">المجموع الفرعي</span>
            <span>{formatPrice(order.subtotal)}</span>
          </div>
          {order.discountTotal > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-muted">خصم العروض</span>
              <span>- {formatPrice(order.discountTotal)}</span>
            </div>
          )}
          <div className="pt-2 border-t border-line flex items-center justify-between font-bold text-base">
            <span>الإجمالي المطلوب</span>
            <span>{formatPrice(order.total)}</span>
          </div>
          <p className="text-xs text-muted pt-2">
            التوصيل بيتحسب منفصل من شركة الشحن.
          </p>
        </footer>
      </article>
    </div>
  );
}
