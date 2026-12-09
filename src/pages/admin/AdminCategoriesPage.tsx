import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { slugify } from '../../lib/format';
import { supabase } from '../../lib/supabase';
import type { Category } from '../../types/database';

export function AdminCategoriesPage() {
  const { refreshCatalog } = useStore();
  const { showToast } = useCart();
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const loadAll = async () => {
    const { data } = await supabase
      .from('categories')
      .select('*')
      .order('display_order', { ascending: true });
    setCategories((data as Category[]) ?? []);
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    const { error } = await supabase.from('categories').insert({
      name: name.trim(),
      slug: slugify(name),
      description: description.trim() || null,
      display_order: categories.length + 1,
      is_active: true,
    });
    setSaving(false);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    setName('');
    setDescription('');
    await Promise.all([loadAll(), refreshCatalog()]);
    showToast('Category added!', 'success');
  };

  const toggleActive = async (cat: Category) => {
    const { error } = await supabase
      .from('categories')
      .update({ is_active: !cat.is_active })
      .eq('id', cat.id);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    await Promise.all([loadAll(), refreshCatalog()]);
  };

  const handleDelete = async (cat: Category) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    const { error } = await supabase.from('categories').delete().eq('id', cat.id);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    await Promise.all([loadAll(), refreshCatalog()]);
    showToast('Category deleted.', 'success');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#5B0E1D]">Categories</h1>
        <p className="mt-1 text-sm text-[#6E5358]">
          Add new saree categories or toggle visibility on the storefront.
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="grid grid-cols-1 gap-4 rounded-2xl border border-[#E7DCC9] bg-[#FDFBF7] p-6 sm:grid-cols-3"
      >
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New Category Name (e.g. Organza Sarees)"
          className="rounded-xl border border-[#E7DCC9] bg-white px-4 py-2.5 text-sm"
        />
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short description (optional)"
          className="rounded-xl border border-[#E7DCC9] bg-white px-4 py-2.5 text-sm"
        />
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5B0E1D] px-5 py-2.5 text-sm font-bold text-[#FAF6EE] hover:bg-[#7A1428]"
        >
          <Plus className="h-4 w-4 text-[#E6C26E]" /> Add Category
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-[#E7DCC9] bg-[#FDFBF7]">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#E7DCC9] bg-[#F3ECE0]/60 text-xs uppercase text-[#6E5358]">
              <th className="p-4">Name</th>
              <th className="p-4">Slug</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3ECE0]">
            {categories.map((cat) => (
              <tr key={cat.id}>
                <td className="p-4 font-semibold text-[#2A181B]">{cat.name}</td>
                <td className="p-4 font-mono text-xs text-[#7D5E63]">{cat.slug}</td>
                <td className="p-4">
                  <button
                    type="button"
                    onClick={() => toggleActive(cat)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      cat.is_active
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    {cat.is_active ? 'Active' : 'Hidden'}
                  </button>
                </td>
                <td className="p-4 text-right">
                  <button
                    type="button"
                    onClick={() => handleDelete(cat)}
                    className="rounded-lg p-2 text-red-700 hover:bg-red-50"
                    aria-label="Delete category"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
