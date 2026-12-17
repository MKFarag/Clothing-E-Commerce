import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  cartApi,
  getEffectivePrice,
  offersApi,
  productsApi,
  type StoredCartItem,
} from '../../api';
import type { EffectivePriceResult, Offer, Product } from '../../types';

export interface HydratedCartItem {
  item: StoredCartItem;
  product: Product;
  pricing: EffectivePriceResult;
  availableStock: number;
  lineSubtotal: number;
  lineDiscount: number;
  lineTotal: number;
}

interface AddToCartResult {
  addedQuantity: number;
  clampedToStock: boolean;
}

interface CartContextValue {
  items: StoredCartItem[];
  hydratedItems: HydratedCartItem[];
  loading: boolean;
  itemCount: number;
  subtotal: number;
  discountTotal: number;
  total: number;
  addToCart: (
    product: Product,
    size: string,
    color: string,
    quantity: number
  ) => AddToCartResult;
  updateQuantity: (
    productId: string,
    size: string,
    color: string,
    quantity: number
  ) => void;
  removeFromCart: (productId: string, size: string, color: string) => void;
  clearCart: () => void;
  refreshCartCatalog: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

function isSameItem(
  a: StoredCartItem,
  productId: string,
  size: string,
  color: string
): boolean {
  return a.productId === productId && a.size === size && a.color === color;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<StoredCartItem[]>([]);
  const [productsById, setProductsById] = useState<Record<string, Product>>({});
  const [activeOffers, setActiveOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const itemsRef = useRef<StoredCartItem[]>([]);
  itemsRef.current = items;

  const refreshCartCatalog = useCallback(async () => {
    const [products, offers] = await Promise.all([
      productsApi.list({ onlyActive: true }),
      offersApi.listActive(),
    ]);
    const map: Record<string, Product> = {};
    for (const product of products) {
      map[product.id] = product;
    }
    setProductsById(map);
    setActiveOffers(offers);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([cartApi.list(), refreshCartCatalog()])
      .then(([storedItems]) => {
        if (active) {
          setItems(storedItems);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [refreshCartCatalog]);

  useEffect(() => {
    const handleStorage = () => {
      void Promise.all([cartApi.list(), refreshCartCatalog()]).then(
        ([storedItems]) => {
          setItems(storedItems);
        }
      );
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [refreshCartCatalog]);

  const persistItems = useCallback((nextItems: StoredCartItem[]) => {
    itemsRef.current = nextItems;
    setItems(nextItems);
    void cartApi.save(nextItems);
  }, []);

  const addToCart = useCallback(
    (
      product: Product,
      size: string,
      color: string,
      quantity: number
    ): AddToCartResult => {
      setProductsById((prev) => ({ ...prev, [product.id]: product }));

      const variant = product.variants.find(
        (v) => v.size === size && v.color === color
      );
      const maxStock = variant?.stock ?? 0;
      if (maxStock <= 0 || quantity <= 0) {
        return { addedQuantity: 0, clampedToStock: true };
      }

      const currentItems = itemsRef.current;
      const existing = currentItems.find((item) =>
        isSameItem(item, product.id, size, color)
      );
      const currentQty = existing?.quantity ?? 0;
      const desiredQty = currentQty + quantity;
      const finalQty = Math.min(maxStock, desiredQty);
      const addedQuantity = Math.max(0, finalQty - currentQty);
      const clampedToStock = finalQty < desiredQty;

      if (addedQuantity === 0) {
        return { addedQuantity: 0, clampedToStock: true };
      }

      const nextItems = existing
        ? currentItems.map((item) =>
            isSameItem(item, product.id, size, color)
              ? { ...item, quantity: finalQty }
              : item
          )
        : [...currentItems, { productId: product.id, size, color, quantity: finalQty }];

      persistItems(nextItems);
      return { addedQuantity, clampedToStock };
    },
    [persistItems]
  );

  const updateQuantity = useCallback(
    (productId: string, size: string, color: string, quantity: number) => {
      const currentItems = itemsRef.current;
      if (quantity <= 0) {
        persistItems(
          currentItems.filter((item) => !isSameItem(item, productId, size, color))
        );
        return;
      }

      const product = productsById[productId];
      const variant = product?.variants.find(
        (v) => v.size === size && v.color === color
      );
      const maxStock = variant?.stock ?? quantity;
      const clampedQty = Math.max(1, Math.min(maxStock || 1, quantity));

      persistItems(
        currentItems.map((item) =>
          isSameItem(item, productId, size, color)
            ? { ...item, quantity: clampedQty }
            : item
        )
      );
    },
    [persistItems, productsById]
  );

  const removeFromCart = useCallback(
    (productId: string, size: string, color: string) => {
      persistItems(
        itemsRef.current.filter(
          (item) => !isSameItem(item, productId, size, color)
        )
      );
    },
    [persistItems]
  );

  const clearCart = useCallback(() => {
    itemsRef.current = [];
    setItems([]);
    void cartApi.clear();
  }, []);

  const hydratedItems = useMemo<HydratedCartItem[]>(() => {
    const result: HydratedCartItem[] = [];
    for (const item of items) {
      const product = productsById[item.productId];
      if (!product) continue;

      const pricing = getEffectivePrice(product, activeOffers);
      const variant = product.variants.find(
        (v) => v.size === item.size && v.color === item.color
      );
      const availableStock = variant?.stock ?? 0;
      const lineSubtotal = pricing.originalPrice * item.quantity;
      const lineTotal = pricing.finalPrice * item.quantity;
      const lineDiscount = Math.max(0, lineSubtotal - lineTotal);

      result.push({
        item,
        product,
        pricing,
        availableStock,
        lineSubtotal,
        lineDiscount,
        lineTotal,
      });
    }
    return result;
  }, [items, productsById, activeOffers]);

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => hydratedItems.reduce((sum, entry) => sum + entry.lineSubtotal, 0),
    [hydratedItems]
  );

  const discountTotal = useMemo(
    () => hydratedItems.reduce((sum, entry) => sum + entry.lineDiscount, 0),
    [hydratedItems]
  );

  const total = useMemo(
    () => Math.max(0, subtotal - discountTotal),
    [subtotal, discountTotal]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        hydratedItems,
        loading,
        itemCount,
        subtotal,
        discountTotal,
        total,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        refreshCartCatalog,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
