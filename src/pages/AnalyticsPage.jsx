import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useStore } from '../context/StoreContext';
import { formatPKR, formatShortDate } from '../utils/format';

export default function AnalyticsPage() {
  const { transactions, products } = useStore();

  const analytics = useMemo(() => {
    const completed = transactions.filter((t) => t.status === 'COMPLETED');
    const grossRevenue = completed.reduce((s, t) => s + t.total, 0);

    // Estimate COGS from product costPrice
    const productCostMap = {};
    products.forEach((p) => {
      productCostMap[p.id] = p.costPrice;
    });

    let totalCogs = 0;
    const productPerf = {};
    completed.forEach((t) => {
      t.items.forEach((item) => {
        const cost = productCostMap[item.productId] || item.unitPrice * 0.5;
        totalCogs += cost * item.qty;

        if (!productPerf[item.productId]) {
          productPerf[item.productId] = {
            sku: item.sku,
            name: item.name,
            qty: 0,
            revenue: 0,
            profit: 0,
          };
        }
        const lineRev = item.qty * item.unitPrice;
        productPerf[item.productId].qty += item.qty;
        productPerf[item.productId].revenue += lineRev;
        productPerf[item.productId].profit += lineRev - cost * item.qty;
      });
    });

    const netSubtotal = completed.reduce((s, t) => s + (t.subtotal - t.discountAmount), 0);
    const grossProfit = netSubtotal - totalCogs;
    const marginPct = netSubtotal > 0 ? Math.round((grossProfit / netSubtotal) * 100) : 0;

    // Inventory valuation
    const invCostVal = products.reduce((s, p) => s + p.stock * p.costPrice, 0);
    const invRetailVal = products.reduce((s, p) => s + p.stock * p.sellingPrice, 0);

    // Daily trend (last 7 days)
    const now = new Date();
    const dailyMap = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      dailyMap[key] = {
        label: formatShortDate(d.toISOString()),
        revenue: 0,
        orders: 0,
      };
    }
    completed.forEach((t) => {
      const key = t.createdAt.slice(0, 10);
      if (dailyMap[key]) {
        dailyMap[key].revenue += t.total;
        dailyMap[key].orders += 1;
      }
    });
    const trendData = Object.values(dailyMap);

    // Today vs 7-day average
    const todayRev = trendData[trendData.length - 1]?.revenue || 0;
    const avgDailyRev =
      trendData.reduce((s, d) => s + d.revenue, 0) / Math.max(1, trendData.length);
    const vsAvgPct =
      avgDailyRev > 0 ? Math.round(((todayRev - avgDailyRev) / avgDailyRev) * 100) : 0;

    // Payment distribution
    const paymentMap = {};
    completed.forEach((t) => {
      paymentMap[t.paymentMethod] = (paymentMap[t.paymentMethod] || 0) + t.total;
    });
    const paymentDist = Object.entries(paymentMap)
      .map(([method, amount]) => ({
        method,
        amount,
        pct: grossRevenue > 0 ? Math.round((amount / grossRevenue) * 100) : 0,
      }))
      .sort((a, b) => b.amount - a.amount);

    const rankings = Object.values(productPerf)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 8);

    return {
      grossRevenue,
      grossProfit,
      marginPct,
      invCostVal,
      invRetailVal,
      trendData,
      todayRev,
      avgDailyRev,
      vsAvgPct,
      paymentDist,
      rankings,
    };
  }, [transactions, products]);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="px-6 py-4 border-b-2 border-[#191919] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-baseline gap-4">
          <span className="font-mono-num text-lg font-bold text-[#FF5A1F] leading-none">08</span>
          <h1 className="font-display text-sm font-bold tracking-[0.14em] uppercase">
            COMMERCIAL ANALYTICS / PERFORMANCE
          </h1>
        </div>
        <span className="font-mono-num text-[11px] text-[#96958E]">
          ALL FIGURES IN PKR · LIVE LEDGER AGGREGATION
        </span>
      </header>

      {/* Large Numerical Statistics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 border-b border-[#191919]">
        <div className="p-6 bg-[#191919] text-[#F2F0E9] border-b sm:border-b-0 sm:border-r border-[#191919]">
          <div className="font-mono-num text-[10px] tracking-[0.16em] text-[#96958E] uppercase">
            GROSS REVENUE
          </div>
          <div className="font-mono-num text-3xl font-bold mt-2 text-white">
            {formatPKR(analytics.grossRevenue)}
          </div>
          <div className="font-mono-num text-[10px] text-[#96958E] mt-2">
            TODAY VS 7D AVG:{' '}
            <span className="text-[#FF5A1F] font-bold">
              {analytics.vsAvgPct >= 0 ? `+${analytics.vsAvgPct}%` : `${analytics.vsAvgPct}%`}
            </span>
          </div>
        </div>

        <div className="p-6 border-b xl:border-b-0 xl:border-r border-[#191919]">
          <div className="font-mono-num text-[10px] tracking-[0.16em] text-[#96958E] uppercase">
            ESTIMATED GROSS PROFIT
          </div>
          <div className="font-mono-num text-3xl font-bold mt-2">
            {formatPKR(analytics.grossProfit)}
          </div>
          <div className="font-mono-num text-[10px] text-[#96958E] mt-2">
            NET MARGIN: <span className="text-[#191919] font-bold">{analytics.marginPct}%</span>
          </div>
        </div>

        <div className="p-6 border-b sm:border-b-0 sm:border-r border-[#191919]">
          <div className="font-mono-num text-[10px] tracking-[0.16em] text-[#96958E] uppercase">
            INVENTORY VALUATION (COST)
          </div>
          <div className="font-mono-num text-3xl font-bold mt-2">
            {formatPKR(analytics.invCostVal)}
          </div>
          <div className="font-mono-num text-[10px] text-[#96958E] mt-2">
            ACTIVE WAREHOUSE CAPITAL
          </div>
        </div>

        <div className="p-6">
          <div className="font-mono-num text-[10px] tracking-[0.16em] text-[#96958E] uppercase">
            INVENTORY VALUATION (RETAIL)
          </div>
          <div className="font-mono-num text-3xl font-bold mt-2 text-[#FF5A1F]">
            {formatPKR(analytics.invRetailVal)}
          </div>
          <div className="font-mono-num text-[10px] text-[#96958E] mt-2">
            POTENTIAL RETAIL VALUE
          </div>
        </div>
      </section>

      {/* Minimal Line Chart + Payment Distribution */}
      <section className="grid grid-cols-1 xl:grid-cols-12 border-b border-[#191919]">
        <div className="xl:col-span-8 p-6 md:p-8 border-b xl:border-b-0 xl:border-r border-[#191919]">
          <div className="flex items-baseline justify-between mb-6">
            <div>
              <div className="font-mono-num text-[10px] tracking-[0.16em] text-[#96958E] uppercase">
                REVENUE TRAJECTORY
              </div>
              <h2 className="font-display text-lg font-bold mt-0.5">7-DAY TREND LINE</h2>
            </div>
            <div className="font-mono-num text-xs">
              DAILY AVG: <span className="font-bold">{formatPKR(analytics.avgDailyRev)}</span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analytics.trendData} margin={{ top: 10, right: 12, left: 8, bottom: 0 }}>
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
                  contentStyle={{
                    backgroundColor: '#191919',
                    border: 'none',
                    borderRadius: 0,
                    color: '#F2F0E9',
                    fontFamily: 'IBM Plex Mono',
                    fontSize: '11px',
                  }}
                  formatter={(v) => [formatPKR(v), 'REVENUE']}
                />
                <Line
                  type="linear"
                  dataKey="revenue"
                  stroke="#191919"
                  strokeWidth={2}
                  dot={{ r: 3, fill: '#191919', strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: '#FF5A1F', strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Payment Distribution */}
        <div className="xl:col-span-4 p-6 md:p-8">
          <div className="font-mono-num text-[10px] tracking-[0.16em] text-[#96958E] uppercase">
            SETTLEMENT MIX
          </div>
          <h2 className="font-display text-lg font-bold mt-0.5 mb-6">PAYMENT DISTRIBUTION</h2>

          <div className="space-y-4">
            {analytics.paymentDist.map((p, i) => (
              <div key={p.method}>
                <div className="flex justify-between font-mono-num text-xs mb-1">
                  <span className="font-bold">{p.method}</span>
                  <span>
                    {formatPKR(p.amount)} ({p.pct}%)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-[#EAE7DE] border border-[#191919]/20">
                  <div
                    className="h-full"
                    style={{
                      width: `${p.pct}%`,
                      backgroundColor: i === 0 ? '#191919' : i === 1 ? '#FF5A1F' : '#96958E',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Product Performance Rankings */}
      <section className="p-6 md:p-8 flex-1">
        <div className="font-mono-num text-[10px] tracking-[0.16em] text-[#96958E] uppercase">
          SKU RANKINGS
        </div>
        <h2 className="font-display text-lg font-bold mt-0.5 mb-4">
          PRODUCT PERFORMANCE BREAKDOWN
        </h2>

        <div className="border border-[#191919] bg-white overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#191919] bg-[#EAE7DE] font-mono-num text-[10px] tracking-wider uppercase">
                <th className="py-2.5 px-4">RANK</th>
                <th className="py-2.5 px-4">SKU</th>
                <th className="py-2.5 px-4">PRODUCT</th>
                <th className="py-2.5 px-4 text-right">UNITS SOLD</th>
                <th className="py-2.5 px-4 text-right">GROSS REVENUE</th>
                <th className="py-2.5 px-4 text-right">EST. PROFIT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#191919]/15 text-xs">
              {analytics.rankings.map((item, idx) => (
                <tr key={item.sku} className="hover:bg-[#F2F0E9]">
                  <td className="py-2.5 px-4 font-mono-num font-bold">
                    <span className={idx === 0 ? 'text-[#FF5A1F]' : ''}>
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 font-mono-num">{item.sku}</td>
                  <td className="py-2.5 px-4 font-semibold">{item.name}</td>
                  <td className="py-2.5 px-4 font-mono-num text-right">{item.qty}</td>
                  <td className="py-2.5 px-4 font-mono-num font-bold text-right">
                    {formatPKR(item.revenue)}
                  </td>
                  <td className="py-2.5 px-4 font-mono-num text-right">
                    {formatPKR(item.profit)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
