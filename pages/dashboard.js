// PATH: pages/dashboard.js

import { useState, useEffect } from 'react';
import Head from 'next/head';
import Layout from '../components/layout/Layout';
import {
  ShoppingCart, LayoutGrid, ChefHat, FileText, UtensilsCrossed,
  BarChart2, ClipboardList, Banknote, Clock, RefreshCw, ArrowRight,
  Package, Bike, Trophy, TrendingUp, TrendingDown,
  CheckCircle2, XCircle, Users, Percent, AlertCircle
} from 'lucide-react';

// ─── Quick Actions — light pastel cards ───────────────────────────────────────
const quickActions = [
  { label: 'New Order',       href: '/orders/new', icon: ShoppingCart,    bg: 'bg-orange-50',  border: 'border-orange-200',  icon_color: 'text-orange-500',  text: 'text-orange-700'  },
  { label: 'View Tables',     href: '/tables',     icon: LayoutGrid,      bg: 'bg-blue-50',    border: 'border-blue-200',    icon_color: 'text-blue-500',    text: 'text-blue-700'    },
  { label: 'Kitchen Display', href: '/kitchen',    icon: ChefHat,         bg: 'bg-emerald-50', border: 'border-emerald-200', icon_color: 'text-emerald-500', text: 'text-emerald-700' },
  { label: 'Billing',         href: '/billing',    icon: FileText,        bg: 'bg-violet-50',  border: 'border-violet-200',  icon_color: 'text-violet-500',  text: 'text-violet-700'  },
  { label: 'Menu Items',      href: '/menu',       icon: UtensilsCrossed, bg: 'bg-pink-50',    border: 'border-pink-200',    icon_color: 'text-pink-500',    text: 'text-pink-700'    },
  { label: 'Reports',         href: '/reports',    icon: BarChart2,       bg: 'bg-teal-50',    border: 'border-teal-200',    icon_color: 'text-teal-500',    text: 'text-teal-700'    },
];

// ─── Status badge styles ───────────────────────────────────────────────────────
const STATUS = {
  pending:    { bg: 'bg-amber-50',   text: 'text-amber-700',   border: 'border-amber-200',   dot: 'bg-amber-400',   label: 'Pending'    },
  in_kitchen: { bg: 'bg-blue-50',    text: 'text-blue-700',    border: 'border-blue-200',    dot: 'bg-blue-400',    label: 'In Kitchen' },
  ready:      { bg: 'bg-violet-50',  text: 'text-violet-700',  border: 'border-violet-200',  dot: 'bg-violet-400',  label: 'Ready'      },
  served:     { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-400', label: 'Served'     },
  completed:  { bg: 'bg-gray-100',   text: 'text-gray-600',    border: 'border-gray-200',    dot: 'bg-gray-400',    label: 'Completed'  },
  cancelled:  { bg: 'bg-red-50',     text: 'text-red-600',     border: 'border-red-200',     dot: 'bg-red-400',     label: 'Cancelled'  },
};

const ORDER_TYPE = {
  dine_in:  { icon: LayoutGrid, label: 'Dine In',  color: 'text-blue-500'    },
  takeaway: { icon: Package,    label: 'Takeaway', color: 'text-orange-500'  },
  delivery: { icon: Bike,       label: 'Delivery', color: 'text-emerald-500' },
};

// ─── Donut Ring SVG ───────────────────────────────────────────────────────────
function DonutRing({ pct = 65, color = '#f97316', size = 58, thickness = 5 }) {
  const r    = (size - thickness) / 2;
  const circ = 2 * Math.PI * r;
  const fill = Math.max((pct / 100) * circ, 0);
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)', display:'block' }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#f1f5f9" strokeWidth={thickness} />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color}   strokeWidth={thickness}
        strokeDasharray={`${fill} ${circ - fill}`} strokeLinecap="round" />
    </svg>
  );
}

// ─── Mini Sparkline SVG ───────────────────────────────────────────────────────
function Sparkline({ values = [], color = '#22c55e', w = 80, h = 32 }) {
  const pts = values.length >= 2 ? values : [20, 35, 25, 55, 38, 62, 48, 70];
  const hi  = Math.max(...pts); const lo = Math.min(...pts); const rng = hi - lo || 1;
  const coords = pts.map((v, i) => ({
    x: (i / (pts.length - 1)) * w,
    y: h - 4 - ((v - lo) / rng) * (h - 8),
  }));
  const line = coords.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const area = line + ` L${w},${h} L0,${h} Z`;
  const gid  = `sp_${color.replace(/[^a-z0-9]/gi,'')}`;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0"    />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gid})`} />
      <path d={line}  fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ─── Skeleton loader ──────────────────────────────────────────────────────────
function Skeleton({ className = '' }) {
  return <div className={`bg-gray-100 rounded-lg animate-pulse ${className}`} />;
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export default function Dashboard() {
  const [data,       setData]       = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error,      setError]      = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const load = async (manual = false) => {
    if (manual) setRefreshing(true);
    setError(null);
    try {
      const res = await fetch('/api/dashboard');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setData(json);
      setLastUpdated(new Date());
    } catch (e) {
      console.error('Dashboard fetch error:', e);
      setError(e.message);
    } finally {
      setLoading(false);
      if (manual) setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
    const iv = setInterval(load, 60000);
    return () => clearInterval(iv);
  }, []);

  // Safely pull values from API response
  const orders   = data?.orders  || {};
  const tables   = data?.tables  || {};
  const revenue  = parseFloat(orders.revenue || 0);
  const totalOrders  = parseInt(orders.total_orders   || 0, 10);
  const pendingOrders = parseInt(orders.pending_orders || 0, 10);
  const menuCount     = parseInt(data?.menuCount       || 0, 10);
  const custCount     = parseInt(data?.customerCount   || 0, 10);
  const tableTotal    = parseInt(tables.total    || 0, 10);
  const tableOccupied = parseInt(tables.occupied || 0, 10);
  const tableAvail    = parseInt(tables.available || 0, 10);
  const tableReserved = parseInt(tables.reserved || 0, 10);
  const occupancy     = tableTotal > 0 ? Math.round((tableOccupied / tableTotal) * 100) : 0;

  // Revenue chart data
  const dailyRev   = Array.isArray(data?.dailyRevenue) ? data.dailyRevenue : [];
  const chartVals  = dailyRev.map(d => parseFloat(d.revenue || 0));
  const useChart   = chartVals.length >= 2;
  const demoVals   = [80, 95, 72, 130, 105, 160, 128, 175, 142, 190, 155, 210, 168, 225];
  const plotVals   = useChart ? chartVals : demoVals;
  const plotDates  = useChart ? dailyRev.map(d => d.date) : [];

  // chart SVG constants
  const W=500, H=170, PL=44, PB=28, PT=10;
  const cW = W-PL, cH = H-PB-PT;
  const pMax = Math.max(...plotVals) * 1.15 || 250;
  const px   = i => PL + (i / Math.max(plotVals.length-1, 1)) * cW;
  const py   = v => PT + cH - (v / pMax) * cH;
  const linePath = plotVals.map((v,i) => `${i?'L':'M'}${px(i).toFixed(1)},${py(v).toFixed(1)}`).join(' ');
  const areaPath = linePath + ` L${px(plotVals.length-1).toFixed(1)},${H-PB} L${px(0).toFixed(1)},${H-PB} Z`;
  const yTicks   = [0.25, 0.5, 0.75, 1].map(f => Math.round(pMax * f));
  const xStep    = Math.max(1, Math.floor(plotVals.length / 6));
  const MON      = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  const fmtRevenue = revenue >= 1000000
    ? `PKR ${(revenue/1000000).toFixed(1)}M`
    : revenue >= 1000
    ? `PKR ${(revenue/1000).toFixed(1)}k`
    : `PKR ${revenue.toLocaleString()}`;

  const topItems    = Array.isArray(data?.topItems)    ? data.topItems    : [];
  const recentOrders = Array.isArray(data?.recentOrders) ? data.recentOrders : [];

  const statCards = [
    { label: 'Total Menu Items',  value: menuCount,    sub: 'active items',   icon: UtensilsCrossed, ring_color: '#f97316', ring_pct: Math.min((menuCount/100)*100, 100) || 65, accent: 'text-orange-500', iconBg: 'bg-orange-50' },
    { label: "Today's Revenue",   value: fmtRevenue,   sub: 'earned today',   icon: Banknote,        ring_color: '#10b981', ring_pct: Math.min((revenue/50000)*100, 100) || 40, accent: 'text-emerald-500', iconBg: 'bg-emerald-50' },
    { label: "Today's Orders",    value: totalOrders,  sub: 'orders placed',  icon: ClipboardList,   ring_color: '#3b82f6', ring_pct: Math.min((totalOrders/50)*100, 100) || 30, accent: 'text-blue-500', iconBg: 'bg-blue-50' },
    { label: 'Total Customers',   value: custCount,    sub: 'registered',     icon: Users,           ring_color: '#8b5cf6', ring_pct: Math.min((custCount/200)*100, 100) || 55, accent: 'text-violet-500', iconBg: 'bg-violet-50' },
  ];

  return (
    <>
      <Head><title>Dashboard — RestoPOS</title></Head>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        .db * { font-family: 'Plus Jakarta Sans', sans-serif; }
        .card { background:#fff; border-radius:16px; border:1px solid #f1f5f9; box-shadow:0 1px 4px rgba(0,0,0,0.04); transition:box-shadow 0.2s, transform 0.2s; }
        .card:hover { box-shadow:0 4px 20px rgba(0,0,0,0.07); transform:translateY(-1px); }
        .qa-card { border-radius:14px; border:1.5px solid; transition:box-shadow 0.18s, transform 0.18s; }
        .qa-card:hover { box-shadow:0 4px 18px rgba(0,0,0,0.08); transform:translateY(-2px); }
      `}</style>

      <Layout>
        <div className="db space-y-5 bg-gray-50 min-h-screen p-0">

          {/* ── HEADER ── */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Dashboard</h1>
              <p className="text-sm text-gray-400 mt-0.5">
                {new Date().toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}
                {lastUpdated && <span className="ml-2 text-gray-300">· Updated {lastUpdated.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</span>}
              </p>
            </div>
            <button
              onClick={() => load(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-orange-600 bg-white border border-gray-200 hover:border-orange-300 px-4 py-2.5 rounded-xl transition-all shadow-sm active:scale-95 disabled:opacity-60"
            >
              <RefreshCw size={14} className={refreshing ? 'animate-spin text-orange-500' : ''} />
              {refreshing ? 'Refreshing…' : 'Refresh'}
            </button>
          </div>

          {/* Error banner */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
              <AlertCircle size={15} /> Failed to load data: {error}
              <button onClick={() => load(true)} className="ml-auto text-xs font-bold underline">Retry</button>
            </div>
          )}

          {/* ── STAT CARDS ── */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map(card => {
              const Icon = card.icon;
              return (
                <div key={card.label} className="card p-5 flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">{card.label}</p>
                    {loading
                      ? <Skeleton className="h-8 w-24 mb-1" />
                      : <p className="text-[1.65rem] font-extrabold text-gray-900 leading-none">{card.value}</p>
                    }
                    <p className="text-xs text-gray-400 mt-1">{card.sub}</p>
                  </div>
                  <div className="relative flex-shrink-0">
                    <DonutRing pct={loading ? 0 : card.ring_pct} color={card.ring_color} size={58} thickness={5} />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className={`w-8 h-8 ${card.iconBg} rounded-full flex items-center justify-center`}>
                        <Icon size={15} className={card.accent} />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ── TRENDING + REVENUE ── */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

            {/* Trending Items */}
            <div className="lg:col-span-2 card p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-gray-800 text-base">Trending Items</h2>
                <a href="/reports" className="text-xs font-semibold text-orange-500 bg-orange-50 hover:bg-orange-100 px-3 py-1.5 rounded-lg transition-colors inline-flex items-center gap-1">
                  View all <ArrowRight size={11} />
                </a>
              </div>
              {loading ? (
                <div className="space-y-3">{[1,2,3,4,5].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
              ) : topItems.length === 0 ? (
                <div className="text-center py-10 text-gray-300">
                  <UtensilsCrossed size={32} className="mx-auto mb-2 opacity-40" />
                  <p className="text-sm font-medium text-gray-400">No sales data yet</p>
                  <p className="text-xs text-gray-300 mt-1">Complete orders to see trends</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {topItems.map((item, i) => {
                    const maxQ = topItems[0]?.qty || 1;
                    const pct  = Math.round((item.qty / maxQ) * 100);
                    const up   = i !== 1;
                    const rankBg = ['bg-amber-100 text-amber-600', 'bg-slate-100 text-slate-500', 'bg-orange-100 text-orange-500'];
                    return (
                      <div key={i} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors">
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 ${rankBg[i] || 'bg-gray-100 text-gray-400'}`}>
                          {i < 3 ? ['🥇','🥈','🥉'][i] : `#${i+1}`}
                        </div>
                        <div className="w-9 h-9 rounded-xl bg-orange-50 flex items-center justify-center text-lg flex-shrink-0">🍽️</div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-800 truncate">{item.name}</p>
                          <p className="text-xs text-orange-500 font-medium">PKR {parseFloat(item.revenue || 0).toLocaleString()}</p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <div className={`flex items-center gap-0.5 justify-end text-xs font-bold ${up ? 'text-emerald-500' : 'text-red-400'}`}>
                            {up ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                            <span>{item.qty} sold</span>
                          </div>
                          <span className={`text-xs font-semibold ${up ? 'text-emerald-500' : 'text-red-400'}`}>
                            {up ? '+' : '-'}{pct}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Revenue Chart */}
            <div className="lg:col-span-3 card p-5">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h2 className="font-bold text-gray-800 text-base">Revenue Overview</h2>
                  <p className="text-xs text-gray-400 mt-0.5">Monthly daily revenue{!useChart ? ' (demo data)' : ''}</p>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <span className="w-2 h-2 rounded-full bg-blue-400 inline-block" />Daily Revenue
                </div>
              </div>

              {loading ? (
                <Skeleton className="h-44 w-full mt-2" />
              ) : (
                <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 170 }}>
                  <defs>
                    <linearGradient id="revArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%"   stopColor="#3b82f6" stopOpacity="0.18" />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>
                  {/* Grid + Y labels */}
                  {yTicks.map(v => (
                    <g key={v}>
                      <line x1={PL} y1={py(v)} x2={W} y2={py(v)} stroke="#f1f5f9" strokeWidth="1" />
                      <text x={PL-6} y={py(v)+4} textAnchor="end" fontSize="9" fill="#cbd5e1">
                        {v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}
                      </text>
                    </g>
                  ))}
                  {/* X labels */}
                  {plotVals.map((_, i) => i % xStep === 0 && (
                    <text key={i} x={px(i)} y={H-8} textAnchor="middle" fontSize="9" fill="#cbd5e1">
                      {useChart && plotDates[i]
                        ? new Date(plotDates[i]).toLocaleDateString('en', { month: 'short', day: 'numeric' })
                        : MON[Math.floor((i / plotVals.length) * 7) % 12]}
                    </text>
                  ))}
                  {/* Area + Line */}
                  <path d={areaPath} fill="url(#revArea)" />
                  <path d={linePath} fill="none" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  {/* Last point */}
                  <circle cx={px(plotVals.length-1)} cy={py(plotVals[plotVals.length-1])} r="4" fill="#3b82f6" />
                  <circle cx={px(plotVals.length-1)} cy={py(plotVals[plotVals.length-1])} r="8" fill="#3b82f6" fillOpacity="0.15" />
                </svg>
              )}

              {/* Summary row */}
              <div className="pt-3 mt-1 border-t border-gray-50 grid grid-cols-3 gap-3">
                {[
                  { label: "Today's Revenue", val: fmtRevenue,    dot: 'bg-blue-500'    },
                  { label: 'Total Orders',    val: totalOrders,   dot: 'bg-emerald-400' },
                  { label: 'Pending',         val: pendingOrders, dot: 'bg-amber-400'   },
                ].map(s => (
                  <div key={s.label} className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${s.dot} flex-shrink-0`} />
                    <div>
                      <p className="text-sm font-bold text-gray-800">{loading ? '—' : s.val}</p>
                      <p className="text-xs text-gray-400">{s.label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── QUICK ACTIONS — light pastel ── */}
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Quick Actions</p>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {quickActions.map(qa => {
                const Icon = qa.icon;
                return (
                  <a key={qa.label} href={qa.href}
                    className={`qa-card ${qa.bg} ${qa.border} p-4 flex flex-col items-center gap-2.5 bg-opacity-60`}>
                    <div className={`w-11 h-11 bg-white rounded-xl flex items-center justify-center shadow-sm`}>
                      <Icon size={20} className={qa.icon_color} />
                    </div>
                    <span className={`text-xs font-bold text-center leading-tight ${qa.text}`}>{qa.label}</span>
                  </a>
                );
              })}
            </div>
          </div>

          {/* ── BOTTOM ROW: Recent Orders + Right Panel ── */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 pb-6">

            {/* Recent Orders */}
            <div className="lg:col-span-3 card p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-gray-800 flex items-center gap-2">
                  <div className="w-6 h-6 bg-orange-100 rounded-lg flex items-center justify-center">
                    <ClipboardList size={13} className="text-orange-500" />
                  </div>
                  Recent Orders
                </h2>
                <a href="/orders" className="inline-flex items-center gap-1 text-xs font-semibold text-orange-500 bg-orange-50 hover:bg-orange-100 px-3 py-1.5 rounded-lg transition-colors">
                  View all <ArrowRight size={11} />
                </a>
              </div>

              {/* Table header */}
              <div className="grid grid-cols-12 text-xs font-semibold text-gray-300 uppercase tracking-wider px-3 pb-2 mb-1 border-b border-gray-50">
                <span className="col-span-5">Order</span>
                <span className="col-span-2">Type</span>
                <span className="col-span-3 text-right">Amount</span>
                <span className="col-span-2 text-right">Status</span>
              </div>

              {loading ? (
                <div className="space-y-2 pt-2">{[1,2,3,4].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
              ) : recentOrders.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-12 h-12 bg-gray-50 rounded-2xl mx-auto mb-3 flex items-center justify-center">
                    <ClipboardList size={20} className="text-gray-200" />
                  </div>
                  <p className="text-sm font-medium text-gray-400">No orders today yet</p>
                  <a href="/orders/new" className="inline-flex items-center gap-1 text-orange-500 text-sm font-semibold hover:text-orange-600 mt-2">
                    <ShoppingCart size={12} /> Create first order
                  </a>
                </div>
              ) : (
                <div className="space-y-0.5 pt-1">
                  {recentOrders.map(ord => {
                    const st = STATUS[ord.status] || STATUS.pending;
                    const ot = ORDER_TYPE[ord.order_type] || ORDER_TYPE.dine_in;
                    const OTIcon = ot.icon;
                    return (
                      <div key={ord.id} className="grid grid-cols-12 items-center px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors">
                        <div className="col-span-5 flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 bg-orange-50 rounded-xl flex items-center justify-center flex-shrink-0 text-sm">🧾</div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-orange-500 truncate">{ord.order_number}</p>
                            <p className="text-xs text-gray-400 truncate">
                              {ord.order_type === 'dine_in' ? `Table ${ord.table_number || '?'}` : (ord.customer_name || ot.label)}
                            </p>
                          </div>
                        </div>
                        <div className="col-span-2 flex items-center gap-1">
                          <OTIcon size={11} className={ot.color} />
                          <span className="text-xs text-gray-500 font-medium">{ot.label}</span>
                        </div>
                        <div className="col-span-3 text-right">
                          <p className="text-sm font-bold text-gray-800">PKR {parseFloat(ord.total_amount || 0).toLocaleString()}</p>
                          <p className="text-xs text-gray-400">{ord.item_count} item{ord.item_count !== 1 ? 's' : ''}</p>
                        </div>
                        <div className="col-span-2 flex justify-end">
                          <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-semibold border ${st.bg} ${st.text} ${st.border}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${st.dot} flex-shrink-0`} />
                            {st.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Panel */}
            <div className="lg:col-span-2 flex flex-col gap-4">

              {/* Total Sale card */}
              <div className="card p-4 flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Sale</p>
                  {loading
                    ? <Skeleton className="h-8 w-28 mt-1 mb-1" />
                    : <p className="text-2xl font-extrabold text-gray-900 mt-1">{fmtRevenue}</p>
                  }
                  <p className="text-xs text-gray-400 mt-0.5">
                    {loading ? '—' : `${totalOrders} orders today`}{' '}
                    <a href="/reports" className="text-orange-500 font-semibold hover:underline">View Report</a>
                  </p>
                </div>
                <div className="flex-shrink-0 pt-1">
                  <Sparkline
                    values={dailyRev.slice(-8).map(d => parseFloat(d.revenue || 0))}
                    color="#22c55e" w={80} h={36}
                  />
                  <p className="text-xs text-emerald-500 font-semibold text-center mt-0.5">Revenue trend</p>
                </div>
              </div>

              {/* Table Status */}
              <div className="card p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-gray-800 text-sm">Table Status</h3>
                  <a href="/tables" className="text-xs font-semibold text-orange-500 hover:text-orange-600 inline-flex items-center gap-1">
                    Manage <ArrowRight size={10} />
                  </a>
                </div>
                {loading ? (
                  <div className="grid grid-cols-3 gap-2">{[1,2,3].map(i => <Skeleton key={i} className="h-16" />)}</div>
                ) : tableTotal === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-3">
                    No tables — <a href="/tables" className="text-orange-500 font-semibold">Add tables</a>
                  </p>
                ) : (
                  <>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { label: 'Available', val: tableAvail,    bg: 'bg-emerald-50 border border-emerald-100', text: 'text-emerald-700' },
                        { label: 'Occupied',  val: tableOccupied, bg: 'bg-red-50 border border-red-100',         text: 'text-red-700'     },
                        { label: 'Reserved',  val: tableReserved, bg: 'bg-amber-50 border border-amber-100',     text: 'text-amber-700'   },
                      ].map(item => (
                        <div key={item.label} className={`${item.bg} rounded-xl py-3 text-center`}>
                          <p className={`text-xl font-extrabold ${item.text}`}>{item.val}</p>
                          <p className={`text-xs font-semibold ${item.text} opacity-80 mt-0.5`}>{item.label}</p>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3">
                      <div className="flex justify-between text-xs text-gray-400 mb-1.5">
                        <span className="font-semibold flex items-center gap-1"><Percent size={10} /> Occupancy</span>
                        <span className="font-bold text-gray-600">{occupancy}%</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-2 rounded-full transition-all duration-700 ${
                            occupancy > 75 ? 'bg-gradient-to-r from-red-400 to-rose-400' :
                            occupancy > 40 ? 'bg-gradient-to-r from-orange-400 to-amber-300' :
                                             'bg-gradient-to-r from-emerald-400 to-teal-300'
                          }`}
                          style={{ width: `${occupancy}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-400 mt-1">{tableOccupied} of {tableTotal} tables occupied</p>
                    </div>
                  </>
                )}
              </div>

              {/* Pending Orders — light orange card (NOT dark) */}
              <div className="rounded-2xl border-2 border-orange-100 bg-orange-50 p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center shadow-sm">
                    <Clock size={16} className="text-orange-500" />
                  </div>
                  <Sparkline
                    values={[2, 5, 3, 8, 6, 4, 9, pendingOrders || 3]}
                    color="#f97316" w={64} h={26}
                  />
                </div>
                <p className="text-3xl font-extrabold text-orange-600">{loading ? '—' : pendingOrders}</p>
                <p className="text-sm font-semibold text-orange-500 mt-0.5">Pending Orders</p>
                <a href="/orders" className="inline-flex items-center gap-1 text-xs text-orange-400 hover:text-orange-600 font-semibold mt-2 transition-colors">
                  View all orders <ArrowRight size={10} />
                </a>
              </div>

            </div>
          </div>

        </div>
      </Layout>
    </>
  );
}
