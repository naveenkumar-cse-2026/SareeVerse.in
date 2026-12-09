import React, { useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { supabase } from '../../lib/supabase';

export function AdminSettingsPage() {
  const { settings, refreshSettings } = useStore();
  const { showToast } = useCart();

  const [form, setForm] = useState({
    store_name: 'SareeVerse',
    tagline: 'Every Saree, A New Story.',
    business_whatsapp_number: '',
    store_contact_number: '',
    store_email: '',
    store_address: '',
    courier_charges: '150',
    free_shipping_threshold: '7500',
    website_announcement: '',
    instagram_url: '',
    facebook_url: '',
    youtube_url: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!settings) return;
    setForm({
      store_name: settings.store_name ?? 'SareeVerse',
      tagline: settings.tagline ?? 'Every Saree, A New Story.',
      business_whatsapp_number: settings.business_whatsapp_number ?? '',
      store_contact_number: settings.store_contact_number ?? '',
      store_email: settings.store_email ?? '',
      store_address: settings.store_address ?? '',
      courier_charges: String(settings.courier_charges ?? 0),
      free_shipping_threshold:
        settings.free_shipping_threshold !== null ? String(settings.free_shipping_threshold) : '',
      website_announcement: settings.website_announcement ?? '',
      instagram_url: settings.instagram_url ?? '',
      facebook_url: settings.facebook_url ?? '',
      youtube_url: settings.youtube_url ?? '',
    });
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { error } = await supabase.from('store_settings').upsert({
        id: 1,
        store_name: form.store_name.trim(),
        tagline: form.tagline.trim(),
        business_whatsapp_number: form.business_whatsapp_number.trim(),
        store_contact_number: form.store_contact_number.trim(),
        store_email: form.store_email.trim(),
        store_address: form.store_address.trim(),
        courier_charges: Number(form.courier_charges || 0),
        free_shipping_threshold: form.free_shipping_threshold
          ? Number(form.free_shipping_threshold)
          : null,
        website_announcement: form.website_announcement.trim(),
        instagram_url: form.instagram_url.trim(),
        facebook_url: form.facebook_url.trim(),
        youtube_url: form.youtube_url.trim(),
      });

      if (error) throw error;
      await refreshSettings();
      showToast('Store settings saved successfully!', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save settings.';
      showToast(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#5B0E1D]">Website Settings</h1>
        <p className="mt-1 text-sm text-[#6E5358]">
          Configure your Business WhatsApp number, courier charges, announcements, and store info.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-3xl border border-[#E7DCC9] bg-[#FDFBF7] p-6 shadow-xs sm:p-8"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-bold uppercase text-[#5B0E1D]">Store Name</label>
            <input
              type="text"
              required
              value={form.store_name}
              onChange={(e) => setForm({ ...form, store_name: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E7DCC9] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-[#5B0E1D]">Tagline</label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E7DCC9] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-xs font-bold uppercase text-[#5B0E1D]">
              Business WhatsApp Number (Include country code, e.g. 919876543210)
            </label>
            <input
              type="text"
              value={form.business_whatsapp_number}
              onChange={(e) => setForm({ ...form, business_whatsapp_number: e.target.value })}
              placeholder="e.g. 919876543210"
              className="mt-1 w-full rounded-xl border border-[#C89B3C] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-[#5B0E1D]">
              Store Contact Number
            </label>
            <input
              type="text"
              value={form.store_contact_number}
              onChange={(e) => setForm({ ...form, store_contact_number: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E7DCC9] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-[#5B0E1D]">Store Email</label>
            <input
              type="email"
              value={form.store_email}
              onChange={(e) => setForm({ ...form, store_email: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E7DCC9] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-[#5B0E1D]">
              Reference Courier Charge (₹, Admin-variable per order)
            </label>
            <input
              type="number"
              min={0}
              required
              value={form.courier_charges}
              onChange={(e) => setForm({ ...form, courier_charges: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E7DCC9] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-[#5B0E1D]">
              Free Shipping Above (₹, optional)
            </label>
            <input
              type="number"
              min={0}
              value={form.free_shipping_threshold}
              onChange={(e) => setForm({ ...form, free_shipping_threshold: e.target.value })}
              placeholder="Leave blank to always charge courier"
              className="mt-1 w-full rounded-xl border border-[#E7DCC9] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-xs font-bold uppercase text-[#5B0E1D]">
              Website Announcement Banner
            </label>
            <input
              type="text"
              value={form.website_announcement}
              onChange={(e) => setForm({ ...form, website_announcement: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E7DCC9] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-xs font-bold uppercase text-[#5B0E1D]">Store Address</label>
            <textarea
              rows={2}
              value={form.store_address}
              onChange={(e) => setForm({ ...form, store_address: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E7DCC9] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-[#5B0E1D]">Instagram URL</label>
            <input
              type="url"
              value={form.instagram_url}
              onChange={(e) => setForm({ ...form, instagram_url: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E7DCC9] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-[#5B0E1D]">Facebook URL</label>
            <input
              type="url"
              value={form.facebook_url}
              onChange={(e) => setForm({ ...form, facebook_url: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E7DCC9] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-xs font-bold uppercase text-[#5B0E1D]">YouTube URL</label>
            <input
              type="url"
              value={form.youtube_url}
              onChange={(e) => setForm({ ...form, youtube_url: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E7DCC9] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#5B0E1D] px-6 py-3 text-sm font-bold text-[#FAF6EE] shadow-md hover:bg-[#7A1428] disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4 text-[#E6C26E]" />}
          Save Settings
        </button>
      </form>
    </div>
  );
}
