// PATH: pages/kitchen/index.js

import { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import Layout from '../../components/layout/Layout';
import {
  ChefHat, RefreshCw, Play, Pause, CheckCircle2,
  Clock, Flame, Armchair, Package, Bike,
  FileText, X, UtensilsCrossed, Sparkles,
  Timer, AlertCircle, Circle, CheckCheck,
  Activity, ClipboardList
} from 'lucide-react';

const ORDER_STATUS = {
  pending:    {
    label: 'New Order',  bg: 'bg-amber-50',   border: 'border-amber-400',
    badge: 'bg-amber-400 text-white',          cardGrad: 'from-amber-50 to-yellow-50',
    btnClass: 'bg-blue-500 hover:bg-blue-600', headerBg: 'bg-amber-400',
  },
  in_kitchen: {
    label: 'In Kitchen', bg: 'bg-blue-50',     border: 'border-blue-400',
    badge: 'bg-blue-500 text-white',            cardGrad: 'from-blue-50 to-cyan-50',
    btnClass: 'bg-emerald-500 hover:bg-emerald-600', headerBg: 'bg-blue-500',
  },
  ready:      {
    label: 'Ready',      bg: 'bg-emerald-50',  border: 'border-emerald-400',
    badge: 'bg-emerald-500 text-white',         cardGrad: 'from-emerald-50 to-teal-50',
    btnClass: 'bg-violet-500 hover:bg-violet-600', headerBg: 'bg-emerald-500',
  },
};

const ITEM_STATUS_CONFIG = {
  pending:   { label: 'Pending',   cls: 'bg-gray-100 text-gray-500 border border-gray-200',        icon: Circle },
  preparing: { label: 'Preparing', cls: 'bg-blue-50 text-blue-700 border border-blue-200',           icon: Flame },
  ready:     { label: 'Ready',     cls: 'bg-emerald-50 text-emerald-700 border border-emerald-200',  icon: CheckCircle2 },
  served:    { label: 'Served',    cls: 'bg-gray-50 text-gray-300 border border-gray-100',           icon: CheckCheck },
};

const TYPE_CONFIG = {
  dine_in:  { icon: Armchair, color: 'text-blue-500',    bg: 'bg-blue-50'    },
  takeaway: { icon: Package,  color: 'text-emerald-500', bg: 'bg-emerald-50' },
  delivery: { icon: Bike,     color: 'text-orange-500',  bg: 'bg-orange-50'  },
};

function useElapsedTime(createdAt) {
  const [elapsed, setElapsed] = useState('');
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const update = () => {
      const diff = Math.floor((Date.now() - new Date(createdAt).getTime()) / 1000);
      setSeconds(diff);
      if (diff < 60) setElapsed(`${diff}s`);
      else if (diff < 3600) setElapsed(`${Math.floor(diff / 60)}m ${diff % 60}s`);
      else setElapsed(`${Math.floor(diff / 3600)}h ${Math.floor((diff % 3600) / 60)}m`);
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [createdAt]);
  return { elapsed, seconds };
}

function ElapsedBadge({ createdAt }) {
  const { elapsed, seconds } = useElapsedTime(createdAt);
  const urgent = seconds > 600;
  const warn   = seconds > 300;
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-bold font-mono px-2.5 py-1 rounded-full transition-colors ${
      urgent ? 'bg-red-500 text-white animate-pulse' :
      warn   ? 'bg-orange-400 text-white' :
               'bg-white/70 text-gray-600 border border-gray-200'
    }`}>
      <Timer size={10} /> {elapsed}
    </span>
  );
}

function OrderCard({ order, onUpdateOrder, onUpdateItem }) {
  const cfg = ORDER_STATUS[order.status];
  const tc  = TYPE_CONFIG[order.order_type] || TYPE_CONFIG.dine_in;
  const TypeIcon = tc.icon;
  const allItemsReady = order.items.every(i => i.status === 'ready' || i.status === 'served');

  return (
    <div className={`bg-gradient-to-br ${cfg.cardGrad} border-2 ${cfg.border} rounded-2xl flex flex-col overflow-hidden shadow-sm hover:shadow-lg transition-all`}>

      {/* Card Header */}
      <div className="px-4 py-3 flex items-center justify-between gap-2 bg-white/50 border-b border-black/5 backdrop-blur-sm">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className={`w-8 h-8 ${tc.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
            <TypeIcon size={15} className={tc.color} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-gray-800 truncate">{order.order_number}</p>
            <p className="text-xs text-gray-400 mt-0.5">
              {order.order_type === 'dine_in'
                ? `Table ${order.table_number || '?'}`
                : order.customer_name || order.order_type}
            </p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${cfg.badge}`}>{cfg.label}</span>
          <ElapsedBadge createdAt={order.created_at} />
        </div>
      </div>

      {/* Items */}
      <div className="p-3 flex-1 space-y-1.5">
        {order.items.map(item => {
          const isc = ITEM_STATUS_CONFIG[item.status] || ITEM_STATUS_CONFIG.pending;
          const ItemIcon = isc.icon;
          const isClickable = item.status === 'pending' || item.status === 'preparing';
          return (
            <div key={item.id}
              className={`flex items-center justify-between gap-2 bg-white/80 hover:bg-white rounded-xl px-3 py-2.5 transition-all group border border-white ${
                isClickable ? 'cursor-pointer hover:shadow-sm active:scale-98' : ''
              } ${item.status === 'served' ? 'opacity-50' : ''}`}
              onClick={() => {
                const next = item.status === 'pending' ? 'preparing' : item.status === 'preparing' ? 'ready' : null;
                if (next) onUpdateItem(item.id, next);
              }}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xs font-black text-gray-500 bg-gray-100 w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0">
                  {item.quantity}
                </span>
                <span className={`text-sm font-semibold truncate ${item.status === 'served' ? 'line-through text-gray-300' : 'text-gray-800'}`}>
                  {item.name}
                </span>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                {item.notes && (
                  <span title={item.notes} className="w-5 h-5 bg-amber-50 border border-amber-200 rounded-lg flex items-center justify-center">
                    <FileText size={10} className="text-amber-500" />
                  </span>
                )}
                <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-lg font-semibold ${isc.cls}`}>
                  <ItemIcon size={10} />
                  {isc.label}
                </span>
              </div>
            </div>
          );
        })}

        {order.notes && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 mt-2 flex items-start gap-2">
            <FileText size={13} className="text-amber-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-amber-700"><span className="font-bold">Note:</span> {order.notes}</p>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="px-3 pb-3 flex gap-2">
        {order.status === 'pending' && (
          <button onClick={() => onUpdateOrder(order.id, 'in_kitchen')}
            className="flex-1 inline-flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-bold py-2.5 rounded-xl transition-all active:scale-95 shadow-sm shadow-blue-200">
            <Flame size={15} /> Start Cooking
          </button>
        )}
        {order.status === 'in_kitchen' && (
          <button onClick={() => onUpdateOrder(order.id, 'ready')} disabled={!allItemsReady}
            className={`flex-1 inline-flex items-center justify-center gap-2 text-white text-sm font-bold py-2.5 rounded-xl transition-all active:scale-95 shadow-sm ${
              allItemsReady
                ? 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-200'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'
            }`}
            title={!allItemsReady ? 'Mark all items as ready first' : ''}>
            <CheckCircle2 size={15} /> Mark Ready
          </button>
        )}
        {order.status === 'ready' && (
          <button onClick={() => onUpdateOrder(order.id, 'served')}
            className="flex-1 inline-flex items-center justify-center gap-2 bg-violet-500 hover:bg-violet-600 text-white text-sm font-bold py-2.5 rounded-xl transition-all active:scale-95 shadow-sm shadow-violet-200">
            <UtensilsCrossed size={15} /> Mark Served
          </button>
        )}
        <button onClick={() => onUpdateOrder(order.id, 'cancelled')}
          className="w-10 flex items-center justify-center bg-red-50 hover:bg-red-100 text-red-500 border border-red-200 rounded-xl transition-all active:scale-95"
          title="Cancel order">
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

export default function KitchenPage() {
  const [orders, setOrders]           = useState([]);
  const [loading, setLoading]         = useState(true);
  const [lastUpdate, setLastUpdate]   = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [filter, setFilter]           = useState('all');
  const intervalRef                   = useRef(null);

  const fetchOrders = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res  = await fetch('/api/kitchen/orders');
      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
      setLastUpdate(new Date());
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchOrders(); }, []);

  useEffect(() => {
    if (autoRefresh) {
      intervalRef.current = setInterval(() => fetchOrders(true), 15000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [autoRefresh]);

  const handleUpdateOrder = async (order_id, status) => {
    await fetch('/api/kitchen/update', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order_id, type: 'order', status }),
    });
    fetchOrders(true);
  };

  const handleUpdateItem = async (item_id, status) => {
    await fetch('/api/kitchen/update', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ item_id, type: 'item', status }),
    });
    fetchOrders(true);
  };

  const filtered       = filter === 'all' ? orders : orders.filter(o => o.status === filter);
  const pendingCount   = orders.filter(o => o.status === 'pending').length;
  const inKitchenCount = orders.filter(o => o.status === 'in_kitchen').length;
  const readyCount     = orders.filter(o => o.status === 'ready').length;

  const STAT_TABS = [
    { key: 'all',        label: 'All Orders',  value: orders.length,   icon: ClipboardList, grad: 'from-gray-500 to-slate-500',       light: 'bg-gray-50 border-gray-200' },
    { key: 'pending',    label: 'New Orders',  value: pendingCount,    icon: AlertCircle,   grad: 'from-amber-500 to-yellow-500',     light: 'bg-amber-50 border-amber-200' },
    { key: 'in_kitchen', label: 'In Kitchen',  value: inKitchenCount,  icon: Flame,         grad: 'from-blue-500 to-cyan-500',        light: 'bg-blue-50 border-blue-200' },
    { key: 'ready',      label: 'Ready',       value: readyCount,      icon: CheckCircle2,  grad: 'from-emerald-500 to-teal-500',     light: 'bg-emerald-50 border-emerald-200' },
  ];

  return (
    <>
      <Head><title>Kitchen Display — RestoPOS</title></Head>
      <Layout>
        <div className="space-y-5">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-sm shadow-orange-200">
                  <ChefHat size={18} className="text-white" />
                </div>
                Kitchen Display
              </h1>
              <p className="text-sm text-gray-400 mt-1 ml-11 flex items-center gap-1.5">
                <Activity size={12} className={autoRefresh ? 'text-emerald-500 animate-pulse' : 'text-gray-300'} />
                {lastUpdate ? `Updated ${lastUpdate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}` : 'Loading...'}
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <button onClick={() => setAutoRefresh(!autoRefresh)}
                className={`inline-flex items-center gap-2 text-sm font-semibold px-4 py-2.5 rounded-xl border transition-all ${
                  autoRefresh
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                    : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100'
                }`}>
                {autoRefresh ? <><Play size={13} className="fill-emerald-500 text-emerald-500" /> Auto-refresh ON</> : <><Pause size={13} /> Paused</>}
              </button>
              <button onClick={() => fetchOrders()}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm shadow-orange-200 active:scale-95">
                <RefreshCw size={14} /> Refresh
              </button>
            </div>
          </div>

          {/* Stats / Filter Tabs Combined */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {STAT_TABS.map(tab => {
              const Icon = tab.icon;
              const isActive = filter === tab.key;
              return (
                <button key={tab.key} onClick={() => setFilter(tab.key)}
                  className={`rounded-2xl p-4 border-2 flex items-center gap-3 transition-all text-left active:scale-95 ${
                    isActive
                      ? `${tab.light} border-current shadow-md`
                      : 'bg-white border-gray-100 hover:border-gray-200 hover:shadow-sm'
                  }`}>
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${tab.grad} flex items-center justify-center flex-shrink-0 shadow-sm ${isActive ? 'shadow-md' : ''}`}>
                    <Icon size={18} className="text-white" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-800 leading-none">{tab.value}</p>
                    <p className="text-xs text-gray-400 mt-1 font-medium">{tab.label}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Orders Grid */}
          {loading ? (
            <div className="text-center py-24">
              <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <ChefHat size={30} className="text-orange-400 animate-bounce" />
              </div>
              <p className="text-sm font-medium text-gray-400">Loading kitchen orders...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm text-center py-24">
              <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 size={30} className="text-emerald-400" />
              </div>
              <p className="text-lg font-bold text-gray-600">All clear!</p>
              <p className="text-sm text-gray-400 mt-1">No active orders in the kitchen</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map(order => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onUpdateOrder={handleUpdateOrder}
                  onUpdateItem={handleUpdateItem}
                />
              ))}
            </div>
          )}
        </div>
      </Layout>
    </>
  );
}