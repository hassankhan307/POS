import React, { useState, useMemo } from 'react';
import { Plus, Search, Pencil, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES } from '../data/seedData';
import { formatPKR } from '../utils/format';
import ProductSwatch from '../components/ProductSwatch';

const EMPTY_FORM = {
  name: '',
  sku: '',
  barcode: '',
  category: 'APPAREL',
  costPrice: '',
  sellingPrice: '',
  stock: '',
  lowStockThreshold: '8',
  unit: 'PCS',
  swatch: '#191919',
};

const SWATCH_OPTIONS = ['#191919', '#FF5A1F', '#96958E', '#E5E2D8', '#4A3728', '#556B2F', '#B08D57'];

export default function ProductsPage() {
  const { products, addProduct, updateProduct, deleteProduct } = useStore();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = category === 'ALL' || p.category === category;
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.barcode.includes(q);
      return matchCat && matchQ;
    });
  }, [products, search, category]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      sku: `HSR-NEW-${String(products.length + 1).padStart(3, '0')}`,
      barcode: `8964001200${String(products.length + 17).padStart(3, '0')}`,
    });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      sku: p.sku,
      barcode: p.barcode,
      category: p.category,
      costPrice: String(p.costPrice),
      sellingPrice: String(p.sellingPrice),
      stock: String(p.stock),
      lowStockThreshold: String(p.lowStockThreshold),
      unit: p.unit || 'PCS',
      swatch: p.swatch || '#191919',
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim().toUpperCase(),
      barcode: form.barcode.trim(),
      category: form.category,
      costPrice: Number(form.costPrice) || 0,
      sellingPrice: Number(form.sellingPrice) || 0,
      stock: Math.max(0, Number(form.stock) || 0),
      lowStockThreshold: Math.max(0, Number(form.lowStockThreshold) || 5),
      unit: form.unit.trim().toUpperCase() || 'PCS',
      swatch: form.swatch,
    };

    if (editingId) {
      updateProduct(editingId, payload);
    } else {
      addProduct(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="px-6 py-4 border-b border-[#191919] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-baseline gap-4">
          <span className="font-mono-num text-xs font-bold text-[#FF5A1F]">05</span>
          <h1 className="font-display text-sm font-bold tracking-[0.12em] uppercase">
            PRODUCT CATALOGUE / SKU MANAGEMENT
          </h1>
        </div>

        <button
          onClick={openCreate}
          className="bg-[#FF5A1F] text-white px-4 py-2 font-mono-num text-xs font-bold tracking-wider uppercase hover:bg-[#e14b14] flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          NEW PRODUCT
        </button>
      </header>

      {/* Filters */}
      <div className="px-6 py-3.5 border-b border-[#191919] bg-[#EAE7DE] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#96958E] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, SKU, barcode..."
              className="bg-white border border-[#191919] pl-8 pr-3 py-1.5 font-mono-num text-xs w-64 focus:outline-none focus:border-[#FF5A1F]"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="bg-white border border-[#191919] px-3 py-1.5 font-mono-num text-xs cursor-pointer focus:outline-none"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                CATEGORY: {c}
              </option>
            ))}
          </select>
        </div>

        <div className="font-mono-num text-xs text-[#96958E]">
          SHOWING <span className="text-[#191919] font-bold">{filtered.length}</span> OF{' '}
          {products.length} PRODUCTS
        </div>
      </div>

      {/* Catalogue Table */}
      <div className="p-6 flex-1">
        <div className="border border-[#191919] bg-white overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#191919] bg-[#EAE7DE] font-mono-num text-[10px] tracking-wider uppercase">
                <th className="py-2.5 px-4">PRODUCT</th>
                <th className="py-2.5 px-4">SKU</th>
                <th className="py-2.5 px-4">BARCODE</th>
                <th className="py-2.5 px-4">CATEGORY</th>
                <th className="py-2.5 px-4 text-right">PURCHASE</th>
                <th className="py-2.5 px-4 text-right">SELLING</th>
                <th className="py-2.5 px-4 text-right">MARGIN</th>
                <th className="py-2.5 px-4 text-right">QTY</th>
                <th className="py-2.5 px-4 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#191919]/15 text-xs">
              {filtered.map((p) => {
                const margin =
                  p.sellingPrice > 0
                    ? Math.round(((p.sellingPrice - p.costPrice) / p.sellingPrice) * 100)
                    : 0;
                return (
                  <tr key={p.id} className="hover:bg-[#F2F0E9]/70">
                    <td className="py-2.5 px-4">
                      <div className="flex items-center gap-3">
                        <ProductSwatch product={p} size="sm" />
                        <span className="font-semibold">{p.name}</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-4 font-mono-num">{p.sku}</td>
                    <td className="py-2.5 px-4 font-mono-num text-[#96958E]">{p.barcode}</td>
                    <td className="py-2.5 px-4 font-mono-num text-[11px]">{p.category}</td>
                    <td className="py-2.5 px-4 font-mono-num text-right text-[#96958E]">
                      {formatPKR(p.costPrice)}
                    </td>
                    <td className="py-2.5 px-4 font-mono-num font-bold text-right">
                      {formatPKR(p.sellingPrice)}
                    </td>
                    <td className="py-2.5 px-4 font-mono-num text-right">{margin}%</td>
                    <td className="py-2.5 px-4 font-mono-num font-bold text-right">{p.stock}</td>
                    <td className="py-2.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => openEdit(p)}
                          className="p-1.5 border border-[#191919] bg-white hover:bg-[#191919] hover:text-white cursor-pointer"
                          title="Edit product"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete ${p.name} (${p.sku})?`)) {
                              deleteProduct(p.id);
                            }
                          }}
                          className="p-1.5 border border-[#191919] bg-white hover:bg-[#FF5A1F] hover:text-white hover:border-[#FF5A1F] cursor-pointer"
                          title="Delete product"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product CRUD Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#191919]/70 flex items-center justify-center p-4">
          <div className="bg-[#F2F0E9] border border-[#191919] w-full max-w-lg">
            <div className="px-5 py-3 bg-[#191919] text-[#F2F0E9] flex items-center justify-between">
              <span className="font-mono-num text-xs font-bold tracking-widest uppercase">
                {editingId ? 'EDIT PRODUCT SPECIFICATION' : 'CREATE NEW PRODUCT'}
              </span>
              <button
                onClick={() => setModalOpen(false)}
                className="text-[#96958E] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block font-mono-num text-[10px] uppercase text-[#96958E] mb-1">
                  PRODUCT NAME *
                </label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-white border border-[#191919] px-3 py-2 text-xs focus:outline-none focus:border-[#FF5A1F]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono-num text-[10px] uppercase text-[#96958E] mb-1">
                    SKU *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    className="w-full bg-white border border-[#191919] px-3 py-2 font-mono-num text-xs focus:outline-none focus:border-[#FF5A1F]"
                  />
                </div>
                <div>
                  <label className="block font-mono-num text-[10px] uppercase text-[#96958E] mb-1">
                    BARCODE *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.barcode}
                    onChange={(e) => setForm({ ...form, barcode: e.target.value })}
                    className="w-full bg-white border border-[#191919] px-3 py-2 font-mono-num text-xs focus:outline-none focus:border-[#FF5A1F]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono-num text-[10px] uppercase text-[#96958E] mb-1">
                    CATEGORY
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full bg-white border border-[#191919] px-3 py-2 font-mono-num text-xs focus:outline-none"
                  >
                    {CATEGORIES.filter((c) => c !== 'ALL').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-mono-num text-[10px] uppercase text-[#96958E] mb-1">
                    UNIT
                  </label>
                  <input
                    type="text"
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    className="w-full bg-white border border-[#191919] px-3 py-2 font-mono-num text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-mono-num text-[10px] uppercase text-[#96958E] mb-1">
                    COST (PKR) *
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={form.costPrice}
                    onChange={(e) => setForm({ ...form, costPrice: e.target.value })}
                    className="w-full bg-white border border-[#191919] px-3 py-2 font-mono-num text-xs focus:outline-none focus:border-[#FF5A1F]"
                  />
                </div>
                <div>
                  <label className="block font-mono-num text-[10px] uppercase text-[#96958E] mb-1">
                    SELLING (PKR) *
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={form.sellingPrice}
                    onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })}
                    className="w-full bg-white border border-[#191919] px-3 py-2 font-mono-num text-xs focus:outline-none focus:border-[#FF5A1F]"
                  />
                </div>
                <div>
                  <label className="block font-mono-num text-[10px] uppercase text-[#96958E] mb-1">
                    STOCK QTY *
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full bg-white border border-[#191919] px-3 py-2 font-mono-num text-xs focus:outline-none focus:border-[#FF5A1F]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono-num text-[10px] uppercase text-[#96958E] mb-1.5">
                  SWATCH CODE COLOR
                </label>
                <div className="flex items-center gap-2">
                  {SWATCH_OPTIONS.map((hex) => (
                    <button
                      type="button"
                      key={hex}
                      onClick={() => setForm({ ...form, swatch: hex })}
                      className={`w-7 h-7 border cursor-pointer ${
                        form.swatch === hex
                          ? 'border-[#FF5A1F] ring-2 ring-[#FF5A1F]'
                          : 'border-[#191919]'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#191919] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-[#191919] bg-white font-mono-num text-xs uppercase cursor-pointer"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#FF5A1F] text-white font-mono-num text-xs font-bold uppercase hover:bg-[#e14b14] cursor-pointer"
                >
                  {editingId ? 'SAVE CHANGES' : 'CREATE PRODUCT'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
