import { Link } from 'react-router-dom';
import { HeartIcon } from '../../components/icons/Icons';
import { Badge, ImagePlaceholder } from '../../components/ui';
import { ROUTES } from '../../constants';
import type { EffectivePriceResult, Product } from '../../types';
import { formatPrice } from '../../utils/format';
import { getImagePlaceholderProps } from '../../utils/image';
import { formatOfferBadge } from '../../utils/pricing';
import { useFavorites } from '../favorites/FavoritesContext';

export interface ProductCardProps {
  product: Product;
  pricing: EffectivePriceResult;
}

export function ProductCard({ product, pricing }: ProductCardProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorite = isFavorite(product.id);
  const productUrl = ROUTES.PRODUCT_DETAILS.replace(':id', product.id);
  const imageProps = getImagePlaceholderProps(product.images[0], product.name);
  const discountLabel = formatOfferBadge(pricing);

  return (
    <article className="group flex flex-col">
      <div className="relative">
        <Link
          to={productUrl}
          className="block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <ImagePlaceholder
            {...imageProps}
            tone={pricing.hasDiscount ? 'blush' : 'sand'}
            className="aspect-[3/4] transition-opacity group-hover:opacity-90"
          />
        </Link>

        {discountLabel && (
          <div className="absolute top-3 start-3 pointer-events-none">
            <Badge variant="ink">{discountLabel}</Badge>
          </div>
        )}

        <button
          type="button"
          onClick={() => toggleFavorite(product.id)}
          aria-pressed={favorite}
          aria-label={
            favorite
              ? `إزالة ${product.name} من المفضلة`
              : `إضافة ${product.name} للمفضلة`
          }
          className="absolute top-2 end-2 z-10 min-h-11 min-w-11 inline-flex items-center justify-center rounded-full bg-cream/95 text-ink hover:bg-blush transition-colors cursor-pointer"
        >
          <HeartIcon
            className={
              favorite ? 'w-5 h-5 fill-ink text-ink' : 'w-5 h-5 text-ink'
            }
          />
        </button>
      </div>

      <div className="pt-3">
        <Link
          to={productUrl}
          className="block text-sm sm:text-base font-semibold text-ink hover:underline underline-offset-4"
        >
          {product.name}
        </Link>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
          <span className="font-semibold text-ink">
            {formatPrice(pricing.finalPrice)}
          </span>
          {pricing.hasDiscount && (
            <span className="text-xs sm:text-sm text-muted line-through">
              {formatPrice(pricing.originalPrice)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
