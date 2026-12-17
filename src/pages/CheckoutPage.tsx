import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ordersApi } from '../api';
import { ArrowLeftIcon } from '../components/icons/Icons';
import { Button, buttonClasses, Input, useToast } from '../components/ui';
import {
  EGYPT_GOVERNORATES,
  OWNER_PAYMENT_NUMBER,
  PAYMENT_METHOD_LABELS,
  PaymentMethod,
  ROUTES,
} from '../constants';
import { useAuth } from '../features/auth/AuthContext';
import { useCart } from '../features/cart/CartContext';
import { formatPrice, normalizeDigits, toArabicDigits } from '../utils/format';

interface CheckoutFormErrors {
  name?: string;
  phone?: string;
  governorate?: string;
  city?: string;
  address?: string;
}

const PAYMENT_DESCRIPTIONS: Record<PaymentMethod, string> = {
  [PaymentMethod.CASH_ON_DELIVERY]: 'ادفعي نقداً لمندوب شركة الشحن عند استلام طلبك.',
  [PaymentMethod.INSTAPAY]: 'حوّلي قيمة الطلب عبر تطبيق إنستاباي قبل التجهيز.',
  [PaymentMethod.VODAFONE_CASH]: 'حوّلي قيمة الطلب عبر محفظة فودافون كاش.',
};

export function CheckoutPage() {
  const { user, loading: authLoading } = useAuth();
  const {
    hydratedItems,
    loading: cartLoading,
    subtotal,
    discountTotal,
    total,
    clearCart,
    refreshCartCatalog,
  } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const governorateSelectId = useId();
  const addressTextareaId = useId();
  const proofInputId = useId();
  const proofInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [governorate, setGovernorate] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    PaymentMethod.CASH_ON_DELIVERY
  );
  const [paymentProofName, setPaymentProofName] = useState<string>('');
  const [proofPreviewUrl, setProofPreviewUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<CheckoutFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedOrderId, setSubmittedOrderId] = useState<string | null>(null);

  useEffect(() => {
    void refreshCartCatalog();
  }, [refreshCartCatalog]);

  useEffect(() => {
    if (!user) return;
    setName((prev) => prev || user.name);
    setPhone((prev) => prev || user.phone);
  }, [user]);

  useEffect(() => {
    return () => {
      if (proofPreviewUrl) {
        URL.revokeObjectURL(proofPreviewUrl);
      }
    };
  }, [proofPreviewUrl]);

  if (authLoading || cartLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="h-9 w-48 bg-line/45 rounded animate-pulse mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 h-96 bg-line/45 rounded-2xl animate-pulse" />
          <div className="lg:col-span-5 h-80 bg-line/45 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to={`${ROUTES.LOGIN}?returnUrl=${encodeURIComponent(ROUTES.CHECKOUT)}`}
        replace
      />
    );
  }

  if (hydratedItems.length === 0 && !submittedOrderId) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="border border-line rounded-2xl p-8 sm:p-10 text-center">
          <h1 className="font-serif text-3xl font-bold text-ink mb-3">
            سلة التسوق فارغة
          </h1>
          <p className="text-sm text-muted mb-6">
            أضيفي قطعة واحدة على الأقل إلى السلة قبل إتمام الطلب.
          </p>
          <Link
            to={ROUTES.PRODUCTS}
            className={buttonClasses({ variant: 'primary' })}
          >
            <span>تصفحي المنتجات</span>
            <ArrowLeftIcon />
          </Link>
        </div>
      </div>
    );
  }

  const isDigitalTransfer =
    paymentMethod === PaymentMethod.INSTAPAY ||
    paymentMethod === PaymentMethod.VODAFONE_CASH;

  const handleProofChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (proofPreviewUrl) {
      URL.revokeObjectURL(proofPreviewUrl);
    }

    if (!file) {
      setPaymentProofName('');
      setProofPreviewUrl(null);
      return;
    }

    setPaymentProofName(file.name);
    setProofPreviewUrl(URL.createObjectURL(file));
  };

  const clearProof = () => {
    if (proofPreviewUrl) {
      URL.revokeObjectURL(proofPreviewUrl);
    }
    setPaymentProofName('');
    setProofPreviewUrl(null);
    if (proofInputRef.current) {
      proofInputRef.current.value = '';
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError(null);

    const normalizedPhone = normalizeDigits(phone).replace(/\s+/g, '');
    const nextErrors: CheckoutFormErrors = {};

    if (name.trim().length < 3) {
      nextErrors.name = 'يرجى إدخال الاسم بالكامل (٣ أحرف على الأقل)';
    }
    if (!/^01[0125]\d{8}$/.test(normalizedPhone)) {
      nextErrors.phone = 'يرجى إدخال رقم موبايل مصري صحيح (١١ رقماً يبدأ بـ ٠١)';
    }
    if (!governorate) {
      nextErrors.governorate = 'يرجى اختيار المحافظة';
    }
    if (city.trim().length < 2) {
      nextErrors.city = 'يرجى إدخال المدينة أو المنطقة';
    }
    if (address.trim().length < 10) {
      nextErrors.address = 'يرجى إدخال العنوان بالتفصيل (١٠ أحرف على الأقل)';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const createdOrder = await ordersApi.create({
        customerId: user.id,
        items: hydratedItems.map(({ item }) => ({
          productId: item.productId,
          size: item.size,
          color: item.color,
          quantity: item.quantity,
        })),
        paymentMethod,
        shippingAddress: {
          name: name.trim(),
          phone: normalizedPhone,
          governorate,
          city: city.trim(),
          address: address.trim(),
        },
        paymentProofName: isDigitalTransfer
          ? paymentProofName || undefined
          : undefined,
      });

      setSubmittedOrderId(createdOrder.id);
      clearCart();
      void refreshCartCatalog();
      showToast('تم تأكيد طلبك بنجاح', 'success');
      navigate(ROUTES.ORDER_SUCCESS.replace(':id', createdOrder.id), {
        replace: true,
        state: { order: createdOrder },
      });
    } catch (err: unknown) {
      setSubmitError(
        err instanceof Error ? err.message : 'تعذر إرسال الطلب، حاولي مرة أخرى.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="pb-6 border-b border-line mb-8">
        <p className="text-xs text-muted mb-2">الخطوة الأخيرة</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">
          إتمام الطلب
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        <div className="lg:col-span-7 space-y-8">
          {submitError && (
            <div
              role="alert"
              className="p-4 rounded-xl border border-ink bg-blush/35 text-sm text-ink"
            >
              {submitError}
            </div>
          )}

          <section className="border border-line rounded-2xl p-6 bg-cream space-y-4">
            <h2 className="font-serif text-xl font-bold text-ink">
              بيانات التوصيل
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="الاسم بالكامل"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="الاسم الثلاثي"
                error={errors.name}
              />
              <Input
                label="رقم الموبايل"
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="مثال: ٠١٠١٢٣٤٥٦٧٨"
                error={errors.phone}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor={governorateSelectId}
                  className="text-sm font-medium text-ink"
                >
                  المحافظة
                </label>
                <select
                  id={governorateSelectId}
                  value={governorate}
                  onChange={(event) => setGovernorate(event.target.value)}
                  aria-invalid={Boolean(errors.governorate)}
                  className={`w-full min-h-11 px-4 py-2.5 rounded-xl bg-cream text-ink text-sm border transition-colors focus:outline-none focus:border-ink cursor-pointer ${
                    errors.governorate
                      ? 'border-ink bg-blush/20'
                      : 'border-line'
                  }`}
                >
                  <option value="">اختاري المحافظة</option>
                  {EGYPT_GOVERNORATES.map((gov) => (
                    <option key={gov} value={gov}>
                      {gov}
                    </option>
                  ))}
                </select>
                {errors.governorate && (
                  <p role="alert" className="text-xs font-medium text-ink">
                    {errors.governorate}
                  </p>
                )}
              </div>

              <Input
                label="المدينة / المنطقة"
                value={city}
                onChange={(event) => setCity(event.target.value)}
                placeholder="مثال: مدينة نصر، الدقي..."
                error={errors.city}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={addressTextareaId}
                className="text-sm font-medium text-ink"
              >
                العنوان بالتفصيل
              </label>
              <textarea
                id={addressTextareaId}
                rows={3}
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                placeholder="اسم الشارع، رقم العقار، الدور، أو أقرب علامة مميزة"
                aria-invalid={Boolean(errors.address)}
                className={`w-full px-4 py-3 rounded-xl bg-cream text-ink text-sm border transition-colors placeholder:text-muted/70 focus:outline-none focus:border-ink ${
                  errors.address ? 'border-ink bg-blush/20' : 'border-line'
                }`}
              />
              {errors.address && (
                <p role="alert" className="text-xs font-medium text-ink">
                  {errors.address}
                </p>
              )}
            </div>
          </section>

          <section className="border border-line rounded-2xl p-6 bg-cream space-y-4">
            <h2 className="font-serif text-xl font-bold text-ink">
              طريقة الدفع
            </h2>

            <div className="space-y-3" role="radiogroup" aria-label="طريقة الدفع">
              {(
                [
                  PaymentMethod.CASH_ON_DELIVERY,
                  PaymentMethod.INSTAPAY,
                  PaymentMethod.VODAFONE_CASH,
                ] as const
              ).map((method) => {
                const selected = paymentMethod === method;
                return (
                  <label
                    key={method}
                    className={`flex items-start gap-3 p-4 rounded-xl border transition-colors cursor-pointer min-h-11 ${
                      selected
                        ? 'border-ink bg-blush/25'
                        : 'border-line bg-cream hover:border-ink/50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method}
                      checked={selected}
                      onChange={() => setPaymentMethod(method)}
                      className="mt-1 accent-ink h-4 w-4 shrink-0"
                    />
                    <div>
                      <span className="block text-sm font-semibold text-ink">
                        {PAYMENT_METHOD_LABELS[method]}
                      </span>
                      <span className="block text-xs text-muted mt-0.5">
                        {PAYMENT_DESCRIPTIONS[method]}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>

            {isDigitalTransfer && (
              <div className="border border-line rounded-xl p-4 bg-blush/20 space-y-4">
                <div>
                  <p className="text-xs text-muted mb-1">
                    {paymentMethod === PaymentMethod.INSTAPAY
                      ? 'رقم التحويل على إنستاباي'
                      : 'رقم المحفظة على فودافون كاش'}
                  </p>
                  <p className="text-base font-bold text-ink tracking-wide">
                    {toArabicDigits(OWNER_PAYMENT_NUMBER)}
                  </p>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor={proofInputId}
                    className="block text-sm font-medium text-ink"
                  >
                    إرفاق صورة إثبات التحويل (اختياري)
                  </label>
                  <input
                    ref={proofInputRef}
                    id={proofInputId}
                    type="file"
                    accept="image/*"
                    onChange={handleProofChange}
                    className="block w-full text-xs text-muted file:me-3 file:min-h-11 file:px-4 file:py-2 file:rounded-full file:border file:border-ink file:bg-cream file:text-ink file:text-xs file:font-medium file:cursor-pointer hover:file:bg-blush/35"
                  />

                  {proofPreviewUrl && (
                    <div className="pt-2 flex items-center gap-3">
                      <img
                        src={proofPreviewUrl}
                        alt="معاينة صورة التحويل"
                        className="w-16 h-16 object-cover rounded-lg border border-line"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-ink truncate">
                          {paymentProofName}
                        </p>
                        <button
                          type="button"
                          onClick={clearProof}
                          className="min-h-11 inline-flex items-center text-xs text-muted underline underline-offset-4 hover:text-ink cursor-pointer"
                        >
                          إزالة الصورة
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>

        <aside className="lg:col-span-5 border border-line rounded-2xl p-6 bg-cream space-y-5">
          <h2 className="font-serif text-xl font-bold text-ink">
            ملخص الطلب
          </h2>

          <ul className="divide-y divide-line border-y border-line">
            {hydratedItems.map(({ item, product, lineTotal }) => (
              <li
                key={`${item.productId}-${item.size}-${item.color}`}
                className="py-3 flex items-start justify-between gap-3 text-sm"
              >
                <div>
                  <p className="font-medium text-ink">
                    {product.name} × {toArabicDigits(item.quantity)}
                  </p>
                  <p className="text-xs text-muted mt-0.5">
                    {item.size} • {item.color}
                  </p>
                </div>
                <span className="font-semibold text-ink shrink-0">
                  {formatPrice(lineTotal)}
                </span>
              </li>
            ))}
          </ul>

          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted">المجموع الفرعي</span>
              <span className="font-medium text-ink">
                {formatPrice(subtotal)}
              </span>
            </div>

            {discountTotal > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-muted">خصم العروض</span>
                <span className="font-medium text-ink">
                  - {formatPrice(discountTotal)}
                </span>
              </div>
            )}

            <div className="pt-3 border-t border-line flex items-center justify-between text-base font-bold text-ink">
              <span>الإجمالي</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>

          <p className="bg-blush/35 border border-line rounded-xl p-3.5 text-xs sm:text-sm text-ink leading-relaxed">
            التوصيل بيتحسب منفصل من شركة الشحن
          </p>

          <Button
            type="submit"
            variant="primary"
            fullWidth
            disabled={submitting}
          >
            {submitting ? 'جاري تأكيد الطلب...' : 'تأكيد الطلب'}
          </Button>
        </aside>
      </form>
    </div>
  );
}
