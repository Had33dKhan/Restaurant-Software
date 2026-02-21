// PATH: pages/orders/new.js

import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '../../components/layout/Layout';

const TYPE_CONFIG = {
  dine_in:  { label: 'Dine In',   icon: '🪑', desc: 'Customer eating at table',      color: 'bg-blue-100 text-blue-700' },
  takeaway: { label: 'Takeaway',  icon: '🥡', desc: 'Customer takes food away',       color: 'bg-green-100 text-green-700' },
  delivery: { label: 'Delivery',  icon: '🚚', desc: 'Deliver to customer address',    color: 'bg-orange-100 text-orange-700' },
};

const DELIVERY_AREAS = [
  'Select Area', 'DHA Phase 1', 'DHA Phase 2', 'DHA Phase 3', 'DHA Phase 4', 'DHA Phase 5', 'DHA Phase 6',
  'Clifton', 'Bath Island', 'Saddar', 'Gulshan-e-Iqbal', 'Gulistan-e-Johar',
  'North Nazimabad', 'Federal B Area', 'Nazimabad', 'Liaquatabad',
  'Korangi', 'Landhi', 'Malir', 'Shah Faisal', 'Scheme 33',
  'Bahria Town', 'Askari', 'Other',
];

export default function NewOrderPage() {
  const router = useRouter();

  const [step, setStep]         = useState('type');
  const [orderType, setOrderType] = useState('');

  // Data
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems]   = useState([]);
  const [tables, setTables]         = useState([]);
  const [settings, setSettings]     = useState({ tax_rate: '10', currency: 'PKR' });

  // Order state
  const [cart, setCart]                   = useState([]);
  const [selectedTable, setSelectedTable] = useState('');

  // Customer fields (takeaway + delivery)
  const [customerName, setCustomerName]   = useState('');
  const [customerPhone, setCustomerPhone] = useState('');

  // Delivery-only fields
  const [deliveryAddress, setDeliveryAddress]   = useState('');
  const [deliveryArea, setDeliveryArea]         = useState('');
  const [deliveryFee, setDeliveryFee]           = useState('');
  const [deliveryNotes, setDeliveryNotes]       = useState('');

  const [notes, setNotes]         = useState('');
  const [activeCat, setActiveCat] = useState('all');
  const [search, setSearch]       = useState('');
  const [placing, setPlacing]     = useState(false);
  const [error, setError]         = useState('');

  useEffect(() => {
    const load = async () => {
      const [catsRes, itemsRes, tablesRes, settingsRes] = await Promise.all([
        fetch('/api/categories'),
        fetch('/api/menu?status=available'),
        fetch('/api/tables'),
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

  // Cart helpers
  const addToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(c => c.menu_item_id === item.id);
      if (existing) return prev.map(c => c.menu_item_id === item.id ? { ...c, quantity: c.quantity + 1 } : c);
      return [...prev, { menu_item_id: item.id, name: item.name, price: parseFloat(item.price), quantity: 1, notes: '' }];
    });
  };

  const removeFromCart = (id) => setCart(prev => prev.filter(c => c.menu_item_id !== id));

  const updateQty = (id, qty) => {
    if (qty < 1) { removeFromCart(id); return; }
    setCart(prev => prev.map(c => c.menu_item_id === id ? { ...c, quantity: qty } : c));
  };

  const getQty = (id) => cart.find(c => c.menu_item_id === id)?.quantity || 0;

  const filteredItems = menuItems.filter(item => {
    const matchCat    = activeCat === 'all' || String(item.category_id) === String(activeCat);
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  // Totals
  const subtotal  = cart.reduce((sum, c) => sum + c.price * c.quantity, 0);
  const taxRate   = parseFloat(settings.tax_rate || 0);
  const taxAmount = parseFloat(((subtotal * taxRate) / 100).toFixed(2));
  const dFee      = parseFloat(deliveryFee || 0);
  const total     = parseFloat((subtotal + taxAmount + (orderType === 'delivery' ? dFee : 0)).toFixed(2));
  const currency  = settings.currency || 'PKR';

  const handlePlaceOrder = async () => {
    setError('');
    if (cart.length === 0)                          { setError('Please add at least one item'); return; }
    if (orderType === 'dine_in' && !selectedTable)  { setError('Please select a table'); return; }
    if ((orderType === 'takeaway' || orderType === 'delivery') && !customerName) { setError('Customer name is required'); return; }
    if ((orderType === 'takeaway' || orderType === 'delivery') && !customerPhone) { setError('Customer phone is required'); return; }
    if (orderType === 'delivery' && !deliveryAddress) { setError('Delivery address is required'); return; }

    setPlacing(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_type:       orderType,
          table_id:         selectedTable || null,
          customer_name:    customerName || null,
          customer_phone:   customerPhone || null,
          delivery_address: orderType === 'delivery' ? deliveryAddress : null,
          delivery_area:    orderType === 'delivery' ? deliveryArea : null,
          delivery_fee:     orderType === 'delivery' ? dFee : 0,
          delivery_notes:   orderType === 'delivery' ? deliveryNotes : null,
          items,
          notes,
          tax_rate: taxRate,
        }),
      });
      const data = await res.json();
      if (res.ok) router.push('/orders');
      else setError(data.message || 'Failed to place order');
    } catch {
      setError('Connection error. Please try again.');
    } finally {
      setPlacing(false);
    }
  };

  // ── STEP 1: Select Order Type ──
  if (step === 'type') {
    return (
      <>
        <Head><title>New Order — RestoPOS</title></Head>
        <Layout>
          <div className="max-w-2xl mx-auto">
            <div className="mb-8 text-center">
              <h1 className="text-3xl font-bold text-gray-800">New Order</h1>
              <p className="text-gray-500 mt-2">How is the customer ordering?</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {Object.entries(TYPE_CONFIG).map(([key, cfg]) => (
                <button
                  key={key}
                  onClick={() => { setOrderType(key); setStep('build'); }}
                  className="bg-white border-2 border-gray-100 hover:border-orange-400 hover:shadow-lg rounded-2xl p-8 flex flex-col items-center gap-4 transition-all group"
                >
                  <span className="text-6xl group-hover:scale-110 transition-transform">{cfg.icon}</span>
                  <div className="text-center">
                    <p className="text-lg font-bold text-gray-800">{cfg.label}</p>
                    <p className="text-sm text-gray-400 mt-1">{cfg.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </Layout>
      </>
    );
  }

  // ── STEP 2: Build Order ──
  return (
    <>
      <Head><title>New Order — RestoPOS</title></Head>
      <Layout>
        <div className="flex flex-col lg:flex-row gap-5 h-full">

          {/* LEFT: Menu */}
          <div className="flex-1 flex flex-col gap-4 min-w-0">

            {/* Top bar */}
            <div className="flex items-center gap-3 flex-wrap">
              <button onClick={() => setStep('type')} className="text-gray-400 hover:text-gray-600 text-sm flex items-center gap-1">
                ← Back
              </button>
              <span className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium ${TYPE_CONFIG[orderType]?.color}`}>
                {TYPE_CONFIG[orderType]?.icon} {TYPE_CONFIG[orderType]?.label}
              </span>
              <input
                type="text"
                placeholder="🔍 Search items..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="ml-auto border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 w-48"
              />
            </div>

            {/* Category Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              <button onClick={() => setActiveCat('all')}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex-shrink-0 ${
                  activeCat === 'all' ? 'bg-orange-500 text-white shadow' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-100'
                }`}>
                All Items
              </button>
              {categories.map(cat => (
                <button key={cat.id} onClick={() => setActiveCat(String(cat.id))}
                  className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex-shrink-0 ${
                    activeCat === String(cat.id) ? 'bg-orange-500 text-white shadow' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-100'
                  }`}>
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Menu Grid */}
            {filteredItems.length === 0 ? (
              <div className="bg-white rounded-xl border border-gray-100 text-center py-16 text-gray-400">
                <p className="text-4xl">🍽️</p>
                <p className="mt-2 text-sm">No items found</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 overflow-y-auto">
                {filteredItems.map(item => {
                  const qty = getQty(item.id);
                  return (
                    <div key={item.id}
                      className={`bg-white rounded-xl border-2 p-4 flex flex-col gap-2 transition-all cursor-pointer hover:shadow-md ${
                        qty > 0 ? 'border-orange-400 shadow-md' : 'border-gray-100'
                      }`}
                      onClick={() => addToCart(item)}>
                      <div className="flex items-start justify-between gap-1">
                        <p className="text-sm font-semibold text-gray-800 leading-tight">{item.name}</p>
                        {qty > 0 && (
                          <span className="bg-orange-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0">
                            {qty}
                          </span>
                        )}
                      </div>
                      {item.description && <p className="text-xs text-gray-400 line-clamp-2">{item.description}</p>}
                      <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-50">
                        <p className="text-sm font-bold text-orange-600">{currency} {parseFloat(item.price).toLocaleString()}</p>
                        <button onClick={e => { e.stopPropagation(); addToCart(item); }}
                          className="w-7 h-7 bg-orange-500 hover:bg-orange-600 text-white rounded-full flex items-center justify-center text-lg font-bold transition-colors">
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* RIGHT: Order Panel */}
          <div className="w-full lg:w-96 flex flex-col gap-4">

            {/* ── DINE IN ── */}
            {orderType === 'dine_in' && (
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 space-y-3">
                <h3 className="font-semibold text-gray-800 text-sm flex items-center gap-2">🪑 Table Selection</h3>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Select Table *</label>
                  <select value={selectedTable} onChange={e => setSelectedTable(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300">
                    <option value="">-- Select available table --</option>
                    {tables.map(t => (
                      <option key={t.id} value={t.id}>Table {t.table_number} ({t.section}, {t.capacity} seats)</option>
                    ))}
                  </select>
                  {tables.length === 0 && (
                    <p className="text-xs text-red-500 mt-1">⚠️ No available tables found</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Order Notes</label>
                  <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 resize-none"
                    placeholder="Special instructions..." />
                </div>
              </div>
            )}

            {/* ── TAKEAWAY ── */}
            {orderType === 'takeaway' && (
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 space-y-3">
                <h3 className="font-semibold text-gray-800 text-sm flex items-center gap-2">🥡 Customer Details</h3>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Customer Name *</label>
                  <input type="text" value={customerName} onChange={e => setCustomerName(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
                    placeholder="Customer name" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Phone Number *</label>
                  <input type="text" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
                    placeholder="+92 300 0000000" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Order Notes</label>
                  <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 resize-none"
                    placeholder="Special instructions..." />
                </div>
              </div>
            )}

            {/* ── DELIVERY ── */}
            {orderType === 'delivery' && (
              <div className="bg-white rounded-xl border border-orange-200 shadow-sm p-4 space-y-3">
                <h3 className="font-semibold text-gray-800 text-sm flex items-center gap-2">
                  🚚 Delivery Details
                  <span className="text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full font-normal">Required</span>
                </h3>

                {/* Customer */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Customer Name *</label>
                    <input type="text" value={customerName} onChange={e => setCustomerName(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
                      placeholder="Full name" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Phone *</label>
                    <input type="text" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
                      placeholder="+92 300..." />
                  </div>
                </div>

                {/* Area */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Delivery Area</label>
                  <select value={deliveryArea} onChange={e => setDeliveryArea(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300">
                    {DELIVERY_AREAS.map(a => <option key={a} value={a === 'Select Area' ? '' : a}>{a}</option>)}
                  </select>
                </div>

                {/* Full Address */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Full Delivery Address *</label>
                  <textarea
                    value={deliveryAddress}
                    onChange={e => setDeliveryAddress(e.target.value)}
                    rows={3}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 resize-none"
                    placeholder="House/Flat No., Street, Block, Area..."
                  />
                  {!deliveryAddress && (
                    <p className="text-xs text-red-400 mt-0.5">⚠️ Address is required for delivery</p>
                  )}
                </div>

                {/* Delivery Fee */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Delivery Fee ({currency})</label>
                  <input type="number" min="0" step="10" value={deliveryFee} onChange={e => setDeliveryFee(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
                    placeholder="0" />
                </div>

                {/* Delivery Notes */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Delivery Instructions</label>
                  <textarea value={deliveryNotes} onChange={e => setDeliveryNotes(e.target.value)} rows={2}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 resize-none"
                    placeholder="Ring bell, leave at door, call on arrival..." />
                </div>

                {/* Order Notes */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Food Instructions</label>
                  <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 resize-none"
                    placeholder="No spice, extra sauce, etc..." />
                </div>
              </div>
            )}

            {/* Cart */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-col gap-3 flex-1">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-800 text-sm">Cart ({cart.length} items)</h3>
                {cart.length > 0 && (
                  <button onClick={() => setCart([])} className="text-xs text-red-500 hover:underline">Clear all</button>
                )}
              </div>

              {cart.length === 0 ? (
                <div className="text-center py-8 text-gray-400 flex-1 flex flex-col items-center justify-center">
                  <p className="text-3xl">🛒</p>
                  <p className="text-sm mt-2">Cart is empty</p>
                  <p className="text-xs mt-1">Click items to add them</p>
                </div>
              ) : (
                <div className="space-y-2 flex-1 overflow-y-auto max-h-56">
                  {cart.map(item => (
                    <div key={item.menu_item_id} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">{item.name}</p>
                        <p className="text-xs text-gray-500">{currency} {item.price.toLocaleString()} each</p>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button onClick={() => updateQty(item.menu_item_id, item.quantity - 1)}
                          className="w-6 h-6 bg-gray-100 hover:bg-gray-200 rounded-full text-sm font-bold flex items-center justify-center transition-colors">−</button>
                        <span className="w-6 text-center text-sm font-semibold">{item.quantity}</span>
                        <button onClick={() => updateQty(item.menu_item_id, item.quantity + 1)}
                          className="w-6 h-6 bg-orange-500 hover:bg-orange-600 text-white rounded-full text-sm font-bold flex items-center justify-center transition-colors">+</button>
                      </div>
                      <p className="text-sm font-semibold text-gray-800 w-20 text-right flex-shrink-0">
                        {currency} {(item.price * item.quantity).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Totals */}
              {cart.length > 0 && (
                <div className="border-t border-gray-100 pt-3 space-y-1.5">
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>Subtotal</span><span>{currency} {subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>Tax ({taxRate}%)</span><span>{currency} {taxAmount.toLocaleString()}</span>
                  </div>
                  {orderType === 'delivery' && dFee > 0 && (
                    <div className="flex justify-between text-sm text-gray-500">
                      <span>🚚 Delivery Fee</span><span>{currency} {dFee.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-bold text-gray-800 pt-1 border-t border-gray-100">
                    <span>Total</span>
                    <span className="text-orange-600">{currency} {total.toLocaleString()}</span>
                  </div>
                </div>
              )}

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-xs">
                  ⚠️ {error}
                </div>
              )}

              <button
                onClick={handlePlaceOrder}
                disabled={placing || cart.length === 0}
                className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-semibold py-3 rounded-xl transition-colors text-sm"
              >
                {placing ? '⏳ Placing Order...' : `🧾 Place Order — ${currency} ${total.toLocaleString()}`}
              </button>
            </div>
          </div>
        </div>
      </Layout>
    </>
  );
}
