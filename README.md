# SareeVerse — Complete Luxury Saree E-Commerce Application

**Tagline:** *Every Saree, A New Story.*

Built with **React + Vite + TypeScript + Tailwind CSS + Supabase** (Authentication, PostgreSQL, Row Level Security, RPCs, and Storage).

---

## 1. Quick Start (Local Development)

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your Supabase project credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-anon-or-publishable-key
   ```
   > **Security Note:** Never put `SUPABASE_SERVICE_ROLE_KEY` in `.env` or any frontend code.
3. Start the development server:
   ```bash
   npm run dev
   ```

---

## 2. Supabase Database, RLS & Storage Setup

1. Open your **Supabase Dashboard → SQL Editor → New Query**.
2. Run [`supabase/schema.sql`](./supabase/schema.sql) to create:
   - Tables: `profiles`, `categories`, `products`, `product_images`, `orders`, `order_items`, `customer_details`, `store_settings`
   - Indexes for fast filtering and sorting
   - `private.is_admin()` helper + full Row Level Security (RLS) policies
   - `public.create_order(p_customer, p_items)` secure RPC (server-side price/courier calculation, stock validation, and stock decrement)
   - `product-images` public Storage bucket + admin-only upload/update/delete policies
3. Run [`supabase/seed.sql`](./supabase/seed.sql) to populate the 10 saree categories, default store settings, and 10 sample sarees.

---

## 3. Creating Your Secure Admin Account

1. In **Supabase Dashboard → Authentication → Users**, click **Add user → Create new user**.
2. Enter the store owner's email and a strong password, and check **Auto Confirm User**.
3. Open [`supabase/create_admin.sql`](./supabase/create_admin.sql), replace `'owner@example.com'` with your admin email, and run it in the **SQL Editor**.
4. Visit `/admin/login` in the app and sign in with your credentials.
5. Go to **Admin → Settings** and set your **Business WhatsApp Number** (e.g., `919876543210`) and **Courier Charges**.

---

## 4. Production Build & Deployment

Run a production build check:
```bash
npm run build
```
Deploy the `dist/` folder to **Vercel**, **Netlify**, or **Cloudflare Pages**, and configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in your hosting provider's environment variables. Add a SPA rewrite rule (`/* -> /index.html`) so `/collections`, `/product/:id`, and `/admin/login` routes resolve cleanly.
