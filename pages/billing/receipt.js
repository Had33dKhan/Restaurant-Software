// PATH: pages/billing/receipt.js

import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '../../components/layout/Layout';

const TYPE_LABEL = { dine_in: '🪑 Dine In', takeaway: '🥡 Takeaway', delivery: '🚚 Delivery' };
const PAY_ICON   = { cash: '💵', card: '💳', mobile: '📱' };

export default function ReceiptPage() {
  const router   = useRouter();
  const { order_id } = router.query;

  const [order, setOrder]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!order_id) return;
    fetch(`/api/billing/receipt?order_id=${order_id}`)
      .then(r => r.json())
      .then(data => { setOrder(data); setLoading(false); });
  }, [order_id]);

  const handlePrint = () => window.print();

  if (loading) return (
    <Layout><div className="text-center py-20 text-gray-400"><p className="text-4xl animate-pulse">⏳</p><p className="mt-3 text-sm">Loading receipt...</p></div></Layout>
  );

  if (!order || order.message) return (
    <Layout><div className="text-center py-20 text-gray-400"><p className="text-4xl">❌</p><p className="mt-3">Receipt not found</p></div></Layout>
  );

  const currency    = order.settings?.currency || 'PKR';
  const subtotal    = parseFloat(order.subtotal || 0);
  const tax         = parseFloat(order.tax_amount || 0);
  const discount    = parseFloat(order.discount_amount || 0);
  const deliveryFee = parseFloat(order.delivery_fee || 0);
  const total       = parseFloat(order.total_amount || 0);

  return (
    <>
      <Head><title>Receipt {order.order_number} — RestoPOS</title></Head>
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #receipt-area, #receipt-area * { visibility: visible; }
          #receipt-area { position: fixed; left: 50%; top: 0; transform: translateX(-50%); width: 320px; }
          .no-print { display: none !important; }
        }
      `}</style>
      <Layout>
        <div className="max-w-md mx-auto space-y-4">

          {/* Actions — hidden on print */}
          <div className="no-print flex items-center justify-between">
            <button onClick={() => router.push('/billing')} className="text-gray-400 hover:text-gray-600 text-sm">← Back to Billing</button>
            <div className="flex gap-2">
              <button onClick={handlePrint}
                className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2">
                🖨️ Print Receipt
              </button>
              <button onClick={() => router.push('/orders/new')}
                className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                ➕ New Order
              </button>
            </div>
          </div>

          {/* Receipt */}
          <div id="receipt-area" className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 font-mono text-sm">

            {/* Header */}
            <div className="text-center mb-4 pb-4 border-b border-dashed border-gray-300">
              <p className="text-xl font-bold text-gray-800">{order.settings?.restaurant_name || 'My Restaurant'}</p>
              {order.settings?.receipt_header && (
                <p className="text-xs text-gray-500 mt-1 whitespace-pre-line">{order.settings.receipt_header}</p>
              )}
              {order.settings?.phone && <p className="text-xs text-gray-400 mt-1">📞 {order.settings.phone}</p>}
              {order.settings?.address && <p className="text-xs text-gray-400">{order.settings.address}</p>}
            </div>

            {/* Order Info */}
            <div className="space-y-1 text-xs mb-4 pb-4 border-b border-dashed border-gray-300">
              <div className="flex justify-between">
                <span className="text-gray-500">Order #</span>
                <span className="font-bold text-orange-600">{order.order_number}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Type</span>
                <span>{TYPE_LABEL[order.order_type]}</span>
              </div>
              {order.order_type === 'dine_in' && order.table_number && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Table</span>
                  <span>Table {order.table_number}</span>
                </div>
              )}
              {order.customer_name && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Customer</span>
                  <span>{order.customer_name}</span>
                </div>
              )}
              {order.customer_phone && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Phone</span>
                  <span>{order.customer_phone}</span>
                </div>
              )}
              {order.delivery_address && (
                <div className="flex justify-between gap-2">
                  <span className="text-gray-500 flex-shrink-0">Address</span>
                  <span className="text-right text-xs leading-tight">{order.delivery_address}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-500">Date</span>
                <span>{new Date(order.created_at).toLocaleString('en-PK', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' })}</span>
              </div>
              {order.payment_method && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Payment</span>
                  <span>{PAY_ICON[order.payment_method]} {order.payment_method?.replace('_',' ').toUpperCase()}</span>
                </div>
              )}
            </div>

            {/* Items */}
            <div className="mb-4 pb-4 border-b border-dashed border-gray-300">
              <div className="flex justify-between text-xs text-gray-400 mb-2">
                <span>ITEM</span><span>QTY × PRICE</span><span>TOTAL</span>
              </div>
              <div className="space-y-1.5">
                {order.items?.map(item => (
                  <div key={item.id} className="flex justify-between text-xs">
                    <span className="flex-1 text-gray-800 truncate pr-2">{item.name}</span>
                    <span className="text-gray-500 flex-shrink-0">{item.quantity}×{parseFloat(item.price).toLocaleString()}</span>
                    <span className="font-medium text-gray-800 w-20 text-right flex-shrink-0">
                      {(parseFloat(item.price) * item.quantity).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Totals */}
            <div className="space-y-1 text-xs mb-4 pb-4 border-b border-dashed border-gray-300">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span><span>{currency} {subtotal.toLocaleString()}</span>
              </div>
              {order.settings?.receipt_show_tax !== 'false' && tax > 0 && (
                <div className="flex justify-between text-gray-600">
                  <span>{order.settings?.tax_name || 'Tax'} ({order.settings?.tax_rate || 0}%)</span>
                  <span>{currency} {tax.toLocaleString()}</span>
                </div>
              )}
              {deliveryFee > 0 && (
                <div className="flex justify-between text-gray-600">
                  <span>Delivery Fee</span><span>{currency} {deliveryFee.toLocaleString()}</span>
                </div>
              )}
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span><span>− {currency} {discount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-gray-800 pt-2 border-t border-gray-200 mt-2">
                <span>TOTAL</span><span>{currency} {total.toLocaleString()}</span>
              </div>
            </div>

            {/* Footer */}
            <div className="text-center text-xs text-gray-500 space-y-1">
              {order.settings?.receipt_thank_you && (
                <p className="font-medium text-gray-700">{order.settings.receipt_thank_you}</p>
              )}
              {order.settings?.receipt_footer && (
                <p className="whitespace-pre-line">{order.settings.receipt_footer}</p>
              )}
              {!order.settings?.receipt_thank_you && !order.settings?.receipt_footer && (
                <p>Thank you for your order!</p>
              )}
              <p className="text-gray-300 text-xs mt-3">— RestoPOS —</p>
            </div>
          </div>
        </div>
      </Layout>
    </>
  );
}
