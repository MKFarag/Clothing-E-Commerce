# Arabic Casual Women's Clothing & Accessories Storefront (Frontend-Only Demo)

An interactive Arabic (`RTL`) frontend-only demo for a casual women's clothing and accessories e-commerce storefront (ages 14–20) with an Admin/Owner management dashboard, built for client design and pricing review before developing the backend.

- **Stack:** React 19 + TypeScript + Vite + Tailwind CSS v4 + React Router.
- **Brand Name:** Kept in a single constant inside `src/config/brand.ts` (`BRAND_NAME`).

---

## 1. How to Run Locally

### Prerequisites
- Node.js (v18 or newer)
- npm

### Commands
```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Type-check and build for production
npm run build

# 4. Preview the production build locally
npm run preview
```

---

## 2. Demo Accounts & Simulated Emails

### A) Demo Login Accounts
All demo accounts share the password `Demo@123` (the three main roles also have one-click fill buttons on `/login`).

| Role | Email | Password | Post-Login Destination |
| --- | --- | --- | --- |
| Customer | `customer@demo.com` | `Demo@123` | Storefront (`/`) & Customer Account (`/account*`) |
| Extra Seeded Customer | `hana@example.com` | `Demo@123` | Storefront (`/`) & Customer Account (`/account*`) |
| Owner | `owner@demo.com` | `Demo@123` | Dashboard (`/dashboard*`) |
| Admin | `admin@demo.com` | `Demo@123` | Dashboard (`/dashboard*`) |

### B) Simulated Email Log (`/dashboard/emails`)
- The dashboard includes an **Email Log** page (`/dashboard/emails`) styled as an email preview inbox.
- Initial seed data includes a sample email for order `#1005` sent to `owner@demo.com`.
- Every time a new order is placed via `/checkout` or created with the **"محاكاة طلب جديد"** (Simulate New Order) button in the dashboard topbar, both an unread notification and a simulated email (`"طلب جديد #<number>"`) are automatically logged.

---

## 3. Folder Structure

```text
public/
  _redirects                  # SPA fallback rule for Netlify and Cloudflare Pages
src/
  api/                        # Data access layer (mock + localStorage, ~300ms async delay)
    _mock/
      seed.ts                 # Initial Arabic seed (5 categories, 14 products, 2 offers, 5 orders)
      storage.ts              # localStorage read/write helpers & async delay
    authApi.ts                # Login, register, changePassword, me, logout
    cartApi.ts                # Persist & load cart items
    categoriesApi.ts          # Categories CRUD
    emailLogApi.ts            # Simulated sent emails list
    favoritesApi.ts           # Favorites persistence
    notificationsApi.ts       # List, markRead, markAllRead
    offersApi.ts              # Offers CRUD & getEffectivePrice helper
    ordersApi.ts              # Create order, listMine, listAll, get, updateStatus, setShipping, confirmPayment
    productsApi.ts            # List/filter/sort & products CRUD
    index.ts                  # Unified export barrel for src/api/*
  components/
    icons/Icons.tsx           # Inline SVG icons
    ui/                       # UI primitives (Button, Input, Badge, ImagePlaceholder, Modal, Toast)
  config/
    brand.ts                  # Single BRAND_NAME constant
  constants/                  # Roles, order statuses, payment methods/statuses, governorates, routes
  features/
    auth/                     # AuthContext, RequireRole, roleRedirect
    cart/                     # CartContext
    dashboard/                # DashboardContext, CategoriesModal, ProductFormCard, SalesBarChart
    favorites/                # FavoritesContext
    products/                 # ProductCard, ProductGridSkeleton
  layouts/
    StorefrontLayout.tsx      # Announcement bar, header, search modal, account menu, footer
    DashboardLayout.tsx       # Sidebar nav, topbar, simulate order CTA, notification bell, user menu
  pages/                      # Storefront, auth, customer account, dashboard, and printable invoice pages
  types/index.ts              # Shared TypeScript DTO interfaces
  utils/                      # Arabic digit/price/date formatting, offer pricing, status badge mapping
  App.tsx                     # Root providers & router setup
  router.tsx                  # Route definitions & role-based guards
  index.css                   # Tailwind v4 @theme tokens & @media print styles
```

---

## 4. Replacing `src/api/*` with a Real `.NET API`

All UI components access data exclusively through `src/api/*` (never importing `_mock` or `seed` directly). Every API function is `async` and returns typed promises matching standard REST endpoints:

1. **Create an HTTP client** (e.g., `src/api/httpClient.ts`) configured with `import.meta.env.VITE_API_BASE_URL`, sending auth tokens (`Authorization: Bearer ...` or `credentials: 'include'`) and mapping API error responses to Arabic messages.
2. **Swap the implementation inside `src/api/*`** while keeping the exact method names, signatures, and DTO types in `src/types/index.ts`:
   - `authApi`: `POST /api/auth/login`, `POST /api/auth/register`, `POST /api/auth/change-password`, `GET /api/auth/me`, `POST /api/auth/logout`
   - `categoriesApi`: `GET /api/categories`, `POST /api/categories`, `PUT /api/categories/:id`, `DELETE /api/categories/:id`
   - `productsApi`: `GET /api/products`, `GET /api/products/:id`, `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id`
   - `offersApi`: `GET /api/offers`, `GET /api/offers/active`, `POST /api/offers`, `PUT /api/offers/:id`, `DELETE /api/offers/:id`
   - `ordersApi`: `POST /api/orders`, `GET /api/orders/mine`, `GET /api/orders`, `GET /api/orders/:id`, `PATCH /api/orders/:id/status`, `PATCH /api/orders/:id/shipping`, `PATCH /api/orders/:id/payment`
   - `notificationsApi`: `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all`
   - `emailLogApi`: `GET /api/email-logs`
3. **Remove `src/api/_mock/`** once connected to the backend, keeping `cartApi` / `favoritesApi` either local or synced with backend endpoints.

---

## 5. Hosting & SPA Fallback

`public/_redirects` includes:

```text
/* /index.html 200
```

Vite automatically copies this file into `dist/_redirects` during `npm run build` so direct deep-links and refreshes work on **Netlify** and **Cloudflare Pages**.

---

## 6. Known Limitations

1. **Browser-only persistence (`localStorage`):** All orders, products, categories, offers, cart items, favorites, notifications, and email logs are stored locally in the browser and do not sync across devices or sessions; clearing browser storage resets data to the initial seed.
2. **Mock authentication:** Passwords, session persistence, and role checks are simulated on the client and are not production-secure until backed by `.NET API` (`JWT` / `HttpOnly` cookies).
3. **No real image/file upload:** Product media use `<ImagePlaceholder />` text blocks or direct URLs, and InstaPay / Vodafone Cash transfer screenshots only preview locally and store the filename string.
4. **Simulated email & notifications:** The `/dashboard/emails` view only previews simulated notifications stored locally; no real SMTP emails are dispatched.
5. **Shipping fee handled externally:** Shipping cost is excluded from order totals and collected separately by the external courier.
6. **No concurrency control:** Stock deduction and simulated orders operate on local browser state without database-level transactions.

---

## 7. Remaining Work for Production Launch

All frontend demo phases (Phases 0–7) are complete for client demonstration. Moving to production requires:

1. **Real `.NET API` & database:** Replace `src/api/*` mocks with live HTTP endpoints, server-side authorization, and transactional stock validation.
2. **Media storage & real photography:** Replace `BRAND_NAME = 'xxxxx'` in `src/config/brand.ts`, update `OWNER_PAYMENT_NUMBER` in `src/constants/paymentMethods.ts`, replace placeholders with real photos, and implement server/cloud upload for product images and payment transfer screenshots.
3. **Real email delivery (SMTP):** Send transactional confirmation and admin alert emails from the backend.
4. **Storefront contact & policy pages:** Add real contact channels (WhatsApp, Instagram, email) and return/privacy policy pages.
5. **Automated testing & courier integration:** Add unit/E2E tests and integrate shipping courier APIs if automated rate calculation or label generation is desired.
