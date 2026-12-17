import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BRAND_NAME } from '../config/brand';
import { ROUTES, USER_ROLE_LABELS, UserRole } from '../constants';
import {
  CartBagIcon,
  CloseIcon,
  HeartIcon,
  MenuIcon,
  SearchIcon,
  UserIcon,
} from '../components/icons/Icons';
import { Button, Input, Modal, useToast } from '../components/ui';
import { useAuth } from '../features/auth/AuthContext';
import { useCart } from '../features/cart/CartContext';
import { useFavorites } from '../features/favorites/FavoritesContext';
import { toArabicDigits } from '../utils/format';

interface NavItem {
  label: string;
  to: string;
  isHash?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'الرئيسية', to: ROUTES.HOME },
  { label: 'المنتجات', to: ROUTES.PRODUCTS },
  { label: 'وصل حديثاً', to: `${ROUTES.PRODUCTS}?sort=newest` },
  { label: 'العروض', to: `${ROUTES.PRODUCTS}?offers=true` },
  { label: 'تواصلي معنا', to: '#footer', isHash: true },
];

const SHOP_LINKS = [
  { label: 'وصل حديثاً', to: `${ROUTES.PRODUCTS}?sort=newest` },
  { label: 'العروض', to: `${ROUTES.PRODUCTS}?offers=true` },
  { label: 'كل المنتجات', to: ROUTES.PRODUCTS },
];

const HELP_LINKS = [
  { label: 'تتبع الطلب', to: ROUTES.ACCOUNT_ORDERS },
  { label: 'طرق الدفع', to: ROUTES.CHECKOUT },
  { label: 'تواصلي معنا', to: ROUTES.ACCOUNT },
];

export function StorefrontLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user, logout } = useAuth();
  const { count: favoritesCount } = useFavorites();
  const { itemCount: cartCount } = useCart();

  useEffect(() => {
    setAccountMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!accountMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target as Node)
      ) {
        setAccountMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setAccountMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [accountMenuOpen]);

  const handleLogout = async () => {
    setAccountMenuOpen(false);
    await logout();
    showToast('تم تسجيل الخروج', 'info');
    navigate(ROUTES.HOME);
  };

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    navigate(
      trimmed
        ? `${ROUTES.PRODUCTS}?search=${encodeURIComponent(trimmed)}`
        : ROUTES.PRODUCTS
    );
  };

  const isNavActive = (item: NavItem) => {
    if (item.isHash) return false;
    const [targetPath, targetSearch = ''] = item.to.split('?');
    if (targetPath === ROUTES.HOME) {
      return location.pathname === ROUTES.HOME;
    }
    if (targetSearch) {
      return (
        location.pathname === targetPath &&
        location.search === `?${targetSearch}`
      );
    }
    return location.pathname === targetPath && location.search === '';
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream text-ink">
      <div className="bg-ink text-cream text-xs py-2.5 px-4 text-center">
        <p>الدفع عند الاستلام • إنستاباي وفودافون كاش • توصيل لكل المحافظات</p>
      </div>

      <header className="bg-cream border-b border-line sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-storefront-nav"
              className="md:hidden min-h-11 min-w-11 inline-flex items-center justify-center rounded-full text-ink hover:bg-blush/40 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>

            <Link
              to={ROUTES.HOME}
              className="min-h-11 inline-flex items-center font-serif text-xl sm:text-2xl font-bold tracking-wider text-ink"
            >
              {BRAND_NAME}
            </Link>
          </div>

          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-6 lg:gap-8"
          >
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item);
              const baseClass =
                'min-h-11 inline-flex items-center text-sm transition-colors';
              const stateClass = active
                ? 'text-ink font-medium underline underline-offset-8 decoration-1'
                : 'text-ink/80 hover:text-ink';

              if (item.isHash) {
                return (
                  <a
                    key={item.label}
                    href={item.to}
                    className={`${baseClass} ${stateClass}`}
                  >
                    {item.label}
                  </a>
                );
              }

              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`${baseClass} ${stateClass}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-0.5 sm:gap-1">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="بحث"
              className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-full text-ink hover:bg-blush/40 transition-colors cursor-pointer"
            >
              <SearchIcon />
            </button>
            <Link
              to={`${ROUTES.PRODUCTS}?favorites=true`}
              aria-label="المفضلة"
              className="relative min-h-11 min-w-11 inline-flex items-center justify-center rounded-full text-ink hover:bg-blush/40 transition-colors"
            >
              <HeartIcon />
              {favoritesCount > 0 && (
                <span className="absolute top-1.5 end-1.5 min-w-4 h-4 px-1 rounded-full bg-ink text-cream text-[10px] leading-4 text-center font-medium">
                  {toArabicDigits(favoritesCount)}
                </span>
              )}
            </Link>
            {!user ? (
              <Link
                to={ROUTES.LOGIN}
                aria-label="تسجيل الدخول"
                className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-full text-ink hover:bg-blush/40 transition-colors"
              >
                <UserIcon />
              </Link>
            ) : (
              <div className="relative" ref={accountMenuRef}>
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((prev) => !prev)}
                  aria-label="قائمة الحساب"
                  aria-expanded={accountMenuOpen}
                  aria-haspopup="menu"
                  className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-full bg-blush/50 text-ink hover:bg-blush transition-colors cursor-pointer"
                >
                  <UserIcon />
                </button>

                {accountMenuOpen && (
                  <div
                    role="menu"
                    aria-label="قائمة الحساب"
                    className="fixed inset-x-4 top-24 sm:absolute sm:inset-auto sm:end-0 sm:top-auto sm:mt-2 sm:w-56 rounded-2xl border border-line bg-cream shadow-lg py-1.5 z-40"
                  >
                    <div className="px-4 py-2.5 border-b border-line">
                      <p className="text-sm font-semibold text-ink truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-muted">
                        {USER_ROLE_LABELS[user.role]}
                      </p>
                    </div>

                    {user.role === UserRole.CUSTOMER ? (
                      <>
                        <Link
                          to={ROUTES.ACCOUNT}
                          role="menuitem"
                          onClick={() => setAccountMenuOpen(false)}
                          className="min-h-11 flex items-center px-4 text-sm text-ink hover:bg-blush/30 transition-colors"
                        >
                          حسابي
                        </Link>
                        <Link
                          to={ROUTES.ACCOUNT_ORDERS}
                          role="menuitem"
                          onClick={() => setAccountMenuOpen(false)}
                          className="min-h-11 flex items-center px-4 text-sm text-ink hover:bg-blush/30 transition-colors"
                        >
                          طلباتي
                        </Link>
                      </>
                    ) : (
                      <Link
                        to={ROUTES.DASHBOARD}
                        role="menuitem"
                        onClick={() => setAccountMenuOpen(false)}
                        className="min-h-11 flex items-center px-4 text-sm text-ink hover:bg-blush/30 transition-colors"
                      >
                        لوحة التحكم
                      </Link>
                    )}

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
            )}
            <Link
              to={ROUTES.CART}
              aria-label="سلة التسوق"
              className="relative min-h-11 min-w-11 inline-flex items-center justify-center rounded-full text-ink hover:bg-blush/40 transition-colors"
            >
              <CartBagIcon />
              {cartCount > 0 && (
                <span className="absolute top-1.5 end-1.5 min-w-4 h-4 px-1 rounded-full bg-ink text-cream text-[10px] leading-4 text-center font-medium">
                  {toArabicDigits(cartCount)}
                </span>
              )}
            </Link>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            id="mobile-storefront-nav"
            aria-label="قائمة الجوال"
            className="md:hidden border-t border-line bg-cream px-4 py-3 flex flex-col gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item);
              const className = `min-h-11 flex items-center px-2 text-sm rounded-lg transition-colors ${
                active ? 'font-medium text-ink bg-blush/35' : 'text-ink/85 hover:bg-blush/25'
              }`;

              if (item.isHash) {
                return (
                  <a
                    key={item.label}
                    href={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={className}
                  >
                    {item.label}
                  </a>
                );
              }

              return (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={className}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <Modal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="ابحثي في المتجر"
        size="sm"
      >
        <form onSubmit={handleSearchSubmit} className="space-y-4">
          <Input
            label="اسم المنتج"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="مثال: هودي، جينز، فستان..."
            autoFocus
          />
          <div className="flex items-center justify-end gap-3">
            <Button
              variant="secondary"
              onClick={() => setSearchOpen(false)}
            >
              إلغاء
            </Button>
            <Button type="submit" variant="primary">
              بحث
            </Button>
          </div>
        </form>
      </Modal>

      <footer id="footer" className="bg-ink text-footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">
            <div>
              <Link
                to={ROUTES.HOME}
                className="font-serif text-xl font-bold tracking-wider text-cream inline-block mb-3"
              >
                {BRAND_NAME}
              </Link>
              <p className="text-sm text-footer leading-relaxed">
                كاجوال بسيط ومريح لبنات.
              </p>
            </div>

            <div>
              <h2 className="font-sans text-sm font-semibold text-cream mb-2">
                تسوقي
              </h2>
              <ul className="flex flex-col">
                {SHOP_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="min-h-11 inline-flex items-center text-sm text-footer hover:text-cream transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-sans text-sm font-semibold text-cream mb-2">
                مساعدة
              </h2>
              <ul className="flex flex-col">
                {HELP_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="min-h-11 inline-flex items-center text-sm text-footer hover:text-cream transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
