// PATH: pages/orders/new.js

import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '../../components/layout/Layout';
import {
  Armchair, Package, Bike, ChevronLeft, Search,
  Plus, Minus, X, Receipt, Loader2, AlertTriangle,
  ShoppingCart, UtensilsCrossed, User, Phone,
  FileText, Trash2, Tag, ChevronDown, Zap
} from 'lucide-react';

const TYPE_CONFIG = {
  dine_in:  { label: 'Dine In',  icon: Armchair, desc: 'Customer eating at table',    grad: 'from-blue-500 to-cyan-500',    hover: 'hover:border-blue-400 hover:shadow-blue-100',    activeBg: 'bg-blue-50 text-blue-700 border-blue-200',    glow: 'shadow-blue-100' },
  takeaway: { label: 'Takeaway', icon: Package,  desc: 'Customer takes food away',     grad: 'from-emerald-500 to-teal-500', hover: 'hover:border-emerald-400 hover:shadow-emerald-100', activeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200', glow: 'shadow-emerald-100' },
  delivery: { label: 'Delivery', icon: Bike,     desc: 'Deliver to customer address',  grad: 'from-orange-500 to-amber-500', hover: 'hover:border-orange-400 hover:shadow-orange-100',  activeBg: 'bg-orange-50 text-orange-700 border-orange-200',  glow: 'shadow-orange-100' },
};

const inputClass = "w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 bg-white transition-all placeholder:text-gray-300 hover:border-gray-300";
const selectClass = "w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 bg-white transition-all hover:border-gray-300 cursor-pointer appearance-none";

export default function NewOrderPage() {
  const router = useRouter();

  const [step, setStep]           = useState('type');
  const [orderType, setOrderType] = useState('');

  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems]   = useState([]);
  const [tables, setTables]         = useState([]);
  const [settings, setSettings]     = useState({ tax_rate: '10', currency: 'PKR' });

  const [cart, setCart]                   = useState([]);
  const [selectedTable, setSelectedTable] = useState('');
  const [customerName, setCustomerName]   = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes]                 = useState('');
  const [activeCat, setActiveCat]         = useState('all');
  const [search, setSearch]               = useState('');
  const [placing, setPlacing]             = useState(false);
  const [error, setError]                 = useState('');

  useEffect(() => {
    const load = async () => {
      const [catsRes, itemsRes, tablesRes, settingsRes] = await Promise.all([
        fetch('/api/categories'),
        fetch('/api/menu?status=available'),
        fetch('/api/tables?status=available'),
        fetch('/api/orders/settings'),
      ]);
      const [cats, items, tbls, sett] = await Promise.all([
        catsRes.json(), itemsRes.json(), tablesRes.json(), settingsRes.json(),
      ]);
      setCategories(Array.isArray(cats)  ? cats.filter(c => c.status === 'active') : []);
      setMenuItems(Array.isArray(items)  ? items : []);
      setTables(Array.isArray(tbls)      ? tbls.filter(t => t.status === 'available') : []);
      setSettings(sett || { tax_rate: '10', currency: 'PKR' });
    };
    load();
  }, []);

  const addToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(c => c.menu_item_id === item.id);
      if (existing) return prev.map(c => c.menu_item_id === item.id ? { ...c, quantity: c.quantity + 1 } : c);
      return [...prev, { menu_item_id: item.id, name: item.name, price: parseFloat(item.price), quantity: 1, notes: '' }];
    });
  };

  const removeFromCart = (menu_item_id) => setCart(prev => prev.filter(c => c.menu_item_id !== menu_item_id));

  const updateQty = (menu_item_id, qty) => {
    if (qty < 1) { removeFromCart(menu_item_id); return; }
    setCart(prev => prev.map(c => c.menu_item_id === menu_item_id ? { ...c, quantity: qty } : c));
  };

  const getQty = (id) => cart.find(c => c.menu_item_id === id)?.quantity || 0;

  const filteredItems = menuItems.filter(item => {
    const matchCat    = activeCat === 'all' || String(item.category_id) === String(activeCat);
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const subtotal  = cart.reduce((sum, c) => sum + c.price * c.quantity, 0);
  const taxRate   = parseFloat(settings.tax_rate || 0);
  const taxAmount = parseFloat(((subtotal * taxRate) / 100).toFixed(2));
  const total     = parseFloat((subtotal + taxAmount).toFixed(2));
  const currency  = settings.currency || 'PKR';

  const handlePlaceOrder = async () => {
    setError('');
    if (cart.length === 0)                       { setError('Please add at least one item'); return; }
    if (orderType === 'dine_in' && !selectedTable) { setError('Please select a table'); return; }
    setPlacing(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_type: orderType,
          table_id: selectedTable || null,
          customer_name: customerName || null,
          customer_phone: customerPhone || null,
          items: cart, notes, tax_rate: taxRate,
        }),
      });
      const data = await res.json();
      if (res.ok) router.push('/orders');
      else setError(data.message || 'Failed to place order');
    } catch { setError('Connection error'); }
    finally { setPlacing(false); }
  };

  // ── STEP 1: Select Order Type ──
  if (step === 'type') {
    return (
      <>
        <Head><title>New Order — RestoPOS</title></Head>
        <Layout>
          <div className="max-w-2xl mx-auto">
            <div className="mb-10 text-center">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-sm shadow-orange-200 mx-auto mb-4">
                <Receipt size={22} className="text-white" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900">New Order</h1>
              <p className="text-gray-400 mt-2 text-sm">How is the customer ordering?</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {Object.entries(TYPE_CONFIG).map(([key, cfg]) => {
                const Icon = cfg.icon;
                return (
                  <button key={key}
                    onClick={() => { setOrderType(key); setStep('build'); }}
                    className={`bg-white border-2 border-gray-100 ${cfg.hover} hover:shadow-xl rounded-2xl p-8 flex flex-col items-center gap-4 transition-all group active:scale-95`}>
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${cfg.grad} flex items-center justify-center shadow-lg ${cfg.glow} group-hover:scale-110 transition-transform`}>
                      <Icon size={28} className="text-white" />
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-gray-800">{cfg.label}</p>
                      <p className="text-xs text-gray-400 mt-1">{cfg.desc}</p>
                    </div>
                    <span className="text-xs text-gray-300 group-hover:text-orange-500 font-semibold transition-colors">Select →</span>
                  </button>
                );
              })}
            </div>
          </div>
        </Layout>
      </>
    );
  }

  // ── STEP 2: Build Order ──
  const tc = TYPE_CONFIG[orderType];
  const TypeIcon = tc?.icon;

  return (
    <>
      <Head><title>New Order — RestoPOS</title></Head>
      <Layout>
        <div className="flex flex-col lg:flex-row gap-5 h-full">

          {/* LEFT: Menu */}
          <div className="flex-1 flex flex-col gap-4 min-w-0">

            {/* Top bar */}
            <div className="flex items-center gap-3 flex-wrap">
              <button onClick={() => setStep('type')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-400 hover:text-gray-700 bg-white border border-gray-100 hover:border-gray-300 px-3 py-2 rounded-xl transition-all active:scale-95">
                <ChevronLeft size={15} /> Back
              </button>
              <span className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border ${tc?.activeBg}`}>
                {TypeIcon && <TypeIcon size={13} />} {tc?.label}
              </span>
              <div className="relative ml-auto">
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-300" />
                <input type="text" placeholder="Search items..." value={search} onChange={e => setSearch(e.target.value)}
                  className="w-48 border border-gray-200 rounded-xl pl-9 pr-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 transition-all placeholder:text-gray-300 hover:border-gray-300" />
                {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500"><X size={12} /></button>}
              </div>
            </div>

            {/* Category Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              <button onClick={() => setActiveCat('all')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all flex-shrink-0 active:scale-95 ${
                  activeCat === 'all'
                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm shadow-orange-200'
                    : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-100 hover:border-gray-200'
                }`}>
                <UtensilsCrossed size={13} /> All Items
              </button>
              {categories.map(cat => (
                <button key={cat.id} onClick={() => setActiveCat(String(cat.id))}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all flex-shrink-0 active:scale-95 ${
                    activeCat === String(cat.id)
                      ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm shadow-orange-200'
                      : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-100 hover:border-gray-200'
                  }`}>
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Menu Grid */}
            {filteredItems.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 text-center py-20">
                <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <UtensilsCrossed size={22} className="text-gray-200" />
                </div>
                <p className="text-sm font-medium text-gray-400">No items found</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 overflow-y-auto">
                {filteredItems.map(item => {
                  const qty = getQty(item.id);
                  return (
                    <div key={item.id}
                      className={`bg-white rounded-2xl border-2 p-4 flex flex-col gap-2 transition-all cursor-pointer group hover:shadow-md active:scale-95 ${
                        qty > 0 ? 'border-orange-400 shadow-md shadow-orange-100' : 'border-gray-100 hover:border-orange-200'
                      }`}
                      onClick={() => addToCart(item)}>
                      <div className="flex items-start justify-between gap-1">
                        <p className={`text-sm font-bold leading-tight transition-colors ${qty > 0 ? 'text-orange-600' : 'text-gray-800 group-hover:text-orange-600'}`}>
                          {item.name}
                        </p>
                        {qty > 0 && (
                          <span className="bg-gradient-to-br from-orange-500 to-amber-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm shadow-orange-200">
                            {qty}
                          </span>
                        )}
                      </div>
                      {item.description && <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">{item.description}</p>}
                      <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-50">
                        <p className="text-sm font-bold text-orange-600">{currency} {parseFloat(item.price).toLocaleString()}</p>
                        <button onClick={e => { e.stopPropagation(); addToCart(item); }}
                          className="w-7 h-7 bg-gradient-to-br from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-full flex items-center justify-center transition-all shadow-sm shadow-orange-200 active:scale-95">
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* RIGHT: Order Summary */}
          <div className="w-full lg:w-96 flex flex-col gap-4">

            {/* Order Details */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-3.5">
              <h3 className="font-bold text-gray-800 text-sm flex items-center gap-2">
                <div className="w-6 h-6 bg-orange-50 rounded-lg flex items-center justify-center">
                  <FileText size={12} className="text-orange-500" />
                </div>
                Order Details
              </h3>

              {orderType === 'dine_in' && (
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                    <Armchair size={11} className="text-gray-400" /> Select Table *
                  </label>
                  <div className="relative">
                    <select value={selectedTable} onChange={e => setSelectedTable(e.target.value)} className={selectClass + ' pr-8'}>
                      <option value="">-- Select available table --</option>
                      {tables.map(t => (
                        <option key={t.id} value={t.id}>Table {t.table_number} ({t.section}, {t.capacity} seats)</option>
                      ))}
                    </select>
                    <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" />
                  </div>
                </div>
              )}

              {(orderType === 'takeaway' || orderType === 'delivery') && (
                <div className="space-y-3">
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                      <User size={11} className="text-gray-400" /> Customer Name
                    </label>
                    <input type="text" value={customerName} onChange={e => setCustomerName(e.target.value)}
                      className={inputClass} placeholder="Customer name" />
                  </div>
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                      <Phone size={11} className="text-gray-400" /> Phone
                    </label>
                    <input type="text" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)}
                      className={inputClass} placeholder="+92 300 0000000" />
                  </div>
                </div>
              )}

              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                  <FileText size={11} className="text-gray-400" /> Notes (optional)
                </label>
                <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2}
                  className={inputClass + ' resize-none'} placeholder="Special instructions..." />
              </div>
            </div>

            {/* Cart */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col gap-3 flex-1">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-gray-800 text-sm flex items-center gap-2">
                  <div className="w-6 h-6 bg-orange-50 rounded-lg flex items-center justify-center">
                    <ShoppingCart size={12} className="text-orange-500" />
                  </div>
                  Cart
                  {cart.length > 0 && (
                    <span className="text-xs bg-orange-100 text-orange-600 font-bold px-2 py-0.5 rounded-full">{cart.length}</span>
                  )}
                </h3>
                {cart.length > 0 && (
                  <button onClick={() => setCart([])}
                    className="inline-flex items-center gap-1 text-xs text-red-400 hover:text-red-600 font-semibold transition-colors">
                    <Trash2 size={11} /> Clear all
                  </button>
                )}
              </div>

              {cart.length === 0 ? (
                <div className="text-center py-10 flex-1 flex flex-col items-center justify-center">
                  <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                    <ShoppingCart size={22} className="text-gray-200" />
                  </div>
                  <p className="text-sm font-semibold text-gray-400">Cart is empty</p>
                  <p className="text-xs text-gray-300 mt-1">Click items to add them</p>
                </div>
              ) : (
                <div className="space-y-1.5 flex-1 overflow-y-auto max-h-64">
                  {cart.map(item => (
                    <div key={item.menu_item_id} className="flex items-center gap-3 py-2.5 px-3 bg-gray-50 hover:bg-orange-50/30 rounded-xl border border-gray-50 transition-colors group">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-gray-800 truncate">{item.name}</p>
                        <p className="text-xs text-gray-400">{currency} {item.price.toLocaleString()}</p>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button onClick={() => updateQty(item.menu_item_id, item.quantity - 1)}
                          className="w-6 h-6 bg-white border border-gray-200 hover:bg-gray-100 rounded-lg flex items-center justify-center shadow-sm transition-all active:scale-95">
                          <Minus size={9} className="text-gray-500" />
                        </button>
                        <span className="w-5 text-center text-xs font-bold text-gray-800">{item.quantity}</span>
                        <button onClick={() => updateQty(item.menu_item_id, item.quantity + 1)}
                          className="w-6 h-6 bg-orange-500 hover:bg-orange-600 text-white rounded-lg flex items-center justify-center shadow-sm shadow-orange-200 transition-all active:scale-95">
                          <Plus size={9} />
                        </button>
                      </div>
                      <p className="text-xs font-bold text-gray-700 w-16 text-right flex-shrink-0">
                        {currency} {(item.price * item.quantity).toLocaleString()}
                      </p>
                      <button onClick={() => removeFromCart(item.menu_item_id)}
                        className="w-5 h-5 flex items-center justify-center text-gray-200 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 flex-shrink-0">
                        <X size={11} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Totals */}
              {cart.length > 0 && (
                <div className="bg-gray-50 rounded-xl p-3 space-y-1.5 border border-gray-100">
                  <div className="flex justify-between text-xs text-gray-500">
                    <span className="font-medium">Subtotal</span>
                    <span className="font-semibold text-gray-700">{currency} {subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500">
                    <span className="font-medium">Tax ({taxRate}%)</span>
                    <span className="font-semibold text-gray-700">{currency} {taxAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-gray-800 pt-1.5 border-t border-gray-200">
                    <span>Total</span>
                    <span className="text-orange-600">{currency} {total.toLocaleString()}</span>
                  </div>
                </div>
              )}

              {/* Error */}
              {error && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-3 py-2.5 rounded-xl text-xs font-semibold">
                  <AlertTriangle size={13} className="flex-shrink-0" /> {error}
                </div>
              )}

              {/* Place Order */}
              <button onClick={handlePlaceOrder} disabled={placing || cart.length === 0}
                className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl transition-all text-sm shadow-md shadow-orange-200 active:scale-95">
                {placing
                  ? <><Loader2 size={16} className="animate-spin" /> Placing Order...</>
                  : <><Receipt size={16} /> Place Order — {currency} {total.toLocaleString()}</>
                }
              </button>
            </div>
          </div>
        </div>
      </Layout>
    </>
  );
}