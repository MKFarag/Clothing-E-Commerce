import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BellIcon,
  CloseIcon,
  MenuIcon,
  UserIcon,
} from '../components/icons/Icons';
import { Badge, Button, useToast } from '../components/ui';
import { BRAND_NAME } from '../config/brand';
import { ROUTES, USER_ROLE_LABELS } from '../constants';
import { useAuth } from '../features/auth/AuthContext';
import {
  DashboardProvider,
  useDashboard,
} from '../features/dashboard/DashboardContext';
import { formatArabicDateTime, toArabicDigits } from '../utils/format';

interface SidebarLinkItem {
  label: string;
  to: string;
  end?: boolean;
  disabled?: boolean;
  badgeCount?: number;
}

function DashboardSidebarNav({
  unreadCount,
  onNavigate,
}: {
  unreadCount: number;
  onNavigate?: () => void;
}) {
  const primaryItems: SidebarLinkItem[] = [
    { label: 'نظرة عامة', to: ROUTES.DASHBOARD, end: true },
    { label: 'الطلبات', to: ROUTES.DASHBOARD_ORDERS },
    { label: 'المنتجات', to: ROUTES.DASHBOARD_PRODUCTS },
    { label: 'العروض', to: ROUTES.DASHBOARD_OFFERS },
  ];

  const secondaryItems: SidebarLinkItem[] = [
    {
      label: 'الإشعارات',
      to: ROUTES.DASHBOARD_NOTIFICATIONS,
      badgeCount: unreadCount,
    },
    { label: 'الإيميلات المرسلة', to: ROUTES.DASHBOARD_EMAILS },
  ];

  const renderItem = (item: SidebarLinkItem) => {
    if (item.disabled) {
      return (
        <span
          key={item.to}
          aria-disabled="true"
          className="min-h-11 px-3.5 rounded-xl flex items-center justify-between text-sm text-muted/65 cursor-not-allowed select-none"
        >
          <span>{item.label}</span>
          <Badge variant="outline">قريباً</Badge>
        </span>
      );
    }

    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.end}
        onClick={onNavigate}
        className={({ isActive }) =>
          `min-h-11 px-3.5 rounded-xl flex items-center justify-between text-sm transition-colors ${
            isActive
              ? 'bg-ink text-cream font-medium'
              : 'text-ink hover:bg-blush/35'
          }`
        }
      >
        <span>{item.label}</span>
        {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
          <Badge variant="blush">{toArabicDigits(item.badgeCount)}</Badge>
        )}
      </NavLink>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">{primaryItems.map(renderItem)}</div>
      <div className="pt-4 border-t border-line flex flex-col gap-1">
        <p className="px-3.5 pb-1 text-xs text-muted font-medium">
          التنبيهات والسجل
        </p>
        {secondaryItems.map(renderItem)}
      </div>
    </div>
  );
}

function DashboardShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const bellRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user, logout } = useAuth();
  const {
    notifications,
    unreadCount,
    simulatingOrder,
    markNotificationRead,
    markAllNotificationsRead,
    simulateNewOrder,
  } = useDashboard();

  useEffect(() => {
    setSidebarOpen(false);
    setBellOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (bellRef.current && !bellRef.current.contains(target)) {
        setBellOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setUserMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setBellOpen(false);
        setUserMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    showToast('تم تسجيل الخروج', 'info');
    navigate(ROUTES.LOGIN, { replace: true });
  };

  const handleNotificationClick = async (id: string, orderId?: string) => {
    await markNotificationRead(id);
    setBellOpen(false);
    if (orderId) {
      navigate(ROUTES.DASHBOARD_ORDER_DETAILS.replace(':id', orderId));
    }
  };

  return (
    <div className="min-h-screen bg-cream text-ink flex">
      <aside className="print:hidden hidden md:flex md:flex-col w-64 shrink-0 border-e border-line bg-cream">
        <div className="h-16 px-6 border-b border-line flex items-center justify-between">
          <Link
            to={ROUTES.DASHBOARD}
            className="min-h-11 inline-flex items-center font-serif text-xl font-bold tracking-wider text-ink"
          >
            {BRAND_NAME}
          </Link>
          <span className="text-xs text-muted">الإدارة</span>
        </div>
        <nav aria-label="قائمة لوحة التحكم" className="flex-1 p-4">
          <DashboardSidebarNav unreadCount={unreadCount} />
        </nav>
      </aside>

      {sidebarOpen && (
        <div className="print:hidden fixed inset-0 z-40 md:hidden flex">
          <div
            className="fixed inset-0 bg-ink/40"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] bg-cream border-e border-line flex flex-col">
            <div className="h-16 px-4 border-b border-line flex items-center justify-between">
              <Link
                to={ROUTES.DASHBOARD}
                onClick={() => setSidebarOpen(false)}
                className="min-h-11 inline-flex items-center font-serif text-xl font-bold tracking-wider text-ink"
              >
                {BRAND_NAME}
              </Link>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="إغلاق القائمة الجانبية"
                className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-full text-ink hover:bg-blush/40 transition-colors cursor-pointer"
              >
                <CloseIcon />
              </button>
            </div>
            <nav aria-label="قائمة لوحة التحكم للجوال" className="flex-1 p-4">
              <DashboardSidebarNav
                unreadCount={unreadCount}
                onNavigate={() => setSidebarOpen(false)}
              />
            </nav>
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="print:hidden min-h-16 border-b border-line bg-cream px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="فتح القائمة الجانبية"
              aria-expanded={sidebarOpen}
              className="md:hidden min-h-11 min-w-11 shrink-0 inline-flex items-center justify-center rounded-full text-ink hover:bg-blush/40 transition-colors cursor-pointer"
            >
              <MenuIcon />
            </button>
            <span className="font-serif text-base sm:text-lg font-bold text-ink truncate">
              لوحة التحكم
            </span>
          </div>

          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            <Button
              variant="secondary"
              size="sm"
              className="px-3 sm:px-4 text-[11px] sm:text-xs whitespace-nowrap"
              disabled={simulatingOrder}
              onClick={() => void simulateNewOrder()}
            >
              {simulatingOrder ? 'جاري المحاكاة...' : 'محاكاة طلب جديد'}
            </Button>

            <div className="relative" ref={bellRef}>
              <button
                type="button"
                onClick={() => setBellOpen((prev) => !prev)}
                aria-label="الإشعارات"
                aria-expanded={bellOpen}
                className="relative min-h-11 min-w-11 inline-flex items-center justify-center rounded-full text-ink hover:bg-blush/40 transition-colors cursor-pointer"
              >
                <BellIcon />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 end-1.5 min-w-4 h-4 px-1 rounded-full bg-ink text-cream text-[10px] leading-4 text-center font-medium">
                    {toArabicDigits(unreadCount)}
                  </span>
                )}
              </button>

              {bellOpen && (
                <div className="fixed inset-x-4 top-16 sm:absolute sm:inset-auto sm:end-0 sm:top-auto sm:mt-2 sm:w-80 rounded-2xl border border-line bg-cream shadow-lg z-40 overflow-hidden">
                  <div className="px-4 py-3 border-b border-line flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-ink">
                      الإشعارات
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => void markAllNotificationsRead()}
                        className="min-h-11 text-xs text-muted hover:text-ink underline underline-offset-4 cursor-pointer"
                      >
                        تحديد الكل كمقروء
                      </button>
                    )}
                  </div>

                  {notifications.length === 0 ? (
                    <p className="p-6 text-center text-xs text-muted">
                      لا توجد إشعارات حالياً
                    </p>
                  ) : (
                    <ul className="divide-y divide-line max-h-80 overflow-y-auto">
                      {notifications.slice(0, 5).map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() =>
                              void handleNotificationClick(
                                item.id,
                                item.orderId
                              )
                            }
                            className={`w-full text-start px-4 py-3 transition-colors cursor-pointer hover:bg-blush/25 ${
                              item.isRead ? 'bg-cream' : 'bg-blush/20'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-xs sm:text-sm font-medium text-ink leading-relaxed">
                                {item.message}
                              </p>
                              {!item.isRead && (
                                <span
                                  aria-label="غير مقروء"
                                  className="mt-1.5 w-2 h-2 rounded-full bg-ink shrink-0"
                                />
                              )}
                            </div>
                            <p className="text-[11px] text-muted mt-1">
                              {formatArabicDateTime(item.createdAt)}
                            </p>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="border-t border-line bg-cream">
                    <Link
                      to={ROUTES.DASHBOARD_NOTIFICATIONS}
                      onClick={() => setBellOpen(false)}
                      className="min-h-11 flex items-center justify-center text-xs font-medium text-ink hover:bg-blush/30 transition-colors"
                    >
                      عرض كل الإشعارات
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                aria-label="قائمة الحساب"
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                className="min-h-11 px-2.5 inline-flex items-center gap-2 rounded-full bg-blush/45 text-ink hover:bg-blush transition-colors cursor-pointer"
              >
                <UserIcon />
                {user && (
                  <span className="hidden sm:inline text-xs font-medium">
                    {user.name}
                  </span>
                )}
              </button>

              {userMenuOpen && (
                <div
                  role="menu"
                  aria-label="قائمة حساب الإدارة"
                  className="fixed inset-x-4 top-16 sm:absolute sm:inset-auto sm:end-0 sm:top-auto sm:mt-2 sm:w-56 rounded-2xl border border-line bg-cream shadow-lg py-1.5 z-40"
                >
                  {user && (
                    <div className="px-4 py-2.5 border-b border-line">
                      <p className="text-sm font-semibold text-ink truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-muted">
                        {USER_ROLE_LABELS[user.role]}
                      </p>
                    </div>
                  )}

                  <Link
                    to={ROUTES.HOME}
                    role="menuitem"
                    onClick={() => setUserMenuOpen(false)}
                    className="min-h-11 flex items-center px-4 text-sm text-ink hover:bg-blush/30 transition-colors"
                  >
                    العودة للمتجر
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => void handleLogout()}
                    className="w-full min-h-11 flex items-center px-4 text-sm text-ink hover:bg-blush/30 transition-colors border-t border-line cursor-pointer"
                  >
                    تسجيل الخروج
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 print:p-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export function DashboardLayout() {
  return (
    <DashboardProvider>
      <DashboardShell />
    </DashboardProvider>
  );
}
