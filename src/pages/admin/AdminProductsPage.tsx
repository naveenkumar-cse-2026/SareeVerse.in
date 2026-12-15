import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  ExternalLink,
  ImagePlus,
  Loader2,
  MessageCircle,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import {
  buildProductShareWhatsAppUrl,
  formatINR,
  getPrimaryImage,
  getProductPath,
  getProductShareUrl,
  slugify,
} from '../../lib/format';
import { supabase } from '../../lib/supabase';
import type { Product } from '../../types/database';

interface EditableImage {
  id?: string;
  image_url: string;
  storage_path: string | null;
  is_primary: boolean;
}

const EMPTY_FORM = {
  product_code: '',
  name: '',
  description: '',
  price: '',
  compare_at_price: '',
  colour: '',
  fabric_type: '',
  category_id: '',
  collection_name: '',
  stock_quantity: '1',
  is_available: true,
  is_featured: false,
  is_bestseller: false,
  is_new_arrival: true,
};

export function AdminProductsPage() {
  const { products, categories, refreshCatalog } = useStore();
  const { showToast } = useCart();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [images, setImages] = useState<EditableImage[]>([]);
  const [manualUrl, setManualUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyLink = async (p: Product) => {
    try {
      await navigator.clipboard.writeText(getProductShareUrl(p));
      setCopiedId(p.id);
      showToast('Product link copied to clipboard!', 'success');
      window.setTimeout(() => setCopiedId((prev) => (prev === p.id ? null : prev)), 2000);
    } catch {
      showToast('Could not copy link. Use Preview to copy from address bar.', 'error');
    }
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setForm({
      ...EMPTY_FORM,
      product_code: `SV-${Math.floor(1000 + Math.random() * 9000)}`,
      category_id: categories[0]?.id ?? '',
    });
    setImages([]);
    setManualUrl('');
    setModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setForm({
      product_code: p.product_code,
      name: p.name,
      description: p.description,
      price: String(p.price),
      compare_at_price: p.compare_at_price ? String(p.compare_at_price) : '',
      colour: p.colour,
      fabric_type: p.fabric_type,
      category_id: p.category_id ?? '',
      collection_name: p.collection_name ?? '',
      stock_quantity: String(p.stock_quantity),
      is_available: p.is_available,
      is_featured: p.is_featured,
      is_bestseller: p.is_bestseller,
      is_new_arrival: p.is_new_arrival,
    });
    setImages(
      (p.images ?? []).map((img) => ({
        id: img.id,
        image_url: img.image_url,
        storage_path: img.storage_path,
        is_primary: img.is_primary,
      }))
    );
    setManualUrl('');
    setModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    setUploading(true);
    try {
      const uploaded: EditableImage[] = [];
      for (const file of files) {
        const ext = file.name.split('.').pop() || 'jpg';
        const filePath = `sarees/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from('product-images')
          .upload(filePath, file, { upsert: true });

        if (uploadErr) throw uploadErr;

        const { data: pub } = supabase.storage.from('product-images').getPublicUrl(filePath);
        uploaded.push({
          image_url: pub.publicUrl,
          storage_path: filePath,
          is_primary: images.length === 0 && uploaded.length === 0,
        });
      }
      setImages((prev) => [...prev, ...uploaded]);
      showToast(`Uploaded ${uploaded.length} image(s).`, 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Image upload failed.';
      showToast(msg, 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const addManualImageUrl = () => {
    const trimmed = manualUrl.trim();
    if (!trimmed) return;
    setImages((prev) => [
      ...prev,
      { image_url: trimmed, storage_path: null, is_primary: prev.length === 0 },
    ]);
    setManualUrl('');
  };

  const setPrimaryImage = (idx: number) => {
    setImages((prev) => prev.map((img, i) => ({ ...img, is_primary: i === idx })));
  };

  const removeImage = (idx: number) => {
    setImages((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      if (next.length > 0 && !next.some((i) => i.is_primary)) {
        next[0].is_primary = true;
      }
      return next;
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.price || !form.colour.trim() || !form.fabric_type.trim()) {
      showToast('Please fill in Name, Price, Colour, and Fabric Type.', 'error');
      return;
    }

    setSaving(true);
    try {
      const stock = Math.max(0, parseInt(form.stock_quantity || '0', 10));
      const payload = {
        product_code: form.product_code.trim(),
        name: form.name.trim(),
        slug: editingProduct
          ? editingProduct.slug
          : `${slugify(form.name)}-${Math.random().toString(36).slice(2, 6)}`,
        description: form.description.trim(),
        price: Number(form.price),
        compare_at_price: form.compare_at_price ? Number(form.compare_at_price) : null,
        colour: form.colour.trim(),
        fabric_type: form.fabric_type.trim(),
        category_id: form.category_id || null,
        collection_name: form.collection_name.trim() || null,
        stock_quantity: stock,
        is_available: stock > 0 ? form.is_available : false,
        is_featured: form.is_featured,
        is_bestseller: form.is_bestseller,
        is_new_arrival: form.is_new_arrival,
      };

      let productId = editingProduct?.id;
      if (editingProduct) {
        const { error } = await supabase
          .from('products')
          .update(payload)
          .eq('id', editingProduct.id);
        if (error) throw error;

        // Replace product_images cleanly
        await supabase.from('product_images').delete().eq('product_id', editingProduct.id);
      } else {
        const { data, error } = await supabase
          .from('products')
          .insert(payload)
          .select('id')
          .single();
        if (error) throw error;
        productId = data.id;
      }

      if (productId && images.length > 0) {
        const imageRows = images.map((img, idx) => ({
          product_id: productId,
          image_url: img.image_url,
          storage_path: img.storage_path,
          alt_text: form.name.trim(),
          is_primary: img.is_primary,
          display_order: idx,
        }));
        const { error: imgErr } = await supabase.from('product_images').insert(imageRows);
        if (imgErr) throw imgErr;
      }

      await refreshCatalog();
      setModalOpen(false);
      showToast(
        editingProduct ? 'Saree updated on storefront!' : 'New saree published to storefront!',
        'success'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save saree.';
      showToast(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: Product) => {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    const { error } = await supabase.from('products').delete().eq('id', p.id);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    await refreshCatalog();
    showToast('Saree deleted.', 'success');
  };

  const toggleAvailability = async (p: Product) => {
    const nextAvail = !p.is_available;
    const { error } = await supabase
      .from('products')
      .update({
        is_available: nextAvail,
        stock_quantity: nextAvail && p.stock_quantity === 0 ? 1 : p.stock_quantity,
      })
      .eq('id', p.id);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    await refreshCatalog();
    showToast(`Marked as ${nextAvail ? 'Available' : 'Out of Stock'}.`, 'success');
  };

  const filtered = products.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.product_code.toLowerCase().includes(q) ||
      p.colour.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#5B0E1D]">Product Management</h1>
          <p className="mt-1 text-sm text-[#6E5358]">
            Add, edit, upload images, and manage live stock availability.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-[#5B0E1D] px-5 py-3 text-sm font-bold text-[#FAF6EE] shadow-sm hover:bg-[#7A1428]"
        >
          <Plus className="h-4 w-4 text-[#E6C26E]" /> Add New Saree
        </button>
      </div>

      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Filter sarees by name, ID, or colour..."
        className="w-full max-w-md rounded-xl border border-[#E7DCC9] bg-white px-4 py-2.5 text-sm focus:border-[#5B0E1D] focus:outline-none"
      />

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#E7DCC9] bg-[#FDFBF7] shadow-xs">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#E7DCC9] bg-[#F3ECE0]/60 text-xs uppercase tracking-wider text-[#6E5358]">
              <th className="p-4">Saree</th>
              <th className="p-4">Category</th>
              <th className="p-4">Price</th>
              <th className="p-4">Stock</th>
              <th className="p-4">Status</th>
              <th className="p-4">Share Link</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3ECE0]">
            {filtered.map((p) => {
              const avail = p.is_available && p.stock_quantity > 0;
              return (
                <tr key={p.id} className="hover:bg-[#FAF6EE]/70">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={getPrimaryImage(p)}
                        alt={p.name}
                        className="h-14 w-12 shrink-0 rounded-lg object-cover"
                      />
                      <div>
                        <p className="font-semibold text-[#2A181B]">{p.name}</p>
                        <p className="text-xs text-[#7D5E63]">
                          {p.product_code} • {p.colour} • {p.fabric_type}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-xs text-[#4A2E33]">{p.category?.name || '—'}</td>
                  <td className="p-4 font-bold text-[#5B0E1D]">{formatINR(p.price)}</td>
                  <td className="p-4">{p.stock_quantity}</td>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() => toggleAvailability(p)}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                        avail
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      {avail ? 'Available' : 'Out of Stock'}
                    </button>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCopyLink(p)}
                        title="Copy Product Link"
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E7DCC9] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#5B0E1D] hover:border-[#C89B3C]"
                      >
                        {copiedId === p.id ? (
                          <Check className="h-3.5 w-3.5 text-emerald-700" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        {copiedId === p.id ? 'Copied' : 'Copy'}
                      </button>
                      <a
                        href={buildProductShareWhatsAppUrl(p)}
                        target="_blank"
                        rel="noreferrer"
                        title="Share on WhatsApp"
                        className="rounded-lg border border-[#E7DCC9] bg-white p-1.5 text-[#1B7A43] hover:bg-emerald-50"
                      >
                        <MessageCircle className="h-4 w-4" />
                      </a>
                      <a
                        href={getProductPath(p)}
                        target="_blank"
                        rel="noreferrer"
                        title="Preview Product Page"
                        className="rounded-lg border border-[#E7DCC9] bg-white p-1.5 text-[#5B0E1D] hover:border-[#C89B3C]"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </div>
                  </td>
                  <td className="p-4 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(p)}
                        className="rounded-lg border border-[#E7DCC9] bg-white p-2 text-[#5B0E1D] hover:border-[#C89B3C]"
                        aria-label="Edit saree"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p)}
                        className="rounded-lg border border-[#E7DCC9] bg-white p-2 text-red-700 hover:bg-red-50"
                        aria-label="Delete saree"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#C89B3C]/60 bg-[#FAF6EE] p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between border-b border-[#E7DCC9] pb-4">
              <h2 className="font-display text-2xl font-bold text-[#5B0E1D]">
                {editingProduct ? 'Edit Saree' : 'Add New Saree'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-2 text-[#5B0E1D] hover:bg-[#F3ECE0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-6 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold uppercase text-[#5B0E1D]">Saree Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#E7DCC9] bg-white px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-[#5B0E1D]">Product ID *</label>
                  <input
                    type="text"
                    required
                    value={form.product_code}
                    onChange={(e) => setForm({ ...form, product_code: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#E7DCC9] bg-white px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-[#5B0E1D]">Category</label>
                  <select
                    value={form.category_id}
                    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#E7DCC9] bg-white px-3.5 py-2 text-sm"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-[#5B0E1D]">Price (₹) *</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#E7DCC9] bg-white px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-[#5B0E1D]">
                    Compare At Price (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.compare_at_price}
                    onChange={(e) => setForm({ ...form, compare_at_price: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#E7DCC9] bg-white px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-[#5B0E1D]">Colour *</label>
                  <input
                    type="text"
                    required
                    value={form.colour}
                    onChange={(e) => setForm({ ...form, colour: e.target.value })}
                    placeholder="e.g. Maroon, Red, Ivory"
                    className="mt-1 w-full rounded-xl border border-[#E7DCC9] bg-white px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-[#5B0E1D]">Fabric Type *</label>
                  <input
                    type="text"
                    required
                    value={form.fabric_type}
                    onChange={(e) => setForm({ ...form, fabric_type: e.target.value })}
                    placeholder="e.g. Pure Kanchipuram Silk"
                    className="mt-1 w-full rounded-xl border border-[#E7DCC9] bg-white px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-[#5B0E1D]">
                    Collection Name
                  </label>
                  <input
                    type="text"
                    value={form.collection_name}
                    onChange={(e) => setForm({ ...form, collection_name: e.target.value })}
                    placeholder="e.g. Muhurtham Vault"
                    className="mt-1 w-full rounded-xl border border-[#E7DCC9] bg-white px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-[#5B0E1D]">
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.stock_quantity}
                    onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#E7DCC9] bg-white px-3.5 py-2 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-bold uppercase text-[#5B0E1D]">Description</label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#E7DCC9] bg-white px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              {/* Flags */}
              <div className="flex flex-wrap gap-5 rounded-2xl border border-[#E7DCC9] bg-white p-4 text-sm">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.is_available}
                    onChange={(e) => setForm({ ...form, is_available: e.target.checked })}
                  />
                  Available for Purchase
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.is_new_arrival}
                    onChange={(e) => setForm({ ...form, is_new_arrival: e.target.checked })}
                  />
                  New Arrival
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.is_bestseller}
                    onChange={(e) => setForm({ ...form, is_bestseller: e.target.checked })}
                  />
                  Best Seller
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                  />
                  Featured
                </label>
              </div>

              {/* Image Upload Section */}
              <div className="space-y-3 rounded-2xl border border-[#E7DCC9] bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase text-[#5B0E1D]">
                    Product Images (Upload Multiple)
                  </span>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#5B0E1D] px-4 py-1.5 text-xs font-semibold text-[#FAF6EE] hover:bg-[#7A1428]">
                    {uploading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <ImagePlus className="h-3.5 w-3.5 text-[#E6C26E]" />
                    )}
                    Upload Files
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    type="url"
                    value={manualUrl}
                    onChange={(e) => setManualUrl(e.target.value)}
                    placeholder="Or paste an image URL..."
                    className="flex-1 rounded-xl border border-[#E7DCC9] px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={addManualImageUrl}
                    className="rounded-xl border border-[#C89B3C] px-3 py-1.5 text-xs font-semibold text-[#5B0E1D]"
                  >
                    Add URL
                  </button>
                </div>

                {images.length > 0 && (
                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                    {images.map((img, idx) => (
                      <div
                        key={`${img.image_url}-${idx}`}
                        className={`relative overflow-hidden rounded-xl border-2 ${
                          img.is_primary ? 'border-[#5B0E1D]' : 'border-[#E7DCC9]'
                        }`}
                      >
                        <img src={img.image_url} alt="" className="h-24 w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setPrimaryImage(idx)}
                          title="Set as primary"
                          className={`absolute bottom-1 left-1 rounded-full p-1 ${
                            img.is_primary
                              ? 'bg-[#C89B3C] text-[#380711]'
                              : 'bg-black/60 text-white'
                          }`}
                        >
                          <Star className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeImage(idx)}
                          title="Remove"
                          className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[#E7DCC9] bg-white px-5 py-2.5 text-sm font-semibold text-[#5B0E1D]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#5B0E1D] px-6 py-2.5 text-sm font-bold text-[#FAF6EE] hover:bg-[#7A1428] disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editingProduct ? 'Save Changes' : 'Publish Saree'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
