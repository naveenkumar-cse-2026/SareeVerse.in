-- ============================================================================
-- SareeVerse E-Commerce Database Schema, RLS Policies, Functions & Storage
-- Run this in Supabase SQL Editor (Project -> SQL Editor -> New Query)
-- ============================================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Private schema for internal security helpers (not exposed via Data API)
CREATE SCHEMA IF NOT EXISTS private;

-- ============================================================================
-- 1. TABLES
-- ============================================================================

-- Profiles (linked 1:1 with auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text,
  role text NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Categories
CREATE TABLE IF NOT EXISTS public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  description text,
  image_url text,
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Products
CREATE TABLE IF NOT EXISTS public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_code text NOT NULL UNIQUE,
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text NOT NULL DEFAULT '',
  price numeric(10, 2) NOT NULL CHECK (price >= 0),
  compare_at_price numeric(10, 2) CHECK (compare_at_price IS NULL OR compare_at_price >= 0),
  colour text NOT NULL,
  fabric_type text NOT NULL,
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  collection_name text,
  stock_quantity integer NOT NULL DEFAULT 1 CHECK (stock_quantity >= 0),
  is_available boolean NOT NULL DEFAULT true,
  is_featured boolean NOT NULL DEFAULT false,
  is_bestseller boolean NOT NULL DEFAULT false,
  is_new_arrival boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Product Images
CREATE TABLE IF NOT EXISTS public.product_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  storage_path text,
  alt_text text,
  is_primary boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Store Settings (singleton row id = 1)
CREATE TABLE IF NOT EXISTS public.store_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  store_name text NOT NULL DEFAULT 'SareeVerse',
  tagline text NOT NULL DEFAULT 'Every Saree, A New Story.',
  business_whatsapp_number text NOT NULL DEFAULT '',
  store_contact_number text NOT NULL DEFAULT '',
  store_email text NOT NULL DEFAULT 'care@sareeverse.in',
  store_address text NOT NULL DEFAULT '',
  courier_charges numeric(10, 2) NOT NULL DEFAULT 120.00 CHECK (courier_charges >= 0),
  free_shipping_threshold numeric(10, 2) CHECK (free_shipping_threshold IS NULL OR free_shipping_threshold >= 0),
  website_announcement text NOT NULL DEFAULT 'Complimentary pan-India insured packaging on all Silk & Bridal Sarees',
  instagram_url text NOT NULL DEFAULT '',
  facebook_url text NOT NULL DEFAULT '',
  youtube_url text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Orders
CREATE TABLE IF NOT EXISTS public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text NOT NULL UNIQUE,
  idempotency_key text UNIQUE,
  status text NOT NULL DEFAULT 'Awaiting Shipping Charge' CHECK (
    status IN (
      'Awaiting Shipping Charge',
      'Pending',
      'Confirmed',
      'Processing',
      'Shipped',
      'Delivered',
      'Cancelled'
    )
  ),
  payment_status text NOT NULL DEFAULT 'Awaiting Confirmation' CHECK (
    payment_status IN ('Awaiting Confirmation', 'Payment Pending', 'Payment Confirmed')
  ),
  subtotal numeric(10, 2) NOT NULL CHECK (subtotal >= 0),
  courier_charges numeric(10, 2) DEFAULT NULL CHECK (courier_charges IS NULL OR courier_charges >= 0),
  courier_confirmed boolean NOT NULL DEFAULT false,
  grand_total numeric(10, 2) DEFAULT NULL CHECK (grand_total IS NULL OR grand_total >= 0),
  whatsapp_opened boolean NOT NULL DEFAULT false,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Order Items
CREATE TABLE IF NOT EXISTS public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  product_code text NOT NULL,
  colour text NOT NULL,
  unit_price numeric(10, 2) NOT NULL CHECK (unit_price >= 0),
  quantity integer NOT NULL CHECK (quantity > 0),
  line_total numeric(10, 2) NOT NULL CHECK (line_total >= 0)
);

-- Customer Details (1:1 with order, protected from public read)
CREATE TABLE IF NOT EXISTS public.customer_details (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL UNIQUE REFERENCES public.orders(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  mobile_number text NOT NULL,
  whatsapp_number text NOT NULL,
  delivery_address text NOT NULL,
  city text NOT NULL,
  district text NOT NULL,
  state text NOT NULL,
  pin_code text NOT NULL,
  delivery_instructions text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============================================================================
-- 2. INDEXES
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_products_category_id ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_available ON public.products(is_available);
CREATE INDEX IF NOT EXISTS idx_products_price ON public.products(price);
CREATE INDEX IF NOT EXISTS idx_products_colour ON public.products(lower(colour));
CREATE INDEX IF NOT EXISTS idx_products_created_at ON public.products(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_product_images_product_id ON public.product_images(product_id, display_order);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_customer_details_order_id ON public.customer_details(order_id);

-- ============================================================================
-- 3. TRIGGERS & SECURITY HELPERS
-- ============================================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_orders_updated_at ON public.orders;
CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_store_settings_updated_at ON public.store_settings;
CREATE TRIGGER trg_store_settings_updated_at
  BEFORE UPDATE ON public.store_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Automatically create a profile row on signup (defaults to 'customer')
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    'customer'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Admin check helper in non-exposed private schema
CREATE OR REPLACE FUNCTION private.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = (SELECT auth.uid())
      AND p.role = 'admin'
  );
$$;

-- ============================================================================
-- 4. SECURE ORDER SUBMISSION RPC (Server-side price & stock validation)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.create_order(
  p_customer jsonb,
  p_items jsonb,
  p_idempotency_key text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_existing record;
  v_order_id uuid;
  v_order_number text;
  v_subtotal numeric(10, 2) := 0;
  v_item jsonb;
  v_product record;
  v_qty integer;
  v_line_total numeric(10, 2);
  v_full_name text;
  v_mobile text;
  v_whatsapp text;
  v_address text;
  v_city text;
  v_district text;
  v_state text;
  v_pin text;
  v_instructions text;
  v_clean_key text := NULLIF(trim(COALESCE(p_idempotency_key, '')), '');
BEGIN
  -- Prevent accidental duplicate orders via idempotency key
  IF v_clean_key IS NOT NULL THEN
    SELECT id, order_number, subtotal, courier_charges, courier_confirmed, grand_total, status, payment_status
    INTO v_existing
    FROM public.orders
    WHERE idempotency_key = v_clean_key;

    IF FOUND THEN
      RETURN jsonb_build_object(
        'order_id', v_existing.id,
        'order_number', v_existing.order_number,
        'subtotal', v_existing.subtotal,
        'courier_charges', v_existing.courier_charges,
        'courier_confirmed', v_existing.courier_confirmed,
        'grand_total', v_existing.grand_total,
        'status', v_existing.status,
        'payment_status', v_existing.payment_status,
        'duplicate_prevented', true
      );
    END IF;
  END IF;

  -- Validate customer fields
  v_full_name := trim(COALESCE(p_customer ->> 'full_name', ''));
  v_mobile := trim(COALESCE(p_customer ->> 'mobile_number', ''));
  v_whatsapp := trim(COALESCE(p_customer ->> 'whatsapp_number', ''));
  v_address := trim(COALESCE(p_customer ->> 'delivery_address', ''));
  v_city := trim(COALESCE(p_customer ->> 'city', ''));
  v_district := trim(COALESCE(p_customer ->> 'district', ''));
  v_state := trim(COALESCE(p_customer ->> 'state', ''));
  v_pin := trim(COALESCE(p_customer ->> 'pin_code', ''));
  v_instructions := trim(COALESCE(p_customer ->> 'delivery_instructions', ''));

  IF v_full_name = '' OR v_mobile = '' OR v_address = '' OR v_city = '' OR v_district = '' OR v_state = '' OR v_pin = '' THEN
    RAISE EXCEPTION 'All required customer delivery fields must be provided.';
  END IF;

  IF v_pin !~ '^[0-9]{6}$' THEN
    RAISE EXCEPTION 'PIN Code must be a valid 6-digit number.';
  END IF;

  IF v_whatsapp = '' THEN
    v_whatsapp := v_mobile;
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Order must contain at least one product.';
  END IF;

  -- Generate unique Order Number: SV-YYYYMMDD-XXXXX (using pg_catalog built-ins)
  v_order_number := 'SV-' || to_char(now() AT TIME ZONE 'Asia/Kolkata', 'YYYYMMDD') || '-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 5));

  -- Create order with fixed ₹80 courier charge and 'Pending' status
  INSERT INTO public.orders (
    order_number, idempotency_key, status, payment_status,
    subtotal, courier_charges, courier_confirmed, grand_total, notes
  )
  VALUES (
    v_order_number, v_clean_key, 'Pending', 'Awaiting Confirmation',
    0, 80.00, true, 80.00, NULLIF(v_instructions, '')
  )
  RETURNING id INTO v_order_id;

  -- Validate each item against live database products (row lock prevents race condition)
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_qty := COALESCE((v_item ->> 'quantity')::integer, 0);
    IF v_qty <= 0 THEN
      RAISE EXCEPTION 'Invalid quantity for item.';
    END IF;

    SELECT id, product_code, name, colour, price, stock_quantity, is_available
    INTO v_product
    FROM public.products
    WHERE id = (v_item ->> 'product_id')::uuid
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'One of the selected sarees no longer exists.';
    END IF;

    IF NOT v_product.is_available OR v_product.stock_quantity < v_qty THEN
      RAISE EXCEPTION 'Saree "%" is unavailable or has insufficient stock (% left).', v_product.name, v_product.stock_quantity;
    END IF;

    v_line_total := v_product.price * v_qty;
    v_subtotal := v_subtotal + v_line_total;

    INSERT INTO public.order_items (
      order_id, product_id, product_name, product_code, colour, unit_price, quantity, line_total
    ) VALUES (
      v_order_id, v_product.id, v_product.name, v_product.product_code, v_product.colour, v_product.price, v_qty, v_line_total
    );

    -- Decrement stock and auto-mark out of stock if 0
    UPDATE public.products
    SET
      stock_quantity = stock_quantity - v_qty,
      is_available = CASE WHEN (stock_quantity - v_qty) <= 0 THEN false ELSE is_available END
    WHERE id = v_product.id;
  END LOOP;

  -- Apply fixed ₹80 courier charge and compute final total
  UPDATE public.orders
  SET
    subtotal = v_subtotal,
    courier_charges = 80.00,
    courier_confirmed = true,
    grand_total = v_subtotal + 80.00
  WHERE id = v_order_id;

  INSERT INTO public.customer_details (
    order_id, full_name, mobile_number, whatsapp_number,
    delivery_address, city, district, state, pin_code, delivery_instructions
  ) VALUES (
    v_order_id, v_full_name, v_mobile, v_whatsapp,
    v_address, v_city, v_district, v_state, v_pin, NULLIF(v_instructions, '')
  );

  RETURN jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'subtotal', v_subtotal,
    'courier_charges', 80.00,
    'courier_confirmed', true,
    'grand_total', v_subtotal + 80.00,
    'status', 'Pending',
    'payment_status', 'Awaiting Confirmation',
    'duplicate_prevented', false
  );
END;
$$;

-- Grant execute on create_order to anon and authenticated
REVOKE ALL ON FUNCTION public.create_order(jsonb, jsonb, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_order(jsonb, jsonb, text) TO anon, authenticated;

-- ============================================================================
-- 5. ROW LEVEL SECURITY (RLS) & DATA API GRANTS
-- ============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.categories, public.products, public.product_images, public.store_settings TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.categories, public.products, public.product_images, public.store_settings, public.orders, public.order_items, public.customer_details, public.profiles TO authenticated;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_details ENABLE ROW LEVEL SECURITY;

-- Profiles: users can view own profile; admins can view all
CREATE POLICY "profiles_select_own_or_admin"
  ON public.profiles FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = id OR (SELECT private.is_admin()));

CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id AND role = (SELECT role FROM public.profiles WHERE id = (SELECT auth.uid())));

CREATE POLICY "profiles_admin_update"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

-- Categories: public read active categories, admin full access
CREATE POLICY "categories_public_read"
  ON public.categories FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR (SELECT private.is_admin()));

CREATE POLICY "categories_admin_insert"
  ON public.categories FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "categories_admin_update"
  ON public.categories FOR UPDATE
  TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "categories_admin_delete"
  ON public.categories FOR DELETE
  TO authenticated
  USING ((SELECT private.is_admin()));

-- Products: public read, admin full CRUD
CREATE POLICY "products_public_read"
  ON public.products FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "products_admin_insert"
  ON public.products FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "products_admin_update"
  ON public.products FOR UPDATE
  TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "products_admin_delete"
  ON public.products FOR DELETE
  TO authenticated
  USING ((SELECT private.is_admin()));

-- Product Images: public read, admin full CRUD
CREATE POLICY "product_images_public_read"
  ON public.product_images FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "product_images_admin_insert"
  ON public.product_images FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "product_images_admin_update"
  ON public.product_images FOR UPDATE
  TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "product_images_admin_delete"
  ON public.product_images FOR DELETE
  TO authenticated
  USING ((SELECT private.is_admin()));

-- Store Settings: public read (no secrets stored here), admin update
CREATE POLICY "store_settings_public_read"
  ON public.store_settings FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "store_settings_admin_insert"
  ON public.store_settings FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "store_settings_admin_update"
  ON public.store_settings FOR UPDATE
  TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

-- Orders: ONLY admins can read/update/delete; inserts happen via create_order RPC
CREATE POLICY "orders_admin_select"
  ON public.orders FOR SELECT
  TO authenticated
  USING ((SELECT private.is_admin()));

CREATE POLICY "orders_admin_update"
  ON public.orders FOR UPDATE
  TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "orders_admin_delete"
  ON public.orders FOR DELETE
  TO authenticated
  USING ((SELECT private.is_admin()));

-- Order Items: ONLY admins can read
CREATE POLICY "order_items_admin_select"
  ON public.order_items FOR SELECT
  TO authenticated
  USING ((SELECT private.is_admin()));

-- Customer Details: ONLY admins can read (protects customer PII)
CREATE POLICY "customer_details_admin_select"
  ON public.customer_details FOR SELECT
  TO authenticated
  USING ((SELECT private.is_admin()));

-- ============================================================================
-- 6. STORAGE BUCKET & POLICIES (product-images)
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-images',
  'product-images',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "product_images_bucket_public_read"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'product-images');

CREATE POLICY "product_images_bucket_admin_insert"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'product-images' AND (SELECT private.is_admin()));

CREATE POLICY "product_images_bucket_admin_update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'product-images' AND (SELECT private.is_admin()))
  WITH CHECK (bucket_id = 'product-images' AND (SELECT private.is_admin()));

CREATE POLICY "product_images_bucket_admin_delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'product-images' AND (SELECT private.is_admin()));
