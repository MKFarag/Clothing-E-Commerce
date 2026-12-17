import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { offersApi, productsApi } from '../api';
import { Badge, Button, Input, Modal, useToast } from '../components/ui';
import { DISCOUNT_TYPE_LABELS, DiscountType } from '../constants';
import { useCart } from '../features/cart/CartContext';
import { useDashboard } from '../features/dashboard/DashboardContext';
import type { Offer, Product } from '../types';
import {
  formatArabicDate,
  formatPrice,
  normalizeDigits,
  toArabicDigits,
} from '../utils/format';
import { getOfferStatus, type OfferStatusKind } from '../utils/pricing';

interface OfferFormErrors {
  title?: string;
  value?: string;
  dates?: string;
  productIds?: string;
}

function toDateInputValue(isoOrDate: string): string {
  const trimmed = isoOrDate.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }
  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) return '';
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function todayDateInput(): string {
  return toDateInputValue(new Date().toISOString());
}

function futureDateInput(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toDateInputValue(date.toISOString());
}

const OFFER_STATUS_BADGE: Record<
  OfferStatusKind,
  { label: string; variant: 'ink' | 'blush' | 'outline' }
> = {
  active: { label: 'نشط', variant: 'ink' },
  upcoming: { label: 'قادم', variant: 'blush' },
  expired: { label: 'منتهي', variant: 'outline' },
};

export function DashboardOffersPage() {
  const { showToast } = useToast();
  const { refreshCartCatalog } = useCart();
  const { notifyDataChanged } = useDashboard();
  const discountTypeId = useId();
  const formRef = useRef<HTMLDivElement>(null);

  const [offers, setOffers] = useState<Offer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState<Offer | null>(null);
  const [title, setTitle] = useState('');
  const [discountType, setDiscountType] = useState<DiscountType>(
    DiscountType.PERCENT
  );
  const [value, setValue] = useState('');
  const [startDate, setStartDate] = useState(todayDateInput());
  const [endDate, setEndDate] = useState(futureDateInput(14));
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [productSearch, setProductSearch] = useState('');
  const [errors, setErrors] = useState<OfferFormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const [offerToDelete, setOfferToDelete] = useState<Offer | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [offersList, productsList] = await Promise.all([
        offersApi.list(),
        productsApi.list(),
      ]);
      setOffers(offersList);
      setProducts(productsList);
    } catch {
      setLoadError('تعذر تحميل العروض حالياً، حاولي مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const openAddForm = () => {
    setEditingOffer(null);
    setTitle('');
    setDiscountType(DiscountType.PERCENT);
    setValue('15');
    setStartDate(todayDateInput());
    setEndDate(futureDateInput(14));
    setSelectedProductIds([]);
    setProductSearch('');
    setErrors({});
    setFormOpen(true);
    window.setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const openEditForm = (offer: Offer) => {
    setEditingOffer(offer);
    setTitle(offer.title);
    setDiscountType(offer.discountType);
    setValue(String(offer.value));
    setStartDate(toDateInputValue(offer.startDate));
    setEndDate(toDateInputValue(offer.endDate));
    setSelectedProductIds([...offer.productIds]);
    setProductSearch('');
    setErrors({});
    setFormOpen(true);
    window.setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const toggleProductId = (productId: string) => {
    setSelectedProductIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
    setErrors((prev) => ({ ...prev, productIds: undefined }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    const parsedValue = Number.parseFloat(normalizeDigits(value));
    const nextErrors: OfferFormErrors = {};

    if (!title.trim()) {
      nextErrors.title = 'يرجى إدخال عنوان العرض';
    }
    if (Number.isNaN(parsedValue) || parsedValue <= 0) {
      nextErrors.value = 'قيمة الخصم يجب أن تكون أكبر من صفر';
    } else if (
      discountType === DiscountType.PERCENT &&
      (parsedValue < 1 || parsedValue > 99)
    ) {
      nextErrors.value = 'نسبة الخصم يجب أن تكون بين ١٪ و٩٩٪';
    }

    if (!startDate || !endDate) {
      nextErrors.dates = 'يرجى تحديد تاريخ البداية وتاريخ النهاية';
    } else if (endDate < startDate) {
      nextErrors.dates = 'تاريخ النهاية يجب أن يكون بعد أو يساوي تاريخ البداية';
    }

    if (selectedProductIds.length === 0) {
      nextErrors.productIds = 'يرجى اختيار منتج واحد على الأقل';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const payload = {
        title: title.trim(),
        discountType,
        value: Math.round(parsedValue),
        startDate,
        endDate,
        productIds: selectedProductIds,
      };

      if (editingOffer) {
        await offersApi.update(editingOffer.id, payload);
        showToast('تم تحديث العرض وتطبيقه على المتجر', 'success');
      } else {
        await offersApi.create(payload);
        showToast('تمت إضافة العرض وتطبيقه على المتجر', 'success');
      }

      setFormOpen(false);
      setEditingOffer(null);
      await Promise.all([loadData(), refreshCartCatalog()]);
      notifyDataChanged();
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : 'تعذر حفظ العرض',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!offerToDelete) return;
    setDeleting(true);
    try {
      await offersApi.remove(offerToDelete.id);
      setOfferToDelete(null);
      await Promise.all([loadData(), refreshCartCatalog()]);
      notifyDataChanged();
      showToast('تم حذف العرض', 'info');
    } finally {
      setDeleting(false);
    }
  };

  const productById = new Map(products.map((p) => [p.id, p]));
  const filteredSelectableProducts = products.filter((product) =>
    productSearch.trim()
      ? product.name.toLowerCase().includes(productSearch.trim().toLowerCase())
      : true
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-line">
        <div>
          <p className="text-xs text-muted mb-1">الخصومات والعروض الموسمية</p>
          <h1 className="font-serif text-3xl font-bold text-ink">العروض</h1>
        </div>

        <Button variant="primary" size="sm" onClick={openAddForm}>
          + إضافة عرض جديد
        </Button>
      </div>

      {formOpen && (
        <div ref={formRef}>
          <section className="border border-ink rounded-2xl p-6 bg-cream space-y-6">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-line">
              <h2 className="font-serif text-2xl font-bold text-ink">
                {editingOffer
                  ? `تعديل العرض: ${editingOffer.title}`
                  : 'إضافة عرض جديد'}
              </h2>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setFormOpen(false);
                  setEditingOffer(null);
                }}
              >
                إلغاء
              </Button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input
                  label="عنوان العرض"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="مثال: خصم ٢٠٪ على الجينز"
                  error={errors.title}
                />

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor={discountTypeId}
                    className="text-sm font-medium text-ink"
                  >
                    نوع الخصم
                  </label>
                  <select
                    id={discountTypeId}
                    value={discountType}
                    onChange={(event) =>
                      setDiscountType(event.target.value as DiscountType)
                    }
                    className="w-full min-h-11 px-4 py-2.5 rounded-xl bg-cream text-ink text-sm border border-line focus:outline-none focus:border-ink cursor-pointer"
                  >
                    <option value={DiscountType.PERCENT}>
                      {DISCOUNT_TYPE_LABELS[DiscountType.PERCENT]} (٪)
                    </option>
                    <option value={DiscountType.AMOUNT}>
                      {DISCOUNT_TYPE_LABELS[DiscountType.AMOUNT]} (ج.م)
                    </option>
                  </select>
                </div>

                <Input
                  label={
                    discountType === DiscountType.PERCENT
                      ? 'نسبة الخصم (٪)'
                      : 'مبلغ الخصم (ج.م)'
                  }
                  type="number"
                  min="1"
                  max={discountType === DiscountType.PERCENT ? '99' : undefined}
                  value={value}
                  onChange={(event) => setValue(event.target.value)}
                  error={errors.value}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="تاريخ البداية"
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                />
                <Input
                  label="تاريخ النهاية"
                  type="date"
                  value={endDate}
                  onChange={(event) => setEndDate(event.target.value)}
                />
              </div>
              {errors.dates && (
                <p role="alert" className="text-xs font-medium text-ink">
                  {errors.dates}
                </p>
              )}

              <div className="space-y-3 border-t border-line pt-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-lg font-bold text-ink">
                      المنتجات المشمولة بالعرض
                    </h3>
                    <p className="text-xs text-muted">
                      تم اختيار {toArabicDigits(selectedProductIds.length)} منتج
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        setSelectedProductIds(products.map((p) => p.id))
                      }
                    >
                      تحديد الكل
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setSelectedProductIds([])}
                    >
                      إلغاء التحديد
                    </Button>
                  </div>
                </div>

                {errors.productIds && (
                  <p role="alert" className="text-xs font-medium text-ink">
                    {errors.productIds}
                  </p>
                )}

                <Input
                  label="بحث في المنتجات للاختيار"
                  hideLabel
                  type="search"
                  value={productSearch}
                  onChange={(event) => setProductSearch(event.target.value)}
                  placeholder="ابحثي عن منتج لإضافته للعرض..."
                />

                <div className="border border-line rounded-xl max-h-60 overflow-y-auto divide-y divide-line bg-cream">
                  {filteredSelectableProducts.map((product) => {
                    const checked = selectedProductIds.includes(product.id);
                    return (
                      <label
                        key={product.id}
                        className={`min-h-11 px-4 py-2.5 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                          checked ? 'bg-blush/25' : 'hover:bg-blush/10'
                        }`}
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleProductId(product.id)}
                            className="w-4 h-4 accent-ink shrink-0"
                          />
                          <span className="text-sm font-medium text-ink truncate">
                            {product.name}
                          </span>
                        </span>
                        <span className="text-xs text-muted shrink-0">
                          {formatPrice(product.price)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-line flex justify-end gap-3">
                <Button
                  variant="secondary"
                  disabled={submitting}
                  onClick={() => {
                    setFormOpen(false);
                    setEditingOffer(null);
                  }}
                >
                  إلغاء
                </Button>
                <Button type="submit" variant="primary" disabled={submitting}>
                  {submitting
                    ? 'جاري الحفظ...'
                    : editingOffer
                      ? 'حفظ التعديلات'
                      : 'إضافة العرض'}
                </Button>
              </div>
            </form>
          </section>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[0, 1].map((idx) => (
            <div
              key={idx}
              className="h-32 rounded-2xl bg-line/45 animate-pulse"
            />
          ))}
        </div>
      ) : loadError ? (
        <div className="border border-line rounded-2xl p-10 text-center">
          <p className="text-sm text-muted mb-4">{loadError}</p>
          <Button variant="secondary" onClick={() => void loadData()}>
            إعادة المحاولة
          </Button>
        </div>
      ) : offers.length === 0 ? (
        <div className="border border-line rounded-2xl py-16 px-6 text-center">
          <h2 className="font-serif text-xl font-bold text-ink mb-2">
            لا توجد عروض مسجلة حالياً
          </h2>
          <p className="text-sm text-muted mb-6">
            أنشئي عرضاً جديداً لتطبيق خصم مباشر على منتجات مختارة في المتجر.
          </p>
          <Button variant="primary" onClick={openAddForm}>
            + إضافة عرض جديد
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {offers.map((offer) => {
            const statusKind = getOfferStatus(offer);
            const badgeMeta = OFFER_STATUS_BADGE[statusKind];
            const discountSummary =
              offer.discountType === DiscountType.PERCENT
                ? `خصم ${toArabicDigits(offer.value)}٪`
                : `خصم ${formatPrice(offer.value)}`;

            return (
              <article
                key={offer.id}
                className="border border-line rounded-2xl p-6 bg-cream flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="font-serif text-xl font-bold text-ink">
                      {offer.title}
                    </h2>
                    <Badge variant={badgeMeta.variant}>
                      {badgeMeta.label}
                    </Badge>
                    <Badge variant="blush">{discountSummary}</Badge>
                  </div>

                  <p className="text-xs sm:text-sm text-muted">
                    من {formatArabicDate(offer.startDate)} إلى{' '}
                    {formatArabicDate(offer.endDate)}
                  </p>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {offer.productIds.map((pid) => {
                      const prod = productById.get(pid);
                      if (!prod) return null;
                      return (
                        <Badge key={pid} variant="default">
                          {prod.name}
                        </Badge>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => openEditForm(offer)}
                  >
                    تعديل
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setOfferToDelete(offer)}
                  >
                    حذف
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={Boolean(offerToDelete)}
        onClose={() => setOfferToDelete(null)}
        title="تأكيد حذف العرض"
        size="sm"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setOfferToDelete(null)}
              disabled={deleting}
            >
              إلغاء
            </Button>
            <Button
              variant="primary"
              onClick={() => void handleConfirmDelete()}
              disabled={deleting}
            >
              {deleting ? 'جاري الحذف...' : 'حذف العرض'}
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink leading-relaxed">
          هل أنتِ متأكدة من حذف العرض{' '}
          <span className="font-bold">"{offerToDelete?.title}"</span>؟ ستعود
          أسعار المنتجات المشمولة إلى سعرها الأصلي فوراً.
        </p>
      </Modal>
    </div>
  );
}
