import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ordersApi } from '../api';
import { CheckCircleIcon, PrinterIcon } from '../components/icons/Icons';
import {
  Badge,
  Button,
  buttonClasses,
  Input,
  useToast,
} from '../components/ui';
import {
  ORDER_STATUS_LABELS,
  OrderStatus,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  PaymentStatus,
  ROUTES,
} from '../constants';
import { useDashboard } from '../features/dashboard/DashboardContext';
import type { Order } from '../types';
import {
  formatArabicDateTime,
  formatPrice,
  toArabicDigits,
} from '../utils/format';
import { getOrderStatusBadgeVariant } from '../utils/orderStatus';

const STEPPER_FLOW: OrderStatus[] = [
  OrderStatus.PENDING,
  OrderStatus.CONFIRMED,
  OrderStatus.SHIPPED,
  OrderStatus.DELIVERED,
];

function getNextAdvanceAction(
  status: OrderStatus
): { nextStatus: OrderStatus; label: string } | null {
  switch (status) {
    case OrderStatus.PENDING:
      return { nextStatus: OrderStatus.CONFIRMED, label: 'تأكيد الطلب' };
    case OrderStatus.CONFIRMED:
    case OrderStatus.PREPARING:
      return { nextStatus: OrderStatus.SHIPPED, label: 'تحديث إلى: تم الشحن' };
    case OrderStatus.SHIPPED:
      return {
        nextStatus: OrderStatus.DELIVERED,
        label: 'تحديث إلى: تم التوصيل',
      };
    default:
      return null;
  }
}

function getEffectiveStepIndex(status: OrderStatus): number {
  if (status === OrderStatus.PREPARING) {
    return 1;
  }
  return STEPPER_FLOW.indexOf(status);
}

export function DashboardOrderDetailsPage() {
  const { id } = useParams();
  const { showToast } = useToast();
  const { notifyDataChanged } = useDashboard();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [shippingCompany, setShippingCompany] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [shippingErrors, setShippingErrors] = useState<{
    company?: string;
    tracking?: string;
  }>({});

  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [confirmingPayment, setConfirmingPayment] = useState(false);
  const [savingShipping, setSavingShipping] = useState(false);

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
        if (cancelled) return;
        setOrder(loaded);
        setShippingCompany(loaded.shippingCompany ?? '');
        setTrackingNumber(loaded.trackingNumber ?? '');
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : 'تعذر تحميل تفاصيل الطلب.'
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

  const handleStatusChange = async (nextStatus: OrderStatus) => {
    if (!order || order.status === nextStatus) return;
    setUpdatingStatus(true);
    try {
      const updated = await ordersApi.updateStatus(order.id, nextStatus);
      setOrder(updated);
      notifyDataChanged();
      showToast(
        `تم تحديث حالة الطلب إلى: ${ORDER_STATUS_LABELS[nextStatus]}`,
        'success'
      );
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : 'تعذر تحديث حالة الطلب',
        'error'
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleConfirmPayment = async () => {
    if (!order) return;
    setConfirmingPayment(true);
    try {
      const updated = await ordersApi.confirmPayment(
        order.id,
        PaymentStatus.PAID
      );
      setOrder(updated);
      notifyDataChanged();
      showToast('تم تأكيد الدفع بنجاح', 'success');
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : 'تعذر تأكيد الدفع',
        'error'
      );
    } finally {
      setConfirmingPayment(false);
    }
  };

  const handleShippingSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!order) return;

    const nextErrors: { company?: string; tracking?: string } = {};
    if (!shippingCompany.trim()) {
      nextErrors.company = 'يرجى إدخال اسم شركة الشحن';
    }
    if (!trackingNumber.trim()) {
      nextErrors.tracking = 'يرجى إدخال رقم التتبع';
    }

    if (Object.keys(nextErrors).length > 0) {
      setShippingErrors(nextErrors);
      return;
    }

    setShippingErrors({});
    setSavingShipping(true);
    try {
      const updated = await ordersApi.setShipping(
        order.id,
        shippingCompany,
        trackingNumber
      );
      setOrder(updated);
      notifyDataChanged();
      showToast('تم حفظ بيانات الشحن', 'success');
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : 'تعذر حفظ بيانات الشحن',
        'error'
      );
    } finally {
      setSavingShipping(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-14 bg-line/45 rounded-2xl animate-pulse" />
        <div className="h-36 bg-line/45 rounded-2xl animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 h-72 bg-line/45 rounded-2xl animate-pulse" />
          <div className="lg:col-span-5 h-72 bg-line/45 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="border border-line rounded-2xl p-10 text-center max-w-xl mx-auto">
        <h1 className="font-serif text-2xl font-bold text-ink mb-3">
          {error ?? 'الطلب غير موجود'}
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

  const nextAction = getNextAdvanceAction(order.status);
  const currentStepIndex = getEffectiveStepIndex(order.status);
  const isCancelled = order.status === OrderStatus.CANCELLED;
  const isDelivered = order.status === OrderStatus.DELIVERED;
  const canCancel = !isCancelled && !isDelivered;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-line">
        <div>
          <p className="text-xs text-muted mb-2">
            <Link
              to={ROUTES.DASHBOARD_ORDERS}
              className="hover:text-ink transition-colors"
            >
              الطلبات
            </Link>{' '}
            / طلب #{toArabicDigits(order.number)}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-serif text-3xl font-bold text-ink">
              طلب #{toArabicDigits(order.number)}
            </h1>
            <Badge variant={getOrderStatusBadgeVariant(order.status)}>
              {ORDER_STATUS_LABELS[order.status]}
            </Badge>
          </div>
          <p className="text-xs text-muted mt-1.5">
            تاريخ الطلب: {formatArabicDateTime(order.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to={ROUTES.DASHBOARD_ORDER_INVOICE.replace(':id', order.id)}
            className={buttonClasses({ variant: 'secondary', size: 'sm' })}
          >
            <PrinterIcon />
            <span>عرض الفاتورة للطباعة</span>
          </Link>
          <Link
            to={ROUTES.DASHBOARD_ORDERS}
            className={buttonClasses({ variant: 'secondary', size: 'sm' })}
          >
            العودة للطلبات
          </Link>
        </div>
      </div>

      <section className="border border-line rounded-2xl p-6 bg-cream space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-xl font-bold text-ink">
            مسار حالة الطلب
          </h2>
          {order.status === OrderStatus.PREPARING && (
            <Badge variant="default">
              {ORDER_STATUS_LABELS[OrderStatus.PREPARING]}
            </Badge>
          )}
        </div>

        {isCancelled ? (
          <div className="rounded-xl border border-ink bg-blush/35 p-4 text-sm text-ink">
            تم إلغاء هذا الطلب واسترجاع الكميات المحجوزة إلى المخزون.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {STEPPER_FLOW.map((stepStatus, index) => {
              const completed = currentStepIndex >= index;
              const current = currentStepIndex === index;
              return (
                <button
                  key={stepStatus}
                  type="button"
                  disabled={updatingStatus || order.status === stepStatus}
                  onClick={() => void handleStatusChange(stepStatus)}
                  className={`min-h-11 p-3.5 rounded-xl border text-start transition-colors cursor-pointer disabled:cursor-default ${
                    current
                      ? 'border-ink bg-ink text-cream'
                      : completed
                        ? 'border-ink bg-blush/40 text-ink'
                        : 'border-line bg-cream text-muted hover:border-ink/60 hover:text-ink'
                  }`}
                >
                  <span className="block text-[11px] opacity-80 mb-0.5">
                    خطوة {toArabicDigits(index + 1)}
                  </span>
                  <span className="block text-sm font-semibold">
                    {ORDER_STATUS_LABELS[stepStatus]}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          {nextAction && (
            <Button
              variant="primary"
              disabled={updatingStatus}
              onClick={() => void handleStatusChange(nextAction.nextStatus)}
            >
              {updatingStatus ? 'جاري التحديث...' : nextAction.label}
            </Button>
          )}

          {canCancel && (
            <Button
              variant="secondary"
              disabled={updatingStatus}
              onClick={() => void handleStatusChange(OrderStatus.CANCELLED)}
            >
              إلغاء الطلب
            </Button>
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <section className="border border-line rounded-2xl p-6 bg-cream space-y-4">
            <h2 className="font-serif text-xl font-bold text-ink">
              القطع المطلوبة
            </h2>

            <div className="divide-y divide-line border-y border-line">
              {order.items.map((item, idx) => (
                <div
                  key={`${item.productId}-${item.size}-${item.color}-${idx}`}
                  className="py-3.5 flex items-start justify-between gap-4 text-sm"
                >
                  <div>
                    <p className="font-semibold text-ink">
                      {item.productName} × {toArabicDigits(item.quantity)}
                    </p>
                    <p className="text-xs text-muted mt-1">
                      المقاس: {item.size} • اللون: {item.color}
                    </p>
                    <p className="text-xs text-muted mt-0.5">
                      سعر القطعة: {formatPrice(item.effectiveUnitPrice)}
                      {item.effectiveUnitPrice < item.unitPrice && (
                        <span className="ms-2 line-through">
                          {formatPrice(item.unitPrice)}
                        </span>
                      )}
                    </p>
                  </div>
                  <span className="font-bold text-ink shrink-0">
                    {formatPrice(item.lineTotal)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-sm pt-1">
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
                <span>الإجمالي</span>
                <span>{formatPrice(order.total)}</span>
              </div>
              <p className="text-xs text-muted pt-1">
                التوصيل بيتحسب منفصل من شركة الشحن
              </p>
            </div>
          </section>

          <section className="border border-line rounded-2xl p-6 bg-cream space-y-4">
            <h2 className="font-serif text-xl font-bold text-ink">
              بيانات العميلة وعنوان التوصيل
            </h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs text-muted mb-1">الاسم</dt>
                <dd className="font-medium text-ink">
                  {order.shippingAddress.name}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted mb-1">رقم الموبايل</dt>
                <dd className="font-medium text-ink">
                  {toArabicDigits(order.shippingAddress.phone)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted mb-1">المحافظة والمدينة</dt>
                <dd className="font-medium text-ink">
                  {order.shippingAddress.governorate} -{' '}
                  {order.shippingAddress.city}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted mb-1">العنوان بالتفصيل</dt>
                <dd className="font-medium text-ink">
                  {order.shippingAddress.address}
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <section className="border border-line rounded-2xl p-6 bg-cream space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-xl font-bold text-ink">الدفع</h2>
              <Badge variant="outline">
                {PAYMENT_STATUS_LABELS[order.paymentStatus]}
              </Badge>
            </div>

            <div className="space-y-2 text-sm">
              <p className="text-ink">
                <span className="text-muted">طريقة الدفع: </span>
                <span className="font-medium">
                  {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                </span>
              </p>
              {order.paymentProofName && (
                <p className="text-ink">
                  <span className="text-muted">مرفق التحويل: </span>
                  <span className="font-medium">{order.paymentProofName}</span>
                </p>
              )}
            </div>

            {order.paymentStatus !== PaymentStatus.PAID ? (
              <Button
                variant="primary"
                fullWidth
                disabled={confirmingPayment}
                onClick={() => void handleConfirmPayment()}
              >
                {confirmingPayment ? 'جاري التأكيد...' : 'تأكيد الدفع'}
              </Button>
            ) : (
              <div className="flex items-center gap-2 text-sm font-medium text-ink bg-blush/30 border border-line rounded-xl p-3">
                <CheckCircleIcon className="w-5 h-5 shrink-0" />
                <span>تم تأكيد استلام الدفع</span>
              </div>
            )}
          </section>

          <section className="border border-line rounded-2xl p-6 bg-cream space-y-4">
            <h2 className="font-serif text-xl font-bold text-ink">
              بيانات الشحن والتتبع
            </h2>

            <form
              onSubmit={handleShippingSubmit}
              noValidate
              className="space-y-4"
            >
              <Input
                label="شركة الشحن"
                value={shippingCompany}
                onChange={(event) => setShippingCompany(event.target.value)}
                placeholder="مثال: بوسطة، أرامكس"
                error={shippingErrors.company}
              />
              <Input
                label="رقم التتبع"
                value={trackingNumber}
                onChange={(event) => setTrackingNumber(event.target.value)}
                placeholder="مثال: BST-849201"
                error={shippingErrors.tracking}
              />
              <Button
                type="submit"
                variant="secondary"
                fullWidth
                disabled={savingShipping}
              >
                {savingShipping ? 'جاري الحفظ...' : 'حفظ بيانات الشحن'}
              </Button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
