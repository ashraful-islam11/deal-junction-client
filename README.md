# DealJunction — Client (Next.js App Router)

Frontend for **DealJunction**, a community buy-and-sell marketplace where verified sellers list second-hand goods, buyers purchase them securely through Stripe Checkout, and admins moderate the marketplace.

- **Live URL:** `https://your-deal-junction-client.vercel.app` *(replace with your deployed URL)*
- **API server:** `../deal-junction-server` (Express + MongoDB, default `http://localhost:5000`)

---

## Purpose

A modern, responsive marketplace UI built with Next.js 16 (App Router, JavaScript), Tailwind CSS v4, shadcn/ui-style Radix primitives and Framer Motion (`motion`). It provides public browsing and search, an AI shopping assistant, buyer / seller / admin dashboards with analytics charts, Stripe Checkout payments, ImgBB multi-image uploads, PDF receipts, dark/light theme and full role-based route protection.

---

## Tech Stack & npm Packages

| Package | Installed version | Why it is used |
| --- | --- | --- |
| `next` | 16.5.3 | App Router, Turbopack build, image optimization |
| `react` / `react-dom` | 19.3.1 | UI runtime |
| `tailwindcss` + `@tailwindcss/turbopack` | 4.3.3 | Styling (wired via Turbopack loader in `next.config.mjs`, no PostCSS config) |
| `motion` | 12.43.0 | Framer Motion animations (landing page, cards, transitions) |
| `recharts` | 3.11.3 | Dashboard charts (area/line trends, donuts, horizontal bars) |
| `better-auth` | 1.7.32 | Client auth (`createAuthClient` + `jwtClient` plugin) |
| `jspdf` | 3.0.4 | PDF invoice / receipt download for orders |
| `sonner` | 2.0.8 | Toast notifications |
| `next-themes` | 0.4.6 | Light/dark theme toggle |
| `lucide-react` | 0.525.0 | Icons |
| `@radix-ui/react-*` | avatar 1.3.7, dialog 1.3.8, dropdown-menu 2.3.3, label 2.1.23, select 2.5.3, separator 1.2.6, slot 1.5.6, switch 1.4.8, tabs 1.2.8 | Accessible UI primitives |
| `class-variance-authority` / `clsx` / `tailwind-merge` | 0.7.1 / 2.1.1 / 3.7.3 | Variant styling + `cn()` helper |
| `babel-plugin-react-compiler` | 1.0.0 | React Compiler (`reactCompiler: true`) |
| `eslint` / `eslint-config-next` | 10.17.0 / 16.5.3 | Linting (`next/core-web-vitals`) |

Runtime: Node.js 20+.

---

## Features

### Public site
- **Home (`/`)** — animated hero, search bar, featured listings, category grid, how-it-works, testimonials, CTA sections.
- **Browse listings (`/listings`)** — server-backed search, category / condition / location / price filters, sorting (newest, price asc/desc, most viewed, featured first), pagination, filter chips, skeleton loading, responsive card grid with equal-height cards and fixed aspect-ratio images.
- **Listing detail (`/listings/[id]`)** — image gallery, price, condition, location, seller info, description, wishlist toggle, **Buy Now** (creates an order and goes to the order page), reviews list, related listings, AI assistant prompt.
- **Categories (`/categories`, `/categories/[slug]`)** — category cards with active listing counts and per-category listing browse.
- **AI shopping assistant** — floating chat widget (`POST /api/ai/chat`) that recommends listings grounded in approved DB items; renders markdown-ish text and suggested listing links.
- **About, Contact, Terms, Become a Seller, Login, Register, Unauthorized, 404** pages.
- **Navbar / Footer** — new X (Twitter) logo link, UI newsletter form in the footer, search, theme toggle, auth-aware profile menu.

### Authentication & routing
- BetterAuth email/password sign-in and custom registration (`buy` or `sell` account type with validation).
- JWT Bearer token fetched from `/api/auth/token` (cookie session → token) and stored in `localStorage` (`deadjunction_token`); `apiFetch` retries once on `401` by refreshing the token.
- Session persists across refresh (`AuthProvider` loads `/api/users/me`).
- Route protection via dashboard layouts:
  - `/dashboard/user/*` — any authenticated user.
  - `/dashboard/seller/*` — seller or admin; buyers are redirected to `/dashboard/user/become-seller`; non-approved sellers (pending/rejected) see `SellerPendingGate` on every seller page except `/dashboard/seller/profile`.
  - `/dashboard/admin/*` — admin only, otherwise `/unauthorized`.
  - `/dashboard` — redirects to the role-appropriate dashboard.

### Buyer dashboard
- **Overview** — stat cards (orders, total spent, paid orders, wishlist, reviews), monthly spend area chart, order status donut, recent orders.
- **My Orders** — filter by status, responsive table, pagination, order detail link.
- **Order detail (`/dashboard/user/orders/[id]`)** — shared by buyer, seller and admin: lifecycle timeline, **Pay Now** (Stripe Checkout), payment verification on redirect (`verify-session`), confirm delivery, cancel unpaid order, review form (stars + comment, unlocked only after delivery), address/payment/parties cards, **Download Receipt (PDF)**, confirmation dialogs and toasts.
- **Wishlist** — saved listings grid; removing an item updates the card list and profile stats.
- **My Reviews** — reviews written with summary stats (count, average, 5-star count).
- **Become a Seller** — apply form, or view pending / rejected status with admin note and re-apply.
- **Profile settings** — edit name, phone, address, profile photo (ImgBB upload).

### Seller dashboard
- **Overview** — revenue, orders, listings, views, pending shipments, average rating stat cards; monthly revenue chart; order status donut; recent sales, listings and reviews.
- **My Listings** — status filter, responsive table, pagination, inactive edit/delete controls for sold listings, delete confirmation.
- **Create / Edit listing** — validated form (title, category, price, condition, location, description, multi-image ImgBB upload with previews/removal); edits resubmit the listing for admin approval; sold listings show a locked card.
- **Sales** — buyer orders on the seller's listings with status/payment filter and "Manage" link to the shared order page (confirm order only when paid, mark as shipped, cancel pending).
- **Purchases** — orders the seller placed as a buyer.
- **Profile settings** — personal + shop info (business name/description).

### Admin dashboard
- **Overview** — pending-attention banner, revenue/users/listings/orders/payments/reviews stat cards, monthly revenue area chart, order status donut, listings by category bar chart, listings by status donut, recent orders table, newest users, top viewed listings.
- **Users** — search, role filter, inline role change with confirmation, ban/unban with confirmation, self-protection.
- **Sellers & Applications** — tabs: applications (approve with confirm, reject with admin note dialog) and sellers table (search + status filter).
- **Listings** — initial status from `?status=pending`, search + status filter, approve / reject / soft-delete confirmations, **featured Switch** toggle, pagination.
- **Categories** — create/edit dialog, visible Switch, list count, delete with `409` handling, slug preview.
- **Orders** — status + payment filters, responsive table, "Manage" link.
- **Transactions** — summary cards (paid/pending/failed/refunded), status filter, CSV export (current page), order link.
- **Reviews** — moderation table with delete confirmation.

### UX details
- Skeleton loaders on every data view, error boxes with retry, empty states with helpful actions, confirmation dialogs for destructive actions, toasts for every mutation.
- Responsive layouts: mobile nav drawer, horizontally scrollable data tables, collapsible dashboard sidebar.
- Accessible Radix primitives (Dialog, Select, Dropdown, Switch, Tabs, Label, Separator, Avatar).
- Dark/light theme via `next-themes`.

---

## Project Structure

```
deal-junction-client/
├── next.config.mjs               # images remotePatterns, reactCompiler, Tailwind Turbopack loader
├── eslint.config.mjs
├── jsconfig.json                 # "@/*" -> "./src/*"
├── .env.example / .env.local
└── src/
    ├── app/
    │   ├── layout.js, page.js, loading.js, not-found.js, globals.css
    │   ├── login/, register/, unauthorized/, about/, contact/, terms/, become-seller/
    │   ├── listings/, listings/[id]/
    │   ├── categories/, categories/[slug]/
    │   └── dashboard/
    │       ├── page.js           # role-based redirect
    │       ├── user/             # layout + overview, orders, orders/[id], wishlist, reviews, become-seller, profile
    │       ├── seller/           # layout (approved gate) + overview, listings, listings/create, listings/[id]/edit, sales, purchases, profile
    │       └── admin/            # layout (admin gate) + overview, users, sellers, listings, categories, orders, transactions, reviews, profile
    ├── components/
    │   ├── ui/                   # button, card, input, textarea, label, badge, skeleton, separator, avatar,
    │   │                         # dialog, dropdown-menu, select, switch, tabs
    │   ├── auth-provider.jsx, providers.jsx, theme-toggle.jsx, logo.jsx
    │   ├── navbar.jsx, footer.jsx, listing-card.jsx, ai-assistant.jsx
    │   ├── dashboard-shell.jsx, dashboard-ui.jsx, charts.jsx
    │   ├── listing-form.jsx, become-seller.jsx, profile-settings.jsx, confirm-dialog.jsx
    └── lib/
        ├── api.js                # apiFetch + JWT token storage/refresh
        ├── auth-client.js        # BetterAuth client
        ├── imgbb.js              # ImgBB image upload helper
        ├── pdf.js                # jsPDF receipt generator
        └── utils.js              # cn, formatters, status styles, labels
```

---

## Environment Variables

Create `.env.local` (see `.env.example`):

| Variable | Example | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:5000` | Base URL of the DealJunction API |
| `NEXT_PUBLIC_AUTH_URL` | `http://localhost:5000/api/auth` | BetterAuth base URL (used to fetch `/token`) |
| `NEXT_PUBLIC_IMGBB_API_KEY` | `your_imgbb_key` | ImgBB API key for listing/avatar image uploads |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | `pk_test_...` | Stripe publishable key (informational; Checkout is hosted by Stripe) |

`NEXT_PUBLIC_*` variables are inlined at build time — rebuild/redeploy after changing them.

---

## Getting Started

```bash
cd deal-junction-client
npm install
# configure .env.local

npm run dev        # http://localhost:3000
# or
npm run build && npm run start
npm run lint
```

Start the API server first (`cd ../deal-junction-server && npm start`) and make sure `CLIENT_URL` there matches this app's origin.

---

## Test Credentials

| Role | Email | Password | What to try |
| --- | --- | --- | --- |
| **Admin** | `admin@dealdjunction.com` | `Admin@123` | Review pending seller applications & listings, toggle featured, manage users/orders/transactions/categories/reviews |
| **Approved Seller** | `seller@dealdjunction.com` | `Seller@123` | Seller overview, create/edit listings (ImgBB upload), manage sales (confirm/ship), purchases |
| **Buyer** | `buyer@dealdjunction.com` | `Buyer@123` | Browse, wishlist, Buy Now → order → Pay with Stripe test card, confirm delivery, leave review, download PDF receipt, apply to become a seller |
| Pending Seller | `pending@dealdjunction.com` | `Pending@123` | Demonstrates the pending-approval gate (profile settings only) |

Extra accounts: `seller2@dealdjunction.com` / `Seller@123`, `buyer2@dealdjunction.com` / `Buyer@123` (has a rejected seller application to demo re-applying).

Stripe test card: `4242 4242 4242 4242`, any future expiry, any CVC and any ZIP.

---

## Notes

- **Images** — remote hosts must be allowed in `next.config.mjs` (`images.unsplash.com`, `i.ibb.co`, `ui-avatars.com`, `images.pexels.com`, `avatars.githubusercontent.com`, `res.cloudinary.com`, `placehold.co`). Add any new host there.
- **AI assistant** — the chat widget calls `POST /api/ai/chat`; the server keeps the model grounded in approved listings and falls back to a local DB search if Gemini is unavailable.
- **Payments** — clicking **Pay Now** calls `POST /api/payments/create-checkout-session`; on return the order page verifies the session (`GET /api/payments/verify-session`) so payments confirm even without a public webhook during local development.
- **Deployment** — deploy to Vercel with the four env vars above; set `NEXT_PUBLIC_API_URL` / `NEXT_PUBLIC_AUTH_URL` to the deployed API URL and make sure the API's `CLIENT_URL` points to the deployed site (`*.vercel.app` origins are allowed by the API CORS config).
