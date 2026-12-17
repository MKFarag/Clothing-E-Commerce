import { useEffect, useId, useRef, useState } from 'react';
import {
  categoriesApi,
  getEffectivePrice,
  offersApi,
  productsApi,
} from '../api';
import {
  Badge,
  Button,
  ImagePlaceholder,
  Input,
  Modal,
  useToast,
} from '../components/ui';
import { useCart } from '../features/cart/CartContext';
import { CategoriesModal } from '../features/dashboard/CategoriesModal';
import { ProductFormCard } from '../features/dashboard/ProductFormCard';
import type { Category, Offer, Product } from '../types';
import { formatPrice, toArabicDigits } from '../utils/format';
import { getImagePlaceholderProps } from '../utils/image';

export function DashboardProductsPage() {
  const { showToast } = useToast();
  const { refreshCartCatalog } = useCart();
  const categorySelectId = useId();
  const formContainerRef = useRef<HTMLDivElement>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeOffers, setActiveOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [categoriesModalOpen, setCategoriesModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [prods, cats, offers] = await Promise.all([
        productsApi.list(),
        categoriesApi.list(),
        offersApi.listActive(),
      ]);
      setProducts(prods);
      setCategories(cats);
      setActiveOffers(offers);
    } catch {
      setError('تعذر تحميل المنتجات حالياً، حاولي مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setFormOpen(true);
    window.setTimeout(() => {
      formContainerRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setFormOpen(true);
    window.setTimeout(() => {
      formContainerRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const handleSaved = async () => {
    setFormOpen(false);
    setEditingProduct(null);
    await Promise.all([loadData(), refreshCartCatalog()]);
  };

  const handleToggleActive = async (product: Product) => {
    const updated = await productsApi.update(product.id, {
      isActive: !product.isActive,
    });
    setProducts((prev) =>
      prev.map((item) => (item.id === product.id ? updated : item))
    );
    await refreshCartCatalog();
    showToast(
      updated.isActive ? 'تم تفعيل المنتج في المتجر' : 'تم إخفاء المنتج',
      'info'
    );
  };

  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    setDeleting(true);
    try {
      await productsApi.remove(productToDelete.id);
      setProductToDelete(null);
      await Promise.all([loadData(), refreshCartCatalog()]);
      showToast('تم حذف المنتج', 'info');
    } finally {
      setDeleting(false);
    }
  };

  const categoryNameById = new Map(categories.map((c) => [c.id, c.name]));

  const filteredProducts = products.filter((product) => {
    if (categoryFilter && product.categoryId !== categoryFilter) {
      return false;
    }
    if (searchInput.trim()) {
      const term = searchInput.trim().toLowerCase();
      return (
        product.name.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-line">
        <div>
          <p className="text-xs text-muted mb-1">كتالوج المتجر</p>
          <h1 className="font-serif text-3xl font-bold text-ink">المنتجات</h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setCategoriesModalOpen(true)}
          >
            إدارة الأقسام
          </Button>
          <Button variant="primary" size="sm" onClick={handleOpenAdd}>
            + إضافة منتج
          </Button>
        </div>
      </div>

      {formOpen && (
        <div ref={formContainerRef}>
          <ProductFormCard
            editingProduct={editingProduct}
            categories={categories}
            onSaved={handleSaved}
            onCancel={() => {
              setFormOpen(false);
              setEditingProduct(null);
            }}
          />
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
        <div className="sm:col-span-7">
          <Input
            label="بحث في المنتجات"
            hideLabel
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="ابحثي باسم المنتج أو الوصف..."
          />
        </div>
        <div className="sm:col-span-5">
          <label htmlFor={categorySelectId} className="sr-only">
            تصفية حسب القسم
          </label>
          <select
            id={categorySelectId}
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="w-full min-h-11 px-4 py-2.5 rounded-xl bg-cream text-ink text-sm border border-line focus:outline-none focus:border-ink cursor-pointer"
          >
            <option value="">كل الأقسام</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="h-72 rounded-2xl bg-line/45 animate-pulse" />
      ) : error ? (
        <div className="border border-line rounded-2xl p-10 text-center">
          <p className="text-sm text-muted mb-4">{error}</p>
          <Button variant="secondary" onClick={() => void loadData()}>
            إعادة المحاولة
          </Button>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="border border-line rounded-2xl py-16 px-6 text-center">
          <h2 className="font-serif text-xl font-bold text-ink mb-2">
            لا توجد منتجات مطابقة
          </h2>
          <p className="text-sm text-muted mb-5">
            جربي تغيير كلمة البحث أو إضافة منتج جديد.
          </p>
          {(searchInput || categoryFilter) && (
            <Button
              variant="secondary"
              onClick={() => {
                setSearchInput('');
                setCategoryFilter('');
              }}
            >
              إعادة ضبط
            </Button>
          )}
        </div>
      ) : (
        <div className="border border-line rounded-2xl bg-cream overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-start">
              <thead className="border-b border-line bg-blush/20 text-xs text-muted">
                <tr>
                  <th className="py-3.5 px-4 font-medium">المنتج</th>
                  <th className="py-3.5 px-4 font-medium">القسم</th>
                  <th className="py-3.5 px-4 font-medium">السعر</th>
                  <th className="py-3.5 px-4 font-medium">المخزون</th>
                  <th className="py-3.5 px-4 font-medium">الحالة</th>
                  <th className="py-3.5 px-4 font-medium">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredProducts.map((product) => {
                  const totalStock = product.variants.reduce(
                    (sum, v) => sum + v.stock,
                    0
                  );
                  const pricing = getEffectivePrice(product, activeOffers);
                  const imageProps = getImagePlaceholderProps(
                    product.images[0],
                    product.name
                  );

                  return (
                    <tr
                      key={product.id}
                      className="hover:bg-blush/15 transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3 min-w-[180px]">
                          <div className="w-12 h-14 shrink-0 overflow-hidden rounded-lg border border-line">
                            <ImagePlaceholder
                              {...imageProps}
                              tone={pricing.hasDiscount ? 'blush' : 'sand'}
                              className="h-full p-1 text-[9px]"
                            />
                          </div>
                          <div>
                            <p className="font-semibold text-ink">
                              {product.name}
                            </p>
                            <p className="text-xs text-muted">
                              {toArabicDigits(product.images.length)} صور
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-muted whitespace-nowrap">
                        {categoryNameById.get(product.categoryId) ?? 'غير مصنف'}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <p className="font-semibold text-ink">
                          {formatPrice(pricing.finalPrice)}
                        </p>
                        {pricing.hasDiscount && (
                          <p className="text-xs text-muted line-through">
                            {formatPrice(pricing.originalPrice)}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <p className="text-ink font-medium">
                          {toArabicDigits(totalStock)} قطعة
                        </p>
                        <p className="text-xs text-muted">
                          {toArabicDigits(product.variants.length)} متغير
                        </p>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <Badge variant={product.isActive ? 'ink' : 'outline'}>
                          {product.isActive ? 'نشط' : 'مخفي'}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(product)}
                            className="min-h-11 inline-flex items-center font-medium text-ink underline underline-offset-4 hover:text-muted cursor-pointer"
                          >
                            تعديل
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleToggleActive(product)}
                            className="min-h-11 inline-flex items-center text-muted hover:text-ink cursor-pointer"
                          >
                            {product.isActive ? 'إخفاء' : 'تفعيل'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setProductToDelete(product)}
                            className="min-h-11 inline-flex items-center text-muted hover:text-ink cursor-pointer"
                          >
                            حذف
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <CategoriesModal
        isOpen={categoriesModalOpen}
        onClose={() => setCategoriesModalOpen(false)}
        categories={categories}
        products={products}
        onChanged={async () => {
          await loadData();
          await refreshCartCatalog();
        }}
      />

      <Modal
        isOpen={Boolean(productToDelete)}
        onClose={() => setProductToDelete(null)}
        title="تأكيد حذف المنتج"
        size="sm"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setProductToDelete(null)}
              disabled={deleting}
            >
              إلغاء
            </Button>
            <Button
              variant="primary"
              onClick={() => void handleConfirmDelete()}
              disabled={deleting}
            >
              {deleting ? 'جاري الحذف...' : 'حذف المنتج'}
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink leading-relaxed">
          هل أنتِ متأكدة من حذف المنتج{' '}
          <span className="font-bold">"{productToDelete?.name}"</span>؟ لا يمكن
          التراجع عن هذه الخطوة.
        </p>
      </Modal>
    </div>
  );
}
