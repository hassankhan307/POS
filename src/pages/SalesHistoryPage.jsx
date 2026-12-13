import React, { useState, useMemo } from 'react';
import { Search, ArrowUpDown, RotateCcw, Receipt } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPKR, formatDateTime } from '../utils/format';
import ThermalReceiptModal from '../components/ThermalReceiptModal';

export default function SalesHistoryPage() {
  const { transactions, refundTransaction, isAdmin } = useStore();
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('ALL'); // ALL | TODAY | 7DAYS
  const [methodFilter, setMethodFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('DATE_DESC'); // DATE_DESC | DATE_ASC | AMOUNT_DESC | AMOUNT_ASC
  const [selectedTxn, setSelectedTxn] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 3600 * 1000);

    const list = transactions.filter((t) => {
      const matchQ =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.customerName.toLowerCase().includes(q) ||
        t.cashierName.toLowerCase().includes(q);
      const matchMethod = methodFilter === 'ALL' || t.paymentMethod === methodFilter;
      let matchDate = true;
      if (dateFilter === 'TODAY') {
        matchDate = t.createdAt.slice(0, 10) === todayStr;
      } else if (dateFilter === '7DAYS') {
        matchDate = new Date(t.createdAt) >= sevenDaysAgo;
      }
      return matchQ && matchMethod && matchDate;
    });

    return list.sort((a, b) => {
      if (sortBy === 'DATE_DESC') return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === 'DATE_ASC') return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === 'AMOUNT_DESC') return b.total - a.total;
      return a.total - b.total;
    });
  }, [transactions, search, dateFilter, methodFilter, sortBy]);

  const totalVolume = useMemo(
    () =>
      filtered
        .filter((t) => t.status === 'COMPLETED')
        .reduce((s, t) => s + t.total, 0),
    [filtered]
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="px-6 py-4 border-b border-[#191919] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-baseline gap-4">
          <span className="font-mono-num text-xs font-bold text-[#FF5A1F]">04</span>
          <h1 className="font-display text-sm font-bold tracking-[0.12em] uppercase">
            SALES HISTORY / TRANSACTION LEDGER
          </h1>
        </div>

        <div className="flex items-center gap-6 font-mono-num text-xs">
          <div>
            <span className="text-[#96958E] mr-2">RECORDS</span>
            <span className="font-bold">{filtered.length}</span>
          </div>
          <div>
            <span className="text-[#96958E] mr-2">FILTERED NET</span>
            <span className="font-bold">{formatPKR(totalVolume)}</span>
          </div>
        </div>
      </header>

      {/* Toolbar */}
      <div className="px-6 py-3.5 border-b border-[#191919] bg-[#EAE7DE] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#96958E] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search TXN ID, cashier, customer..."
              className="bg-white border border-[#191919] pl-8 pr-3 py-1.5 font-mono-num text-xs w-64 focus:outline-none focus:border-[#FF5A1F]"
            />
          </div>

          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="bg-white border border-[#191919] px-3 py-1.5 font-mono-num text-xs cursor-pointer focus:outline-none"
          >
            <option value="ALL">METHOD: ALL</option>
            <option value="CASH">CASH</option>
            <option value="CARD">CARD</option>
            <option value="JAZZCASH">JAZZCASH</option>
            <option value="EASYPAISA">EASYPAISA</option>
          </select>

          <button
            onClick={() =>
              setSortBy((prev) =>
                prev === 'DATE_DESC'
                  ? 'AMOUNT_DESC'
                  : prev === 'AMOUNT_DESC'
                  ? 'AMOUNT_ASC'
                  : 'DATE_DESC'
              )
            }
            className="flex items-center gap-1.5 bg-white border border-[#191919] px-3 py-1.5 font-mono-num text-xs cursor-pointer hover:bg-[#191919] hover:text-white transition-colors"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            SORT:{' '}
            {sortBy === 'DATE_DESC'
              ? 'NEWEST'
              : sortBy === 'AMOUNT_DESC'
              ? 'HIGHEST PKR'
              : 'LOWEST PKR'}
          </button>
        </div>

        <div className="flex items-center gap-1">
          {[
            { id: 'ALL', label: 'ALL TIME' },
            { id: 'TODAY', label: 'TODAY' },
            { id: '7DAYS', label: 'LAST 7 DAYS' },
          ].map((opt) => (
            <button
              key={opt.id}
              onClick={() => setDateFilter(opt.id)}
              className={`px-3 py-1.5 border font-mono-num text-[11px] font-semibold cursor-pointer ${
                dateFilter === opt.id
                  ? 'bg-[#191919] text-white border-[#191919]'
                  : 'bg-white text-[#191919] border-[#191919]/40'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Spreadsheet Ledger */}
      <div className="p-6 flex-1">
        <div className="border border-[#191919] bg-white overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#191919] bg-[#EAE7DE] font-mono-num text-[10px] tracking-wider uppercase">
                <th className="py-2.5 px-4">TRANSACTION ID</th>
                <th className="py-2.5 px-4">DATE</th>
                <th className="py-2.5 px-4">CASHIER</th>
                <th className="py-2.5 px-4">CUSTOMER</th>
                <th className="py-2.5 px-4">ITEMS</th>
                <th className="py-2.5 px-4">PAYMENT</th>
                <th className="py-2.5 px-4 text-right">AMOUNT</th>
                <th className="py-2.5 px-4 text-center">STATUS</th>
                <th className="py-2.5 px-4 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#191919]/15 text-xs">
              {filtered.map((txn) => (
                <tr
                  key={txn.id}
                  onClick={() => setSelectedTxn(txn)}
                  className="hover:bg-[#F2F0E9] cursor-pointer transition-colors"
                >
                  <td className="py-2.5 px-4 font-mono-num font-bold">{txn.id}</td>
                  <td className="py-2.5 px-4 font-mono-num text-[#96958E]">
                    {formatDateTime(txn.createdAt)}
                  </td>
                  <td className="py-2.5 px-4">{txn.cashierName}</td>
                  <td className="py-2.5 px-4">{txn.customerName}</td>
                  <td className="py-2.5 px-4 font-mono-num text-[#96958E]">
                    {txn.items.reduce((s, i) => s + i.qty, 0)} PCS
                  </td>
                  <td className="py-2.5 px-4 font-mono-num text-[11px]">{txn.paymentMethod}</td>
                  <td className="py-2.5 px-4 font-mono-num font-bold text-right">
                    {formatPKR(txn.total)}
                  </td>
                  <td className="py-2.5 px-4 text-center">
                    <span
                      className={`font-mono-num text-[10px] px-2 py-0.5 font-semibold ${
                        txn.status === 'COMPLETED'
                          ? 'bg-[#191919] text-[#F2F0E9]'
                          : 'bg-[#FF5A1F] text-white'
                      }`}
                    >
                      {txn.status}
                    </span>
                  </td>
                  <td
                    className="py-2.5 px-4 text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => setSelectedTxn(txn)}
                        className="px-2 py-1 border border-[#191919] bg-white hover:bg-[#191919] hover:text-white font-mono-num text-[10px] flex items-center gap-1 cursor-pointer"
                      >
                        <Receipt className="w-3 h-3" />
                        RECEIPT
                      </button>
                      {isAdmin && txn.status === 'COMPLETED' && (
                        <button
                          onClick={() => {
                            if (
                              window.confirm(
                                `Refund ${txn.id} (${formatPKR(txn.total)}) and restore stock?`
                              )
                            ) {
                              refundTransaction(txn.id);
                            }
                          }}
                          className="px-2 py-1 border border-[#FF5A1F] text-[#FF5A1F] hover:bg-[#FF5A1F] hover:text-white font-mono-num text-[10px] flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          REFUND
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedTxn && (
        <ThermalReceiptModal
          transaction={selectedTxn}
          onClose={() => setSelectedTxn(null)}
        />
      )}
    </div>
  );
}
