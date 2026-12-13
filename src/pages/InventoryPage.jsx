import React, { useState, useMemo } from 'react';
import { Search, Plus, Minus, AlertTriangle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES } from '../data/seedData';
import { formatPKR } from '../utils/format';
import ProductSwatch from '../components/ProductSwatch';

export default function InventoryPage() {
  const { products, adjustStock, isAdmin } = useStore();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL'); // ALL | ALERT

  const summary = useMemo(() => {
    const totalUnits = products.reduce((s, p) => s + p.stock, 0);
    const lowStock = products.filter((p) => p.stock > 0 && p.stock <= p.lowStockThreshold).length;
    const outOfStock = products.filter((p) => p.stock <= 0).length;
    const costValuation = products.reduce((s, p) => s + p.stock * p.costPrice, 0);
    return { totalUnits, lowStock, outOfStock, costValuation };
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = category === 'ALL' || p.category === category;
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.barcode.includes(q);
      const matchAlert =
        statusFilter === 'ALL' || p.stock <= p.lowStockThreshold;
      return matchCat && matchQ && matchAlert;
    });
  }, [products, category, search, statusFilter]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="px-6 py-4 border-b border-[#191919] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-baseline gap-4">
          <span className="font-mono-num text-xs font-bold text-[#FF5A1F]">03</span>
          <h1 className="font-display text-sm font-bold tracking-[0.12em] uppercase">
            WAREHOUSE LEDGER / INVENTORY
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-6 font-mono-num text-xs">
          <div>
            <span className="text-[#96958E] mr-2">TOTAL UNITS</span>
            <span className="font-bold">{summary.totalUnits}</span>
          </div>
          <div>
            <span className="text-[#96958E] mr-2">COST VALUATION</span>
            <span className="font-bold">{formatPKR(summary.costValuation)}</span>
          </div>
          {(summary.lowStock > 0 || summary.outOfStock > 0) && (
            <div className="flex items-center gap-1.5 text-[#FF5A1F] font-bold">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>
                {summary.lowStock} LOW · {summary.outOfStock} OUT
              </span>
            </div>
          )}
        </div>
      </header>

      {/* Filter Toolbar */}
      <div className="px-6 py-3.5 border-b border-[#191919] bg-[#EAE7DE] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#96958E] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter SKU, name, barcode..."
              className="bg-white border border-[#191919] pl-8 pr-3 py-1.5 font-mono-num text-xs w-64 focus:outline-none focus:border-[#FF5A1F]"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="bg-white border border-[#191919] px-3 py-1.5 font-mono-num text-xs focus:outline-none cursor-pointer"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                CATEGORY: {c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setStatusFilter('ALL')}
            className={`px-3 py-1.5 border font-mono-num text-[11px] font-semibold cursor-pointer ${
              statusFilter === 'ALL'
                ? 'bg-[#191919] text-white border-[#191919]'
                : 'bg-white text-[#191919] border-[#191919]/40'
            }`}
          >
            ALL SKUS ({products.length})
          </button>
          <button
            onClick={() => setStatusFilter('ALERT')}
            className={`px-3 py-1.5 border font-mono-num text-[11px] font-semibold cursor-pointer ${
              statusFilter === 'ALERT'
                ? 'bg-[#FF5A1F] text-white border-[#FF5A1F]'
                : 'bg-white text-[#FF5A1F] border-[#FF5A1F]'
            }`}
          >
            LOW / OUT ({summary.lowStock + summary.outOfStock})
          </button>
        </div>
      </div>

      {/* Dense Warehouse Table */}
      <div className="p-6 flex-1">
        <div className="border border-[#191919] bg-white overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#191919] bg-[#EAE7DE] font-mono-num text-[10px] tracking-wider uppercase">
                <th className="py-2.5 px-4">PRODUCT</th>
                <th className="py-2.5 px-4">SKU</th>
                <th className="py-2.5 px-4">CATEGORY</th>
                <th className="py-2.5 px-4 text-right">CURRENT STOCK</th>
                <th className="py-2.5 px-4 text-right">COST</th>
                <th className="py-2.5 px-4 text-right">SELLING PRICE</th>
                <th className="py-2.5 px-4 text-center">STOCK STATUS</th>
                {isAdmin && <th className="py-2.5 px-4 text-right">ADJUST</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#191919]/15 text-xs">
              {filtered.map((p) => {
                const isOut = p.stock <= 0;
                const isLow = p.stock > 0 && p.stock <= p.lowStockThreshold;
                return (
                  <tr key={p.id} className="hover:bg-[#F2F0E9]/70 transition-colors">
                    <td className="py-2.5 px-4">
                      <div className="flex items-center gap-3">
                        <ProductSwatch product={p} size="sm" />
                        <div>
                          <div className="font-semibold">{p.name}</div>
                          <div className="font-mono-num text-[10px] text-[#96958E]">
                            BARCODE: {p.barcode}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 px-4 font-mono-num font-medium">{p.sku}</td>
                    <td className="py-2.5 px-4 font-mono-num text-[11px] text-[#96958E]">
                      {p.category}
                    </td>
                    <td className="py-2.5 px-4 font-mono-num font-bold text-right">
                      <span className={isOut || isLow ? 'text-[#FF5A1F]' : ''}>
                        {p.stock}
                      </span>{' '}
                      <span className="text-[10px] text-[#96958E] font-normal">{p.unit}</span>
                    </td>
                    <td className="py-2.5 px-4 font-mono-num text-right text-[#96958E]">
                      {formatPKR(p.costPrice)}
                    </td>
                    <td className="py-2.5 px-4 font-mono-num font-bold text-right">
                      {formatPKR(p.sellingPrice)}
                    </td>
                    <td className="py-2.5 px-4 text-center">
                      {isOut ? (
                        <span className="font-mono-num text-[10px] px-2 py-0.5 bg-[#FF5A1F] text-white font-bold">
                          OUT OF STOCK
                        </span>
                      ) : isLow ? (
                        <span className="font-mono-num text-[10px] px-2 py-0.5 border border-[#FF5A1F] text-[#FF5A1F] font-bold">
                          LOW STOCK
                        </span>
                      ) : (
                        <span className="font-mono-num text-[10px] px-2 py-0.5 bg-[#191919] text-[#F2F0E9] font-semibold">
                          IN STOCK
                        </span>
                      )}
                    </td>
                    {isAdmin && (
                      <td className="py-2.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => adjustStock(p.id, -1)}
                            className="w-6 h-6 border border-[#191919] bg-[#F2F0E9] hover:bg-[#191919] hover:text-white flex items-center justify-center cursor-pointer"
                            title="Decrease by 1"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => adjustStock(p.id, 1)}
                            className="w-6 h-6 border border-[#191919] bg-[#F2F0E9] hover:bg-[#191919] hover:text-white flex items-center justify-center cursor-pointer"
                            title="Increase by 1"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => adjustStock(p.id, 10)}
                            className={`px-2 h-6 font-mono-num text-[10px] font-bold border cursor-pointer ${
                              isOut || isLow
                                ? 'bg-[#FF5A1F] text-white border-[#FF5A1F]'
                                : 'bg-white text-[#191919] border-[#191919] hover:bg-[#191919] hover:text-white'
                            }`}
                            title="Restock +10"
                          >
                            +10
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
