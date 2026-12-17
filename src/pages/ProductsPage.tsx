import { useEffect, useId, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  categoriesApi,
  getEffectivePrice,
  offersApi,
  productsApi,
  type ProductListParams,
} from '../api';
import { Button, Input } from '../components/ui';
import { useFavorites } from '../features/favorites/FavoritesContext';
import { ProductCard } from '../features/products/ProductCard';
import { ProductGridSkeleton } from '../features/products/ProductGridSkeleton';
import type { Category, Offer, Product } from '../types';
import { toArabicDigits } from '../utils/format';

type SortOption = '' | 'newest' | 'price_asc' | 'price_desc';

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const sortSelectId = useId();
  const { isFavorite } = useFavorites();

  const categoryId = searchParams.get('category') ?? '';
  const urlSearch = searchParams.get('search') ?? '';
  const sort = (searchParams.get('sort') as SortOption) ?? '';
  const onlyOffers = searchParams.get('offers') === 'true';
  const onlyFavorites = searchParams.get('favorites') === 'true';

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [activeOffers, setActiveOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    setSearchInput(urlSearch);
  }, [urlSearch]);

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === urlSearch) return;

    const timer = window.setTimeout(() => {
      const next = new URLSearchParams(searchParams);
      if (trimmed) {
        next.set('search', trimmed);
      } else {
        next.delete('search');
      }
      setSearchParams(next, { replace: true });
    }, 250);

    return () => window.clearTimeout(timer);
  }, [searchInput, urlSearch, searchParams, setSearchParams]);

  useEffect(() => {
    let active = true;
    Promise.all([categoriesApi.list(), offersApi.listActive()])
      .then(([cats, offers]) => {
        if (!active) return;
        setCategories(cats);
        setActiveOffers(offers);
      })
      .catch(() => {
        // Handled in main product load if critical
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const params: ProductListParams = {
      onlyActive: true,
      categoryId: categoryId || undefined,
      search: urlSearch || undefined,
      onlyOffers: onlyOffers || undefined,
      sort: sort || undefined,
    };

    Promise.all([productsApi.list(params), offersApi.listActive()])
      .then(([list, offers]) => {
        if (cancelled) return;
        setProducts(list);
        setActiveOffers(offers);
      })
      .catch(() => {
        if (!cancelled) {
          setError('تعذر تحميل المنتجات حالياً، حاولي مرة أخرى.');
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
  }, [categoryId, urlSearch, onlyOffers, sort, reloadKey]);

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const visibleProducts = onlyFavorites
    ? products.filter((product) => isFavorite(product.id))
    : products;

  const hasActiveFilters = Boolean(
    categoryId || urlSearch || onlyOffers || onlyFavorites || sort
  );

  const pageHeading = onlyFavorites
    ? 'المفضلة'
    : onlyOffers
      ? 'العروض والخصومات'
      : sort === 'newest' && !categoryId && !urlSearch
        ? 'وصل حديثاً'
        : 'المنتجات';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-line">
        <div>
          <p className="text-xs text-muted mb-2">تشكيلة الكاجوال اليومية</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">
            {pageHeading}
          </h1>
        </div>
        {!loading && !error && (
          <p className="text-sm text-muted">
            {toArabicDigits(visibleProducts.length)} قطعة
          </p>
        )}
      </div>

      <div className="py-6 flex flex-col gap-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-5">
            <Input
              label="ابحثي باسم المنتج"
              hideLabel
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="ابحثي باسم المنتج (مثال: هودي، جينز...)"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor={sortSelectId} className="sr-only">
              ترتيب المنتجات
            </label>
            <select
              id={sortSelectId}
              value={sort}
              onChange={(event) =>
                updateParam('sort', event.target.value || null)
              }
              className="w-full min-h-11 px-4 py-2.5 rounded-xl bg-cream text-ink text-sm border border-line focus:outline-none focus:border-ink cursor-pointer"
            >
              <option value="">الترتيب الافتراضي</option>
              <option value="newest">الأحدث</option>
              <option value="price_asc">السعر: من الأقل للأعلى</option>
              <option value="price_desc">السعر: من الأعلى للأقل</option>
            </select>
          </div>

          <div className="md:col-span-4 flex flex-wrap items-center gap-2 md:justify-end">
            <button
              type="button"
              onClick={() =>
                updateParam('offers', onlyOffers ? null : 'true')
              }
              aria-pressed={onlyOffers}
              className={`min-h-11 px-4 py-2 rounded-full text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                onlyOffers
                  ? 'bg-ink text-cream border-ink'
                  : 'bg-cream text-ink border-line hover:border-ink'
              }`}
            >
              العروض فقط
            </button>
            <button
              type="button"
              onClick={() =>
                updateParam('favorites', onlyFavorites ? null : 'true')
              }
              aria-pressed={onlyFavorites}
              className={`min-h-11 px-4 py-2 rounded-full text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                onlyFavorites
                  ? 'bg-ink text-cream border-ink'
                  : 'bg-cream text-ink border-line hover:border-ink'
              }`}
            >
              المفضلة
            </button>
          </div>
        </div>

        <div
          role="group"
          aria-label="تصفية حسب القسم"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            onClick={() => updateParam('category', null)}
            aria-pressed={!categoryId}
            className={`min-h-11 px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap border transition-colors cursor-pointer ${
              !categoryId
                ? 'bg-ink text-cream border-ink'
                : 'bg-cream text-ink border-line hover:border-ink'
            }`}
          >
            الكل
          </button>
          {categories.map((category) => {
            const selected = categoryId === category.id;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() =>
                  updateParam('category', selected ? null : category.id)
                }
                aria-pressed={selected}
                className={`min-h-11 px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap border transition-colors cursor-pointer ${
                  selected
                    ? 'bg-ink text-cream border-ink'
                    : 'bg-cream text-ink border-line hover:border-ink'
                }`}
              >
                {category.name}
              </button>
            );
          })}
        </div>
      </div>

      {loading && <ProductGridSkeleton count={8} />}

      {!loading && error && (
        <div className="border border-line rounded-2xl p-10 text-center">
          <p className="text-sm text-muted mb-4">{error}</p>
          <Button
            variant="secondary"
            onClick={() => setReloadKey((prev) => prev + 1)}
          >
            إعادة المحاولة
          </Button>
        </div>
      )}

      {!loading && !error && visibleProducts.length === 0 && (
        <div className="border border-line rounded-2xl py-16 px-6 text-center">
          <h2 className="font-serif text-2xl font-bold text-ink mb-2">
            لا توجد منتجات مطابقة
          </h2>
          <p className="text-sm text-muted mb-6">
            {onlyFavorites
              ? 'لم تضيفي أي قطع إلى المفضلة بعد.'
              : 'جربي تغيير القسم أو تعديل كلمة البحث لعرض المزيد من القطع.'}
          </p>
          {hasActiveFilters && (
            <Button variant="secondary" onClick={resetFilters}>
              إعادة ضبط الفلاتر
            </Button>
          )}
        </div>
      )}

      {!loading && !error && visibleProducts.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {visibleProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              pricing={getEffectivePrice(product, activeOffers)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
