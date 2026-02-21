// PATH: pages/orders/index.js

import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '../../components/layout/Layout';
import {
  Plus, Search, Filter, Calendar, X,
  ClipboardList, Clock, CheckCircle2, XCircle, ChefHat,
  UtensilsCrossed, Package, Bike, LayoutGrid,
  Banknote, Receipt, User, Hash, Tag,
  ArrowRight, ChevronRight, Eye, TrendingUp,
  AlertCircle, RefreshCw
} from 'lucide-react';

// ─── Status configuration ─────────────────────────────────────────────────────
const STATUS = {
  pending:    { label: 'Pending',    bg: 'bg-amber-50',   text: 'text-amber-700',   border: 'border-amber-200',   dot: 'bg-amber-400',   icon: Clock,           row: 'border-l-amber-400'   },
  in_kitchen: { label: 'In Kitchen', bg: 'bg-blue-50',    text: 'text-blue-700',    border: 'border-blue-200',    dot: 'bg-blue-400',    icon: ChefHat,         row: 'border-l-blue-400'    },
  ready:      { label: 'Ready',      bg: 'bg-violet-50',  text: 'text-violet-700',  border: 'border-violet-200',  dot: 'bg-violet-400',  icon: CheckCircle2,    row: 'border-l-violet-400'  },
  served:     { label: 'Served',     bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-400', icon: UtensilsCrossed, row: 'border-l-emerald-400' },
  completed:  { label: 'Completed',  bg: 'bg-gray-100',   text: 'text-gray-600',    border: 'border-gray-200',    dot: 'bg-gray-400',    icon: CheckCircle2,    row: 'border-l-gray-300'    },
  cancelled:  { label: 'Cancelled',  bg: 'bg-red-50',     text: 'text-red-600',     border: 'border-red-200',     dot: 'bg-red-400',     icon: XCircle,         row: 'border-l-red-300'     },
};

// ─── Order type configuration ─────────────────────────────────────────────────
const ORDER_TYPE = {
  dine_in:  { label: 'Dine In',  icon: LayoutGrid, color: 'text-blue-500',    bg: 'bg-blue-50',    border: 'border-blue-100'    },
  takeaway: { label: 'Takeaway', icon: Package,    color: 'text-orange-500',  bg: 'bg-orange-50',  border: 'border-orange-100'  },
  delivery: { label: 'Delivery', icon: Bike,       color: 'text-emerald-500', bg: 'bg-emerald-50', border: 'border-emerald-100' },
};

const STATUS_FLOW = ['pending', 'in_kitchen', 'ready', 'served', 'completed'];

// ─── Status Badge ─────────────────────────────────────────────────────────────
function StatusBadge({ status, size = 'md' }) {
  const s    = STATUS[status] || STATUS.pending;
  const Icon = s.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 font-semibold rounded-full border whitespace-nowrap
      ${size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-xs px-2.5 py-1'}
      ${s.bg} ${s.text} ${s.border}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${s.dot}`} />
      {s.label}
    </span>
  );
}

// ─── Order Type Tag ───────────────────────────────────────────────────────────
function TypeTag({ type }) {
  const t    = ORDER_TYPE[type] || ORDER_TYPE.dine_in;
  const Icon = t.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg border ${t.bg} ${t.color} ${t.border}`}>
      <Icon size={11} />
      {t.label}
    </span>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────
function Skeleton({ className = '' }) {
  return <div className={`bg-gray-100 rounded-lg animate-pulse ${className}`} />;
}

// ─── Filter pill button ───────────────────────────────────────────────────────
function FilterPill({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`text-xs font-bold px-3.5 py-1.5 rounded-lg transition-all whitespace-nowrap ${
        active
          ? 'bg-orange-500 text-white shadow-sm shadow-orange-200'
          : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
      }`}
    >
      {children}
    </button>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function OrdersPage() {
  const router = useRouter();

  const [orders,       setOrders]       = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [refreshing,   setRefreshing]   = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType,   setFilterType]   = useState('all');
  const [filterDate,   setFilterDate]   = useState('');
  const [search,       setSearch]       = useState('');
  const [detailOrder,  setDetailOrder]  = useState(null);

  // ── Data fetching ────────────────────────────────────────────────────────────
  const fetchOrders = async (manual = false) => {
    if (manual) setRefreshing(true); else setLoading(true);
    const params = new URLSearchParams();
    if (filterStatus !== 'all') params.set('status', filterStatus);
    if (filterType   !== 'all') params.set('order_type', filterType);
    if (filterDate)             params.set('date', filterDate);
    try {
      const res  = await fetch('/api/orders?' + params.toString());
      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { fetchOrders(); }, [filterStatus, filterType, filterDate]);

  const openDetail = async (id) => {
    setDetailOrder({ loading: true });
    try {
      const res  = await fetch(`/api/orders/${id}`);
      const data = await res.json();
      setDetailOrder(data);
    } catch (e) { setDetailOrder(null); }
  };

  const updateStatus = async (id, status) => {
    await fetch(`/api/orders/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    fetchOrders();
    if (detailOrder?.id === id) openDetail(id);
  };

  // ── Client-side search ────────────────────────────────────────────────────────
  const filtered = orders.filter(o => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      o.order_number?.toLowerCase().includes(q) ||
      o.customer_name?.toLowerCase().includes(q) ||
      String(o.table_number || '').includes(q)
    );
  });

  // ── Derived stats ────────────────────────────────────────────────────────────
  const totalRevenue   = orders.filter(o => o.status === 'completed').reduce((s, o) => s + parseFloat(o.total_amount || 0), 0);
  const activeCount    = orders.filter(o => ['pending','in_kitchen','ready'].includes(o.status)).length;
  const completedCount = orders.filter(o => o.status === 'completed').length;
  const cancelledCount = orders.filter(o => o.status === 'cancelled').length;

  const countByStatus = (s) => orders.filter(o => o.status === s).length;

  const statCards = [
    {
      label: 'Total Orders', value: orders.length,
      icon: ClipboardList, accent: 'text-blue-600', iconBg: 'bg-blue-50', bar: 'bg-blue-400',
    },
    {
      label: 'Active Orders', value: activeCount,
      icon: Clock, accent: 'text-amber-600', iconBg: 'bg-amber-50', bar: 'bg-amber-400',
    },
    {
      label: 'Completed', value: completedCount,
      icon: CheckCircle2, accent: 'text-emerald-600', iconBg: 'bg-emerald-50', bar: 'bg-emerald-400',
    },
    {
      label: 'Revenue (PKR)', value: totalRevenue >= 1000 ? `${(totalRevenue / 1000).toFixed(1)}k` : totalRevenue.toLocaleString(),
      icon: Banknote, accent: 'text-orange-600', iconBg: 'bg-orange-50', bar: 'bg-orange-400',
    },
  ];

  return (
    <>
      <Head><title>Orders — RestoPOS</title></Head>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        .pg * { font-family: 'Plus Jakarta Sans', sans-serif; }
        .card { background: #fff; border-radius: 16px; border: 1px solid #f1f5f9; box-shadow: 0 1px 4px rgba(0,0,0,0.04); }
        .trow { transition: background 0.1s; cursor: default; }
        .trow:hover { background: #fffbf7; }
        .modal-scroll::-webkit-scrollbar { width: 4px; }
        .modal-scroll::-webkit-scrollbar-track { background: transparent; }
        .modal-scroll::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 4px; }
      `}</style>

      <Layout>
        <div className="pg space-y-5">

          {/* ── PAGE HEADER ──────────────────────────────────────────────────── */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2.5">
                <div className="w-9 h-9 bg-orange-50 border border-orange-100 rounded-xl flex items-center justify-center">
                  <ClipboardList size={17} className="text-orange-500" />
                </div>
                Orders
              </h1>
              <p className="text-sm text-gray-400 font-medium mt-1 ml-11">
                {loading ? 'Loading…' : `${filtered.length} order${filtered.length !== 1 ? 's' : ''} shown`}
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => fetchOrders(true)}
                disabled={refreshing}
                className="w-9 h-9 bg-white border border-gray-200 rounded-xl flex items-center justify-center text-gray-400 hover:text-orange-500 hover:border-orange-200 transition-all disabled:opacity-50"
              >
                <RefreshCw size={14} className={refreshing ? 'animate-spin text-orange-500' : ''} />
              </button>
              <button
                onClick={() => router.push('/orders/new')}
                className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-sm shadow-orange-100"
              >
                <Plus size={15} />
                New Order
              </button>
            </div>
          </div>

          {/* ── STAT CARDS ───────────────────────────────────────────────────── */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map(s => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="card p-4 flex items-center gap-3 overflow-hidden relative">
                  {/* Left accent bar */}
                  <div className={`absolute left-0 top-0 bottom-0 w-1 ${s.bar} rounded-l-2xl`} />
                  <div className={`w-10 h-10 ${s.iconBg} rounded-xl flex items-center justify-center flex-shrink-0 ml-2`}>
                    <Icon size={18} className={s.accent} />
                  </div>
                  <div className="min-w-0 flex-1">
                    {loading
                      ? <Skeleton className="h-7 w-16 mb-1" />
                      : <p className="text-xl font-extrabold text-gray-900 leading-tight">{s.value}</p>
                    }
                    <p className="text-xs text-gray-400 font-medium">{s.label}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ── FILTERS ──────────────────────────────────────────────────────── */}
          <div className="card p-4 space-y-3.5">

            {/* Row 1: Search + dropdowns + date */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Search */}
              <div className="relative flex-1 min-w-[180px] max-w-sm">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search order # or customer…"
                  className="w-full pl-8 pr-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-300 bg-gray-50 placeholder-gray-400"
                />
                {search && (
                  <button onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    <X size={12} />
                  </button>
                )}
              </div>

              {/* Order type dropdown */}
              <div className="relative">
                <Tag size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <select
                  value={filterType}
                  onChange={e => setFilterType(e.target.value)}
                  className="pl-8 pr-8 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-300 bg-white appearance-none cursor-pointer"
                >
                  <option value="all">All Types</option>
                  {Object.entries(ORDER_TYPE).map(([k, v]) => (
                    <option key={k} value={k}>{v.label}</option>
                  ))}
                </select>
              </div>

              {/* Date picker */}
              <div className="relative">
                <Calendar size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input
                  type="date"
                  value={filterDate}
                  onChange={e => setFilterDate(e.target.value)}
                  className="pl-8 pr-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-300 bg-white cursor-pointer"
                />
              </div>

              {filterDate && (
                <button
                  onClick={() => setFilterDate('')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 px-3 py-2.5 rounded-xl transition-colors"
                >
                  <X size={11} /> Clear date
                </button>
              )}
            </div>

            {/* Row 2: Status filter pills */}
            <div className="flex flex-wrap gap-2">
              <FilterPill active={filterStatus === 'all'} onClick={() => setFilterStatus('all')}>
                All <span className="ml-1 opacity-70">({orders.length})</span>
              </FilterPill>
              {[
                { key: 'pending',    label: 'Pending'    },
                { key: 'in_kitchen', label: 'In Kitchen' },
                { key: 'ready',      label: 'Ready'      },
                { key: 'served',     label: 'Served'     },
                { key: 'completed',  label: 'Completed'  },
                { key: 'cancelled',  label: 'Cancelled'  },
              ].map(tab => (
                <FilterPill key={tab.key} active={filterStatus === tab.key} onClick={() => setFilterStatus(tab.key)}>
                  {tab.label}
                  <span className={`ml-1 opacity-70`}>({countByStatus(tab.key)})</span>
                </FilterPill>
              ))}
            </div>
          </div>

          {/* ── ORDERS TABLE ─────────────────────────────────────────────────── */}
          <div className="card overflow-hidden">
            {loading ? (
              <div className="p-6 space-y-3">
                {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-14 w-full" />)}
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-20">
                <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <ClipboardList size={28} className="text-gray-200" />
                </div>
                <p className="text-sm font-bold text-gray-400">No orders found</p>
                <p className="text-xs text-gray-300 mt-1">Try adjusting your filters or create a new order</p>
                <button
                  onClick={() => router.push('/orders/new')}
                  className="inline-flex items-center gap-1.5 text-orange-500 text-sm font-bold hover:text-orange-600 mt-3 bg-orange-50 px-4 py-2 rounded-xl"
                >
                  <Plus size={13} /> New Order
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100">
                      {[
                        { label: 'Order #',           w: '' },
                        { label: 'Type',              w: '' },
                        { label: 'Table / Customer',  w: '' },
                        { label: 'Items',             w: '' },
                        { label: 'Total',             w: '' },
                        { label: 'Status',            w: '' },
                        { label: 'Time',              w: '' },
                        { label: 'Actions',           w: '' },
                      ].map(h => (
                        <th
                          key={h.label}
                          className="text-left px-4 py-3.5 text-xs font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap"
                        >
                          {h.label}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {filtered.map((order, idx) => {
                      const tc         = ORDER_TYPE[order.order_type] || ORDER_TYPE.dine_in;
                      const sc         = STATUS[order.status]         || STATUS.pending;
                      const OTIcon     = tc.icon;
                      const nextStatus = STATUS_FLOW[STATUS_FLOW.indexOf(order.status) + 1];
                      const nextCfg    = STATUS[nextStatus];

                      return (
                        <tr
                          key={order.id}
                          className={`trow border-b border-gray-50 border-l-4 ${sc.row} ${idx % 2 !== 0 ? 'bg-gray-50/40' : 'bg-white'}`}
                        >
                          {/* Order # */}
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 bg-orange-50 border border-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                <Receipt size={11} className="text-orange-400" />
                              </div>
                              <span className="text-sm font-bold text-orange-500 whitespace-nowrap">
                                {order.order_number}
                              </span>
                            </div>
                          </td>

                          {/* Type */}
                          <td className="px-4 py-3.5">
                            <TypeTag type={order.order_type} />
                          </td>

                          {/* Table / Customer */}
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-1.5 text-sm text-gray-700 font-semibold">
                              {order.order_type === 'dine_in' ? (
                                <>
                                  <LayoutGrid size={11} className="text-gray-400 flex-shrink-0" />
                                  Table {order.table_number || '—'}
                                </>
                              ) : (
                                <>
                                  <User size={11} className="text-gray-400 flex-shrink-0" />
                                  <span className="truncate max-w-[120px]">{order.customer_name || '—'}</span>
                                </>
                              )}
                            </div>
                          </td>

                          {/* Items */}
                          <td className="px-4 py-3.5">
                            <span className="text-sm text-gray-500 font-medium">
                              {order.item_count} item{order.item_count !== 1 ? 's' : ''}
                            </span>
                          </td>

                          {/* Total */}
                          <td className="px-4 py-3.5">
                            <span className="text-sm font-extrabold text-gray-900 whitespace-nowrap">
                              PKR {parseFloat(order.total_amount || 0).toLocaleString()}
                            </span>
                          </td>

                          {/* Status */}
                          <td className="px-4 py-3.5">
                            <StatusBadge status={order.status} />
                          </td>

                          {/* Time */}
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-1 text-xs text-gray-400 font-medium whitespace-nowrap">
                              <Clock size={11} className="flex-shrink-0" />
                              {new Date(order.created_at).toLocaleTimeString('en-PK', {
                                hour: '2-digit', minute: '2-digit',
                              })}
                            </div>
                          </td>

                          {/* Actions */}
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {/* View button */}
                              <button
                                onClick={() => openDetail(order.id)}
                                className="inline-flex items-center gap-1 text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 font-semibold px-2.5 py-1.5 rounded-lg transition-colors"
                              >
                                <Eye size={11} /> View
                              </button>

                              {/* Advance status */}
                              {nextStatus && nextCfg && (
                                <button
                                  onClick={() => updateStatus(order.id, nextStatus)}
                                  className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition-all hover:opacity-75 active:scale-95 whitespace-nowrap
                                    ${nextCfg.bg} ${nextCfg.text} ${nextCfg.border}`}
                                >
                                  <ChevronRight size={11} />
                                  {nextCfg.label}
                                </button>
                              )}

                              {/* Cancel */}
                              {order.status === 'pending' && (
                                <button
                                  onClick={() => updateStatus(order.id, 'cancelled')}
                                  className="inline-flex items-center gap-1 text-xs bg-red-50 hover:bg-red-100 text-red-500 border border-red-100 font-semibold px-2.5 py-1.5 rounded-lg transition-colors"
                                >
                                  <XCircle size={11} /> Cancel
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                {/* Table footer */}
                <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-gray-400 font-medium">
                    Showing {filtered.length} of {orders.length} orders
                  </span>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-gray-600">
                    <TrendingUp size={12} className="text-emerald-500" />
                    Completed revenue: PKR {totalRevenue.toLocaleString()}
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* ── ORDER DETAIL MODAL ───────────────────────────────────────────── */}
        {detailOrder && (
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={e => e.target === e.currentTarget && setDetailOrder(null)}
          >
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto modal-scroll border border-gray-100">

              {/* Modal header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl z-10">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-orange-50 border border-orange-100 rounded-xl flex items-center justify-center">
                    <Receipt size={16} className="text-orange-500" />
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-gray-900">Order Details</h2>
                    {!detailOrder.loading && (
                      <p className="text-xs text-orange-500 font-semibold">{detailOrder.order_number}</p>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => setDetailOrder(null)}
                  className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-xl flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X size={14} />
                </button>
              </div>

              {detailOrder.loading ? (
                <div className="px-6 py-8 space-y-4">
                  {[1,2,3,4].map(i => <Skeleton key={i} className="h-12 w-full" />)}
                </div>
              ) : (
                <div className="px-6 py-5 space-y-5">

                  {/* Meta info grid */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-100">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <Hash size={10} className="text-gray-400" />
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Order #</p>
                      </div>
                      <p className="text-sm font-bold text-gray-800">{detailOrder.order_number}</p>
                    </div>

                    <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-100">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <Tag size={10} className="text-gray-400" />
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Order Type</p>
                      </div>
                      <TypeTag type={detailOrder.order_type} />
                    </div>

                    <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-100">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        {detailOrder.order_type === 'dine_in'
                          ? <LayoutGrid size={10} className="text-gray-400" />
                          : <User       size={10} className="text-gray-400" />
                        }
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                          {detailOrder.order_type === 'dine_in' ? 'Table' : 'Customer'}
                        </p>
                      </div>
                      <p className="text-sm font-bold text-gray-800">
                        {detailOrder.order_type === 'dine_in'
                          ? `Table ${detailOrder.table_number || '—'}`
                          : (detailOrder.customer_name || '—')}
                      </p>
                    </div>

                    <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-100">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <AlertCircle size={10} className="text-gray-400" />
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Status</p>
                      </div>
                      <StatusBadge status={detailOrder.status} />
                    </div>
                  </div>

                  {/* Order items table */}
                  <div>
                    <h3 className="text-sm font-bold text-gray-700 mb-2.5 flex items-center gap-2">
                      <UtensilsCrossed size={13} className="text-gray-400" />
                      Order Items
                    </h3>
                    <div className="border border-gray-100 rounded-xl overflow-hidden">
                      <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-100">
                          <tr>
                            <th className="text-left   px-3 py-2.5 text-xs font-bold text-gray-400 uppercase tracking-wide">Item</th>
                            <th className="text-center px-3 py-2.5 text-xs font-bold text-gray-400 uppercase tracking-wide">Qty</th>
                            <th className="text-right  px-3 py-2.5 text-xs font-bold text-gray-400 uppercase tracking-wide">Price</th>
                            <th className="text-right  px-3 py-2.5 text-xs font-bold text-gray-400 uppercase tracking-wide">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                          {(detailOrder.items || []).map((item, i) => (
                            <tr key={item.id || i} className="hover:bg-gray-50 transition-colors">
                              <td className="px-3 py-3 text-sm font-semibold text-gray-800">{item.name}</td>
                              <td className="px-3 py-3 text-sm text-center text-gray-500">×{item.quantity}</td>
                              <td className="px-3 py-3 text-sm text-right text-gray-500">
                                PKR {parseFloat(item.price || 0).toLocaleString()}
                              </td>
                              <td className="px-3 py-3 text-sm text-right font-bold text-gray-800">
                                PKR {(parseFloat(item.price || 0) * item.quantity).toLocaleString()}
                              </td>
                            </tr>
                          ))}
                          {(!detailOrder.items || detailOrder.items.length === 0) && (
                            <tr>
                              <td colSpan={4} className="px-3 py-6 text-center text-sm text-gray-400">No items</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Totals breakdown */}
                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 space-y-2">
                    <div className="flex justify-between text-sm text-gray-500">
                      <span>Subtotal</span>
                      <span className="font-semibold text-gray-700">
                        PKR {parseFloat(detailOrder.subtotal || 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-500">
                      <span>Tax</span>
                      <span className="font-semibold text-gray-700">
                        PKR {parseFloat(detailOrder.tax_amount || 0).toLocaleString()}
                      </span>
                    </div>
                    {parseFloat(detailOrder.discount_amount || 0) > 0 && (
                      <div className="flex justify-between text-sm text-emerald-600">
                        <span>Discount</span>
                        <span className="font-semibold">
                          − PKR {parseFloat(detailOrder.discount_amount).toLocaleString()}
                        </span>
                      </div>
                    )}
                    {parseFloat(detailOrder.delivery_fee || 0) > 0 && (
                      <div className="flex justify-between text-sm text-gray-500">
                        <div className="flex items-center gap-1">
                          <Bike size={11} />
                          <span>Delivery Fee</span>
                        </div>
                        <span className="font-semibold text-gray-700">
                          PKR {parseFloat(detailOrder.delivery_fee).toLocaleString()}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between font-extrabold text-gray-900 pt-2 border-t border-gray-200">
                      <span>Total</span>
                      <span className="text-orange-600 text-base">
                        PKR {parseFloat(detailOrder.total_amount || 0).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Delivery info */}
                  {detailOrder.order_type === 'delivery' && detailOrder.delivery_address && (
                    <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                      <div className="flex items-center gap-2 mb-2">
                        <Bike size={13} className="text-blue-500" />
                        <p className="text-xs font-bold text-blue-700 uppercase tracking-wide">Delivery Info</p>
                      </div>
                      <p className="text-sm font-semibold text-blue-800">{detailOrder.delivery_address}</p>
                      {detailOrder.delivery_area  && <p className="text-xs text-blue-600 mt-0.5">{detailOrder.delivery_area}</p>}
                      {detailOrder.delivery_notes && <p className="text-xs text-blue-500 mt-1 italic">{detailOrder.delivery_notes}</p>}
                    </div>
                  )}

                  {/* Notes */}
                  {detailOrder.notes && (
                    <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
                      <p className="text-xs font-bold text-amber-700 uppercase tracking-wide mb-1.5">Order Notes</p>
                      <p className="text-sm text-amber-800">{detailOrder.notes}</p>
                    </div>
                  )}

                  {/* Status update buttons */}
                  {!['completed', 'cancelled'].includes(detailOrder.status) && (
                    <div>
                      <h3 className="text-sm font-bold text-gray-700 mb-2.5 flex items-center gap-2">
                        <ArrowRight size={13} className="text-gray-400" />
                        Update Status
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {STATUS_FLOW.filter(s => s !== detailOrder.status).map(s => {
                          const cfg  = STATUS[s];
                          const Icon = cfg.icon;
                          return (
                            <button
                              key={s}
                              onClick={() => updateStatus(detailOrder.id, s)}
                              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border
                                transition-all active:scale-95 hover:opacity-75
                                ${cfg.bg} ${cfg.text} ${cfg.border}`}
                            >
                              <Icon size={11} />
                              {cfg.label}
                            </button>
                          );
                        })}
                        <button
                          onClick={() => updateStatus(detailOrder.id, 'cancelled')}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 transition-all active:scale-95"
                        >
                          <XCircle size={11} /> Cancel Order
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Payment CTA */}
                  {detailOrder.status === 'served' && (
                    <a
                      href={`/billing/pay?id=${detailOrder.id}`}
                      className="flex items-center justify-center gap-2 w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-xl transition-colors text-sm shadow-sm shadow-orange-100"
                    >
                      <Banknote size={15} />
                      Process Payment
                    </a>
                  )}

                </div>
              )}
            </div>
          </div>
        )}

      </Layout>
    </>
  );
}
