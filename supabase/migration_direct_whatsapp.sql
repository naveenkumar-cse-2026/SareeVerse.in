-- ============================================================================
-- SareeVerse Migration: 4-Field Direct WhatsApp Order System
-- Preserves all existing orders & customer records.
-- Run this in Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Relax phone/district/pin columns on customer_details for 4-field checkout
ALTER TABLE public.customer_details
  ALTER COLUMN mobile_number DROP NOT NULL,
  ALTER COLUMN whatsapp_number DROP NOT NULL,
  ALTER COLUMN district DROP NOT NULL,
  ALTER COLUMN pin_code DROP NOT NULL;

-- 2. Expand orders.status CHECK constraint to support Direct WhatsApp statuses
ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_status_check;
ALTER TABLE public.orders
  ADD CONSTRAINT orders_status_check CHECK (
    status IN (
      'WHATSAPP_PENDING',
      'CUSTOMER_SENT',
      'STORE_CONFIRMED',
      'CANCELLED',
      'Awaiting Shipping Charge',
      'Pending',
      'Confirmed',
      'Processing',
      'Shipped',
      'Delivered',
      'Cancelled'
    )
  );

-- 3. Ensure Store WhatsApp Number & ₹80 Courier Charge are configured
UPDATE public.store_settings
SET
  business_whatsapp_number = '917338759575',
  store_contact_number = '917338759575',
  courier_charges = 80.00,
  free_shipping_threshold = NULL
WHERE id = 1;

-- 4. Update create_order RPC for 4-field checkout (Full Name, Address, City, State)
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
  v_address text;
  v_city text;
  v_state text;
  v_clean_key text := NULLIF(trim(COALESCE(p_idempotency_key, '')), '');
BEGIN
  -- Prevent duplicate orders via idempotency key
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

  v_full_name := trim(COALESCE(p_customer ->> 'full_name', ''));
  v_address := trim(COALESCE(p_customer ->> 'delivery_address', ''));
  v_city := trim(COALESCE(p_customer ->> 'city', ''));
  v_state := trim(COALESCE(p_customer ->> 'state', ''));

  IF v_full_name = '' OR v_address = '' OR v_city = '' OR v_state = '' THEN
    RAISE EXCEPTION 'Please fill in Full Name, Complete Address, City, and State.';
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Your cart is empty. Please add a saree before ordering.';
  END IF;

  v_order_number := 'SV-' || to_char(now() AT TIME ZONE 'Asia/Kolkata', 'YYYYMMDD') || '-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 5));

  INSERT INTO public.orders (
    order_number, idempotency_key, status, payment_status,
    subtotal, courier_charges, courier_confirmed, grand_total
  )
  VALUES (
    v_order_number, v_clean_key, 'WHATSAPP_PENDING', 'Awaiting Confirmation',
    0, 80.00, true, 80.00
  )
  RETURNING id INTO v_order_id;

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

    UPDATE public.products
    SET
      stock_quantity = stock_quantity - v_qty,
      is_available = CASE WHEN (stock_quantity - v_qty) <= 0 THEN false ELSE is_available END
    WHERE id = v_product.id;
  END LOOP;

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
    v_order_id, v_full_name, NULL, NULL,
    v_address, v_city, NULL, v_state, NULL, NULL
  );

  RETURN jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'subtotal', v_subtotal,
    'courier_charges', 80.00,
    'courier_confirmed', true,
    'grand_total', v_subtotal + 80.00,
    'status', 'WHATSAPP_PENDING',
    'payment_status', 'Awaiting Confirmation',
    'duplicate_prevented', false
  );
END;
$$;

REVOKE ALL ON FUNCTION public.create_order(jsonb, jsonb, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_order(jsonb, jsonb, text) TO anon, authenticated;

-- 5. Safe RPC for customer to mark their order as CUSTOMER_SENT after pressing SEND in WhatsApp
CREATE OR REPLACE FUNCTION public.mark_order_customer_sent(
  p_order_id uuid,
  p_order_number text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_status text;
BEGIN
  UPDATE public.orders
  SET
    status = 'CUSTOMER_SENT',
    whatsapp_opened = true
  WHERE id = p_order_id
    AND order_number = p_order_number
    AND status = 'WHATSAPP_PENDING'
  RETURNING status INTO v_status;

  IF NOT FOUND THEN
    SELECT status INTO v_status
    FROM public.orders
    WHERE id = p_order_id AND order_number = p_order_number;
  END IF;

  RETURN jsonb_build_object('status', COALESCE(v_status, 'WHATSAPP_PENDING'));
END;
$$;

REVOKE ALL ON FUNCTION public.mark_order_customer_sent(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.mark_order_customer_sent(uuid, text) TO anon, authenticated;
