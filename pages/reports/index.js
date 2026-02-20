// PATH: pages/reports/index.js

import { useState, useEffect } from 'react';
import Head from 'next/head';
import Layout from '../../components/layout/Layout';
import {
  BarChart2, TrendingUp, ShoppingBag, Users, Receipt,
  Tag, XCircle, CheckCircle2, Download, CalendarDays,
  Armchair, Package, Bike, ChevronDown, Clock,
  LayoutGrid, UtensilsCrossed, ClipboardList,
  Trophy, Medal, Star, ArrowRight, Loader2,
  Banknote, BadgePercent
} from 'lucide-react';

const STATUS_BADGE = {
  completed:  'bg-emerald-50 text-emerald-700 border border-emerald-200',
  pending:    'bg-amber-50 text-amber-700 border border-amber-200',
  in_kitchen: 'bg-blue-50 text-blue-700 border border-blue-200',
  ready:      'bg-violet-50 text-violet-700 border border-violet-200',
  served:     'bg-teal-50 text-teal-700 border border-teal-200',
  cancelled:  'bg-red-50 text-red-600 border border-red-200',
};

const TYPE_CONFIG = {
  dine_in:  { icon: Armchair, color: 'text-blue-500',    bg: 'bg-blue-50',    label: 'Dine In'  },
  takeaway: { icon: Package,  color: 'text-emerald-500', bg: 'bg-emerald-50', label: 'Takeaway' },
  delivery: { icon: Bike,     color: 'text-orange-500',  bg: 'bg-orange-50',  label: 'Delivery' },
};

const selectClass = "border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white transition-all hover:border-gray-300 cursor-pointer appearance-none pr-8";

// ── Bar Chart ──
function BarChart({ data, valueKey, labelKey, color = 'bg-orange-500', maxBars = 7 }) {
  if (!data || data.length === 0) return <div className="text-center py-8 text-gray-300 text-sm">No data available</div>;
  const sliced = data.slice(0, maxBars);
  const maxVal = Math.max(...sliced.map(d => parseFloat(d[valueKey] || 0)));
  if (maxVal === 0) return <div className="text-center py-8 text-gray-300 text-sm">No data available</div>;

  return (
    <div className="space-y-2.5">
      {sliced.map((item, i) => {
        const val = parseFloat(item[valueKey] || 0);
        const pct = maxVal > 0 ? (val / maxVal) * 100 : 0;
        return (
          <div key={i} className="flex items-center gap-3">
            <span className="text-xs text-gray-400 font-medium w-20 truncate flex-shrink-0 text-right">{item[labelKey]}</span>
            <div className="flex-1 bg-gray-100 rounded-full h-6 overflow-hidden">
              <div className={`${color} h-full rounded-full flex items-center justify-end pr-2.5 transition-all`}
                style={{ width: `${Math.max(pct, 4)}%` }}>
                <span className="text-xs text-white font-bold whitespace-nowrap">{val.toLocaleString()}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Line Chart ──
function LineChart({ data, valueKey, labelKey }) {
  if (!data || data.length < 2) return (
    <div className="text-center py-12 text-gray-300 text-sm">Not enough data to display chart</div>
  );
  const W = 600, H = 160, PAD = 30;
  const vals   = data.map(d => parseFloat(d[valueKey] || 0));
  const maxVal = Math.max(...vals) || 1;

  const points = data.map((d, i) => {
    const x = PAD + (i / (data.length - 1)) * (W - PAD * 2);
    const y = H - PAD - (parseFloat(d[valueKey] || 0) / maxVal) * (H - PAD * 2);
    return `${x},${y}`;
  });

  const polyline = points.join(' ');
  const area     = `${PAD},${H - PAD} ${polyline} ${W - PAD},${H - PAD}`;

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ minWidth: '300px' }}>
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f97316" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#f97316" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map(p => {
          const y = H - PAD - p * (H - PAD * 2);
          return <line key={p} x1={PAD} y1={y} x2={W - PAD} y2={y} stroke="#f3f4f6" strokeWidth="1" />;
        })}
        <polygon points={area} fill="url(#areaGrad)" />
        <polyline points={polyline} fill="none" stroke="#f97316" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {points.map((pt, i) => {
          const [x, y] = pt.split(',');
          return <circle key={i} cx={x} cy={y} r="4" fill="#f97316" stroke="white" strokeWidth="2.5" />;
        })}
        {data.map((d, i) => {
          if (i !== 0 && i !== Math.floor(data.length / 2) && i !== data.length - 1) return null;
          const x = PAD + (i / (data.length - 1)) * (W - PAD * 2);
          return <text key={i} x={x} y={H - 5} textAnchor="middle" fontSize="10" fill="#9ca3af">{d[labelKey]?.slice(5)}</text>;
        })}
      </svg>
    </div>
  );
}

// ── Date helpers ──
function getRange(preset) {
  const today = new Date();
  const fmt   = d => d.toISOString().split('T')[0];
  if (preset === 'today')      return { from: fmt(today), to: fmt(today) };
  if (preset === 'yesterday')  { const d = new Date(today); d.setDate(d.getDate() - 1); return { from: fmt(d), to: fmt(d) }; }
  if (preset === 'week')       { const d = new Date(today); d.setDate(d.getDate() - 6); return { from: fmt(d), to: fmt(today) }; }
  if (preset === 'month')      { const d = new Date(today.getFullYear(), today.getMonth(), 1); return { from: fmt(d), to: fmt(today) }; }
  if (preset === 'last_month') { const s = new Date(today.getFullYear(), today.getMonth()-1, 1); const e = new Date(today.getFullYear(), today.getMonth(), 0); return { from: fmt(s), to: fmt(e) }; }
  return { from: fmt(new Date(today.getFullYear(), today.getMonth(), 1)), to: fmt(today) };
}

const RANK_CONFIG = [
  { icon: Trophy, color: 'text-amber-500',  bg: 'bg-amber-50',  border: 'border-amber-200' },
  { icon: Medal,  color: 'text-slate-400',  bg: 'bg-slate-50',  border: 'border-slate-200' },
  { icon: Star,   color: 'text-orange-400', bg: 'bg-orange-50', border: 'border-orange-200' },
];

export default function ReportsPage() {
  const today      = new Date().toISOString().split('T')[0];
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];

  const [dateFrom, setDateFrom]         = useState(monthStart);
  const [dateTo, setDateTo]             = useState(today);
  const [activePreset, setActivePreset] = useState('month');
  const [summary, setSummary]           = useState(null);
  const [loading, setLoading]           = useState(true);
  const [activeTab, setActiveTab]       = useState('overview');
  const [ordersList, setOrdersList]     = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType]     = useState('all');

  const fetchSummary = async (from, to) => {
    setLoading(true);
    const res  = await fetch(`/api/reports/summary?from=${from}&to=${to}`);
    const data = await res.json();
    setSummary(data); setLoading(false);
  };

  const fetchOrders = async (from, to) => {
    setOrdersLoading(true);
    const res  = await fetch(`/api/reports/orders-list?from=${from}&to=${to}&status=${filterStatus}&order_type=${filterType}`);
    const data = await res.json();
    setOrdersList(Array.isArray(data) ? data : []);
    setOrdersLoading(false);
  };

  useEffect(() => { fetchSummary(dateFrom, dateTo); }, [dateFrom, dateTo]);
  useEffect(() => { if (activeTab === 'orders') fetchOrders(dateFrom, dateTo); }, [activeTab, dateFrom, dateTo, filterStatus, filterType]);

  const applyPreset = (preset) => {
    setActivePreset(preset);
    const { from, to } = getRange(preset);
    setDateFrom(from); setDateTo(to);
  };

  const exportCSV = () => {
    if (!ordersList.length) return;
    const headers = ['Order #', 'Type', 'Table/Customer', 'Items', 'Subtotal', 'Tax', 'Discount', 'Total', 'Status', 'Date'];
    const rows = ordersList.map(o => [
      o.order_number, o.order_type,
      o.order_type === 'dine_in' ? `Table ${o.table_number || '?'}` : (o.customer_name || '—'),
      o.item_count, o.subtotal, o.tax_amount, o.discount_amount, o.total_amount, o.status,
      new Date(o.created_at).toLocaleString(),
    ]);
    const csv  = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a'); a.href = url; a.download = `orders_${dateFrom}_${dateTo}.csv`; a.click();
  };

  const r            = summary?.revenue || {};
  const cancelledCnt = summary?.cancelled || 0;
  const completionRate = r.total_orders > 0 ? (((r.total_orders - cancelledCnt) / r.total_orders) * 100).toFixed(0) : '—';

  const PRESETS = [
    { key: 'today',      label: 'Today' },
    { key: 'yesterday',  label: 'Yesterday' },
    { key: 'week',       label: 'Last 7 Days' },
    { key: 'month',      label: 'This Month' },
    { key: 'last_month', label: 'Last Month' },
  ];

  const TABS = [
    { key: 'overview', label: 'Overview',   icon: BarChart2 },
    { key: 'items',    label: 'Top Items',  icon: UtensilsCrossed },
    { key: 'orders',   label: 'Orders List',icon: ClipboardList },
  ];

  return (
    <>
      <Head><title>Reports — RestoPOS</title></Head>
      <Layout>
        <div className="space-y-5">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-sm shadow-orange-200">
                  <BarChart2 size={18} className="text-white" />
                </div>
                Reports & Analytics
              </h1>
              <p className="text-sm text-gray-400 mt-1 ml-11 flex items-center gap-1.5">
                <CalendarDays size={12} /> {dateFrom} <ArrowRight size={11} /> {dateTo}
              </p>
            </div>
          </div>

          {/* Date Range Filters */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-wrap items-center gap-3">
            <div className="flex gap-1.5 bg-gray-100 p-1 rounded-xl">
              {PRESETS.map(p => (
                <button key={p.key} onClick={() => applyPreset(p.key)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                    activePreset === p.key ? 'bg-white shadow-sm text-gray-800' : 'text-gray-400 hover:text-gray-600'
                  }`}>
                  {p.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 ml-auto">
              <div className="relative">
                <CalendarDays size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" />
                <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
                  className="border border-gray-200 rounded-xl pl-9 pr-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white transition-all hover:border-gray-300 cursor-pointer" />
              </div>
              <ArrowRight size={14} className="text-gray-300 flex-shrink-0" />
              <div className="relative">
                <CalendarDays size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" />
                <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
                  className="border border-gray-200 rounded-xl pl-9 pr-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white transition-all hover:border-gray-300 cursor-pointer" />
              </div>
              <button onClick={() => { setActivePreset('custom'); fetchSummary(dateFrom, dateTo); }}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm shadow-orange-200 active:scale-95">
                Apply
              </button>
            </div>
          </div>

          {loading ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm text-center py-24">
              <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Loader2 size={28} className="text-orange-400 animate-spin" />
              </div>
              <p className="text-sm font-medium text-gray-400">Loading report data...</p>
            </div>
          ) : (
            <>
              {/* Primary KPI Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Total Revenue',   value: `PKR ${parseFloat(r.total_revenue || 0).toLocaleString()}`, icon: Banknote,    grad: 'from-emerald-500 to-teal-500',  light: 'bg-emerald-50 border-emerald-100' },
                  { label: 'Total Orders',    value: r.total_orders || 0,                                        icon: ShoppingBag, grad: 'from-blue-500 to-cyan-500',     light: 'bg-blue-50 border-blue-100' },
                  { label: 'Avg Order Value', value: `PKR ${parseFloat(r.avg_order_value || 0).toFixed(0)}`,     icon: TrendingUp,  grad: 'from-violet-500 to-purple-500', light: 'bg-violet-50 border-violet-100' },
                  { label: 'New Customers',   value: summary?.newCustomers || 0,                                 icon: Users,       grad: 'from-orange-500 to-amber-500',  light: 'bg-orange-50 border-orange-100' },
                ].map(s => {
                  const Icon = s.icon;
                  return (
                    <div key={s.label} className={`rounded-2xl p-4 border ${s.light} flex items-center gap-3.5`}>
                      <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${s.grad} flex items-center justify-center flex-shrink-0 shadow-sm`}>
                        <Icon size={18} className="text-white" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xl font-bold text-gray-800 truncate leading-none">{s.value}</p>
                        <p className="text-xs text-gray-400 mt-1 font-medium">{s.label}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Secondary Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Tax Collected',    value: `PKR ${parseFloat(r.total_tax || 0).toLocaleString()}`,      icon: Receipt,      grad: 'from-gray-500 to-slate-500' },
                  { label: 'Total Discounts',  value: `PKR ${parseFloat(r.total_discount || 0).toLocaleString()}`, icon: BadgePercent, grad: 'from-pink-500 to-rose-500' },
                  { label: 'Cancelled',        value: cancelledCnt,                                                icon: XCircle,      grad: 'from-red-500 to-rose-500' },
                  { label: 'Completion Rate',  value: `${completionRate}%`,                                        icon: CheckCircle2, grad: 'from-emerald-500 to-teal-500' },
                ].map(s => {
                  const Icon = s.icon;
                  return (
                    <div key={s.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${s.grad} flex items-center justify-center flex-shrink-0 shadow-sm`}>
                        <Icon size={15} className="text-white" />
                      </div>
                      <div>
                        <p className="text-lg font-bold text-gray-800">{s.value}</p>
                        <p className="text-xs text-gray-400 font-medium">{s.label}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Tabs */}
              <div className="flex gap-1 bg-gray-100 p-1 rounded-2xl w-fit">
                {TABS.map(tab => {
                  const TabIcon = tab.icon;
                  return (
                    <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                        activeTab === tab.key
                          ? 'bg-white shadow-sm text-gray-800'
                          : 'text-gray-400 hover:text-gray-600'
                      }`}>
                      <TabIcon size={14} /> {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* TAB: Overview */}
              {activeTab === 'overview' && (
                <div className="space-y-5">
                  {/* Revenue Chart */}
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                      <div className="w-7 h-7 bg-orange-50 rounded-lg flex items-center justify-center">
                        <TrendingUp size={14} className="text-orange-500" />
                      </div>
                      Daily Revenue
                    </h3>
                    <LineChart data={summary?.dailyRevenue || []} valueKey="revenue" labelKey="date" />
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {/* Orders by Type */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                      <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <div className="w-7 h-7 bg-blue-50 rounded-lg flex items-center justify-center">
                          <LayoutGrid size={14} className="text-blue-500" />
                        </div>
                        Orders by Type
                      </h3>
                      {!summary?.byType?.length ? (
                        <p className="text-sm text-gray-300 text-center py-8">No data</p>
                      ) : (
                        <div className="space-y-3">
                          {summary.byType.map(t => {
                            const tc = TYPE_CONFIG[t.order_type];
                            const TypeIcon = tc?.icon;
                            return (
                              <div key={t.order_type} className="flex items-center justify-between bg-gray-50 hover:bg-orange-50/20 rounded-xl px-4 py-3 transition-colors">
                                <div className="flex items-center gap-3">
                                  <div className={`w-8 h-8 ${tc?.bg} rounded-lg flex items-center justify-center flex-shrink-0`}>
                                    {TypeIcon && <TypeIcon size={14} className={tc?.color} />}
                                  </div>
                                  <div>
                                    <p className="text-sm font-semibold text-gray-800">{tc?.label || t.order_type}</p>
                                    <p className="text-xs text-gray-400">{t.count} orders</p>
                                  </div>
                                </div>
                                <p className="text-sm font-bold text-gray-800">PKR {parseFloat(t.revenue).toLocaleString()}</p>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Peak Hours */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                      <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <div className="w-7 h-7 bg-blue-50 rounded-lg flex items-center justify-center">
                          <Clock size={14} className="text-blue-500" />
                        </div>
                        Peak Hours
                      </h3>
                      <BarChart
                        data={(summary?.peakHours || []).map(h => ({ ...h, label: `${String(h.hour).padStart(2,'0')}:00` }))}
                        valueKey="count" labelKey="label" color="bg-blue-500" maxBars={12}
                      />
                    </div>
                  </div>

                  {/* Top Categories */}
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                      <div className="w-7 h-7 bg-violet-50 rounded-lg flex items-center justify-center">
                        <BarChart2 size={14} className="text-violet-500" />
                      </div>
                      Revenue by Category
                    </h3>
                    <BarChart data={summary?.topCategories || []} valueKey="total_revenue" labelKey="category" color="bg-violet-500" />
                  </div>
                </div>
              )}

              {/* TAB: Top Items */}
              {activeTab === 'items' && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  {!summary?.topItems?.length ? (
                    <div className="text-center py-20">
                      <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <UtensilsCrossed size={22} className="text-gray-200" />
                      </div>
                      <p className="text-sm font-medium text-gray-400">No item data available</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="bg-gray-50/80 border-b border-gray-100">
                            {['Rank', 'Item Name', 'Qty Sold', 'Revenue', 'Avg Price'].map(h => (
                              <th key={h} className="text-left px-4 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                          {summary.topItems.map((item, i) => {
                            const avgPrice = parseFloat(item.total_revenue) / parseFloat(item.total_qty);
                            const rank     = RANK_CONFIG[i];
                            const RankIcon = rank?.icon;
                            return (
                              <tr key={i} className="hover:bg-orange-50/20 transition-colors group">
                                <td className="px-4 py-3.5">
                                  {rank ? (
                                    <div className={`w-8 h-8 ${rank.bg} border ${rank.border} rounded-xl flex items-center justify-center`}>
                                      <RankIcon size={14} className={rank.color} />
                                    </div>
                                  ) : (
                                    <span className="text-xs font-bold text-gray-300 w-8 h-8 flex items-center justify-center">#{i + 1}</span>
                                  )}
                                </td>
                                <td className="px-4 py-3.5">
                                  <p className="text-sm font-semibold text-gray-800 group-hover:text-orange-600 transition-colors">{item.name}</p>
                                </td>
                                <td className="px-4 py-3.5">
                                  <div className="flex items-center gap-2.5">
                                    <div className="flex-1 bg-gray-100 rounded-full h-2" style={{ maxWidth: '80px' }}>
                                      <div className="bg-gradient-to-r from-orange-400 to-amber-400 h-2 rounded-full"
                                        style={{ width: `${(item.total_qty / summary.topItems[0].total_qty) * 100}%` }} />
                                    </div>
                                    <span className="text-sm font-bold text-gray-800">{item.total_qty}</span>
                                  </div>
                                </td>
                                <td className="px-4 py-3.5 text-sm font-bold text-gray-800">
                                  PKR {parseFloat(item.total_revenue).toLocaleString()}
                                </td>
                                <td className="px-4 py-3.5 text-sm text-gray-500 font-medium">
                                  PKR {avgPrice.toFixed(0)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB: Orders List */}
              {activeTab === 'orders' && (
                <div className="space-y-4">
                  {/* Filters + Export */}
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-wrap items-center gap-3">
                    <div className="relative">
                      <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className={selectClass}>
                        <option value="all">All Statuses</option>
                        {['pending','in_kitchen','ready','served','completed','cancelled'].map(s => (
                          <option key={s} value={s}>{s.replace('_',' ').replace(/\b\w/g,l=>l.toUpperCase())}</option>
                        ))}
                      </select>
                      <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" />
                    </div>
                    <div className="relative">
                      <select value={filterType} onChange={e => setFilterType(e.target.value)} className={selectClass}>
                        <option value="all">All Types</option>
                        <option value="dine_in">Dine In</option>
                        <option value="takeaway">Takeaway</option>
                        <option value="delivery">Delivery</option>
                      </select>
                      <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" />
                    </div>
                    <button onClick={exportCSV} disabled={!ordersList.length}
                      className="ml-auto inline-flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:opacity-50 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm shadow-emerald-200 active:scale-95">
                      <Download size={14} /> Export CSV
                    </button>
                  </div>

                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    {ordersLoading ? (
                      <div className="text-center py-16">
                        <Loader2 size={24} className="text-orange-400 animate-spin mx-auto mb-3" />
                        <p className="text-sm text-gray-400">Loading orders...</p>
                      </div>
                    ) : ordersList.length === 0 ? (
                      <div className="text-center py-16">
                        <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                          <ClipboardList size={22} className="text-gray-200" />
                        </div>
                        <p className="text-sm font-medium text-gray-400">No orders found</p>
                      </div>
                    ) : (
                      <>
                        <div className="overflow-x-auto">
                          <table className="w-full">
                            <thead>
                              <tr className="bg-gray-50/80 border-b border-gray-100">
                                {['Order #', 'Type', 'Table / Customer', 'Items', 'Subtotal', 'Tax', 'Total', 'Status', 'Date & Time'].map(h => (
                                  <th key={h} className="text-left px-4 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                              {ordersList.map(order => {
                                const tc       = TYPE_CONFIG[order.order_type];
                                const TypeIcon = tc?.icon;
                                return (
                                  <tr key={order.id} className="hover:bg-orange-50/20 transition-colors group">
                                    <td className="px-4 py-3.5 text-sm font-bold text-orange-600 whitespace-nowrap group-hover:text-orange-700">{order.order_number}</td>
                                    <td className="px-4 py-3.5">
                                      <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg ${tc?.bg} ${tc?.color}`}>
                                        {TypeIcon && <TypeIcon size={11} />} {tc?.label}
                                      </span>
                                    </td>
                                    <td className="px-4 py-3.5 text-sm font-medium text-gray-600 whitespace-nowrap">
                                      {order.order_type === 'dine_in' ? `Table ${order.table_number || '?'}` : order.customer_name || '—'}
                                    </td>
                                    <td className="px-4 py-3.5 text-sm text-gray-500 font-semibold">{order.item_count}</td>
                                    <td className="px-4 py-3.5 text-sm text-gray-600 whitespace-nowrap">PKR {parseFloat(order.subtotal).toLocaleString()}</td>
                                    <td className="px-4 py-3.5 text-sm text-gray-500 whitespace-nowrap">PKR {parseFloat(order.tax_amount).toLocaleString()}</td>
                                    <td className="px-4 py-3.5 text-sm font-bold text-gray-800 whitespace-nowrap">PKR {parseFloat(order.total_amount).toLocaleString()}</td>
                                    <td className="px-4 py-3.5">
                                      <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-semibold whitespace-nowrap ${STATUS_BADGE[order.status] || 'bg-gray-100 text-gray-500'}`}>
                                        <div className="w-1.5 h-1.5 rounded-full bg-current opacity-60" />
                                        {order.status?.replace('_', ' ')}
                                      </span>
                                    </td>
                                    <td className="px-4 py-3.5 text-xs text-gray-400 whitespace-nowrap font-mono">
                                      {new Date(order.created_at).toLocaleString('en-PK', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' })}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                        <div className="px-4 py-3 bg-gray-50/80 border-t border-gray-100 flex items-center justify-between">
                          <p className="text-xs text-gray-400 font-medium">{ordersList.length} orders shown</p>
                          <p className="text-xs font-bold text-gray-700">
                            Completed Total: PKR {ordersList.filter(o => o.status === 'completed').reduce((s, o) => s + parseFloat(o.total_amount || 0), 0).toLocaleString()}
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </Layout>
    </>
  );
}