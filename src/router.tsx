import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ROUTES, UserRole } from './constants';
import { RequireRole } from './features/auth/RequireRole';
import { DashboardLayout } from './layouts/DashboardLayout';
import { StorefrontLayout } from './layouts/StorefrontLayout';
import { AccountOrdersPage } from './pages/AccountOrdersPage';
import { AccountPage } from './pages/AccountPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { DashboardEmailsPage } from './pages/DashboardEmailsPage';
import { DashboardNotificationsPage } from './pages/DashboardNotificationsPage';
import { DashboardOffersPage } from './pages/DashboardOffersPage';
import { DashboardOrderDetailsPage } from './pages/DashboardOrderDetailsPage';
import { DashboardOrderInvoicePage } from './pages/DashboardOrderInvoicePage';
import { DashboardOrdersPage } from './pages/DashboardOrdersPage';
import { DashboardOverviewPage } from './pages/DashboardOverviewPage';
import { DashboardProductsPage } from './pages/DashboardProductsPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { OrderSuccessPage } from './pages/OrderSuccessPage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { ProductsPage } from './pages/ProductsPage';
import { RegisterPage } from './pages/RegisterPage';
import { NotFoundPage } from './pages/StorefrontPages';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<StorefrontLayout />}>
          <Route path={ROUTES.HOME} element={<HomePage />} />
          <Route path={ROUTES.PRODUCTS} element={<ProductsPage />} />
          <Route path={ROUTES.PRODUCT_DETAILS} element={<ProductDetailsPage />} />
          <Route path={ROUTES.CART} element={<CartPage />} />
          <Route path={ROUTES.CHECKOUT} element={<CheckoutPage />} />
          <Route path={ROUTES.ORDER_SUCCESS} element={<OrderSuccessPage />} />
          <Route path={ROUTES.LOGIN} element={<LoginPage />} />
          <Route path={ROUTES.REGISTER} element={<RegisterPage />} />

          <Route element={<RequireRole allowedRoles={[UserRole.CUSTOMER]} />}>
            <Route path={ROUTES.ACCOUNT} element={<AccountPage />} />
            <Route path={ROUTES.ACCOUNT_ORDERS} element={<AccountOrdersPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route
          element={
            <RequireRole allowedRoles={[UserRole.OWNER, UserRole.ADMIN]} />
          }
        >
          <Route element={<DashboardLayout />}>
            <Route path={ROUTES.DASHBOARD} element={<DashboardOverviewPage />} />
            <Route path={ROUTES.DASHBOARD_ORDERS} element={<DashboardOrdersPage />} />
            <Route
              path={ROUTES.DASHBOARD_ORDER_DETAILS}
              element={<DashboardOrderDetailsPage />}
            />
            <Route
              path={ROUTES.DASHBOARD_ORDER_INVOICE}
              element={<DashboardOrderInvoicePage />}
            />
            <Route
              path={ROUTES.DASHBOARD_NOTIFICATIONS}
              element={<DashboardNotificationsPage />}
            />
            <Route path={ROUTES.DASHBOARD_EMAILS} element={<DashboardEmailsPage />} />
            <Route
              path={ROUTES.DASHBOARD_PRODUCTS}
              element={<DashboardProductsPage />}
            />
            <Route path={ROUTES.DASHBOARD_OFFERS} element={<DashboardOffersPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
