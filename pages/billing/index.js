// PATH: pages/billing/index.js

import { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import Layout from '../../components/layout/Layout';
import {
  Receipt, CreditCard, Banknote, Smartphone, Printer,
  X, Clock, CheckCircle2, Loader2, AlertTriangle,
  Armchair, Package, Bike, CalendarDays, ChevronDown,
  Tag, BadgePercent, DollarSign, ClipboardList,
  CheckCheck, Wallet, ShoppingBag, Filter
} from 'lucide-react';

const PAYMENT_METHODS = [
  { key: 'cash',   label: 'Cash',       icon: Banknote,    grad: 'from-emerald-500 to-teal-500',  light: 'bg-emerald-50 border-emerald-300' },
  { key: 'card',   label: 'Card',       icon: CreditCard,  grad: 'from-blue-500 to-cyan-500',     light: 'bg-blue-50 border-blue-300' },
  { key: 'mobile', label: 'Mobile Pay', icon: Smartphone,  grad: 'from-violet-500 to-purple-500', light: 'bg-violet-50 border-violet-300' },
];

const STATUS_CONFIG = {
  pending:    { badge: 'bg-amber-50 text-amber-700 border border-amber-200',   dot: 'bg-amber-400' },
  in_kitchen: { badge: 'bg-blue-50 text-blue-700 border border-blue-200',      dot: 'bg-blue-400' },
  ready:      { badge: 'bg-violet-50 text-violet-700 border border-violet-200', dot: 'bg-violet-400' },
  served:     { badge: 'bg-emerald-50 text-emerald-700 border border-emerald-200', dot: 'bg-emerald-400' },
  completed:  { badge: 'bg-gray-100 text-gray-500 border border-gray-200',     dot: 'bg-gray-400' },
};

const TYPE_CONFIG = {
  dine_in:  { icon: Armchair, color: 'text-blue-500',    bg: 'bg-blue-50',    label: 'Dine In' },
  takeaway: { icon: Package,  color: 'text-emerald-500', bg: 'bg-emerald-50', label: 'Takeaway' },
  delivery: { icon: Bike,     color: 'text-orange-500',  bg: 'bg-orange-50',  label: 'Delivery' },
};

const inputClass = "w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 bg-white transition-all placeholder:text-gray-300 hover:border-gray-300";
const selectClass = "border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white transition-all hover:border-gray-300 cursor-pointer appearance-none pr-8";

export default function BillingPage() {
  const [orders, setOrders]             = useState([]);
  const [loading, setLoading]           = useState(true);
  const [filterStatus, setFilterStatus] = useState('served');
  const [filterDate, setFilterDate]     = useState('');
  const [billOrder, setBillOrder]       = useState(null);
  const [billItems, setBillItems]       = useState([]);
  const [billSettings, setBillSettings] = useState({});
  const [billLoading, setBillLoading]   = useState(false);
  const [payMethod, setPayMethod]       = useState('cash');
  const [discount, setDiscount]         = useState('');
  const [discountType, setDiscountType] = useState('flat');
  const [paying, setPaying]             = useState(false);
  const [payError, setPayError]         = useState('');
  const [receiptOrder, setReceiptOrder] = useState(null);
  const receiptRef = useRef(null);

  const fetchOrders = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filterStatus !== 'all') params.set('status', filterStatus);
    if (filterDate)             params.set('date', filterDate);
    const res  = await fetch('/api/billing?' + params.toString());
    const data = await res.json();
    setOrders(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => { fetchOrders(); }, [filterStatus, filterDate]);

  const openBill = async (order) => {
    setBillLoading(true);
    setBillOrder(order);
    setDiscount('');
    setPayMethod('cash');
    setPayError('');
    const res  = await fetch(`/api/billing/receipt?order_id=${order.id}`);
    const data = await res.json();
    setBillItems(data.items || []);
    setBillSettings(data.settings || {});
    setBillLoading(false);
  };

  const openReceipt = async (order) => {
    const res  = await fetch(`/api/billing/receipt?order_id=${order.id}`);
    const data = await res.json();
    setReceiptOrder(data);
  };

  const subtotal   = billOrder ? parseFloat(billOrder.subtotal) : 0;
  const tax        = billOrder ? parseFloat(billOrder.tax_amount) : 0;
  const discVal    = parseFloat(discount || 0);
  const discAmount = discountType === 'percent' ? parseFloat(((subtotal * discVal) / 100).toFixed(2)) : discVal;
  const finalTotal = parseFloat((parseFloat(billOrder?.total_amount || 0) - discAmount).toFixed(2));
  const currency   = billSettings.currency || 'PKR';

  const handlePay = async () => {
    setPaying(true); setPayError('');
    const res  = await fetch('/api/billing/pay', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order_id: billOrder.id, method: payMethod, discount_amount: discAmount }),
    });
    const data = await res.json();
    setPaying(false);
    if (res.ok) {
      const receiptRes  = await fetch(`/api/billing/receipt?order_id=${billOrder.id}`);
      const receiptData = await receiptRes.json();
      setBillOrder(null);
      setReceiptOrder(receiptData);
      fetchOrders();
    } else {
      setPayError(data.message || 'Payment failed');
    }
  };

  const handlePrint = () => {
    const content = receiptRef.current?.innerHTML;
    if (!content) return;
    const win = window.open('', '_blank');
    win.document.write(`
      <html><head><title>Receipt</title>
      <style>
        body { font-family: monospace; font-size: 12px; max-width: 300px; margin: 0 auto; padding: 10px; }
        .center { text-align: center; }
        .bold { font-weight: bold; }
        .line { border-top: 1px dashed #000; margin: 6px 0; }
        .row { display: flex; justify-content: space-between; }
      </style></head>
      <body>${content}</body></html>
    `);
    win.document.close();
    win.print();
  };

  const todayCompleted = orders.filter(o => o.status === 'completed');
  const todayRevenue   = todayCompleted.reduce((s, o) => s + parseFloat(o.total_amount || 0), 0);

  const STATS = [
    { label: 'Awaiting Payment', value: orders.filter(o => o.status === 'served').length,     icon: Clock,          grad: 'from-amber-500 to-yellow-500',   light: 'bg-amber-50 border-amber-100' },
    { label: 'Paid Today',        value: todayCompleted.length,                                icon: CheckCircle2,   grad: 'from-emerald-500 to-teal-500',   light: 'bg-emerald-50 border-emerald-100' },
    { label: 'Revenue Today',     value: `${todayRevenue.toLocaleString()}`,                   icon: Banknote,       grad: 'from-orange-500 to-amber-500',   light: 'bg-orange-50 border-orange-100' },
    { label: 'All Orders',        value: orders.length,                                        icon: ClipboardList,  grad: 'from-blue-500 to-cyan-500',      light: 'bg-blue-50 border-blue-100' },
  ];

  return (
    <>
      <Head><title>Billing — RestoPOS</title></Head>
      <Layout>
        <div className="space-y-5">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-sm shadow-orange-200">
                  <Receipt size={18} className="text-white" />
                </div>
                Billing
              </h1>
              <p className="text-sm text-gray-400 mt-1 ml-11">Process payments and print receipts</p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {STATS.map(s => {
              const Icon = s.icon;
              return (
                <div key={s.label} className={`rounded-2xl p-4 border ${s.light} flex items-center gap-3.5`}>
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${s.grad} flex items-center justify-center flex-shrink-0 shadow-sm`}>
                    <Icon size={18} className="text-white" />
                  </div>
                  <div>
                    <p className="text-xl font-bold text-gray-800 leading-none">{s.value}</p>
                    <p className="text-xs text-gray-400 mt-1 font-medium">{s.label}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Filters */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-wrap gap-3 items-center">
            <div className="flex items-center gap-1.5 text-xs font-bold text-gray-400 uppercase tracking-wider">
              <Filter size={13} /> Filters
            </div>
            <div className="relative">
              <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className={selectClass}>
                <option value="all">All Orders</option>
                <option value="served">Served (Awaiting Payment)</option>
                <option value="completed">Completed (Paid)</option>
                <option value="pending">Pending</option>
                <option value="in_kitchen">In Kitchen</option>
                <option value="ready">Ready</option>
              </select>
              <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" />
            </div>
            <div className="relative flex items-center gap-2">
              <CalendarDays size={14} className="absolute left-3 text-gray-300 pointer-events-none" />
              <input type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)}
                className="border border-gray-200 rounded-xl pl-9 pr-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white transition-all hover:border-gray-300 cursor-pointer" />
            </div>
            {filterDate && (
              <button onClick={() => setFilterDate('')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-red-500 bg-gray-50 hover:bg-red-50 border border-gray-200 hover:border-red-200 px-3 py-2.5 rounded-xl transition-all">
                <X size={12} /> Clear
              </button>
            )}
          </div>

          {/* Orders Table */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {loading ? (
              <div className="text-center py-20">
                <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Loader2 size={24} className="text-orange-500 animate-spin" />
                </div>
                <p className="text-sm font-medium text-gray-400">Loading orders...</p>
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-20">
                <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Receipt size={26} className="text-gray-200" />
                </div>
                <p className="text-sm font-semibold text-gray-400">No orders found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50/80 border-b border-gray-100">
                      {['Order #', 'Type', 'Table / Customer', 'Amount', 'Status', 'Payment', 'Time', 'Actions'].map(h => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {orders.map(order => {
                      const sc  = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
                      const tc  = TYPE_CONFIG[order.order_type] || TYPE_CONFIG.dine_in;
                      const TypeIcon = tc.icon;
                      const isPaid = order.status === 'completed';
                      const pmCfg = PAYMENT_METHODS.find(p => p.key === order.payment_method);
                      const PmIcon = pmCfg?.icon;
                      return (
                        <tr key={order.id} className="hover:bg-orange-50/20 transition-colors group">
                          <td className="px-4 py-3.5">
                            <p className="text-sm font-bold text-orange-600 group-hover:text-orange-700">{order.order_number}</p>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg ${tc.bg} ${tc.color}`}>
                              <TypeIcon size={11} /> {tc.label}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-sm font-medium text-gray-600">
                            {order.order_type === 'dine_in' ? `Table ${order.table_number || '—'}` : order.customer_name || '—'}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span className="text-sm font-bold text-gray-800">PKR {parseFloat(order.total_amount).toLocaleString()}</span>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-semibold ${sc.badge}`}>
                              <div className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                              {order.status?.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            {isPaid && pmCfg ? (
                              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 rounded-lg capitalize">
                                {PmIcon && <PmIcon size={11} />} {pmCfg.label}
                              </span>
                            ) : <span className="text-gray-300 text-xs">—</span>}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-gray-400 whitespace-nowrap font-mono">
                            {new Date(order.created_at).toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' })}
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-2">
                              {!isPaid && (
                                <button onClick={() => openBill(order)}
                                  className="inline-flex items-center gap-1.5 text-xs bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-3 py-1.5 rounded-lg transition-all font-semibold shadow-sm shadow-orange-200 active:scale-95">
                                  <CreditCard size={11} /> Collect Payment
                                </button>
                              )}
                              {isPaid && (
                                <button onClick={() => openReceipt(order)}
                                  className="inline-flex items-center gap-1.5 text-xs bg-gray-50 hover:bg-gray-100 text-gray-600 border border-gray-200 px-2.5 py-1.5 rounded-lg transition-all font-semibold active:scale-95">
                                  <Receipt size={11} /> Receipt
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* ── PAYMENT MODAL ── */}
        {billOrder && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">

              {/* Sticky Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl z-10">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-sm">
                    <CreditCard size={15} className="text-white" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-gray-800">Collect Payment</h2>
                    <p className="text-xs text-gray-400">{billOrder.order_number}</p>
                  </div>
                </div>
                <button onClick={() => setBillOrder(null)} className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-all">
                  <X size={15} />
                </button>
              </div>

              {billLoading ? (
                <div className="text-center py-12">
                  <Loader2 size={28} className="text-orange-400 animate-spin mx-auto" />
                  <p className="text-sm text-gray-400 mt-3">Loading order details...</p>
                </div>
              ) : (
                <div className="px-6 py-5 space-y-5">

                  {/* Order Items */}
                  <div>
                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                      <ShoppingBag size={11} /> Order Items
                    </h3>
                    <div className="bg-gray-50 rounded-xl overflow-hidden border border-gray-100">
                      <table className="w-full">
                        <tbody className="divide-y divide-gray-100">
                          {billItems.map(item => (
                            <tr key={item.id}>
                              <td className="px-3.5 py-2.5 text-sm text-gray-800 font-medium">{item.name}</td>
                              <td className="px-3.5 py-2.5 text-xs text-center text-gray-400 font-semibold">×{item.quantity}</td>
                              <td className="px-3.5 py-2.5 text-sm text-right font-bold text-gray-800">
                                {currency} {(parseFloat(item.price) * item.quantity).toLocaleString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Discount */}
                  <div>
                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                      <BadgePercent size={11} /> Discount (optional)
                    </h3>
                    <div className="flex gap-2">
                      <div className="flex bg-gray-100 rounded-xl p-1 flex-shrink-0">
                        {[
                          { key: 'flat',    label: `${currency}`, icon: DollarSign },
                          { key: 'percent', label: '%',           icon: BadgePercent },
                        ].map(t => {
                          const TIcon = t.icon;
                          return (
                            <button key={t.key} onClick={() => { setDiscountType(t.key); setDiscount(''); }}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                discountType === t.key ? 'bg-white shadow text-gray-800' : 'text-gray-400'
                              }`}>
                              <TIcon size={11} /> {t.label}
                            </button>
                          );
                        })}
                      </div>
                      <input type="number" min="0" value={discount} onChange={e => setDiscount(e.target.value)}
                        className={inputClass} placeholder={discountType === 'percent' ? 'Enter %' : `Enter ${currency}`} />
                    </div>
                  </div>

                  {/* Totals */}
                  <div className="bg-gray-50 rounded-2xl p-4 space-y-2 border border-gray-100">
                    <div className="flex justify-between text-sm text-gray-500">
                      <span className="font-medium">Subtotal</span>
                      <span className="font-semibold text-gray-700">{currency} {subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-500">
                      <span className="font-medium">Tax</span>
                      <span className="font-semibold text-gray-700">{currency} {tax.toLocaleString()}</span>
                    </div>
                    {discAmount > 0 && (
                      <div className="flex justify-between text-sm text-emerald-600 font-semibold">
                        <span className="flex items-center gap-1"><BadgePercent size={12} /> Discount {discountType === 'percent' ? `(${discVal}%)` : ''}</span>
                        <span>− {currency} {discAmount.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-base font-bold text-gray-800 pt-2.5 border-t border-gray-200 mt-1">
                      <span>Total</span>
                      <span className="text-orange-600 text-lg">{currency} {finalTotal.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Payment Method */}
                  <div>
                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2.5 flex items-center gap-1.5">
                      <Wallet size={11} /> Payment Method
                    </h3>
                    <div className="grid grid-cols-3 gap-3">
                      {PAYMENT_METHODS.map(pm => {
                        const PmIcon = pm.icon;
                        const isActive = payMethod === pm.key;
                        return (
                          <button key={pm.key} onClick={() => setPayMethod(pm.key)}
                            className={`flex flex-col items-center gap-2.5 p-4 rounded-2xl border-2 transition-all active:scale-95 ${
                              isActive ? `${pm.light} shadow-md` : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50'
                            }`}>
                            <div className={`w-10 h-10 rounded-xl ${isActive ? `bg-gradient-to-br ${pm.grad}` : 'bg-gray-100'} flex items-center justify-center transition-all`}>
                              <PmIcon size={18} className={isActive ? 'text-white' : 'text-gray-400'} />
                            </div>
                            <span className={`text-xs font-bold ${isActive ? 'text-gray-800' : 'text-gray-400'}`}>{pm.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {payError && (
                    <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm font-semibold">
                      <AlertTriangle size={15} className="flex-shrink-0" /> {payError}
                    </div>
                  )}

                  <button onClick={handlePay} disabled={paying}
                    className="w-full inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:opacity-60 text-white font-bold py-4 rounded-2xl transition-all text-base shadow-md shadow-emerald-200 active:scale-95">
                    {paying
                      ? <><Loader2 size={18} className="animate-spin" /> Processing...</>
                      : <><CheckCheck size={18} /> Confirm Payment — {currency} {finalTotal.toLocaleString()}</>
                    }
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── RECEIPT MODAL ── */}
        {receiptOrder && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-gray-700 to-gray-600 flex items-center justify-center shadow-sm">
                    <Receipt size={15} className="text-white" />
                  </div>
                  <h2 className="text-base font-bold text-gray-800">Receipt</h2>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={handlePrint}
                    className="inline-flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-3.5 py-2 rounded-xl text-xs font-bold transition-all active:scale-95">
                    <Printer size={13} /> Print
                  </button>
                  <button onClick={() => setReceiptOrder(null)} className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-all">
                    <X size={15} />
                  </button>
                </div>
              </div>

              {/* Receipt Content */}
              <div ref={receiptRef} className="px-6 py-5 font-mono text-sm">
                <div className="text-center mb-4">
                  <p className="font-bold text-lg text-gray-800">{receiptOrder.settings?.restaurant_name || 'Restaurant'}</p>
                  {receiptOrder.settings?.address && <p className="text-xs text-gray-400 mt-0.5">{receiptOrder.settings.address}</p>}
                  {receiptOrder.settings?.phone   && <p className="text-xs text-gray-400">{receiptOrder.settings.phone}</p>}
                  <div className="border-t border-dashed border-gray-200 my-3" />
                </div>

                <div className="space-y-1 text-xs text-gray-500 mb-3">
                  <div className="flex justify-between"><span>Order #</span><span className="font-bold text-gray-800">{receiptOrder.order_number}</span></div>
                  <div className="flex justify-between"><span>Type</span><span className="capitalize">{receiptOrder.order_type?.replace('_', ' ')}</span></div>
                  {receiptOrder.table_number  && <div className="flex justify-between"><span>Table</span><span>{receiptOrder.table_number}</span></div>}
                  {receiptOrder.customer_name && <div className="flex justify-between"><span>Customer</span><span>{receiptOrder.customer_name}</span></div>}
                  <div className="flex justify-between"><span>Date</span><span>{new Date(receiptOrder.created_at).toLocaleString('en-PK')}</span></div>
                  {receiptOrder.payment_method && <div className="flex justify-between"><span>Payment</span><span className="capitalize font-semibold text-emerald-600">{receiptOrder.payment_method}</span></div>}
                </div>

                <div className="border-t border-dashed border-gray-200 my-3" />

                <div className="space-y-1.5 mb-3">
                  {receiptOrder.items?.map((item, i) => (
                    <div key={i} className="flex justify-between text-xs">
                      <span className="text-gray-700">{item.name} ×{item.quantity}</span>
                      <span className="font-semibold text-gray-800">{receiptOrder.settings?.currency || 'PKR'} {(parseFloat(item.price) * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-dashed border-gray-200 my-3" />

                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-gray-400"><span>Subtotal</span><span>PKR {parseFloat(receiptOrder.subtotal).toLocaleString()}</span></div>
                  <div className="flex justify-between text-gray-400"><span>Tax</span><span>PKR {parseFloat(receiptOrder.tax_amount).toLocaleString()}</span></div>
                  {parseFloat(receiptOrder.discount_amount) > 0 && (
                    <div className="flex justify-between text-emerald-600 font-semibold"><span>Discount</span><span>− PKR {parseFloat(receiptOrder.discount_amount).toLocaleString()}</span></div>
                  )}
                  <div className="flex justify-between font-bold text-sm pt-2 border-t border-dashed border-gray-200 mt-1 text-gray-800">
                    <span>TOTAL</span>
                    <span>{receiptOrder.settings?.currency || 'PKR'} {parseFloat(receiptOrder.total_amount).toLocaleString()}</span>
                  </div>
                </div>

                <div className="border-t border-dashed border-gray-200 my-3" />
                <p className="text-center text-xs text-gray-400">{receiptOrder.settings?.receipt_footer || 'Thank you!'}</p>
              </div>
            </div>
          </div>
        )}

      </Layout>
    </>
  );
}