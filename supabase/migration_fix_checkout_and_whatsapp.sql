-- ============================================================================
-- SareeVerse Migration: Fix create_order (remove pgcrypto search_path issue)
-- and configure Business WhatsApp Number +91 7338759575 + ₹80 Fixed Courier
-- Run this in Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

UPDATE public.store_settings
SET
  business_whatsapp_number = '917338759575',
  store_contact_number = '917338759575',
  courier_charges = 80.00,
  free_shipping_threshold = NULL
WHERE id = 1;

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

  -- Generate unique Order Number using pg_catalog functions (no extension search_path issues)
  v_order_number := 'SV-' || to_char(now() AT TIME ZONE 'Asia/Kolkata', 'YYYYMMDD') || '-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 5));

  INSERT INTO public.orders (
    order_number, idempotency_key, status, payment_status,
    subtotal, courier_charges, courier_confirmed, grand_total, notes
  )
  VALUES (
    v_order_number, v_clean_key, 'Pending', 'Awaiting Confirmation',
    0, 80.00, true, 80.00, NULLIF(v_instructions, '')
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

REVOKE ALL ON FUNCTION public.create_order(jsonb, jsonb, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_order(jsonb, jsonb, text) TO anon, authenticated;
