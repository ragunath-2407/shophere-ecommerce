import React, { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { authFetch } from '../../lib/firebase';
import { formatINR } from '../../utils/commerce';
import type { Product } from '../../types/store';
import { ProductVisual } from '../../components/ProductVisual';

interface ProductFormState {
  id?: number;
  name: string;
  brand: string;
  categoryId: number;
  price: string;
  discountPercent: string;
  stock: string;
  description: string;
  imageUrl: string;
  isTrending: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isDeal: boolean;
}

export const AdminProductsPage: React.FC = () => {
  const { categories, products, refreshCatalog, showToast } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  const [form, setForm] = useState<ProductFormState>({
    name: '',
    brand: '',
    categoryId: categories[0]?.id ?? 1,
    price: '',
    discountPercent: '0',
    stock: '10',
    description: '',
    imageUrl: 'svg://keyboard',
    isTrending: false,
    isBestSeller: false,
    isNewArrival: true,
    isDeal: false,
  });

  const openCreate = () => {
    setForm({
      name: '',
      brand: '',
      categoryId: categories[0]?.id ?? 1,
      price: '',
      discountPercent: '0',
      stock: '10',
      description: '',
      imageUrl: 'svg://keyboard',
      isTrending: false,
      isBestSeller: false,
      isNewArrival: true,
      isDeal: false,
    });
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setForm({
      id: p.id,
      name: p.name,
      brand: p.brand,
      categoryId: p.categoryId,
      price: String(p.price),
      discountPercent: String(p.discountPercent),
      stock: String(p.stock),
      description: p.description,
      imageUrl: p.imageUrl,
      isTrending: p.isTrending,
      isBestSeller: p.isBestSeller,
      isNewArrival: p.isNewArrival,
      isDeal: p.isDeal,
    });
    setModalOpen(true);
  };

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 500 * 1024) {
      showToast('Please choose an image under 500 KB or provide an HTTPS URL.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, imageUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        brand: form.brand,
        categoryId: Number(form.categoryId),
        price: Number(form.price),
        discountPercent: Number(form.discountPercent),
        stock: Number(form.stock),
        description: form.description,
        imageUrl: form.imageUrl,
        isTrending: form.isTrending,
        isBestSeller: form.isBestSeller,
        isNewArrival: form.isNewArrival,
        isDeal: form.isDeal,
      };
      const res = form.id
        ? await authFetch(`/api/admin/products/${form.id}`, {
            method: 'PUT',
            body: JSON.stringify(payload),
          })
        : await authFetch('/api/admin/products', {
            method: 'POST',
            body: JSON.stringify(payload),
          });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save product.');
      await refreshCatalog();
      setModalOpen(false);
      showToast(form.id ? 'Product updated.' : 'Product added to catalog.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (p: Product) => {
    try {
      const res = await authFetch(`/api/admin/products/${p.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Cannot delete product.');
      await refreshCatalog();
      showToast(`Deleted "${p.name}".`, 'info');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    try {
      const res = await authFetch('/api/admin/categories', {
        method: 'POST',
        body: JSON.stringify({ name: catName, description: catDesc }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to create category.');
      setCatName('');
      setCatDesc('');
      await refreshCatalog();
      showToast(`Category "${data.category.name}" created.`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Category error', 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101C35] dark:text-white">
            Products &amp; Categories
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {products.length} products across {categories.length} departments
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 h-10 rounded-lg bg-[#2563EB] hover:bg-[#1d4ed8] text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </button>
      </div>

      {/* Quick Category Creator */}
      <form
        onSubmit={handleAddCategory}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] p-5 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end"
      >
        <div className="flex-1">
          <label htmlFor="cat-name" className="block text-xs font-semibold text-slate-500 mb-1">
            New Category Name
          </label>
          <input
            id="cat-name"
            type="text"
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            placeholder="e.g., Smart Lighting"
            className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
          />
        </div>
        <div className="flex-1">
          <label htmlFor="cat-desc" className="block text-xs font-semibold text-slate-500 mb-1">
            Short Description
          </label>
          <input
            id="cat-desc"
            type="text"
            value={catDesc}
            onChange={(e) => setCatDesc(e.target.value)}
            placeholder="Ambient architectural fixtures"
            className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
          />
        </div>
        <button
          type="submit"
          className="h-10 px-5 rounded-lg bg-[#101C35] dark:bg-slate-800 text-white text-xs font-semibold whitespace-nowrap shrink-0"
        >
          Add Category
        </button>
      </form>

      {/* Product Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-900 text-xs uppercase text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3 font-semibold">Product</th>
                <th className="px-5 py-3 font-semibold">Category</th>
                <th className="px-5 py-3 font-semibold text-right">Price</th>
                <th className="px-5 py-3 font-semibold text-right">Stock</th>
                <th className="px-5 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/50">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-10 rounded-md overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0">
                        <ProductVisual imageUrl={p.imageUrl} alt={p.name} categorySlug={p.categorySlug} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-[#101C35] dark:text-white truncate max-w-xs">
                          {p.name}
                        </p>
                        <p className="text-xs text-slate-400">{p.brand}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                    {p.categoryName}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono font-semibold tabular-nums">
                    {formatINR(p.price)}
                    {p.discountPercent > 0 && (
                      <span className="block text-[11px] text-emerald-600">
                        -{p.discountPercent}%
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono tabular-nums">{p.stock}</td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        aria-label={`Edit ${p.name}`}
                        className="p-2 rounded-lg text-slate-500 hover:text-[#2563EB] hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p)}
                        aria-label={`Delete ${p.name}`}
                        className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={form.id ? 'Edit Product' : 'Add Product'}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#101C35] border border-slate-200 dark:border-slate-700 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#101C35] dark:text-white">
                {form.id ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">Product Name</label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Brand</label>
                  <input
                    required
                    type="text"
                    value={form.brand}
                    onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Category</label>
                  <select
                    value={form.categoryId}
                    onChange={(e) => setForm((f) => ({ ...f, categoryId: Number(e.target.value) }))}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Price (₹)</label>
                  <input
                    required
                    type="number"
                    min={1}
                    value={form.price}
                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Discount (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={90}
                    value={form.discountPercent}
                    onChange={(e) => setForm((f) => ({ ...f, discountPercent: e.target.value }))}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Stock</label>
                  <input
                    required
                    type="number"
                    min={0}
                    value={form.stock}
                    onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Upload Image (or URL below)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFile}
                    className="w-full text-xs pt-1.5"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">Image URL or Studio Preset</label>
                  <input
                    type="text"
                    value={form.imageUrl}
                    onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-mono"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">Description</label>
                  <textarea
                    required
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                  />
                </div>
                <div className="sm:col-span-2 flex flex-wrap gap-4 text-xs font-medium">
                  {(
                    [
                      ['isTrending', 'Trending'],
                      ['isBestSeller', 'Best Seller'],
                      ['isNewArrival', 'New Arrival'],
                      ['isDeal', 'Active Deal'],
                    ] as const
                  ).map(([key, label]) => (
                    <label key={key} className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form[key]}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, [key]: e.target.checked }))
                        }
                        className="accent-[#2563EB]"
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 h-10 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 h-10 rounded-lg bg-[#2563EB] hover:bg-[#1d4ed8] text-white text-sm font-semibold"
                >
                  {saving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
