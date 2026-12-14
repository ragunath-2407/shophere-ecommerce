# SHOPHERE — Everything You Love. One Place.

A full-stack e-commerce marketplace featuring a PostgreSQL database (Drizzle ORM + Cloud SQL), Firebase Authentication, live search & faceted catalog filters across 17 departments, shopping cart & wishlist sync, Razorpay Test Mode & Cash on Delivery checkout, order tracking, and a role-protected Admin Console.

## Key Features

- **Storefront & Discovery**: Hero showcase, tabbed curated collections (Trending, Best Sellers, New Arrivals, Exclusive Deals, Recommended), 17 specialized categories, partner brands, customer testimonials, and light/dark mode.
- **Search & Faceted Filters**: Live search suggestions across products, brands, and categories; filter by category, price range, minimum rating, stock availability, and brands; sort by popularity, price, newest, or rating.
- **Product Details & Reviews**: Multi-image product galleries, technical specifications, stock-clamped quantity selector, wishlist saving, instant Buy Now, verified customer reviews, related items, and recently viewed history.
- **Shopping Cart & Wishlist**: Persistent cart and wishlist synced to PostgreSQL when signed in and `localStorage` for guests, automatic subtotal/discount/delivery math, and empty states.
- **Checkout & Payment Integration**: Shipping validation, Cash on Delivery (COD), and official Razorpay Test/Sandbox checkout with server-side HMAC-SHA256 signature verification.
- **Order Management & Admin Console**: Order tracking timeline, eligible order cancellation (with atomic stock restoration), and server-guarded admin routes for KPIs, product/category CRUD, order status management, and customer accounts.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, React Router DOM, Lucide Icons
- **Backend**: Node.js, Express (`server.ts`), Drizzle ORM
- **Database**: PostgreSQL (Cloud SQL via `pg.Pool` / Supabase-compatible SQL in `docs/schema.sql`)
- **Authentication**: Firebase Authentication (Google Sign-In) with server-side `firebase-admin` ID token verification
- **Payments**: Razorpay Node SDK (Test/Sandbox Mode) + Cash on Delivery

## Folder Structure

```text
├── server.ts                  # Express server, API routes, Vite middleware
├── netlify.toml               # Netlify build & SPA redirect configuration
├── docs/schema.sql            # PostgreSQL reference schema
├── public/
│   ├── favicon.svg            # Bespoke SHOPHERE SVG favicon
│   └── _redirects             # SPA fallback for Netlify
└── src/
    ├── components/            # Navbar, Footer, HeroBanner, ProductCard, Filters, CheckoutForm, etc.
    ├── context/               # StoreContext (Auth, Catalog, Cart, Wishlist, Theme, Toasts)
    ├── db/                    # Drizzle schema, connection pool, seed data, and queries
    ├── layouts/               # MainLayout & AdminLayout
    ├── lib/                   # Firebase client & admin verification modules
    ├── middleware/            # Express auth & admin RBAC guards
    ├── pages/                 # Storefront, PDP, Cart, Checkout, Orders, Profile, Admin pages
    ├── types/                 # Shared TypeScript interfaces
    └── utils/                 # Pure commerce calculations & node:test unit tests
```

## Environment Variables

Configure these in your server environment (`.env` locally or Secrets panel — never expose secrets in client code):

- `SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME` (runtime PostgreSQL credentials)
- `SQL_ADMIN_USER`, `SQL_ADMIN_PASSWORD` (Drizzle schema management)
- `ADMIN_EMAIL` (optional override for bootstrap admin email)
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` (optional Razorpay Test/Sandbox credentials)

## Local Development & Verification

```bash
npm install
npx tsx --test src/utils/commerce.test.ts
npm run lint
npm run build
npm run dev
```

## GitHub & Netlify Deployment

1. Push the repository as `shophere-ecommerce` to GitHub.
2. Connect the repository to Netlify (or deploy the full-stack server to Cloud Run / Node host for `/api/*` endpoints):
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
   - **SPA Redirects**: Configured in `netlify.toml` and `public/_redirects`
3. Configure server environment variables (`SQL_*`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`) in your hosting environment.
