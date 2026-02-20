// PATH: pages/orders/index.js

import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '../../components/layout/Layout';

const STATUS_CONFIG = {
  pending:    { label: 'Pending',    badge: 'bg-yellow-100 text-yellow-700',  dot: '🟡' },
  in_kitchen: { label: 'In Kitchen', badge: 'bg-blue-100 text-blue-700',      dot: '🔵' },
  ready:      { label: 'Ready',      badge: 'bg-purple-100 text-purple-700',  dot: '🟣' },
  served:     { label: 'Served',     badge: 'bg-green-100 text-green-700',    dot: '🟢' },
  completed:  { label: 'Completed',  badge: 'bg-gray-100 text-gray-600',      dot: '⚫' },
  cancelled:  { label: 'Cancelled',  badge: 'bg-red-100 text-red-600',        dot: '🔴' },
};

const TYPE_CONFIG = {
  dine_in:  { label: 'Dine In',   icon: '🪑' },
  takeaway: { label: 'Takeaway',  icon: '🥡' },
  delivery: { label: 'Delivery',  icon: '🚚' },
};

const STATUS_FLOW = ['pending', 'in_kitchen', 'ready', 'served', 'completed'];

export default function OrdersPage() {
  const [orders, setOrders]           = useState([]);
  const [loading, setLoading]         = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType]   = useState('all');
  const [filterDate, setFilterDate]   = useState('');
  const [detailOrder, setDetailOrder] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const router = useRouter();

  const fetchOrders = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filterStatus !== 'all') params.set('status', filterStatus);
    if (filterType   !== 'all') params.set('order_type', filterType);
    if (filterDate)             params.set('date', filterDate);
    const res  = await fetch('/api/orders?' + params.toString());
    const data = await res.json();
    setOrders(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => { fetchOrders(); }, [filterStatus, filterType, filterDate]);

  const openDetail = async (id) => {
    setDetailLoading(true);
    setDetailOrder({ loading: true });
    const res  = await fetch(`/api/orders/${id}`);
    const data = await res.json();
    setDetailOrder(data);
    setDetailLoading(false);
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

  const todayOrders   = orders.filter(o => {
    const today = new Date().toISOString().split('T')[0];
    return o.created_at?.slice(0, 10) === today;
  });
  const totalRevenue  = orders.filter(o => o.status === 'completed').reduce((s, o) => s + parseFloat(o.total_amount || 0), 0);
  const pendingCount  = orders.filter(o => ['pending', 'in_kitchen', 'ready'].includes(o.status)).length;

  return (
    <>
      <Head><title>Orders — RestoPOS</title></Head>
      <Layout>
        <div className="space-y-5">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Orders</h1>
              <p className="text-sm text-gray-500 mt-0.5">{orders.length} orders found</p>
            </div>
            <button
              onClick={() => router.push('/orders/new')}
              className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 w-fit"
            >
              ➕ New Order
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Total Orders',    value: orders.length,                         icon: '📋', color: 'bg-blue-50 border-blue-200' },
              { label: 'Active Orders',   value: pendingCount,                          icon: '⏳', color: 'bg-yellow-50 border-yellow-200' },
              { label: 'Completed Today', value: orders.filter(o=>o.status==='completed').length, icon: '✅', color: 'bg-green-50 border-green-200' },
              { label: 'Revenue (PKR)',   value: totalRevenue.toLocaleString(),          icon: '💰', color: 'bg-orange-50 border-orange-200' },
            ].map(s => (
              <div key={s.label} className={`rounded-xl p-4 border-2 ${s.color} flex items-center gap-3`}>
                <span className="text-2xl">{s.icon}</span>
                <div>
                  <p className="text-xl font-bold text-gray-800">{s.value}</p>
                  <p className="text-xs text-gray-500">{s.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-wrap gap-3">
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300">
              <option value="all">All Statuses</option>
              {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.dot} {v.label}</option>)}
            </select>
            <select value={filterType} onChange={e => setFilterType(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300">
              <option value="all">All Types</option>
              {Object.entries(TYPE_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.icon} {v.label}</option>)}
            </select>
            <input type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300" />
            {filterDate && (
              <button onClick={() => setFilterDate('')} className="text-sm text-gray-500 hover:text-gray-700 px-2">✕ Clear date</button>
            )}
          </div>

          {/* Orders Table */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            {loading ? (
              <div className="text-center py-16 text-gray-400"><p className="text-3xl animate-pulse">⏳</p><p className="mt-2 text-sm">Loading orders...</p></div>
            ) : orders.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <p className="text-4xl">📋</p>
                <p className="mt-2 text-sm">No orders found</p>
                <button onClick={() => router.push('/orders/new')} className="text-orange-500 text-sm hover:underline mt-1 inline-block">Create first order</button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      {['Order #', 'Type', 'Table / Customer', 'Items', 'Total', 'Status', 'Time', 'Actions'].map(h => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {orders.map(order => {
                      const sc = STATUS_CONFIG[order.status];
                      const tc = TYPE_CONFIG[order.order_type];
                      const nextStatus = STATUS_FLOW[STATUS_FLOW.indexOf(order.status) + 1];
                      return (
                        <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3">
                            <p className="text-sm font-semibold text-orange-600">{order.order_number}</p>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-sm">{tc?.icon} {tc?.label}</span>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {order.order_type === 'dine_in'
                              ? `Table ${order.table_number || '—'}`
                              : order.customer_name || '—'}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">{order.item_count} items</td>
                          <td className="px-4 py-3 text-sm font-semibold text-gray-800 whitespace-nowrap">
                            PKR {parseFloat(order.total_amount).toLocaleString()}
                          </td>
                          <td className="px-4 py-3">
                            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${sc?.badge}`}>{sc?.dot} {sc?.label}</span>
                          </td>
                          <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">
                            {new Date(order.created_at).toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' })}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <button onClick={() => openDetail(order.id)}
                                className="text-xs bg-gray-50 hover:bg-gray-100 text-gray-600 px-2.5 py-1 rounded-lg transition-colors font-medium">
                                View
                              </button>
                              {nextStatus && (
                                <button onClick={() => updateStatus(order.id, nextStatus)}
                                  className="text-xs bg-orange-50 hover:bg-orange-100 text-orange-600 px-2.5 py-1 rounded-lg transition-colors font-medium whitespace-nowrap">
                                  → {STATUS_CONFIG[nextStatus]?.label}
                                </button>
                              )}
                              {order.status === 'pending' && (
                                <button onClick={() => updateStatus(order.id, 'cancelled')}
                                  className="text-xs bg-red-50 hover:bg-red-100 text-red-600 px-2.5 py-1 rounded-lg transition-colors font-medium">
                                  Cancel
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

        {/* Order Detail Modal */}
        {detailOrder && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl">
                <h2 className="text-lg font-semibold text-gray-800">Order Details</h2>
                <button onClick={() => setDetailOrder(null)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
              </div>

              {detailOrder.loading ? (
                <div className="text-center py-10 text-gray-400"><p className="text-2xl animate-pulse">⏳</p></div>
              ) : (
                <div className="px-6 py-5 space-y-4">
                  {/* Order Info */}
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: 'Order #',   value: detailOrder.order_number },
                      { label: 'Type',      value: `${TYPE_CONFIG[detailOrder.order_type]?.icon} ${TYPE_CONFIG[detailOrder.order_type]?.label}` },
                      { label: 'Status',    value: `${STATUS_CONFIG[detailOrder.status]?.dot} ${STATUS_CONFIG[detailOrder.status]?.label}` },
                      { label: detailOrder.order_type === 'dine_in' ? 'Table' : 'Customer',
                        value: detailOrder.order_type === 'dine_in' ? `Table ${detailOrder.table_number || '—'}` : detailOrder.customer_name || '—' },
                    ].map(f => (
                      <div key={f.label} className="bg-gray-50 rounded-lg p-3">
                        <p className="text-xs text-gray-500">{f.label}</p>
                        <p className="text-sm font-medium text-gray-800 mt-0.5">{f.value}</p>
                      </div>
                    ))}
                  </div>

                  {/* Items */}
                  <div>
                    <h3 className="text-sm font-semibold text-gray-700 mb-2">Order Items</h3>
                    <div className="border border-gray-100 rounded-xl overflow-hidden">
                      <table className="w-full">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="text-left px-3 py-2 text-xs text-gray-500 font-semibold">Item</th>
                            <th className="text-center px-3 py-2 text-xs text-gray-500 font-semibold">Qty</th>
                            <th className="text-right px-3 py-2 text-xs text-gray-500 font-semibold">Price</th>
                            <th className="text-right px-3 py-2 text-xs text-gray-500 font-semibold">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                          {detailOrder.items?.map(item => (
                            <tr key={item.id}>
                              <td className="px-3 py-2 text-sm text-gray-800">{item.name}</td>
                              <td className="px-3 py-2 text-sm text-center text-gray-600">x{item.quantity}</td>
                              <td className="px-3 py-2 text-sm text-right text-gray-600">PKR {parseFloat(item.price).toLocaleString()}</td>
                              <td className="px-3 py-2 text-sm text-right font-medium text-gray-800">PKR {(parseFloat(item.price) * item.quantity).toLocaleString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Totals */}
                  <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>Subtotal</span><span>PKR {parseFloat(detailOrder.subtotal).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>Tax</span><span>PKR {parseFloat(detailOrder.tax_amount).toLocaleString()}</span>
                    </div>
                    {parseFloat(detailOrder.discount_amount) > 0 && (
                      <div className="flex justify-between text-sm text-green-600">
                        <span>Discount</span><span>- PKR {parseFloat(detailOrder.discount_amount).toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-base font-bold text-gray-800 pt-2 border-t border-gray-200">
                      <span>Total</span><span>PKR {parseFloat(detailOrder.total_amount).toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Status Update */}
                  {detailOrder.status !== 'completed' && detailOrder.status !== 'cancelled' && (
                    <div>
                      <h3 className="text-sm font-semibold text-gray-700 mb-2">Update Status</h3>
                      <div className="flex flex-wrap gap-2">
                        {STATUS_FLOW.filter(s => s !== detailOrder.status).map(s => (
                          <button key={s} onClick={() => updateStatus(detailOrder.id, s)}
                            className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${STATUS_CONFIG[s]?.badge} hover:opacity-80`}>
                            {STATUS_CONFIG[s]?.dot} {STATUS_CONFIG[s]?.label}
                          </button>
                        ))}
                        <button onClick={() => updateStatus(detailOrder.id, 'cancelled')}
                          className="text-xs px-3 py-1.5 rounded-lg font-medium bg-red-100 text-red-600 hover:bg-red-200 transition-colors">
                          🔴 Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  {detailOrder.notes && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                      <p className="text-xs font-semibold text-yellow-700 mb-1">Notes</p>
                      <p className="text-sm text-yellow-800">{detailOrder.notes}</p>
                    </div>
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
