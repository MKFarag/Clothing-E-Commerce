import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getEffectivePrice, offersApi, productsApi } from '../api';
import {
  ArrowLeftIcon,
  CashIcon,
  ChatIcon,
  SmartphoneIcon,
  TruckIcon,
} from '../components/icons/Icons';
import { Button, buttonClasses, ImagePlaceholder } from '../components/ui';
import { ROUTES } from '../constants';
import { ProductCard } from '../features/products/ProductCard';
import { ProductGridSkeleton } from '../features/products/ProductGridSkeleton';
import type { Offer, Product } from '../types';

const STORE_FEATURES = [
  {
    title: 'الدفع عند الاستلام',
    subtitle: 'ادفعي وقت ما تستلمي',
    Icon: CashIcon,
  },
  {
    title: 'إنستاباي وفودافون كاش',
    subtitle: 'تحويل سريع وآمن',
    Icon: SmartphoneIcon,
  },
  {
    title: 'توصيل لكل المحافظات',
    subtitle: 'الشحن بيتحسب منفصل',
    Icon: TruckIcon,
  },
  {
    title: 'دعم العملاء',
    subtitle: 'بنرد عليكي بسرعة',
    Icon: ChatIcon,
  },
] as const;

export function HomePage() {
  const [newestProducts, setNewestProducts] = useState<Product[]>([]);
  const [activeOffers, setActiveOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHomeData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [products, offers] = await Promise.all([
        productsApi.list({ onlyActive: true, sort: 'newest' }),
        offersApi.listActive(),
      ]);
      setNewestProducts(products.slice(0, 4));
      setActiveOffers(offers);
    } catch {
      setError('تعذر تحميل المنتجات حالياً، حاولي مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadHomeData();
  }, []);

  return (
    <div>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div className="max-w-xl">
            <p className="text-xs sm:text-sm text-muted mb-4">
              كاجوال • بنات من ١٤ لـ ٢٠ سنة
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-ink leading-[1.2] mb-6">
              ستايل بسيط،
              <br />
              وحضور مختلف.
            </h1>
            <p className="text-base sm:text-lg text-muted leading-relaxed max-w-md mb-8">
              قطع كاجوال مريحة بتتلبس كل يوم، من الجامعة للخروجة، بألوان هادية وخامات تستاهل.
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <Link
                to={ROUTES.PRODUCTS}
                className={buttonClasses({ variant: 'primary' })}
              >
                <span>تسوقي الآن</span>
                <ArrowLeftIcon />
              </Link>
              <Link
                to={`${ROUTES.PRODUCTS}?offers=true`}
                className="min-h-11 inline-flex items-center text-sm font-medium text-ink underline underline-offset-8 decoration-1 hover:text-muted transition-colors"
              >
                شوفي العروض
              </Link>
            </div>
          </div>

          <div className="w-full">
            <ImagePlaceholder
              label="صورة العرض الرئيسية"
              tone="blush"
              shape="arch"
              className="aspect-[4/4.4] max-w-md mx-auto lg:me-0 lg:ms-auto"
            />
          </div>
        </div>
      </section>

      <section aria-label="مميزات المتجر" className="border-y border-line bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STORE_FEATURES.map(({ title, subtitle, Icon }) => (
              <div key={title} className="flex items-start gap-3">
                <span className="mt-0.5 text-ink shrink-0">
                  <Icon className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="font-sans text-sm font-semibold text-ink">
                    {title}
                  </h2>
                  <p className="text-xs text-muted mt-0.5">{subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex items-center justify-between gap-4 mb-8">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink">
            وصل حديثاً
          </h2>
          <Link
            to={`${ROUTES.PRODUCTS}?sort=newest`}
            className="min-h-11 inline-flex items-center gap-1.5 text-sm font-medium text-ink underline underline-offset-8 decoration-1 hover:text-muted transition-colors"
          >
            <span>عرض الكل</span>
            <ArrowLeftIcon />
          </Link>
        </div>

        {loading && (
          <ProductGridSkeleton
            count={4}
            className="grid-cols-2 lg:grid-cols-4"
          />
        )}

        {!loading && error && (
          <div className="border border-line rounded-2xl p-8 text-center">
            <p className="text-sm text-muted mb-4">{error}</p>
            <Button variant="secondary" onClick={() => void loadHomeData()}>
              إعادة المحاولة
            </Button>
          </div>
        )}

        {!loading && !error && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {newestProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                pricing={getEffectivePrice(product, activeOffers)}
              />
            ))}
          </div>
        )}
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 sm:pb-20">
        <div className="bg-blush rounded-3xl px-6 py-9 sm:px-12 sm:py-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-xs sm:text-sm text-muted mb-2">عروض الموسم</p>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-ink mb-2">
              خصومات على قطع مختارة
            </h2>
            <p className="text-sm sm:text-base text-muted">
              العروض لفترة محدودة، شوفي اللي نزل عليه خصم دلوقتي.
            </p>
          </div>

          <div className="shrink-0">
            <Link
              to={`${ROUTES.PRODUCTS}?offers=true`}
              className={buttonClasses({ variant: 'primary' })}
            >
              <span>شوفي العروض</span>
              <ArrowLeftIcon />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
