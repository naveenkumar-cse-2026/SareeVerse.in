-- ============================================================================
-- SareeVerse Seed Data (Categories, Store Settings, Sample Sarees)
-- Run this AFTER schema.sql in Supabase SQL Editor
-- ============================================================================

-- 1. Default Store Settings (Update WhatsApp Number in Admin -> Settings)
INSERT INTO public.store_settings (
  id, store_name, tagline, business_whatsapp_number, store_contact_number,
  store_email, store_address, courier_charges, free_shipping_threshold,
  website_announcement, instagram_url, facebook_url, youtube_url
)
VALUES (
  1,
  'SareeVerse',
  'Every Saree, A New Story.',
  '919543249696',
  '919543249696',
  'care@sareeverse.in',
  '14 Silk Bazaar, T. Nagar, Chennai, Tamil Nadu 600017',
  150.00,
  7500.00,
  'Complimentary Insured Pan-India Delivery on Orders Above ₹7,500 • Handloom Certified',
  'https://instagram.com/sareeverse',
  'https://facebook.com/sareeverse',
  'https://youtube.com/@sareeverse'
)
ON CONFLICT (id) DO NOTHING;

-- 2. Required Product Categories
INSERT INTO public.categories (name, slug, description, display_order, is_active) VALUES
  ('Kanchipuram Silk Sarees', 'kanchipuram-silk-sarees', 'Pure mulberry silk sarees handwoven with rich temple zari borders in Kanchipuram.', 1, true),
  ('Banarasi Sarees', 'banarasi-sarees', 'Opulent brocades, kadhua motifs, and heritage gold zari weaves from Varanasi.', 2, true),
  ('Cotton Sarees', 'cotton-sarees', 'Breathable handloom cottons, Chettinad checks, and everyday artisanal weaves.', 3, true),
  ('Soft Silk Sarees', 'soft-silk-sarees', 'Featherlight drape with lustrous pure silk sheen for effortless festive elegance.', 4, true),
  ('Designer Sarees', 'designer-sarees', 'Contemporary couture silhouettes, hand-embroidered borders, and modern drapes.', 5, true),
  ('Bridal Sarees', 'bridal-sarees', 'Heirloom bridal trousseau silks crafted for auspicious wedding ceremonies.', 6, true),
  ('Fancy Sarees', 'fancy-sarees', 'Shimmering organza, georgette, and festive party drapes with delicate detailing.', 7, true),
  ('Daily Wear Sarees', 'daily-wear-sarees', 'Graceful, easy-care sarees designed for workdays and everyday comfort.', 8, true),
  ('Wedding Collection', 'wedding-collection', 'Curated ceremonial ensembles for muhurtham, reception, and family celebrations.', 9, true),
  ('New Arrivals', 'new-arrivals', 'Freshly loomed seasonal releases straight from master weaver clusters.', 10, true)
ON CONFLICT (slug) DO NOTHING;

-- 3. Sample Curated Sarees (10 authentic products across categories)
DO $$
DECLARE
  v_kanchi uuid := (SELECT id FROM public.categories WHERE slug = 'kanchipuram-silk-sarees');
  v_banarasi uuid := (SELECT id FROM public.categories WHERE slug = 'banarasi-sarees');
  v_cotton uuid := (SELECT id FROM public.categories WHERE slug = 'cotton-sarees');
  v_soft uuid := (SELECT id FROM public.categories WHERE slug = 'soft-silk-sarees');
  v_designer uuid := (SELECT id FROM public.categories WHERE slug = 'designer-sarees');
  v_bridal uuid := (SELECT id FROM public.categories WHERE slug = 'bridal-sarees');
  v_fancy uuid := (SELECT id FROM public.categories WHERE slug = 'fancy-sarees');
  v_daily uuid := (SELECT id FROM public.categories WHERE slug = 'daily-wear-sarees');
  v_wedding uuid := (SELECT id FROM public.categories WHERE slug = 'wedding-collection');
  v_new uuid := (SELECT id FROM public.categories WHERE slug = 'new-arrivals');
  v_pid uuid;
BEGIN
  -- 1
  INSERT INTO public.products (product_code, name, slug, description, price, compare_at_price, colour, fabric_type, category_id, collection_name, stock_quantity, is_available, is_featured, is_bestseller, is_new_arrival)
  VALUES ('SV-KAN-101', 'Royal Maroon Kanchipuram Zari Silk Saree', 'royal-maroon-kanchipuram-zari-silk', 'Handwoven pure mulberry Kanchipuram silk saree in deep royal maroon with antique gold korvai temple borders and rich pallu. Comes with unstitched contrast silk blouse piece.', 18500, 21500, 'Maroon', 'Pure Kanchipuram Mulberry Silk', v_kanchi, 'Rajputana Heritage', 6, true, true, true, true)
  ON CONFLICT (product_code) DO NOTHING RETURNING id INTO v_pid;
  IF v_pid IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_pid, 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1000&q=80', 'Royal Maroon Kanchipuram Zari Silk Saree', true, 0),
    (v_pid, 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1000&q=80', 'Royal Maroon Zari Pallu Detail', false, 1);
  END IF;

  -- 2
  INSERT INTO public.products (product_code, name, slug, description, price, compare_at_price, colour, fabric_type, category_id, collection_name, stock_quantity, is_available, is_featured, is_bestseller, is_new_arrival)
  VALUES ('SV-BAN-204', 'Crimson Bridal Banarasi Katan Silk Saree', 'crimson-bridal-banarasi-katan-silk', 'Heirloom Varanasi Katan silk saree woven with intricate kadhua floral jaal and gold meenakari motifs. Ideal for muhurtham and bridal trousseau.', 24900, 28500, 'Red', 'Pure Banarasi Katan Silk', v_bridal, 'Noor-e-Bridal', 4, true, true, true, true)
  ON CONFLICT (product_code) DO NOTHING RETURNING id INTO v_pid;
  IF v_pid IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_pid, 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=1000&q=80', 'Crimson Bridal Banarasi Katan Silk Saree', true, 0),
    (v_pid, 'https://images.unsplash.com/photo-1610030469668-8e9f641aaf27?auto=format&fit=crop&w=1000&q=80', 'Banarasi Brocade Border', false, 1);
  END IF;

  -- 3
  INSERT INTO public.products (product_code, name, slug, description, price, compare_at_price, colour, fabric_type, category_id, collection_name, stock_quantity, is_available, is_featured, is_bestseller, is_new_arrival)
  VALUES ('SV-SOF-302', 'Ivory & Champagne Gold Soft Silk Saree', 'ivory-champagne-gold-soft-silk', 'Lustrous cream-ivory soft silk saree adorned with delicate gold zari buttas and a scalloped woven border. Featherlight drape for receptions and day weddings.', 11200, 12900, 'Ivory', 'Pure Soft Silk', v_soft, 'Ivory Reverie', 9, true, true, false, true)
  ON CONFLICT (product_code) DO NOTHING RETURNING id INTO v_pid;
  IF v_pid IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_pid, 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=1000&q=80', 'Ivory & Champagne Gold Soft Silk Saree', true, 0);
  END IF;

  -- 4
  INSERT INTO public.products (product_code, name, slug, description, price, compare_at_price, colour, fabric_type, category_id, collection_name, stock_quantity, is_available, is_featured, is_bestseller, is_new_arrival)
  VALUES ('SV-COT-405', 'Emerald Chettinad Handloom Cotton Saree', 'emerald-chettinad-handloom-cotton', 'Crisp 100% handloom cotton saree from Karaikudi featuring classic temple borders and breathable comfort for all-day grace.', 3450, 3990, 'Green', 'Pure Handloom Cotton', v_cotton, 'Artisan Looms', 15, true, false, true, false)
  ON CONFLICT (product_code) DO NOTHING RETURNING id INTO v_pid;
  IF v_pid IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_pid, 'https://images.unsplash.com/photo-1610030469839-f909584b445e?auto=format&fit=crop&w=1000&q=80', 'Emerald Chettinad Handloom Cotton Saree', true, 0);
  END IF;

  -- 5
  INSERT INTO public.products (product_code, name, slug, description, price, compare_at_price, colour, fabric_type, category_id, collection_name, stock_quantity, is_available, is_featured, is_bestseller, is_new_arrival)
  VALUES ('SV-DES-501', 'Midnight Blue Zardozi Designer Georgette Saree', 'midnight-blue-zardozi-designer-saree', 'Fluid pure viscose georgette saree embellished with hand-worked antique zardozi and sequin borders. Includes designer raw silk blouse fabric.', 14800, 17200, 'Blue', 'Pure Viscose Georgette', v_designer, 'Sangeet Soiree', 5, true, true, false, true)
  ON CONFLICT (product_code) DO NOTHING RETURNING id INTO v_pid;
  IF v_pid IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_pid, 'https://images.unsplash.com/photo-1583391733981-8b530b760347?auto=format&fit=crop&w=1000&q=80', 'Midnight Blue Zardozi Designer Saree', true, 0);
  END IF;

  -- 6
  INSERT INTO public.products (product_code, name, slug, description, price, compare_at_price, colour, fabric_type, category_id, collection_name, stock_quantity, is_available, is_featured, is_bestseller, is_new_arrival)
  VALUES ('SV-BAN-209', 'Antique Gold Tissue Banarasi Saree', 'antique-gold-tissue-banarasi-saree', 'Radiant handwoven gold tissue silk Banarasi saree with subtle rose-tint undertones and intricate paisley pallu.', 19800, 22500, 'Gold', 'Pure Tissue Banarasi Silk', v_banarasi, 'Swarna Atelier', 3, true, true, true, false)
  ON CONFLICT (product_code) DO NOTHING RETURNING id INTO v_pid;
  IF v_pid IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_pid, 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1000&q=80', 'Antique Gold Tissue Banarasi Saree', true, 0);
  END IF;

  -- 7
  INSERT INTO public.products (product_code, name, slug, description, price, compare_at_price, colour, fabric_type, category_id, collection_name, stock_quantity, is_available, is_featured, is_bestseller, is_new_arrival)
  VALUES ('SV-FAN-603', 'Blush Pink Floral Organza Fancy Saree', 'blush-pink-floral-organza-saree', 'Sheer silk-organza drape hand-painted with Mughal botanicals and finished with delicate pearl-beaded edging.', 7600, 8900, 'Pink', 'Silk Organza', v_fancy, 'Gulab Edit', 8, true, false, false, true)
  ON CONFLICT (product_code) DO NOTHING RETURNING id INTO v_pid;
  IF v_pid IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_pid, 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=1000&q=80', 'Blush Pink Floral Organza Saree', true, 0);
  END IF;

  -- 8
  INSERT INTO public.products (product_code, name, slug, description, price, compare_at_price, colour, fabric_type, category_id, collection_name, stock_quantity, is_available, is_featured, is_bestseller, is_new_arrival)
  VALUES ('SV-DAI-701', 'Mustard & Rust Linen Blend Daily Wear Saree', 'mustard-rust-linen-daily-wear-saree', 'Lightweight linen-cotton weave with subtle silver zari selvedge, tailored for effortless office and everyday elegance.', 2850, 3200, 'Yellow', 'Linen Cotton Blend', v_daily, 'Everyday Grace', 18, true, false, true, false)
  ON CONFLICT (product_code) DO NOTHING RETURNING id INTO v_pid;
  IF v_pid IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_pid, 'https://images.unsplash.com/photo-1610030469839-f909584b445e?auto=format&fit=crop&w=1000&q=80', 'Mustard Linen Daily Wear Saree', true, 0);
  END IF;

  -- 9
  INSERT INTO public.products (product_code, name, slug, description, price, compare_at_price, colour, fabric_type, category_id, collection_name, stock_quantity, is_available, is_featured, is_bestseller, is_new_arrival)
  VALUES ('SV-WED-801', 'Peacock Teal Kanchipuram Wedding Silk Saree', 'peacock-teal-kanchipuram-wedding-silk', 'Rich peacock teal Kanchipuram silk woven with contrasting rani pink korvai border and traditional rudraksha motifs.', 21400, 24000, 'Teal', 'Pure Kanchipuram Silk', v_wedding, 'Muhurtham Vault', 5, true, true, false, true)
  ON CONFLICT (product_code) DO NOTHING RETURNING id INTO v_pid;
  IF v_pid IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_pid, 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1000&q=80', 'Peacock Teal Kanchipuram Wedding Silk Saree', true, 0);
  END IF;

  -- 10
  INSERT INTO public.products (product_code, name, slug, description, price, compare_at_price, colour, fabric_type, category_id, collection_name, stock_quantity, is_available, is_featured, is_bestseller, is_new_arrival)
  VALUES ('SV-NEW-901', 'Plum Purple Gadwal Zari Silk Saree', 'plum-purple-gadwal-zari-silk', 'Freshly loomed Gadwal silk body with kuttu temple border in antique gold zari, celebrating timeless Deccan craftsmanship.', 13900, 15500, 'Purple', 'Gadwal Pure Silk', v_new, 'Deccan Looms', 7, true, false, false, true)
  ON CONFLICT (product_code) DO NOTHING RETURNING id INTO v_pid;
  IF v_pid IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_pid, 'https://images.unsplash.com/photo-1610030469668-8e9f641aaf27?auto=format&fit=crop&w=1000&q=80', 'Plum Purple Gadwal Zari Silk Saree', true, 0);
  END IF;
END $$;
