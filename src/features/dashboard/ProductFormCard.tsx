import { useEffect, useId, useState, type FormEvent } from 'react';
import { productsApi } from '../../api';
import {
  ArrowDownIcon,
  ArrowUpIcon,
  TrashIcon,
} from '../../components/icons/Icons';
import {
  Badge,
  Button,
  ImagePlaceholder,
  Input,
  useToast,
} from '../../components/ui';
import type { Category, Product, ProductVariant } from '../../types';
import { normalizeDigits, toArabicDigits } from '../../utils/format';
import { getImagePlaceholderProps } from '../../utils/image';

interface ProductFormCardProps {
  editingProduct: Product | null;
  categories: Category[];
  onSaved: () => Promise<void>;
  onCancel: () => void;
}

interface ProductFormErrors {
  name?: string;
  description?: string;
  categoryId?: string;
  price?: string;
  variants?: string;
  images?: string;
}

export function ProductFormCard({
  editingProduct,
  categories,
  onSaved,
  onCancel,
}: ProductFormCardProps) {
  const { showToast } = useToast();
  const categorySelectId = useId();
  const descriptionId = useId();
  const activeToggleId = useId();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [images, setImages] = useState<string[]>([]);

  const [newSize, setNewSize] = useState('');
  const [newColor, setNewColor] = useState('');
  const [newStock, setNewStock] = useState('5');
  const [newImage, setNewImage] = useState('');

  const [errors, setErrors] = useState<ProductFormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (editingProduct) {
      setName(editingProduct.name);
      setDescription(editingProduct.description);
      setCategoryId(editingProduct.categoryId);
      setPrice(String(editingProduct.price));
      setIsActive(editingProduct.isActive);
      setVariants(editingProduct.variants.map((v) => ({ ...v })));
      setImages([...editingProduct.images]);
    } else {
      setName('');
      setDescription('');
      setCategoryId(categories[0]?.id ?? '');
      setPrice('');
      setIsActive(true);
      setVariants([{ size: 'M', color: 'كريمي', stock: 10 }]);
      setImages(['صورة المنتج — أمامي']);
    }
    setNewSize('');
    setNewColor('');
    setNewStock('5');
    setNewImage('');
    setErrors({});
  }, [editingProduct, categories]);

  const handleAddVariant = () => {
    const size = newSize.trim();
    const color = newColor.trim();
    const stock = Number.parseInt(normalizeDigits(newStock) || '0', 10);

    if (!size || !color || Number.isNaN(stock) || stock < 0) {
      setErrors((prev) => ({
        ...prev,
        variants: 'أدخلي المقاس واللون وكمية مخزون صحيحة',
      }));
      return;
    }

    const exists = variants.some(
      (v) => v.size === size && v.color === color
    );
    if (exists) {
      setErrors((prev) => ({
        ...prev,
        variants: 'يوجد متغير مكرر بنفس المقاس واللون',
      }));
      return;
    }

    setVariants((prev) => [...prev, { size, color, stock }]);
    setNewSize('');
    setNewColor('');
    setNewStock('5');
    setErrors((prev) => ({ ...prev, variants: undefined }));
  };

  const handleUpdateVariant = (
    index: number,
    patch: Partial<ProductVariant>
  ) => {
    setVariants((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item))
    );
  };

  const handleRemoveVariant = (index: number) => {
    setVariants((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleAddImage = () => {
    const trimmed = newImage.trim();
    if (!trimmed) return;
    setImages((prev) => [...prev, trimmed]);
    setNewImage('');
    setErrors((prev) => ({ ...prev, images: undefined }));
  };

  const handleMoveImage = (from: number, to: number) => {
    if (to < 0 || to >= images.length) return;
    setImages((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const handleSetMainImage = (index: number) => {
    handleMoveImage(index, 0);
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    const parsedPrice = Number.parseFloat(normalizeDigits(price));
    const nextErrors: ProductFormErrors = {};

    if (!name.trim()) {
      nextErrors.name = 'اسم المنتج مطلوب';
    }
    if (!description.trim()) {
      nextErrors.description = 'وصف المنتج مطلوب';
    }
    if (!categoryId) {
      nextErrors.categoryId = 'يرجى اختيار القسم';
    }
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      nextErrors.price = 'يرجى إدخال سعر صحيح أكبر من صفر';
    }

    const cleanedVariants = variants
      .map((v) => ({
        size: v.size.trim(),
        color: v.color.trim(),
        stock: Math.max(0, Math.floor(v.stock)),
      }))
      .filter((v) => v.size && v.color);

    const uniqueKeys = new Set(
      cleanedVariants.map((v) => `${v.size}::${v.color}`)
    );

    if (cleanedVariants.length === 0) {
      nextErrors.variants = 'يرجى إضافة مقاس ولون واحد على الأقل';
    } else if (uniqueKeys.size !== cleanedVariants.length) {
      nextErrors.variants = 'يوجد متغير مكرر بنفس المقاس واللون';
    }

    if (images.length === 0) {
      nextErrors.images = 'يرجى إضافة صورة أو وصف صورة واحدة على الأقل';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const payload = {
        name: name.trim(),
        description: description.trim(),
        categoryId,
        price: Math.round(parsedPrice),
        images,
        variants: cleanedVariants,
        isActive,
      };

      if (editingProduct) {
        await productsApi.update(editingProduct.id, payload);
        showToast('تم تحديث بيانات المنتج', 'success');
      } else {
        await productsApi.create(payload);
        showToast('تمت إضافة المنتج الجديد', 'success');
      }

      await onSaved();
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : 'تعذر حفظ المنتج',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="border border-ink rounded-2xl p-6 bg-cream space-y-6">
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-line">
        <h2 className="font-serif text-2xl font-bold text-ink">
          {editingProduct
            ? `تعديل المنتج: ${editingProduct.name}`
            : 'إضافة منتج جديد'}
        </h2>
        <Button variant="secondary" size="sm" onClick={onCancel}>
          إلغاء
        </Button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            label="اسم المنتج"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="مثال: هودي أوفر سايز"
            error={errors.name}
          />

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={categorySelectId}
              className="text-sm font-medium text-ink"
            >
              القسم
            </label>
            <select
              id={categorySelectId}
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              className="w-full min-h-11 px-4 py-2.5 rounded-xl bg-cream text-ink text-sm border border-line focus:outline-none focus:border-ink cursor-pointer"
            >
              <option value="">اختاري القسم</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <p role="alert" className="text-xs font-medium text-ink">
                {errors.categoryId}
              </p>
            )}
          </div>

          <Input
            label="السعر (ج.م)"
            type="number"
            min="1"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            placeholder="مثال: 650"
            error={errors.price}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={descriptionId}
            className="text-sm font-medium text-ink"
          >
            الوصف
          </label>
          <textarea
            id={descriptionId}
            rows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="وصف الخامة والقصة والتفاصيل..."
            className={`w-full px-4 py-3 rounded-xl bg-cream text-ink text-sm border transition-colors placeholder:text-muted/70 focus:outline-none focus:border-ink ${
              errors.description ? 'border-ink bg-blush/20' : 'border-line'
            }`}
          />
          {errors.description && (
            <p role="alert" className="text-xs font-medium text-ink">
              {errors.description}
            </p>
          )}
        </div>

        <label
          htmlFor={activeToggleId}
          className="inline-flex items-center gap-3 min-h-11 cursor-pointer select-none"
        >
          <input
            id={activeToggleId}
            type="checkbox"
            checked={isActive}
            onChange={(event) => setIsActive(event.target.checked)}
            className="w-4 h-4 accent-ink"
          />
          <span className="text-sm font-medium text-ink">
            نشط (يظهر للعميلات في المتجر)
          </span>
        </label>

        <div className="border-t border-line pt-5 space-y-4">
          <div>
            <h3 className="font-serif text-lg font-bold text-ink">
              المقاسات والألوان والمخزون
            </h3>
            <p className="text-xs text-muted">
              أضيفي أو عدّلي كل مقاس ولون مع الكمية المتوفرة.
            </p>
          </div>

          {errors.variants && (
            <p role="alert" className="text-xs font-medium text-ink">
              {errors.variants}
            </p>
          )}

          {variants.length > 0 && (
            <div className="space-y-2">
              {variants.map((variant, index) => (
                <div
                  key={index}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center border border-line rounded-xl p-3 bg-blush/15"
                >
                  <div className="sm:col-span-4">
                    <Input
                      label="المقاس"
                      hideLabel
                      value={variant.size}
                      onChange={(event) =>
                        handleUpdateVariant(index, { size: event.target.value })
                      }
                      placeholder="المقاس"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <Input
                      label="اللون"
                      hideLabel
                      value={variant.color}
                      onChange={(event) =>
                        handleUpdateVariant(index, {
                          color: event.target.value,
                        })
                      }
                      placeholder="اللون"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <Input
                      label="المخزون"
                      hideLabel
                      type="number"
                      min="0"
                      value={String(variant.stock)}
                      onChange={(event) => {
                        const val = Number.parseInt(
                          event.target.value || '0',
                          10
                        );
                        handleUpdateVariant(index, {
                          stock: Number.isNaN(val) ? 0 : Math.max(0, val),
                        });
                      }}
                      placeholder="الكمية"
                    />
                  </div>
                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleRemoveVariant(index)}
                      aria-label="حذف المتغير"
                      className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-full text-muted hover:text-ink hover:bg-blush/40 transition-colors cursor-pointer"
                    >
                      <TrashIcon />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
            <div className="sm:col-span-3">
              <Input
                label="مقاس جديد"
                value={newSize}
                onChange={(event) => setNewSize(event.target.value)}
                placeholder="مثال: S / 38"
              />
            </div>
            <div className="sm:col-span-4">
              <Input
                label="لون جديد"
                value={newColor}
                onChange={(event) => setNewColor(event.target.value)}
                placeholder="مثال: وردي هادي"
              />
            </div>
            <div className="sm:col-span-2">
              <Input
                label="الكمية"
                type="number"
                min="0"
                value={newStock}
                onChange={(event) => setNewStock(event.target.value)}
              />
            </div>
            <div className="sm:col-span-3">
              <Button
                variant="secondary"
                fullWidth
                onClick={handleAddVariant}
              >
                + إضافة متغير
              </Button>
            </div>
          </div>
        </div>

        <div className="border-t border-line pt-5 space-y-4">
          <div>
            <h3 className="font-serif text-lg font-bold text-ink">
              إدارة الصور ({toArabicDigits(images.length)})
            </h3>
            <p className="text-xs text-muted">
              أضيفي وصف صورة أو رابط صورة، وأعيدي الترتيب أو عيّني الصورة الرئيسية.
            </p>
          </div>

          {errors.images && (
            <p role="alert" className="text-xs font-medium text-ink">
              {errors.images}
            </p>
          )}

          <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-end">
            <Input
              label="وصف الصورة أو رابطها"
              containerClassName="flex-1"
              value={newImage}
              onChange={(event) => setNewImage(event.target.value)}
              placeholder="مثال: هودي أوفر سايز — إطلالة خلفية أو رابط صورة"
            />
            <Button variant="secondary" onClick={handleAddImage}>
              + إضافة صورة
            </Button>
          </div>

          {images.length > 0 && (
            <ul className="space-y-2">
              {images.map((img, index) => {
                const thumbProps = getImagePlaceholderProps(
                  img,
                  name || 'صورة المنتج'
                );
                const isMain = index === 0;
                return (
                  <li
                    key={`${img}-${index}`}
                    className="border border-line rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 bg-cream"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-14 h-16 shrink-0 overflow-hidden rounded-lg border border-line">
                        <ImagePlaceholder
                          {...thumbProps}
                          tone={isMain ? 'blush' : 'sand'}
                          className="h-full p-1 text-[9px]"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          {isMain && <Badge variant="ink">الرئيسية</Badge>}
                          <span className="text-xs text-muted">
                            #{toArabicDigits(index + 1)}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-ink truncate">
                          {img}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {!isMain && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleSetMainImage(index)}
                        >
                          تعيين كرئيسية
                        </Button>
                      )}
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => handleMoveImage(index, index - 1)}
                        aria-label="تحريك لأعلى"
                        className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-full text-ink hover:bg-blush/35 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowUpIcon />
                      </button>
                      <button
                        type="button"
                        disabled={index === images.length - 1}
                        onClick={() => handleMoveImage(index, index + 1)}
                        aria-label="تحريك لأسفل"
                        className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-full text-ink hover:bg-blush/35 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowDownIcon />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(index)}
                        aria-label="حذف الصورة"
                        className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-full text-muted hover:text-ink hover:bg-blush/35 transition-colors cursor-pointer"
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="pt-4 border-t border-line flex flex-wrap items-center justify-end gap-3">
          <Button variant="secondary" onClick={onCancel} disabled={submitting}>
            إلغاء
          </Button>
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting
              ? 'جاري الحفظ...'
              : editingProduct
                ? 'حفظ التعديلات'
                : 'إضافة المنتج'}
          </Button>
        </div>
      </form>
    </section>
  );
}
