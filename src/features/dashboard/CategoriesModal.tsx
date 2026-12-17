import { useState, type FormEvent } from 'react';
import { categoriesApi } from '../../api';
import { TrashIcon } from '../../components/icons/Icons';
import { Button, Input, Modal, useToast } from '../../components/ui';
import type { Category, Product } from '../../types';
import { toArabicDigits } from '../../utils/format';

interface CategoriesModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  products: Product[];
  onChanged: () => Promise<void>;
}

export function CategoriesModal({
  isOpen,
  onClose,
  categories,
  products,
  onChanged,
}: CategoriesModalProps) {
  const { showToast } = useToast();
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const countByCategory = (catId: string) =>
    products.filter((product) => product.categoryId === catId).length;

  const handleAdd = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!newName.trim()) {
      setError('يرجى إدخال اسم القسم الجديد');
      return;
    }

    setBusy(true);
    try {
      await categoriesApi.create({ name: newName });
      setNewName('');
      await onChanged();
      showToast('تمت إضافة القسم بنجاح', 'success');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'تعذر إضافة القسم');
    } finally {
      setBusy(false);
    }
  };

  const handleStartEdit = (category: Category) => {
    setError(null);
    setEditingId(category.id);
    setEditingName(category.name);
  };

  const handleSaveEdit = async (id: string) => {
    setError(null);
    if (!editingName.trim()) {
      setError('اسم القسم لا يمكن أن يكون فارغاً');
      return;
    }

    setBusy(true);
    try {
      await categoriesApi.update(id, { name: editingName });
      setEditingId(null);
      setEditingName('');
      await onChanged();
      showToast('تم تعديل اسم القسم', 'success');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'تعذر تعديل القسم');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (category: Category) => {
    setError(null);
    setBusy(true);
    try {
      await categoriesApi.remove(category.id);
      if (editingId === category.id) {
        setEditingId(null);
      }
      await onChanged();
      showToast(`تم حذف قسم "${category.name}"`, 'info');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'تعذر حذف القسم';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="إدارة الأقسام"
      size="md"
      footer={
        <Button variant="secondary" onClick={onClose}>
          إغلاق
        </Button>
      }
    >
      <div className="space-y-5">
        {error && (
          <div
            role="alert"
            className="p-3 rounded-xl border border-ink bg-blush/35 text-xs sm:text-sm text-ink"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleAdd} className="flex items-end gap-2">
          <Input
            label="إضافة قسم جديد"
            containerClassName="flex-1"
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
            placeholder="مثال: جواكت وكارديجان"
          />
          <Button type="submit" variant="primary" size="sm" disabled={busy}>
            إضافة
          </Button>
        </form>

        <div className="border-t border-line pt-4">
          <p className="text-xs text-muted mb-3">
            الأقسام الحالية ({toArabicDigits(categories.length)})
          </p>
          {categories.length === 0 ? (
            <p className="text-sm text-muted py-4 text-center">
              لا توجد أقسام مضافة بعد.
            </p>
          ) : (
            <ul className="divide-y divide-line border border-line rounded-xl max-h-72 overflow-y-auto">
              {categories.map((category) => {
                const isEditing = editingId === category.id;
                const count = countByCategory(category.id);

                return (
                  <li
                    key={category.id}
                    className="p-3 flex items-center justify-between gap-2"
                  >
                    {isEditing ? (
                      <div className="flex-1 flex items-center gap-2">
                        <Input
                          label="تعديل اسم القسم"
                          hideLabel
                          containerClassName="flex-1"
                          value={editingName}
                          onChange={(event) =>
                            setEditingName(event.target.value)
                          }
                        />
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={busy}
                          onClick={() => void handleSaveEdit(category.id)}
                        >
                          حفظ
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={busy}
                          onClick={() => setEditingId(null)}
                        >
                          إلغاء
                        </Button>
                      </div>
                    ) : (
                      <>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-ink truncate">
                            {category.name}
                          </p>
                          <p className="text-xs text-muted">
                            {toArabicDigits(count)} منتج
                          </p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleStartEdit(category)}
                            className="min-h-11 px-3 rounded-full text-xs font-medium text-ink hover:bg-blush/35 transition-colors cursor-pointer"
                          >
                            تعديل
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleDelete(category)}
                            aria-label={`حذف قسم ${category.name}`}
                            className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-full text-muted hover:text-ink hover:bg-blush/35 transition-colors cursor-pointer"
                          >
                            <TrashIcon />
                          </button>
                        </div>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </Modal>
  );
}
