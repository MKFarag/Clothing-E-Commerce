import { Link } from 'react-router-dom';
import { Badge, Button } from '../components/ui';
import { NOTIFICATION_TYPE_LABELS, ROUTES } from '../constants';
import { useDashboard } from '../features/dashboard/DashboardContext';
import { formatArabicDateTime, toArabicDigits } from '../utils/format';

export function DashboardNotificationsPage() {
  const {
    notifications,
    unreadCount,
    loadingNotifications,
    notificationsError,
    refreshNotifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useDashboard();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-line">
        <div>
          <p className="text-xs text-muted mb-1">تنبيهات المتجر</p>
          <div className="flex items-center gap-3">
            <h1 className="font-serif text-3xl font-bold text-ink">
              الإشعارات
            </h1>
            {unreadCount > 0 && (
              <Badge variant="blush">
                {toArabicDigits(unreadCount)} غير مقروء
              </Badge>
            )}
          </div>
        </div>

        <Button
          variant="secondary"
          size="sm"
          disabled={unreadCount === 0}
          onClick={() => void markAllNotificationsRead()}
        >
          تحديد الكل كمقروء
        </Button>
      </div>

      {loadingNotifications ? (
        <div className="space-y-3">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="h-24 rounded-2xl bg-line/45 animate-pulse"
            />
          ))}
        </div>
      ) : notificationsError ? (
        <div className="border border-line rounded-2xl p-10 text-center">
          <p className="text-sm text-muted mb-4">{notificationsError}</p>
          <Button
            variant="secondary"
            onClick={() => void refreshNotifications()}
          >
            إعادة المحاولة
          </Button>
        </div>
      ) : notifications.length === 0 ? (
        <div className="border border-line rounded-2xl py-16 px-6 text-center">
          <h2 className="font-serif text-xl font-bold text-ink mb-2">
            لا توجد إشعارات حالياً
          </h2>
          <p className="text-sm text-muted">
            ستظهر هنا إشعارات الطلبات الجديدة فور تسجيلها.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((item) => (
            <article
              key={item.id}
              className={`border rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                item.isRead
                  ? 'border-line bg-cream'
                  : 'border-ink bg-blush/25'
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  {!item.isRead && (
                    <span
                      aria-label="غير مقروء"
                      className="w-2.5 h-2.5 rounded-full bg-ink shrink-0"
                    />
                  )}
                  <Badge variant={item.isRead ? 'outline' : 'ink'}>
                    {NOTIFICATION_TYPE_LABELS[item.type]}
                  </Badge>
                  <span className="text-xs text-muted">
                    {formatArabicDateTime(item.createdAt)}
                  </span>
                </div>
                <p className="text-sm sm:text-base font-medium text-ink">
                  {item.message}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                {!item.isRead && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => void markNotificationRead(item.id)}
                  >
                    تحديد كمقروء
                  </Button>
                )}
                {item.orderId && (
                  <Link
                    to={ROUTES.DASHBOARD_ORDER_DETAILS.replace(
                      ':id',
                      item.orderId
                    )}
                    onClick={() => {
                      if (!item.isRead) {
                        void markNotificationRead(item.id);
                      }
                    }}
                    className="min-h-11 inline-flex items-center px-3 text-sm font-medium text-ink underline underline-offset-4 hover:text-muted"
                  >
                    عرض الطلب
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
