import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ordersApi } from '../api';
import { Badge, Button, Input } from '../components/ui';
import {
  ORDER_STATUS_LABELS,
  OrderStatus,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  ROUTES,
} from '../constants';
import { useDashboard } from '../features/dashboard/DashboardContext';
import type { Order } from '../types';
import {
  formatArabicDate,
  formatPrice,
  toArabicDigits,
} from '../utils/format';
import { getOrderStatusBadgeVariant } from '../utils/orderStatus';

const STATUS_FILTERS: Array<{ value: OrderStatus | ''; label: string }> = [
  { value: '', label: 'الكل' },
  { value: OrderStatus.PENDING, label: ORDER_STATUS_LABELS[OrderStatus.PENDING] },
  {
    value: OrderStatus.CONFIRMED,
    label: ORDER_STATUS_LABELS[OrderStatus.CONFIRMED],
  },
  {
    value: OrderStatus.PREPARING,
    label: ORDER_STATUS_LABELS[OrderStatus.PREPARING],
  },
  { value: OrderStatus.SHIPPED, label: ORDER_STATUS_LABELS[OrderStatus.SHIPPED] },
  {
    value: OrderStatus.DELIVERED,
    label: ORDER_STATUS_LABELS[OrderStatus.DELIVERED],
  },
  {
    value: OrderStatus.CANCELLED,
    label: ORDER_STATUS_LABELS[OrderStatus.CANCELLED],
  },
];

export function DashboardOrdersPage() {
  const { dataVersion } = useDashboard();
  const [statusFilter, setStatusFilter] = useState<OrderStatus | ''>('');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    ordersApi
      .listAll({
        status: statusFilter || undefined,
        search: debouncedSearch || undefined,
      })
      .then((list) => {
        if (!cancelled) {
          setOrders(list);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('تعذر تحميل الطلبات حالياً.');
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
  }, [statusFilter, debouncedSearch, dataVersion, reloadTick]);

  const resetFilters = () => {
    setStatusFilter('');
    setSearchInput('');
    setDebouncedSearch('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-line">
        <div>
          <p className="text-xs text-muted mb-1">متابعة الطلبات</p>
          <h1 className="font-serif text-3xl font-bold text-ink">الطلبات</h1>
        </div>
        {!loading && !error && (
          <p className="text-sm text-muted">
            {toArabicDigits(orders.length)} طلب
          </p>
        )}
      </div>

      <div className="space-y-4">
        <div className="max-w-md">
          <Input
            label="بحث برقم الطلب أو العميلة"
            hideLabel
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="ابحثي برقم الطلب أو اسم العميلة أو الموبايل..."
          />
        </div>

        <div
          role="group"
          aria-label="تصفية حسب حالة الطلب"
          className="flex flex-wrap items-center gap-2"
        >
          {STATUS_FILTERS.map((filter) => {
            const active = statusFilter === filter.value;
            return (
              <button
                key={filter.label}
                type="button"
                onClick={() => setStatusFilter(filter.value)}
                aria-pressed={active}
                className={`min-h-11 px-4 py-2 rounded-full text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'bg-ink text-cream border-ink'
                    : 'bg-cream text-ink border-line hover:border-ink'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </div>

      {loading && (
        <div className="h-72 rounded-2xl bg-line/45 animate-pulse" />
      )}

      {!loading && error && (
        <div className="border border-line rounded-2xl p-10 text-center">
          <p className="text-sm text-muted mb-4">{error}</p>
          <Button
            variant="secondary"
            onClick={() => setReloadTick((prev) => prev + 1)}
          >
            إعادة المحاولة
          </Button>
        </div>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="border border-line rounded-2xl py-14 px-6 text-center">
          <h2 className="font-serif text-xl font-bold text-ink mb-2">
            لا توجد طلبات مطابقة
          </h2>
          <p className="text-sm text-muted mb-6">
            جربي تغيير حالة الطلب أو تعديل عبارة البحث.
          </p>
          {(statusFilter || debouncedSearch) && (
            <Button variant="secondary" onClick={resetFilters}>
              إعادة ضبط الفلاتر
            </Button>
          )}
        </div>
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="border border-line rounded-2xl bg-cream overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-start">
              <thead className="border-b border-line bg-blush/20 text-xs text-muted">
                <tr>
                  <th className="py-3.5 px-4 font-medium">رقم الطلب</th>
                  <th className="py-3.5 px-4 font-medium">العميلة</th>
                  <th className="py-3.5 px-4 font-medium">المحافظة</th>
                  <th className="py-3.5 px-4 font-medium">التاريخ</th>
                  <th className="py-3.5 px-4 font-medium">الدفع</th>
                  <th className="py-3.5 px-4 font-medium">حالة الدفع</th>
                  <th className="py-3.5 px-4 font-medium">حالة الطلب</th>
                  <th className="py-3.5 px-4 font-medium">الإجمالي</th>
                  <th className="py-3.5 px-4 font-medium">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-blush/15 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-semibold text-ink whitespace-nowrap">
                      #{toArabicDigits(order.number)}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-ink">
                        {order.shippingAddress.name}
                      </p>
                      <p className="text-xs text-muted">
                        {toArabicDigits(order.shippingAddress.phone)}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-muted whitespace-nowrap">
                      {order.shippingAddress.governorate}
                    </td>
                    <td className="py-3.5 px-4 text-muted whitespace-nowrap">
                      {formatArabicDate(order.createdAt)}
                    </td>
                    <td className="py-3.5 px-4 text-muted whitespace-nowrap">
                      {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <Badge variant="outline">
                        {PAYMENT_STATUS_LABELS[order.paymentStatus]}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <Badge variant={getOrderStatusBadgeVariant(order.status)}>
                        {ORDER_STATUS_LABELS[order.status]}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-ink whitespace-nowrap">
                      {formatPrice(order.total)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <Link
                          to={ROUTES.DASHBOARD_ORDER_DETAILS.replace(
                            ':id',
                            order.id
                          )}
                          className="min-h-11 inline-flex items-center font-medium text-ink underline underline-offset-4 hover:text-muted"
                        >
                          التفاصيل
                        </Link>
                        <Link
                          to={ROUTES.DASHBOARD_ORDER_INVOICE.replace(
                            ':id',
                            order.id
                          )}
                          className="min-h-11 inline-flex items-center text-muted hover:text-ink"
                        >
                          الفاتورة
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
