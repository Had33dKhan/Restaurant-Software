// PATH: pages/dashboard.js

import { useState, useEffect } from 'react';
import Head from 'next/head';
import Layout from '../components/layout/Layout';
import {
  ShoppingCart, LayoutGrid, ChefHat, FileText, UtensilsCrossed,
  BarChart2, ClipboardList, Banknote, Armchair, Clock,
  TrendingUp, TrendingDown, RefreshCw, ArrowRight,
  Package, Bike, Trophy, Medal, Circle,
  CheckCircle2, XCircle, AlertCircle, Loader2,
  Users, Activity, Percent, Star
} from 'lucide-react';

const quickActions = [
  { label: 'New Order',       href: '/orders/new', icon: ShoppingCart,    color: 'from-orange-500 to-amber-500',   shadow: 'shadow-orange-200' },
  { label: 'View Tables',     href: '/tables',     icon: LayoutGrid,      color: 'from-blue-500 to-cyan-500',      shadow: 'shadow-blue-200' },
  { label: 'Kitchen Display', href: '/kitchen',    icon: ChefHat,         color: 'from-emerald-500 to-teal-500',   shadow: 'shadow-emerald-200' },
  { label: 'Billing',         href: '/billing',    icon: FileText,        color: 'from-violet-500 to-purple-500',  shadow: 'shadow-violet-200' },
  { label: 'Menu Items',      href: '/menu',       icon: UtensilsCrossed, color: 'from-pink-500 to-rose-500',      shadow: 'shadow-pink-200' },
  { label: 'Reports',         href: '/reports',    icon: BarChart2,       color: 'from-teal-500 to-cyan-500',      shadow: 'shadow-teal-200' },
];

const STATUS_CONFIG = {
  pending:    { badge: 'bg-amber-50 text-amber-700 border border-amber-200',    icon: Clock,         dot: 'bg-amber-400' },
  in_kitchen: { badge: 'bg-blue-50 text-blue-700 border border-blue-200',       icon: ChefHat,       dot: 'bg-blue-400' },
  ready:      { badge: 'bg-violet-50 text-violet-700 border border-violet-200', icon: CheckCircle2,  dot: 'bg-violet-400' },
  served:     { badge: 'bg-emerald-50 text-emerald-700 border border-emerald-200', icon: CheckCircle2, dot: 'bg-emerald-400' },
  completed:  { badge: 'bg-gray-100 text-gray-600 border border-gray-200',      icon: CheckCircle2,  dot: 'bg-gray-400' },
  cancelled:  { badge: 'bg-red-50 text-red-600 border border-red-200',          icon: XCircle,       dot: 'bg-red-400' },
};

const TYPE_CONFIG = {
  dine_in:   { icon: LayoutGrid, label: 'Dine In',   color: 'text-blue-500' },
  takeaway:  { icon: Package,    label: 'Takeaway',  color: 'text-orange-500' },
  delivery:  { icon: Bike,       label: 'Delivery',  color: 'text-emerald-500' },
};

function StatCard({ label, value, icon: Icon, gradient, loading, trend }) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-all group overflow-hidden relative">
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-br from-gray-50 to-white pointer-events-none" />
      <div className={`bg-gradient-to-br ${gradient} w-13 h-13 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-md group-hover:scale-110 transition-transform`}
           style={{ width: 52, height: 52 }}>
        <Icon size={22} className="text-white" />
      </div>
      <div className="min-w-0 flex-1">
        <p className={`text-2xl font-bold text-gray-800 tracking-tight ${loading ? 'animate-pulse bg-gray-100 rounded-lg h-8 w-20' : ''}`}>
          {!loading && value}
        </p>
        <p className="text-xs text-gray-400 mt-0.5 font-medium">{label}</p>
      </div>
      {trend !== undefined && !loading && (
        <div className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full flex-shrink-0 ${trend >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'}`}>
          {trend >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
          {Math.abs(trend)}%
        </div>
      )}
    </div>
  );
}

export default function Dashboard() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchDashboard = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const res  = await fetch('/api/dashboard');
      const json = await res.json();
      if (res.ok) { setData(json); setLastUpdated(new Date()); }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      if (isManual) setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
    const interval = setInterval(fetchDashboard, 60000);
    return () => clearInterval(interval);
  }, []);

  const o = data?.orders  || {};
  const t = data?.tables  || {};

  const stats = [
    { label: "Today's Orders",  value: o.total_orders || 0,                                  icon: ClipboardList,    gradient: 'from-blue-500 to-cyan-500' },
    { label: "Today's Revenue", value: `PKR ${parseFloat(o.revenue || 0).toLocaleString()}`,  icon: Banknote,        gradient: 'from-emerald-500 to-teal-500' },
    { label: 'Active Tables',   value: `${t.occupied || 0} / ${t.total || 0}`,              icon: Armchair,         gradient: 'from-violet-500 to-purple-500' },
    { label: 'Pending Orders',  value: o.pending_orders || 0,                                icon: Clock,            gradient: 'from-orange-500 to-amber-500' },
  ];

  const occupancyPct = t.total > 0 ? Math.round(((t.occupied || 0) / t.total) * 100) : 0;

  return (
    <>
      <Head><title>Dashboard — RestoPOS</title></Head>
      <Layout>
        <div className="space-y-6">

          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-sm shadow-orange-200">
                  <Activity size={18} className="text-white" />
                </div>
                Dashboard
              </h1>
              {lastUpdated && (
                <p className="text-xs text-gray-400 mt-1 ml-11">
                  Last updated {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              )}
            </div>
            <button
              onClick={() => fetchDashboard(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-orange-600 bg-white border border-gray-200 hover:border-orange-300 px-4 py-2 rounded-xl transition-all hover:shadow-sm active:scale-95"
            >
              <RefreshCw size={14} className={refreshing ? 'animate-spin text-orange-500' : ''} />
              Refresh
            </button>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((stat) => (
              <StatCard key={stat.label} {...stat} loading={loading} />
            ))}
          </div>

          {/* Quick Actions */}
          <div>
            <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Quick Actions</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <a key={action.label} href={action.href}
                    className={`bg-gradient-to-br ${action.color} text-white rounded-2xl p-4 flex flex-col items-center gap-2.5 transition-all shadow-md ${action.shadow} hover:shadow-lg hover:-translate-y-0.5 active:scale-95 group`}>
                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center group-hover:bg-white/30 transition-colors">
                      <Icon size={20} className="text-white" />
                    </div>
                    <span className="text-xs font-semibold text-center leading-tight">{action.label}</span>
                  </a>
                );
              })}
            </div>
          </div>

          {/* Bottom Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* Recent Orders */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-orange-50 rounded-lg flex items-center justify-center">
                    <ClipboardList size={14} className="text-orange-500" />
                  </div>
                  <h2 className="font-bold text-gray-800">Recent Orders</h2>
                </div>
                <a href="/orders" className="inline-flex items-center gap-1 text-xs font-semibold text-orange-500 hover:text-orange-600 bg-orange-50 hover:bg-orange-100 px-3 py-1.5 rounded-lg transition-colors">
                  View all <ArrowRight size={12} />
                </a>
              </div>

              {loading ? (
                <div className="space-y-2">
                  {[1,2,3].map(i => (
                    <div key={i} className="animate-pulse bg-gray-100 rounded-xl h-16" />
                  ))}
                </div>
              ) : !data?.recentOrders?.length ? (
                <div className="text-center py-12">
                  <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                    <ClipboardList size={24} className="text-gray-300" />
                  </div>
                  <p className="text-sm font-medium text-gray-400">No orders today yet</p>
                  <a href="/orders/new" className="inline-flex items-center gap-1 text-orange-500 text-sm font-semibold hover:text-orange-600 mt-2">
                    <ShoppingCart size={13} /> Create first order
                  </a>
                </div>
              ) : (
                <div className="space-y-2">
                  {data.recentOrders.map(order => {
                    const sc = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
                    const tc = TYPE_CONFIG[order.order_type] || TYPE_CONFIG.dine_in;
                    const TypeIcon = tc.icon;
                    const StatusIcon = sc.icon;
                    return (
                      <div key={order.id} className="flex items-center justify-between bg-gray-50 hover:bg-orange-50/50 rounded-xl px-4 py-3 transition-colors group cursor-pointer">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center flex-shrink-0 border border-gray-100`}>
                            <TypeIcon size={14} className={tc.color} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-orange-600 truncate">{order.order_number}</p>
                            <p className="text-xs text-gray-400 mt-0.5">
                              {order.order_type === 'dine_in'
                                ? `Table ${order.table_number || '?'}`
                                : order.customer_name || tc.label}
                              {' · '}{order.item_count} items
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1.5 flex-shrink-0 ml-3">
                          <p className="text-sm font-bold text-gray-800">PKR {parseFloat(order.total_amount).toLocaleString()}</p>
                          <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-semibold ${sc.badge}`}>
                            <div className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                            {order.status.replace('_', ' ')}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Table Status */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-violet-50 rounded-lg flex items-center justify-center">
                    <Armchair size={14} className="text-violet-500" />
                  </div>
                  <h2 className="font-bold text-gray-800">Table Status</h2>
                </div>
                <a href="/tables" className="inline-flex items-center gap-1 text-xs font-semibold text-orange-500 hover:text-orange-600 bg-orange-50 hover:bg-orange-100 px-3 py-1.5 rounded-lg transition-colors">
                  Manage <ArrowRight size={12} />
                </a>
              </div>

              <div className="grid grid-cols-3 gap-3 mb-5">
                {[
                  { label: 'Available', value: loading ? '...' : t.available || 0, icon: CheckCircle2, bg: 'bg-emerald-50 border border-emerald-100', text: 'text-emerald-600', iconBg: 'bg-emerald-100' },
                  { label: 'Occupied',  value: loading ? '...' : t.occupied  || 0, icon: Users,        bg: 'bg-red-50 border border-red-100',         text: 'text-red-600',     iconBg: 'bg-red-100' },
                  { label: 'Reserved',  value: loading ? '...' : t.reserved  || 0, icon: AlertCircle,  bg: 'bg-amber-50 border border-amber-100',     text: 'text-amber-600',   iconBg: 'bg-amber-100' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className={`${item.bg} rounded-xl p-3.5 text-center`}>
                      <div className={`w-8 h-8 ${item.iconBg} rounded-lg flex items-center justify-center mx-auto mb-2`}>
                        <Icon size={15} className={item.text} />
                      </div>
                      <p className={`text-2xl font-bold ${item.text} ${loading ? 'animate-pulse' : ''}`}>{item.value}</p>
                      <p className={`text-xs ${item.text} mt-0.5 font-medium opacity-80`}>{item.label}</p>
                    </div>
                  );
                })}
              </div>

              {!loading && t.total === 0 && (
                <p className="text-sm text-gray-400 text-center py-4">
                  No tables set up yet.{' '}
                  <a href="/tables" className="text-orange-500 hover:underline font-semibold">Add tables →</a>
                </p>
              )}

              {!loading && t.total > 0 && (
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
                    <span className="font-semibold flex items-center gap-1.5">
                      <Percent size={11} className="text-orange-400" /> Occupancy Rate
                    </span>
                    <span className="font-bold text-gray-700">{occupancyPct}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                    <div
                      className={`h-2.5 rounded-full transition-all duration-700 ${
                        occupancyPct > 75 ? 'bg-gradient-to-r from-red-400 to-rose-500' :
                        occupancyPct > 40 ? 'bg-gradient-to-r from-orange-400 to-amber-400' :
                                            'bg-gradient-to-r from-emerald-400 to-teal-400'
                      }`}
                      style={{ width: `${occupancyPct}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-2">{t.occupied || 0} of {t.total} tables occupied</p>
                </div>
              )}
            </div>
          </div>

          {/* Top Selling Items */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 bg-amber-50 rounded-lg flex items-center justify-center">
                  <Trophy size={14} className="text-amber-500" />
                </div>
                <h2 className="font-bold text-gray-800">Top Selling Items Today</h2>
              </div>
              <a href="/reports" className="inline-flex items-center gap-1 text-xs font-semibold text-orange-500 hover:text-orange-600 bg-orange-50 hover:bg-orange-100 px-3 py-1.5 rounded-lg transition-colors">
                Full report <ArrowRight size={12} />
              </a>
            </div>

            {loading ? (
              <div className="space-y-2">
                {[1,2,3].map(i => <div key={i} className="animate-pulse bg-gray-100 rounded-xl h-14" />)}
              </div>
            ) : !data?.topItems?.length ? (
              <div className="text-center py-10">
                <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <UtensilsCrossed size={24} className="text-gray-300" />
                </div>
                <p className="text-sm text-gray-400 font-medium">Sales data will appear here as orders are completed</p>
              </div>
            ) : (
              <div className="space-y-2">
                {data.topItems.map((item, i) => {
                  const maxQty = data.topItems[0]?.qty || 1;
                  const pct = Math.round((item.qty / maxQty) * 100);
                  const rankColors = [
                    'from-amber-400 to-yellow-300',
                    'from-gray-300 to-gray-200',
                    'from-orange-400 to-amber-300',
                  ];
                  const rankIcons = [Trophy, Medal, Star];
                  const RankIcon = rankIcons[i] || null;
                  return (
                    <div key={i} className="flex items-center gap-4 bg-gray-50 hover:bg-orange-50/50 rounded-xl px-4 py-3.5 transition-colors group">
                      <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${rankColors[i] || 'from-gray-100 to-gray-50'} flex items-center justify-center flex-shrink-0 shadow-sm`}>
                        {RankIcon ? <RankIcon size={14} className="text-white drop-shadow" /> : <span className="text-xs font-bold text-gray-500">#{i+1}</span>}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-800 truncate">{item.name}</p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <div className="flex-1 bg-gray-200 rounded-full h-1.5 overflow-hidden" style={{ maxWidth: '160px' }}>
                            <div className="bg-gradient-to-r from-orange-400 to-amber-400 h-1.5 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="text-xs text-gray-400 font-medium">{item.qty} sold</span>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm font-bold text-gray-800">PKR {parseFloat(item.revenue).toLocaleString()}</p>
                        <p className="text-xs text-emerald-500 font-medium mt-0.5">{pct}% of top</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      </Layout>
    </>
  );
}