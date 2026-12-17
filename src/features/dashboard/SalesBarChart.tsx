import { OrderStatus } from '../../constants';
import type { Order } from '../../types';
import { formatPrice, toArabicDigits } from '../../utils/format';

interface DayBucket {
  key: string;
  label: string;
  sales: number;
  isToday: boolean;
}

function toLocalDayKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function buildLast7DaysBuckets(orders: Order[]): DayBucket[] {
  const today = new Date();
  const salesByDay = new Map<string, number>();

  for (const order of orders) {
    if (order.status === OrderStatus.CANCELLED) continue;
    const orderDate = new Date(order.createdAt);
    if (Number.isNaN(orderDate.getTime())) continue;
    const key = toLocalDayKey(orderDate);
    salesByDay.set(key, (salesByDay.get(key) ?? 0) + order.total);
  }

  const buckets: DayBucket[] = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date(today);
    date.setDate(today.getDate() - offset);
    const key = toLocalDayKey(date);
    const label =
      offset === 0
        ? 'اليوم'
        : date.toLocaleDateString('ar-EG', { weekday: 'short' });

    buckets.push({
      key,
      label,
      sales: salesByDay.get(key) ?? 0,
      isToday: offset === 0,
    });
  }

  return buckets;
}

export function SalesBarChart({ orders }: { orders: Order[] }) {
  const buckets = buildLast7DaysBuckets(orders);
  const maxSales = Math.max(...buckets.map((bucket) => bucket.sales), 1);
  const total7Days = buckets.reduce((sum, bucket) => sum + bucket.sales, 0);

  const chartWidth = 560;
  const chartHeight = 220;
  const plotTop = 30;
  const plotBottom = 176;
  const plotHeight = plotBottom - plotTop;
  const sidePadding = 16;
  const slotWidth = (chartWidth - sidePadding * 2) / buckets.length;
  const barWidth = Math.min(44, slotWidth * 0.54);

  return (
    <section className="border border-line rounded-2xl p-5 sm:p-6 bg-cream space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-bold text-ink">
            مبيعات آخر ٧ أيام
          </h2>
          <p className="text-xs text-muted mt-0.5">
            إجمالي المبيعات (باستثناء الطلبات الملغاة)
          </p>
        </div>
        <p className="text-sm sm:text-base font-bold text-ink">
          {formatPrice(total7Days)}
        </p>
      </div>

      <div className="w-full">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          role="img"
          aria-label="رسم بياني بالأعمدة لمبيعات آخر ٧ أيام"
          className="w-full h-auto block"
        >
          {[0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = plotBottom - plotHeight * ratio;
            return (
              <line
                key={ratio}
                x1={sidePadding}
                x2={chartWidth - sidePadding}
                y1={y}
                y2={y}
                stroke="#DDD3C8"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
            );
          })}

          <line
            x1={sidePadding}
            x2={chartWidth - sidePadding}
            y1={plotBottom}
            y2={plotBottom}
            stroke="#DDD3C8"
            strokeWidth="1.5"
          />

          {buckets.map((bucket, index) => {
            const centerX = sidePadding + slotWidth * index + slotWidth / 2;
            const x = centerX - barWidth / 2;
            const hasSales = bucket.sales > 0;
            const barHeight = hasSales
              ? Math.max(8, (bucket.sales / maxSales) * plotHeight)
              : 3;
            const y = plotBottom - barHeight;
            const fill = !hasSales
              ? '#DDD3C8'
              : bucket.isToday
                ? '#161413'
                : '#EBD3D0';

            return (
              <g key={bucket.key}>
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  rx={hasSales ? 8 : 1.5}
                  fill={fill}
                  stroke={hasSales && !bucket.isToday ? '#161413' : 'none'}
                  strokeWidth={hasSales && !bucket.isToday ? 0.75 : 0}
                />

                {hasSales && (
                  <text
                    x={centerX}
                    y={y - 8}
                    textAnchor="middle"
                    fill="#161413"
                    fontSize="13"
                    fontWeight="600"
                  >
                    {toArabicDigits(Math.round(bucket.sales))}
                  </text>
                )}

                <text
                  x={centerX}
                  y={plotBottom + 24}
                  textAnchor="middle"
                  fill={bucket.isToday ? '#161413' : '#5E5651'}
                  fontSize="14"
                  fontWeight={bucket.isToday ? '700' : '400'}
                >
                  {bucket.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
