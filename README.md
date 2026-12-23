# FreshBasket

A modern, responsive online grocery storefront built with **React**, **Vite**, **Tailwind CSS**, **React Router DOM (HashRouter)**, and **Lucide React**. All data—including products, categories, cart, wishlist, customer profiles, orders, and simulated authentication—is persisted locally using browser **LocalStorage**, making it 100% compatible with static hosting on **GitHub Pages** with no backend server, database, or API keys required.

## Highlights

- **64+ Indian Grocery Products** across 8 categories: Fruits, Vegetables, Dairy, Bakery, Snacks, Beverages, Grains, and Household Essentials.
- **INR Pricing & Discounts**: Automatic calculation of MRP savings, coupon codes, free delivery threshold (₹499+), and 5% GST.
- **Full Customer Experience**: Homepage with promotional banners, searchable & filterable catalogue, product detail pages, wishlist, slide-over cart drawer, full cart page, delivery address management, checkout with **Cash on Delivery (COD)** and **simulated UPI payment**, order confirmation receipts, order history, and simulated step-by-step order tracking.
- **Admin Dashboard**: Demo admin access with 7-day revenue & category analytics charts, low-stock inventory alerts (`< 10` units), quick restock actions, product CRUD modal, category CRUD, and live order status updates.
- **GitHub Pages Ready**: Configured with `HashRouter`, `base: './'`, ES-imported local studio imagery, and an automated `.github/workflows/deploy.yml` workflow.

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

1. Clone the repository and open the folder:
   ```bash
   git clone <your-repo-url>
   cd freshbasket
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open the local URL shown in your terminal (typically `http://localhost:3000`).
5. Create a production build:
   ```bash
   npm run build
   ```
6. Preview the production build locally:
   ```bash
   npm run preview
   ```

## GitHub Actions Deployment (GitHub Pages)

This repository includes `.github/workflows/deploy.yml`, which automatically builds and deploys the `dist/` folder to GitHub Pages whenever code is pushed to the `main` branch.

### Steps to Deploy

1. Push your project (including `package.json`, `package-lock.json`, and `.github/workflows/deploy.yml`) to a GitHub repository on the `main` branch.
2. In your GitHub repository, go to **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Wait for the **Deploy FreshBasket to GitHub Pages** workflow in the **Actions** tab to finish running (it uses **Node.js 22**, runs `npm ci`, builds with `npm run build`, and publishes `./dist`).
5. Once complete, your site will be live at `https://<your-username>.github.io/<repo-name>/`.

Because FreshBasket uses `HashRouter` and `base: './'` in `vite.config.ts`, refreshing sub-routes and loading bundled images, CSS, and JavaScript assets works reliably under any GitHub Pages subpath.
