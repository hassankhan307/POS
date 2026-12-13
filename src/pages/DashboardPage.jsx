import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { ArrowUpRight, AlertTriangle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPKR, formatDateTime, formatShortDate } from '../utils/format';
import ThermalReceiptModal from '../components/ThermalReceiptModal';

export default function DashboardPage() {
  const { transactions, products, activeUser, storeOpen } = useStore();
  const [now, setNow] = useState(new Date());
  const [selectedTxn, setSelectedTxn] = useState(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const todayStr = now.toISOString().slice(0, 10);

  const metrics = useMemo(() => {
    const completed = transactions.filter((t) => t.status === 'COMPLETED');
    const todayTxns = completed.filter((t) => t.createdAt.slice(0, 10) === todayStr);

    const todayRevenue = todayTxns.reduce((sum, t) => sum + t.total, 0);
    const todayCount = todayTxns.length;
    const avgOrder = todayCount > 0 ? todayRevenue / todayCount : 0;

    // Last 7 days revenue chart
    const dailyMap = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      dailyMap[key] = {
        dateKey: key,
        label: formatShortDate(d.toISOString()),
        revenue: 0,
        count: 0,
        isToday: i === 0,
      };
    }

    completed.forEach((t) => {
      const key = t.createdAt.slice(0, 10);
      if (dailyMap[key]) {
        dailyMap[key].revenue += t.total;
        dailyMap[key].count += 1;
      }
    });

    const chartData = Object.values(dailyMap);

    // Best-selling products across all completed transactions
    const productSales = {};
    completed.forEach((t) => {
      t.items.forEach((item) => {
        if (!productSales[item.productId]) {
          productSales[item.productId] = {
            productId: item.productId,
            name: item.name,
            sku: item.sku,
            qty: 0,
            revenue: 0,
          };
        }
        productSales[item.productId].qty += item.qty;
        productSales[item.productId].revenue += item.qty * item.unitPrice;
      });
    });

    const topProducts = Object.values(productSales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    const lowStockItems = products
      .filter((p) => p.stock <= p.lowStockThreshold)
      .sort((a, b) => a.stock - b.stock);

    return {
      todayRevenue,
      todayCount,
      avgOrder,
      chartData,
      topProducts,
      lowStockItems,
    };
  }, [transactions, products, todayStr]);

  const formattedClock = now.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const formattedDate = now
    .toLocaleDateString('en-GB', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
    .toUpperCase();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Operations Bar */}
      <header className="px-6 py-4 border-b-2 border-[#191919] flex flex-wrap items-center justify-between gap-4 bg-[#F2F0E9]">
        <div className="flex items-baseline gap-4">
          <span className="font-mono-num text-lg font-bold text-[#FF5A1F] leading-none">01</span>
          <h1 className="font-display text-sm font-bold tracking-[0.14em] uppercase">
            STORE OPERATIONS / OVERVIEW
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-6 font-mono-num text-xs">
          <div>
            <span className="text-[#96958E] mr-2">DATE/TIME</span>
            <span className="font-semibold">
              {formattedDate} · {formattedClock} PKT
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[#96958E]">STATUS</span>
            <span
              className={`px-2 py-0.5 text-[10px] font-bold tracking-wider ${
                storeOpen
                  ? 'bg-[#191919] text-[#F2F0E9]'
                  : 'bg-[#96958E] text-white'
              }`}
            >
              {storeOpen ? 'OPEN' : 'CLOSED'}
            </span>
          </div>
          <div>
            <span className="text-[#96958E] mr-2">ACTIVE CASHIER</span>
            <span className="font-semibold uppercase">{activeUser?.name}</span>
          </div>
          <Link
            to="/pos"
            className="bg-[#FF5A1F] text-white px-4 py-2 text-[11px] font-bold tracking-wider uppercase hover:bg-[#e14b14] transition-colors flex items-center gap-1.5"
          >
            OPEN TERMINAL
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      {/* Hero Typographic KPI Strip */}
      <section className="grid grid-cols-1 md:grid-cols-12 border-b border-[#191919]">
        {/* Inverted High-Contrast Primary Revenue Block */}
        <div className="md:col-span-6 p-6 md:p-8 bg-[#191919] text-[#F2F0E9] border-b md:border-b-0 md:border-r border-[#191919] flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="font-mono-num text-[11px] tracking-[0.18em] text-[#96958E] uppercase">
              TODAY&apos;S REVENUE
            </div>
            <span className="font-mono-num text-[9px] px-2 py-0.5 bg-[#FF5A1F] text-white font-bold tracking-widest">
              LIVE REGISTER
            </span>
          </div>
          <div className="font-mono-num text-4xl xl:text-6xl font-bold tracking-tight text-white my-4">
            {formatPKR(metrics.todayRevenue)}
          </div>
          <div className="font-mono-num text-[11px] text-[#96958E] flex items-center justify-between">
            <span>GROSS COMPLETED SALES · INCL. GST</span>
            <span className="text-[#FF5A1F] font-semibold">PKR</span>
          </div>
        </div>

        <div className="md:col-span-3 p-6 md:p-8 bg-white border-b md:border-b-0 md:border-r border-[#191919] flex flex-col justify-between">
          <div className="font-mono-num text-[11px] tracking-[0.16em] text-[#96958E] uppercase">
            TRANSACTIONS
          </div>
          <div className="font-mono-num text-5xl xl:text-6xl font-bold tracking-tight text-[#191919] my-4">
            {metrics.todayCount}
          </div>
          <div className="font-mono-num text-[11px] text-[#96958E]">
            SETTLED ORDERS TODAY
          </div>
        </div>

        <div className="md:col-span-3 p-6 md:p-8 bg-[#F2F0E9] flex flex-col justify-between">
          <div className="font-mono-num text-[11px] tracking-[0.16em] text-[#96958E] uppercase">
            AVERAGE ORDER
          </div>
          <div className="font-mono-num text-3xl xl:text-4xl font-bold tracking-tight text-[#191919] my-4">
            {formatPKR(metrics.avgOrder)}
          </div>
          <div className="font-mono-num text-[11px] text-[#96958E]">
            PER COMPLETED RECEIPT
          </div>
        </div>
      </section>

      {/* Low-Stock Warning Strip */}
      {metrics.lowStockItems.length > 0 && (
        <section className="px-6 py-3 border-b border-[#191919] bg-[#FF5A1F] text-white flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-4 h-4 text-white shrink-0" />
            <span className="font-mono-num text-xs font-bold tracking-wider uppercase">
              LOW STOCK ALERT ({metrics.lowStockItems.length} SKUS):
            </span>
            <span className="font-mono-num text-xs text-white/95">
              {metrics.lowStockItems
                .slice(0, 3)
                .map((p) => `${p.sku} (${p.stock} LEFT)`)
                .join(' · ')}
              {metrics.lowStockItems.length > 3 ? ` · +${metrics.lowStockItems.length - 3} MORE` : ''}
            </span>
          </div>
          <Link
            to="/inventory"
            className="font-mono-num text-[11px] font-bold uppercase bg-[#191919] text-white px-3 py-1 hover:bg-white hover:text-[#191919] transition-colors"
          >
            INSPECT LEDGER →
          </Link>
        </section>
      )}

      {/* Asymmetric Editorial Grid: Revenue Chart + Best Sellers */}
      <section className="grid grid-cols-1 xl:grid-cols-12 border-b border-[#191919]">
        {/* Revenue Visualization (8 cols) */}
        <div className="xl:col-span-8 p-6 md:p-8 border-b xl:border-b-0 xl:border-r border-[#191919] bg-white">
          <div className="flex items-baseline justify-between mb-6">
            <div>
              <div className="font-mono-num text-[10px] tracking-[0.16em] text-[#96958E] uppercase">
                7-DAY PERFORMANCE
              </div>
              <h2 className="font-display text-lg font-bold tracking-tight mt-0.5">
                DAILY REVENUE VOLUME (PKR)
              </h2>
            </div>
            <div className="flex items-center gap-4 font-mono-num text-[10px]">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-[#191919] inline-block" />
                PRIOR DAYS
              </span>
              <span className="flex items-center gap-1.5 font-bold text-[#FF5A1F]">
                <span className="w-2.5 h-2.5 bg-[#FF5A1F] inline-block" />
                TODAY
              </span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.chartData} margin={{ top: 10, right: 8, left: 8, bottom: 0 }}>
                <CartesianGrid stroke="#191919" strokeOpacity={0.1} vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#191919', fontFamily: 'IBM Plex Mono' }}
                  axisLine={{ stroke: '#191919' }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                  tick={{ fontSize: 11, fill: '#96958E', fontFamily: 'IBM Plex Mono' }}
                  axisLine={false}
                  tickLine={false}
                  width={44}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(25, 25, 25, 0.06)' }}
                  contentStyle={{
                    backgroundColor: '#191919',
                    border: 'none',
                    borderRadius: 0,
                    color: '#F2F0E9',
                    fontFamily: 'IBM Plex Mono',
                    fontSize: '11px',
                  }}
                  formatter={(value) => [formatPKR(value), 'REVENUE']}
                />
                <Bar dataKey="revenue" maxBarSize={44}>
                  {metrics.chartData.map((entry) => (
                    <Cell
                      key={entry.dateKey}
                      fill={entry.isToday ? '#FF5A1F' : '#191919'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Best-Selling Products Ranked List (4 cols) */}
        <div className="xl:col-span-4 p-6 md:p-8 flex flex-col bg-[#F2F0E9]">
          <div className="flex items-baseline justify-between mb-5">
            <div>
              <div className="font-mono-num text-[10px] tracking-[0.16em] text-[#96958E] uppercase">
                PRODUCT VELOCITY
              </div>
              <h2 className="font-display text-lg font-bold tracking-tight mt-0.5">
                BEST SELLERS
              </h2>
            </div>
            <Link
              to="/analytics"
              className="font-mono-num text-[10px] underline text-[#96958E] hover:text-[#FF5A1F] uppercase"
            >
              FULL REPORT
            </Link>
          </div>

          <div className="divide-y divide-[#191919]/15 flex-1">
            {metrics.topProducts.map((item, idx) => (
              <div key={item.productId} className="py-3.5 flex items-start justify-between gap-3">
                <div className="flex items-baseline gap-3 min-w-0">
                  <span
                    className={`font-mono-num text-base font-bold ${
                      idx === 0 ? 'text-[#FF5A1F]' : 'text-[#96958E]'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{item.name}</div>
                    <div className="font-mono-num text-[10px] text-[#96958E] mt-0.5">
                      {item.sku} · {item.qty} UNITS
                    </div>
                  </div>
                </div>
                <div className="font-mono-num text-xs font-bold shrink-0">
                  {formatPKR(item.revenue)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Transactions Compact Ledger */}
      <section className="p-6 md:p-8 flex-1">
        <div className="flex items-baseline justify-between mb-4">
          <div>
            <div className="font-mono-num text-[10px] tracking-[0.16em] text-[#96958E] uppercase">
              LIVE REGISTER STREAM
            </div>
            <h2 className="font-display text-lg font-bold tracking-tight mt-0.5">
              RECENT TRANSACTIONS
            </h2>
          </div>
          <Link
            to="/sales"
            className="font-mono-num text-[11px] font-semibold underline hover:text-[#FF5A1F] uppercase"
          >
            VIEW ALL LEDGER →
          </Link>
        </div>

        <div className="border border-[#191919] bg-white overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#191919] bg-[#EAE7DE] font-mono-num text-[10px] tracking-wider uppercase text-[#191919]">
                <th className="py-2.5 px-4">TXN ID</th>
                <th className="py-2.5 px-4">TIMESTAMP</th>
                <th className="py-2.5 px-4">CASHIER</th>
                <th className="py-2.5 px-4">CUSTOMER</th>
                <th className="py-2.5 px-4">METHOD</th>
                <th className="py-2.5 px-4 text-right">AMOUNT</th>
                <th className="py-2.5 px-4 text-right">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#191919]/15 text-xs">
              {transactions.slice(0, 7).map((txn) => (
                <tr
                  key={txn.id}
                  onClick={() => setSelectedTxn(txn)}
                  className="hover:bg-[#F2F0E9] cursor-pointer transition-colors"
                >
                  <td className="py-2.5 px-4 font-mono-num font-semibold">{txn.id}</td>
                  <td className="py-2.5 px-4 font-mono-num text-[#96958E]">
                    {formatDateTime(txn.createdAt)}
                  </td>
                  <td className="py-2.5 px-4">{txn.cashierName}</td>
                  <td className="py-2.5 px-4">{txn.customerName}</td>
                  <td className="py-2.5 px-4 font-mono-num text-[11px]">{txn.paymentMethod}</td>
                  <td className="py-2.5 px-4 font-mono-num font-bold text-right">
                    {formatPKR(txn.total)}
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <span
                      className={`font-mono-num text-[10px] px-1.5 py-0.5 font-semibold ${
                        txn.status === 'COMPLETED'
                          ? 'bg-[#191919] text-[#F2F0E9]'
                          : 'bg-[#FF5A1F] text-white'
                      }`}
                    >
                      {txn.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {selectedTxn && (
        <ThermalReceiptModal
          transaction={selectedTxn}
          onClose={() => setSelectedTxn(null)}
        />
      )}
    </div>
  );
}
