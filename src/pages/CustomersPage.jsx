import React, { useState, useMemo } from 'react';
import { Plus, Search, Pencil, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPKR, formatDateTime } from '../utils/format';

const EMPTY_CUSTOMER = {
  name: '',
  phone: '+92 ',
  email: '',
  city: 'Karachi',
  tier: 'STANDARD',
  notes: '',
};

export default function CustomersPage() {
  const { customers, transactions, addCustomer, updateCustomer, deleteCustomer, isAdmin } =
    useStore();
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(customers[0]?.id || null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_CUSTOMER);

  const enrichedCustomers = useMemo(() => {
    return customers.map((c) => {
      const custTxns = transactions.filter(
        (t) => t.customerId === c.id && t.status === 'COMPLETED'
      );
      const totalSpent = custTxns.reduce((s, t) => s + t.total, 0);
      return {
        ...c,
        orderCount: custTxns.length,
        totalSpent,
        history: transactions.filter((t) => t.customerId === c.id),
      };
    });
  }, [customers, transactions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedCustomers.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q)
    );
  }, [enrichedCustomers, search]);

  const selectedCustomer =
    enrichedCustomers.find((c) => c.id === selectedId) || filtered[0] || null;

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_CUSTOMER);
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditingId(c.id);
    setForm({
      name: c.name,
      phone: c.phone,
      email: c.email,
      city: c.city,
      tier: c.tier,
      notes: c.notes || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingId) {
      updateCustomer(editingId, form);
    } else {
      const created = addCustomer(form);
      setSelectedId(created.id);
    }
    setModalOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="px-6 py-4 border-b border-[#191919] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-baseline gap-4">
          <span className="font-mono-num text-xs font-bold text-[#FF5A1F]">06</span>
          <h1 className="font-display text-sm font-bold tracking-[0.12em] uppercase">
            CLIENT DIRECTORY / CUSTOMERS
          </h1>
        </div>

        <button
          onClick={openCreate}
          className="bg-[#FF5A1F] text-white px-4 py-2 font-mono-num text-xs font-bold tracking-wider uppercase hover:bg-[#e14b14] flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          ADD CUSTOMER
        </button>
      </header>

      {/* Toolbar */}
      <div className="px-6 py-3.5 border-b border-[#191919] bg-[#EAE7DE] flex items-center justify-between gap-4">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#96958E] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, city..."
            className="bg-white border border-[#191919] pl-8 pr-3 py-1.5 font-mono-num text-xs w-64 focus:outline-none focus:border-[#FF5A1F]"
          />
        </div>
        <div className="font-mono-num text-xs text-[#96958E]">
          {filtered.length} REGISTERED CLIENTS
        </div>
      </div>

      {/* Split Editorial Layout: Compact Table + Profile Inspector */}
      <div className="flex-1 grid grid-cols-1 xl:grid-cols-12">
        <div className="xl:col-span-7 border-b xl:border-b-0 xl:border-r border-[#191919] p-6">
          <div className="border border-[#191919] bg-white overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#191919] bg-[#EAE7DE] font-mono-num text-[10px] tracking-wider uppercase">
                  <th className="py-2.5 px-4">CLIENT</th>
                  <th className="py-2.5 px-4">PHONE</th>
                  <th className="py-2.5 px-4">CITY</th>
                  <th className="py-2.5 px-4">TIER</th>
                  <th className="py-2.5 px-4 text-right">ORDERS</th>
                  <th className="py-2.5 px-4 text-right">TOTAL SPENT</th>
                  <th className="py-2.5 px-4 text-right">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#191919]/15 text-xs">
                {filtered.map((c) => {
                  const active = selectedCustomer?.id === c.id;
                  return (
                    <tr
                      key={c.id}
                      onClick={() => setSelectedId(c.id)}
                      className={`cursor-pointer transition-colors ${
                        active ? 'bg-[#191919] text-[#F2F0E9]' : 'hover:bg-[#F2F0E9]'
                      }`}
                    >
                      <td className="py-2.5 px-4 font-semibold">{c.name}</td>
                      <td className="py-2.5 px-4 font-mono-num text-[11px]">{c.phone}</td>
                      <td className="py-2.5 px-4">{c.city}</td>
                      <td className="py-2.5 px-4 font-mono-num text-[10px]">{c.tier}</td>
                      <td className="py-2.5 px-4 font-mono-num text-right">{c.orderCount}</td>
                      <td className="py-2.5 px-4 font-mono-num font-bold text-right">
                        {formatPKR(c.totalSpent)}
                      </td>
                      <td
                        className="py-2.5 px-4 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => openEdit(c)}
                            className="p-1 border border-current opacity-80 hover:opacity-100 cursor-pointer"
                            title="Edit"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                          {isAdmin && (
                            <button
                              onClick={() => {
                                if (window.confirm(`Remove customer ${c.name}?`)) {
                                  deleteCustomer(c.id);
                                }
                              }}
                              className="p-1 border border-current opacity-80 hover:text-[#FF5A1F] cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Profile & Transaction History */}
        <div className="xl:col-span-5 p-6 bg-[#F2F0E9]">
          {selectedCustomer ? (
            <div className="space-y-6">
              <div className="border-b border-[#191919] pb-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono-num text-[10px] text-[#96958E] tracking-widest">
                    PROFILE // {selectedCustomer.id}
                  </span>
                  <span className="font-mono-num text-[10px] px-2 py-0.5 bg-[#191919] text-[#F2F0E9] font-bold">
                    {selectedCustomer.tier}
                  </span>
                </div>
                <h2 className="font-display text-2xl font-bold mt-2">{selectedCustomer.name}</h2>
                <div className="font-mono-num text-xs text-[#96958E] mt-1">
                  {selectedCustomer.phone} · {selectedCustomer.email || 'NO EMAIL'}
                </div>
                <div className="font-mono-num text-xs mt-1">{selectedCustomer.city}, PAKISTAN</div>
                {selectedCustomer.notes && (
                  <p className="text-xs mt-3 p-3 border border-[#191919]/30 bg-white">
                    {selectedCustomer.notes}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 border border-[#191919] bg-white">
                <div className="p-4 border-r border-[#191919]">
                  <div className="font-mono-num text-[10px] text-[#96958E]">LIFETIME VALUE</div>
                  <div className="font-mono-num text-xl font-bold mt-1">
                    {formatPKR(selectedCustomer.totalSpent)}
                  </div>
                </div>
                <div className="p-4">
                  <div className="font-mono-num text-[10px] text-[#96958E]">ORDERS</div>
                  <div className="font-mono-num text-xl font-bold mt-1">
                    {selectedCustomer.orderCount}
                  </div>
                </div>
              </div>

              <div>
                <div className="font-mono-num text-[10px] tracking-widest text-[#96958E] uppercase mb-2.5">
                  TRANSACTION HISTORY
                </div>
                {selectedCustomer.history.length === 0 ? (
                  <div className="border border-[#191919] bg-white p-4 font-mono-num text-xs text-[#96958E]">
                    NO TRANSACTIONS RECORDED
                  </div>
                ) : (
                  <div className="border border-[#191919] bg-white divide-y divide-[#191919]/15">
                    {selectedCustomer.history.map((txn) => (
                      <div key={txn.id} className="px-4 py-3 flex items-center justify-between text-xs">
                        <div>
                          <div className="font-mono-num font-bold">{txn.id}</div>
                          <div className="font-mono-num text-[10px] text-[#96958E]">
                            {formatDateTime(txn.createdAt)} · {txn.paymentMethod}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-mono-num font-bold">{formatPKR(txn.total)}</div>
                          <div className="font-mono-num text-[9px] text-[#96958E]">
                            {txn.status}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="font-mono-num text-xs text-[#96958E]">SELECT A CUSTOMER</div>
          )}
        </div>
      </div>

      {/* Customer CRUD Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#191919]/70 flex items-center justify-center p-4">
          <div className="bg-[#F2F0E9] border border-[#191919] w-full max-w-md">
            <div className="px-5 py-3 bg-[#191919] text-[#F2F0E9] flex items-center justify-between">
              <span className="font-mono-num text-xs font-bold tracking-widest uppercase">
                {editingId ? 'EDIT CUSTOMER' : 'NEW CUSTOMER'}
              </span>
              <button
                onClick={() => setModalOpen(false)}
                className="text-[#96958E] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
              <div>
                <label className="block font-mono-num text-[10px] uppercase text-[#96958E] mb-1">
                  FULL NAME *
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
                    PHONE *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full bg-white border border-[#191919] px-3 py-2 font-mono-num text-xs focus:outline-none focus:border-[#FF5A1F]"
                  />
                </div>
                <div>
                  <label className="block font-mono-num text-[10px] uppercase text-[#96958E] mb-1">
                    CITY
                  </label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full bg-white border border-[#191919] px-3 py-2 text-xs focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono-num text-[10px] uppercase text-[#96958E] mb-1">
                    EMAIL
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full bg-white border border-[#191919] px-3 py-2 text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono-num text-[10px] uppercase text-[#96958E] mb-1">
                    TIER
                  </label>
                  <select
                    value={form.tier}
                    onChange={(e) => setForm({ ...form, tier: e.target.value })}
                    className="w-full bg-white border border-[#191919] px-3 py-2 font-mono-num text-xs focus:outline-none"
                  >
                    <option value="STANDARD">STANDARD</option>
                    <option value="GOLD">GOLD</option>
                    <option value="PLATINUM">PLATINUM</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-mono-num text-[10px] uppercase text-[#96958E] mb-1">
                  NOTES
                </label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full bg-white border border-[#191919] px-3 py-2 text-xs focus:outline-none"
                />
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
                  className="px-5 py-2 bg-[#FF5A1F] text-white font-mono-num text-xs font-bold uppercase cursor-pointer"
                >
                  SAVE
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
