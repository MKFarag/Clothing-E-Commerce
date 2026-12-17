import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeftIcon,
  MinusIcon,
  PlusIcon,
  TrashIcon,
} from '../components/icons/Icons';
import { Badge, buttonClasses, ImagePlaceholder } from '../components/ui';
import { ROUTES } from '../constants';
import { useCart } from '../features/cart/CartContext';
import { formatPrice, toArabicDigits } from '../utils/format';
import { getImagePlaceholderProps } from '../utils/image';
import { formatOfferBadge } from '../utils/pricing';

export function CartPage() {
  const {
    hydratedItems,
    loading,
    itemCount,
    subtotal,
    discountTotal,
    total,
    updateQuantity,
    removeFromCart,
    refreshCartCatalog,
  } = useCart();

  useEffect(() => {
    void refreshCartCatalog();
  }, [refreshCartCatalog]);

  if (loading && hydratedItems.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="h-8 w-44 bg-line/45 rounded animate-pulse mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-4">
            {[0, 1].map((idx) => (
              <div key={idx} className="h-32 bg-line/45 rounded-2xl animate-pulse" />
            ))}
          </div>
          <div className="lg:col-span-4 h-64 bg-line/45 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-line mb-8">
        <div>
          <p className="text-xs text-muted mb-2">مراجعة مشترياتك</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">
            سلة التسوق
          </h1>
        </div>
        {itemCount > 0 && (
          <p className="text-sm text-muted">
            {toArabicDigits(itemCount)} قطعة
          </p>
        )}
      </div>

      {hydratedItems.length === 0 ? (
        <div className="border border-line rounded-2xl py-16 px-6 text-center">
          <h2 className="font-serif text-2xl font-bold text-ink mb-2">
            سلة التسوق فارغة حالياً
          </h2>
          <p className="text-sm text-muted mb-6">
            تصفحي التشكيلة الكاجوال الجديدة وأضيفي القطع التي تناسبك.
          </p>
          <Link
            to={ROUTES.PRODUCTS}
            className={buttonClasses({ variant: 'primary' })}
          >
            <span>تصفحي المنتجات</span>
            <ArrowLeftIcon />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 divide-y divide-line border-t border-b border-line">
            {hydratedItems.map(
              ({ item, product, pricing, availableStock, lineTotal }) => {
                const productUrl = ROUTES.PRODUCT_DETAILS.replace(
                  ':id',
                  product.id
                );
                const imageProps = getImagePlaceholderProps(
                  product.images[0],
                  product.name
                );
                const discountLabel = formatOfferBadge(pricing);
                const outOfStock = availableStock <= 0;

                return (
                  <div
                    key={`${item.productId}-${item.size}-${item.color}`}
                    className="py-5 flex gap-4 sm:gap-6 items-start"
                  >
                    <Link to={productUrl} className="w-24 sm:w-28 shrink-0">
                      <ImagePlaceholder
                        {...imageProps}
                        tone={pricing.hasDiscount ? 'blush' : 'sand'}
                        className="aspect-[3/4] p-2 text-[11px]"
                      />
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Link
                            to={productUrl}
                            className="font-semibold text-base text-ink hover:underline underline-offset-4"
                          >
                            {product.name}
                          </Link>
                          <p className="text-xs sm:text-sm text-muted mt-1">
                            المقاس: {item.size} • اللون: {item.color}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-ink">
                              {formatPrice(pricing.finalPrice)}
                            </span>
                            {pricing.hasDiscount && (
                              <>
                                <span className="text-xs text-muted line-through">
                                  {formatPrice(pricing.originalPrice)}
                                </span>
                                {discountLabel && (
                                  <Badge variant="blush">{discountLabel}</Badge>
                                )}
                              </>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            removeFromCart(item.productId, item.size, item.color)
                          }
                          aria-label={`حذف ${product.name} من السلة`}
                          className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-full text-muted hover:text-ink hover:bg-blush/40 transition-colors cursor-pointer"
                        >
                          <TrashIcon />
                        </button>
                      </div>

                      {outOfStock && (
                        <p className="text-xs font-medium text-ink bg-blush/40 px-3 py-1.5 rounded-lg inline-block self-start">
                          نفدت الكمية حالياً لهذا الاختيار
                        </p>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="inline-flex items-center border border-line rounded-full px-1.5 bg-cream">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.size,
                                item.color,
                                item.quantity - 1
                              )
                            }
                            aria-label="تقليل الكمية"
                            className="min-h-11 min-w-11 inline-flex items-center justify-center text-ink cursor-pointer"
                          >
                            <MinusIcon />
                          </button>
                          <span className="text-sm font-semibold text-ink px-3">
                            {toArabicDigits(item.quantity)}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.size,
                                item.color,
                                item.quantity + 1
                              )
                            }
                            disabled={
                              outOfStock || item.quantity >= availableStock
                            }
                            aria-label="زيادة الكمية"
                            className="min-h-11 min-w-11 inline-flex items-center justify-center text-ink disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <PlusIcon />
                          </button>
                        </div>

                        <p className="text-sm sm:text-base font-bold text-ink">
                          {formatPrice(lineTotal)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              }
            )}
          </div>

          <aside className="lg:col-span-4 border border-line rounded-2xl p-6 bg-cream space-y-5">
            <h2 className="font-serif text-xl font-bold text-ink">
              ملخص الطلب
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between text-ink">
                <span className="text-muted">المجموع الفرعي</span>
                <span className="font-medium">{formatPrice(subtotal)}</span>
              </div>

              {discountTotal > 0 && (
                <div className="flex items-center justify-between text-ink">
                  <span className="text-muted">خصم العروض</span>
                  <span className="font-medium">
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

            <div className="space-y-3">
              <Link
                to={ROUTES.CHECKOUT}
                className={buttonClasses({
                  variant: 'primary',
                  fullWidth: true,
                })}
              >
                <span>إتمام الطلب</span>
                <ArrowLeftIcon />
              </Link>
              <Link
                to={ROUTES.PRODUCTS}
                className={buttonClasses({
                  variant: 'secondary',
                  fullWidth: true,
                })}
              >
                متابعة التسوق
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
