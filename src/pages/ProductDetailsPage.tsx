import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  categoriesApi,
  getEffectivePrice,
  offersApi,
  productsApi,
} from '../api';
import {
  HeartIcon,
  MinusIcon,
  PlusIcon,
} from '../components/icons/Icons';
import {
  Badge,
  Button,
  buttonClasses,
  ImagePlaceholder,
  useToast,
} from '../components/ui';
import { ROUTES } from '../constants';
import { useCart } from '../features/cart/CartContext';
import { useFavorites } from '../features/favorites/FavoritesContext';
import { ProductCard } from '../features/products/ProductCard';
import { ProductGridSkeleton } from '../features/products/ProductGridSkeleton';
import type { Category, Offer, Product } from '../types';
import { formatPrice, toArabicDigits } from '../utils/format';
import { getImagePlaceholderProps } from '../utils/image';
import { formatOfferBadge } from '../utils/pricing';

export function ProductDetailsPage() {
  const { id } = useParams();
  const { showToast } = useToast();
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();

  const [product, setProduct] = useState<Product | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const [activeOffers, setActiveOffers] = useState<Offer[]>([]);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!id) {
      setError('المنتج غير موجود');
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);
    setSelectedImageIndex(0);
    setQuantity(1);

    Promise.all([
      productsApi.getById(id),
      offersApi.listActive(),
      categoriesApi.list(),
    ])
      .then(async ([loadedProduct, offers, categories]) => {
        if (cancelled) return;
        setProduct(loadedProduct);
        setActiveOffers(offers);
        setCategory(
          categories.find((c) => c.id === loadedProduct.categoryId) ?? null
        );

        const initialVariant =
          loadedProduct.variants.find((variant) => variant.stock > 0) ??
          loadedProduct.variants[0];
        setSelectedSize(initialVariant?.size ?? '');
        setSelectedColor(initialVariant?.color ?? '');

        const sameCategory = await productsApi.list({
          categoryId: loadedProduct.categoryId,
          onlyActive: true,
        });
        if (cancelled) return;

        const filteredRelated = sameCategory
          .filter((item) => item.id !== loadedProduct.id)
          .slice(0, 4);
        setRelatedProducts(filteredRelated);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(
          err instanceof Error ? err.message : 'تعذر تحميل تفاصيل المنتج.'
        );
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
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 animate-pulse">
          <div className="space-y-3">
            <div className="aspect-[3/4] bg-line/45" />
            <div className="grid grid-cols-4 gap-3">
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx} className="aspect-square bg-line/45" />
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <div className="h-4 w-28 bg-line/45 rounded" />
            <div className="h-10 w-2/3 bg-line/45 rounded" />
            <div className="h-6 w-32 bg-line/45 rounded" />
            <div className="h-24 w-full bg-line/45 rounded" />
          </div>
        </div>
        <div className="mt-16">
          <ProductGridSkeleton
            count={4}
            className="grid-cols-2 lg:grid-cols-4"
          />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="border border-line rounded-2xl p-8 sm:p-10 text-center">
          <h1 className="font-serif text-3xl font-bold text-ink mb-3">
            {error ?? 'المنتج غير موجود'}
          </h1>
          <p className="text-sm text-muted mb-6">
            يمكنك تصفح بقية القطع المتاحة في المتجر.
          </p>
          <Link
            to={ROUTES.PRODUCTS}
            className={buttonClasses({ variant: 'secondary' })}
          >
            العودة للمنتجات
          </Link>
        </div>
      </div>
    );
  }

  const pricing = getEffectivePrice(product, activeOffers);
  const discountBadgeText = formatOfferBadge(pricing);
  const images = product.images.length > 0 ? product.images : [product.name];
  const activeImage = images[selectedImageIndex] ?? images[0];
  const mainImageProps = getImagePlaceholderProps(activeImage, product.name);

  const uniqueSizes = Array.from(new Set(product.variants.map((v) => v.size)));
  const uniqueColors = Array.from(
    new Set(product.variants.map((v) => v.color))
  );

  const isSizeInStock = (size: string) =>
    product.variants.some((v) => v.size === size && v.stock > 0);

  const getVariant = (size: string, color: string) =>
    product.variants.find((v) => v.size === size && v.color === color);

  const selectedVariant = getVariant(selectedSize, selectedColor);
  const maxStock = selectedVariant?.stock ?? 0;
  const isVariantAvailable = maxStock > 0;
  const favorite = isFavorite(product.id);

  const handleSelectSize = (size: string) => {
    setSelectedSize(size);
    const matching = getVariant(size, selectedColor);
    if (!matching || matching.stock <= 0) {
      const firstAvailableColor = product.variants.find(
        (v) => v.size === size && v.stock > 0
      );
      if (firstAvailableColor) {
        setSelectedColor(firstAvailableColor.color);
        setQuantity((prev) => Math.min(prev, firstAvailableColor.stock));
      } else {
        setQuantity(1);
      }
    } else {
      setQuantity((prev) => Math.min(prev, matching.stock));
    }
  };

  const handleSelectColor = (color: string) => {
    setSelectedColor(color);
    const matching = getVariant(selectedSize, color);
    if (matching && matching.stock > 0) {
      setQuantity((prev) => Math.min(prev, matching.stock));
    }
  };

  const handleAddToCart = () => {
    if (!isVariantAvailable) return;
    const result = addToCart(product, selectedSize, selectedColor, quantity);
    if (result.addedQuantity === 0) {
      showToast('وصلتِ للحد الأقصى المتاح في المخزون لهذه القطعة', 'info');
      return;
    }
    if (result.clampedToStock) {
      showToast(
        `تمت إضافة ${toArabicDigits(result.addedQuantity)} من "${product.name}" حسب الكمية المتوفرة`,
        'info'
      );
      return;
    }
    showToast(
      `تمت إضافة "${product.name}" (${selectedSize} - ${selectedColor}) إلى السلة`,
      'success'
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <nav
        aria-label="مسار الصفحة"
        className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-muted mb-8"
      >
        <Link to={ROUTES.HOME} className="hover:text-ink transition-colors">
          الرئيسية
        </Link>
        <span aria-hidden="true">/</span>
        <Link to={ROUTES.PRODUCTS} className="hover:text-ink transition-colors">
          المنتجات
        </Link>
        {category && (
          <>
            <span aria-hidden="true">/</span>
            <Link
              to={`${ROUTES.PRODUCTS}?category=${category.id}`}
              className="hover:text-ink transition-colors"
            >
              {category.name}
            </Link>
          </>
        )}
        <span aria-hidden="true">/</span>
        <span className="text-ink font-medium">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-6">
          <div className="relative">
            <ImagePlaceholder
              {...mainImageProps}
              tone={pricing.hasDiscount ? 'blush' : 'sand'}
              className="aspect-[3/4]"
            />
            {discountBadgeText && (
              <div className="absolute top-4 start-4 pointer-events-none">
                <Badge variant="ink">{discountBadgeText}</Badge>
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div
              role="group"
              aria-label="صور المنتج"
              className="grid grid-cols-4 gap-3 mt-3"
            >
              {images.map((image, index) => {
                const thumbProps = getImagePlaceholderProps(
                  image,
                  `${product.name} ${toArabicDigits(index + 1)}`
                );
                const active = index === selectedImageIndex;
                return (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setSelectedImageIndex(index)}
                    aria-pressed={active}
                    aria-label={`عرض الصورة رقم ${toArabicDigits(index + 1)}`}
                    className={`min-h-11 aspect-square overflow-hidden transition-opacity cursor-pointer ${
                      active
                        ? 'border-2 border-ink opacity-100'
                        : 'border border-line opacity-70 hover:opacity-100'
                    }`}
                  >
                    <ImagePlaceholder
                      {...thumbProps}
                      tone={index % 2 === 0 ? 'sand' : 'blush'}
                      className="h-full p-2 text-[11px]"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 flex flex-col gap-6">
          <div>
            {category && (
              <p className="text-xs sm:text-sm text-muted mb-2">
                {category.name}
              </p>
            )}
            <div className="flex items-start justify-between gap-4">
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">
                {product.name}
              </h1>
              <button
                type="button"
                onClick={() => toggleFavorite(product.id)}
                aria-pressed={favorite}
                aria-label={favorite ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
                className="min-h-11 min-w-11 shrink-0 inline-flex items-center justify-center rounded-full border border-line hover:bg-blush/40 transition-colors cursor-pointer"
              >
                <HeartIcon
                  className={
                    favorite ? 'w-5 h-5 fill-ink text-ink' : 'w-5 h-5 text-ink'
                  }
                />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <span className="text-2xl font-bold text-ink">
                {formatPrice(pricing.finalPrice)}
              </span>
              {pricing.hasDiscount && (
                <>
                  <span className="text-base text-muted line-through">
                    {formatPrice(pricing.originalPrice)}
                  </span>
                  {pricing.offer && (
                    <Badge variant="blush">{pricing.offer.title}</Badge>
                  )}
                </>
              )}
            </div>
          </div>

          <p className="text-sm sm:text-base text-muted leading-relaxed">
            {product.description}
          </p>

          <div className="border-t border-line pt-6 space-y-5">
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-sm font-medium text-ink">
                  المقاس: <span className="font-semibold">{selectedSize}</span>
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {uniqueSizes.map((size) => {
                  const available = isSizeInStock(size);
                  const selected = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={!available}
                      onClick={() => handleSelectSize(size)}
                      aria-pressed={selected}
                      className={`min-h-11 min-w-14 px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                        !available
                          ? 'border-line/70 text-muted/50 line-through cursor-not-allowed'
                          : selected
                            ? 'bg-ink text-cream border-ink cursor-pointer'
                            : 'bg-cream text-ink border-line hover:border-ink cursor-pointer'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-sm font-medium text-ink">
                  اللون: <span className="font-semibold">{selectedColor}</span>
                </span>
                <span className="text-xs text-muted">
                  {isVariantAvailable
                    ? maxStock <= 3
                      ? `متبقي ${toArabicDigits(maxStock)} قطع فقط`
                      : 'متوفر في المخزون'
                    : 'غير متوفر حالياً'}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {uniqueColors.map((color) => {
                  const variantForSize = getVariant(selectedSize, color);
                  const available = Boolean(
                    variantForSize && variantForSize.stock > 0
                  );
                  const selected = selectedColor === color;
                  return (
                    <button
                      key={color}
                      type="button"
                      disabled={!available}
                      onClick={() => handleSelectColor(color)}
                      aria-pressed={selected}
                      className={`min-h-11 px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                        !available
                          ? 'border-line/70 text-muted/50 line-through cursor-not-allowed'
                          : selected
                            ? 'bg-ink text-cream border-ink cursor-pointer'
                            : 'bg-cream text-ink border-line hover:border-ink cursor-pointer'
                      }`}
                    >
                      {color}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <div className="inline-flex items-center justify-between border border-line rounded-full px-2 bg-cream sm:w-36">
                <button
                  type="button"
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  disabled={!isVariantAvailable || quantity <= 1}
                  aria-label="تقليل الكمية"
                  className="min-h-11 min-w-11 inline-flex items-center justify-center text-ink disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <MinusIcon />
                </button>
                <span className="text-sm font-semibold text-ink px-2">
                  {toArabicDigits(quantity)}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((prev) => Math.min(maxStock || 1, prev + 1))
                  }
                  disabled={!isVariantAvailable || quantity >= maxStock}
                  aria-label="زيادة الكمية"
                  className="min-h-11 min-w-11 inline-flex items-center justify-center text-ink disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <PlusIcon />
                </button>
              </div>

              <Button
                variant="primary"
                fullWidth
                disabled={!isVariantAvailable}
                onClick={handleAddToCart}
              >
                {isVariantAvailable ? 'أضيفي للسلة' : 'نفذت الكمية'}
              </Button>
            </div>

            <p className="text-xs text-muted">
              توصيل لكل المحافظات • الشحن بيتحسب منفصل عن قيمة الطلب.
            </p>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="mt-16 pt-12 border-t border-line">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink mb-8">
            قطع مشابهة قد تعجبك
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                pricing={getEffectivePrice(item, activeOffers)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
