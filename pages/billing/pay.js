// PATH: pages/billing/pay.js

import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '../../components/layout/Layout';

const PAYMENT_METHODS = [
  { key: 'cash',   label: 'Cash',       icon: '💵', desc: 'Pay with physical cash' },
  { key: 'card',   label: 'Card',       icon: '💳', desc: 'Credit or debit card' },
  { key: 'mobile', label: 'Mobile Pay', icon: '📱', desc: 'JazzCash, Easypaisa, etc.' },
];

const TYPE_ICON = { dine_in: '🪑', takeaway: '🥡', delivery: '🚚' };

export default function PayPage() {
  const router     = useRouter();
  const { id }     = router.query;

  const [order, setOrder]           = useState(null);
  const [loading, setLoading]       = useState(true);
  const [method, setMethod]         = useState('cash');
  const [discount, setDiscount]     = useState('');
  const [cashGiven, setCashGiven]   = useState('');
  const [placing, setPlacing]       = useState(false);
  const [error, setError]           = useState('');

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      const res  = await fetch(`/api/billing/receipt?order_id=${id}`);
      const data = await res.json();
      setOrder(data);
      setLoading(false);
    };
    load();
  }, [id]);

  if (loading) return (
    <Layout><div className="text-center py-20 text-gray-400"><p className="text-4xl animate-pulse">⏳</p><p className="mt-3 text-sm">Loading order...</p></div></Layout>
  );

  if (!order || order.message) return (
    <Layout><div className="text-center py-20 text-gray-400"><p className="text-4xl">❌</p><p className="mt-3 text-sm">Order not found</p></div></Layout>
  );

  const subtotal     = parseFloat(order.subtotal || 0);
  const tax          = parseFloat(order.tax_amount || 0);
  const discountAmt  = parseFloat(discount || 0);
  const deliveryFee  = parseFloat(order.delivery_fee || 0);
  const total        = parseFloat((subtotal + tax + deliveryFee - discountAmt).toFixed(2));
  const change       = parseFloat(cashGiven || 0) - total;
  const currency     = order.settings?.currency || 'PKR';

  const handlePay = async () => {
    setError('');
    if (!method) { setError('Please select a payment method'); return; }
    if (total < 0) { setError('Discount cannot exceed order total'); return; }

    setPlacing(true);
    const res  = await fetch('/api/billing/pay', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order_id: id, method, discount_amount: discountAmt }),
    });
    const data = await res.json();
    setPlacing(false);
    if (res.ok) router.push(`/billing/receipt?order_id=${id}`);
    else setError(data.message || 'Payment failed');
  };

  return (
    <>
      <Head><title>Process Payment — RestoPOS</title></Head>
      <Layout>
        <div className="max-w-2xl mx-auto space-y-5">

          {/* Header */}
          <div className="flex items-center gap-3">
            <button onClick={() => router.back()} className="text-gray-400 hover:text-gray-600 text-sm">← Back</button>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Process Payment</h1>
              <p className="text-sm text-gray-500">{order.order_number} · {TYPE_ICON[order.order_type]} {order.order_type?.replace('_', ' ')}</p>
            </div>
          </div>

          {/* Order Summary */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-5 py-4 bg-gray-50 border-b border-gray-100">
              <h2 className="font-semibold text-gray-800 text-sm">Order Items</h2>
            </div>
            <div className="divide-y divide-gray-50">
              {order.items?.map(item => (
                <div key={item.id} className="flex items-center justify-between px-5 py-3">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{item.name}</p>
                    <p className="text-xs text-gray-400">× {item.quantity} @ {currency} {parseFloat(item.price).toLocaleString()}</p>
                  </div>
                  <p className="text-sm font-semibold text-gray-800">
                    {currency} {(parseFloat(item.price) * item.quantity).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

            {/* Payment Method */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-3">
              <h2 className="font-semibold text-gray-800 text-sm">Payment Method</h2>
              <div className="space-y-2">
                {PAYMENT_METHODS.map(pm => (
                  <button key={pm.key} onClick={() => setMethod(pm.key)}
                    className={`w-full flex items-center gap-4 p-3 rounded-xl border-2 transition-all ${
                      method === pm.key ? 'border-orange-400 bg-orange-50' : 'border-gray-100 hover:border-gray-200'
                    }`}>
                    <span className="text-2xl">{pm.icon}</span>
                    <div className="text-left">
                      <p className={`text-sm font-semibold ${method === pm.key ? 'text-orange-700' : 'text-gray-800'}`}>{pm.label}</p>
                      <p className="text-xs text-gray-400">{pm.desc}</p>
                    </div>
                    {method === pm.key && <span className="ml-auto text-orange-500 text-lg">✓</span>}
                  </button>
                ))}
              </div>

              {method === 'cash' && (
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Cash Given ({currency})</label>
                  <input type="number" min="0" step="10" value={cashGiven} onChange={e => setCashGiven(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                    placeholder={`Enter amount given`} />
                  {cashGiven && parseFloat(cashGiven) >= total && (
                    <div className="mt-2 bg-green-50 border border-green-200 rounded-lg px-3 py-2 flex justify-between items-center">
                      <span className="text-xs text-green-700 font-medium">Change to return</span>
                      <span className="text-sm font-bold text-green-700">{currency} {change.toLocaleString()}</span>
                    </div>
                  )}
                  {cashGiven && parseFloat(cashGiven) < total && (
                    <p className="text-xs text-red-500 mt-1">⚠️ Amount is less than total</p>
                  )}
                </div>
              )}
            </div>

            {/* Bill Summary */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-3">
              <h2 className="font-semibold text-gray-800 text-sm">Bill Summary</h2>

              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Subtotal</span><span>{currency} {subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Tax ({order.settings?.tax_name || 'Tax'})</span><span>{currency} {tax.toLocaleString()}</span>
                </div>
                {deliveryFee > 0 && (
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>🚚 Delivery Fee</span><span>{currency} {deliveryFee.toLocaleString()}</span>
                  </div>
                )}
              </div>

              {/* Discount */}
              <div className="border-t border-gray-100 pt-3">
                <label className="block text-xs font-medium text-gray-600 mb-1">Discount ({currency})</label>
                <input type="number" min="0" step="10"
                  value={discount} onChange={e => setDiscount(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                  placeholder="0" />
                {discountAmt > 0 && (
                  <p className="text-xs text-green-600 mt-1">
                    Discount: − {currency} {discountAmt.toLocaleString()}
                    {' '}({((discountAmt / (subtotal + tax + deliveryFee)) * 100).toFixed(1)}% off)
                  </p>
                )}
              </div>

              <div className="border-t-2 border-gray-200 pt-3 flex justify-between items-center">
                <span className="text-base font-bold text-gray-800">Total Payable</span>
                <span className="text-2xl font-bold text-orange-600">{currency} {Math.max(total, 0).toLocaleString()}</span>
              </div>

              {error && <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-xs">⚠️ {error}</div>}

              <button onClick={handlePay} disabled={placing}
                className="w-full bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white font-bold py-3.5 rounded-xl transition-colors text-base">
                {placing ? '⏳ Processing...' : `✅ Confirm Payment — ${currency} ${Math.max(total, 0).toLocaleString()}`}
              </button>
            </div>
          </div>
        </div>
      </Layout>
    </>
  );
}
