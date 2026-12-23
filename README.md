# FreshBasket

A modern, responsive online grocery storefront built with **React**, **Vite**, **TypeScript**, **Tailwind CSS**, **React Router DOM (HashRouter)**, and **Lucide React**. All data—including products, categories, cart, wishlist, customer profiles, orders, and simulated authentication—is persisted locally using browser **LocalStorage**, making it 100% compatible with static hosting on **GitHub Pages** with no backend server, database, or API keys required.

## Highlights

- **64+ Indian Grocery Products** across 8 categories: Fruits, Vegetables, Dairy, Bakery, Snacks, Beverages, Grains, and Household Essentials.
- **INR Pricing & Discounts**: Automatic calculation of MRP savings, coupon codes, free delivery threshold (₹499+), and 5% GST.
- **Full Customer Experience**: Homepage with promotional banners, searchable & filterable catalogue, product detail pages, wishlist, slide-over cart drawer, full cart page, delivery address management, checkout with **Cash on Delivery (COD)** and **simulated UPI payment**, order confirmation receipts, order history, and simulated step-by-step order tracking.
- **Admin Dashboard**: Demo admin access with 7-day revenue & category analytics charts, low-stock inventory alerts (`< 10` units), quick restock actions, product CRUD modal, category CRUD, and live order status updates.
- **GitHub Pages Ready (`/grocery/`)**: Configured with `HashRouter`, dynamic `VITE_BASE_PATH` (set to `/grocery/` in GitHub Actions, defaulting to `./` for portable builds), bundled image imports, `public/.nojekyll`, a React `ErrorBoundary`, and an automated `.github/workflows/deploy.yml` workflow.

> **Important Note**: Authentication, checkout payments (UPI & COD), and order tracking are **simulated locally** in your browser via `localStorage` for demonstration purposes.

## Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| Customer | `ananya@freshbasket.in` | `password123` |
| Admin | `admin@freshbasket.in` | `admin123` |

One-click demo sign-in buttons are also available on the **Sign In** and **Admin** pages.

## Coupon Codes

| Code | Discount | Minimum Order |
| :--- | :--- | :--- |
| `FRESH10` | 10% off (up to ₹200) | ₹400 |
| `SAVE100` | Flat ₹100 off | ₹899 |
| `BASKET20` | 20% off (up to ₹350) | ₹1,499 |
| `FREEDEL` | Free delivery (waives ₹40) | ₹199 |

## Localhost Setup

```bash
npm install
npm run dev
```

To build and preview locally:

```bash
npm run build
npm run preview
```

To test the exact GitHub Pages `/grocery/` subpath locally:

```bash
npm run build:gh-pages
npm run preview:gh-pages
```

## GitHub Actions Deployment (GitHub Pages)

Target URL: `https://varshithabu.github.io/grocery/`

1. Push all files (including `package.json`, `package-lock.json`, `public/.nojekyll`, and `.github/workflows/deploy.yml`) to the `main` branch of `https://github.com/varshithabu/grocery`.
2. In the repository on GitHub, open **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions** (NOT "Deploy from a branch", which serves raw source files containing `/src/main.tsx` and causes a blank white page!).
4. Check `.github/workflows/` on GitHub and make sure **only** `deploy.yml` exists (remove any extra default `pages.yml` or `jekyll-gh-pages.yml` workflows that could overwrite the deployment with raw source files).
5. In the **Actions** tab, confirm **Deploy FreshBasket to GitHub Pages** succeeds (Node.js 22 → `npm ci` → `VITE_BASE_PATH=/grocery/ npm run build` → verify `dist/index.html` → upload `./dist` → deploy to GitHub Pages).
6. Visit `https://varshithabu.github.io/grocery/` and perform a hard refresh (`Ctrl+Shift+R` / `Cmd+Shift+R`).
