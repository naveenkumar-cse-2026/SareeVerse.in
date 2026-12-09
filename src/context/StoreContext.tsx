import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Category, Product, StoreSettings } from '../types/database';

interface StoreContextValue {
  products: Product[];
  categories: Category[];
  settings: StoreSettings | null;
  loading: boolean;
  error: string | null;
  refreshCatalog: () => Promise<void>;
  refreshSettings: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const DEFAULT_SETTINGS: StoreSettings = {
  id: 1,
  store_name: 'SareeVerse',
  tagline: 'Every Saree, A New Story.',
  business_whatsapp_number: '919543249696',
  store_contact_number: '919543249696',
  store_email: 'care@sareeverse.in',
  store_address: '14 Silk Bazaar, T. Nagar, Chennai, Tamil Nadu 600017',
  courier_charges: 150,
  free_shipping_threshold: 7500,
  website_announcement:
    'Complimentary Insured Pan-India Delivery on Orders Above ₹7,500 • Handloom Certified',
  instagram_url: '',
  facebook_url: '',
  youtube_url: '',
  updated_at: new Date().toISOString(),
};

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<StoreSettings | null>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshSettings = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    const { data, error: settingsErr } = await supabase
      .from('store_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle();

    if (!settingsErr && data) {
      setSettings({
        ...data,
        courier_charges: Number(data.courier_charges ?? 0),
        free_shipping_threshold:
          data.free_shipping_threshold !== null ? Number(data.free_shipping_threshold) : null,
      });
    }
  }, []);

  const refreshCatalog = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      setError(
        'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to your .env file and run supabase/schema.sql.'
      );
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const [catRes, prodRes] = await Promise.all([
        supabase
          .from('categories')
          .select('*')
          .eq('is_active', true)
          .order('display_order', { ascending: true }),
        supabase
          .from('products')
          .select(
            `
            *,
            category:categories(*),
            images:product_images(*)
          `
          )
          .order('created_at', { ascending: false }),
      ]);

      if (catRes.error) throw catRes.error;
      if (prodRes.error) throw prodRes.error;

      setCategories(catRes.data ?? []);
      const normalizedProducts: Product[] = (prodRes.data ?? []).map((p) => ({
        ...p,
        price: Number(p.price),
        compare_at_price: p.compare_at_price !== null ? Number(p.compare_at_price) : null,
        images: (p.images ?? []).sort((a: { display_order: number }, b: { display_order: number }) => a.display_order - b.display_order),
      }));
      setProducts(normalizedProducts);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to load store catalog.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
    void refreshSettings();
  }, [refreshCatalog, refreshSettings]);

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        settings,
        loading,
        error,
        refreshCatalog,
        refreshSettings,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
