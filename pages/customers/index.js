// PATH: pages/customers/index.js

import { useState, useEffect } from 'react';
import Head from 'next/head';
import Layout from '../../components/layout/Layout';

const EMPTY_FORM = { name: '', phone: '', email: '', address: '' };

const STATUS_CONFIG = {
  completed:  { badge: 'bg-gray-100 text-gray-600' },
  pending:    { badge: 'bg-yellow-100 text-yellow-700' },
  cancelled:  { badge: 'bg-red-100 text-red-600' },
};

export default function CustomersPage() {
  const [customers, setCustomers]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [showModal, setShowModal]   = useState(false);
  const [form, setForm]             = useState(EMPTY_FORM);
  const [editId, setEditId]         = useState(null);
  const [error, setError]           = useState('');
  const [saving, setSaving]         = useState(false);
  const [search, setSearch]         = useState('');
  const [detailCustomer, setDetailCustomer] = useState(null);
  const [detailLoading, setDetailLoading]   = useState(false);

  const fetchCustomers = async () => {
    setLoading(true);
    const res  = await fetch('/api/customers');
    const data = await res.json();
    setCustomers(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => { fetchCustomers(); }, []);

  const openAdd  = () => { setForm(EMPTY_FORM); setEditId(null); setError(''); setShowModal(true); };
  const openEdit = (c) => { setForm({ name: c.name, phone: c.phone || '', email: c.email || '', address: c.address || '' }); setEditId(c.id); setError(''); setShowModal(true); };
  const close    = () => { setShowModal(false); setForm(EMPTY_FORM); setEditId(null); setError(''); };

  const openDetail = async (id) => {
    setDetailLoading(true);
    setDetailCustomer({ loading: true });
    const res  = await fetch(`/api/customers/${id}`);
    const data = await res.json();
    setDetailCustomer(data);
    setDetailLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const url    = editId ? `/api/customers/${editId}` : '/api/customers';
    const method = editId ? 'PUT' : 'POST';
    const res    = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    const data   = await res.json();
    setSaving(false);
    if (res.ok) { close(); fetchCustomers(); }
    else setError(data.message || 'Something went wrong');
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete customer "${name}"?`)) return;
    await fetch(`/api/customers/${id}`, { method: 'DELETE' });
    fetchCustomers();
  };

  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.phone || '').includes(search) ||
    (c.email || '').toLowerCase().includes(search.toLowerCase())
  );

  const totalRevenue = customers.reduce((s, c) => s + parseFloat(c.total_spent || 0), 0);
  const topCustomer  = [...customers].sort((a, b) => parseFloat(b.total_spent) - parseFloat(a.total_spent))[0];

  return (
    <>
      <Head><title>Customers — RestoPOS</title></Head>
      <Layout>
        <div className="space-y-5">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Customers</h1>
              <p className="text-sm text-gray-500 mt-0.5">{customers.length} total customers</p>
            </div>
            <button onClick={openAdd} className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 w-fit">
              ➕ Add Customer
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Total Customers', value: customers.length,                          icon: '👥', color: 'bg-blue-50 border-blue-200' },
              { label: 'Total Revenue',   value: `PKR ${totalRevenue.toLocaleString()}`,    icon: '💰', color: 'bg-green-50 border-green-200' },
              { label: 'Avg. Orders',     value: customers.length ? (customers.reduce((s,c) => s + parseInt(c.total_orders||0), 0) / customers.length).toFixed(1) : 0, icon: '📋', color: 'bg-purple-50 border-purple-200' },
              { label: 'Top Spender',     value: topCustomer ? topCustomer.name.split(' ')[0] : '—', icon: '⭐', color: 'bg-orange-50 border-orange-200' },
            ].map(s => (
              <div key={s.label} className={`rounded-xl p-4 border-2 ${s.color} flex items-center gap-3`}>
                <span className="text-2xl">{s.icon}</span>
                <div className="min-w-0">
                  <p className="text-xl font-bold text-gray-800 truncate">{s.value}</p>
                  <p className="text-xs text-gray-500">{s.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Search */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
            <input
              type="text"
              placeholder="🔍  Search by name, phone, or email..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 w-full sm:w-80"
            />
          </div>

          {/* Table */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            {loading ? (
              <div className="text-center py-16 text-gray-400"><p className="text-3xl animate-pulse">⏳</p><p className="mt-2 text-sm">Loading customers...</p></div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <p className="text-4xl">👥</p>
                <p className="mt-2 text-sm">No customers found</p>
                <button onClick={openAdd} className="text-orange-500 text-sm hover:underline mt-1 inline-block">Add first customer</button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      {['#', 'Name', 'Phone', 'Email', 'Total Orders', 'Total Spent', 'Last Visit', 'Actions'].map(h => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filtered.map((c, i) => (
                      <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 text-sm text-gray-400">{i + 1}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                              {c.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-800">{c.name}</p>
                              {c.loyalty_points > 0 && <p className="text-xs text-yellow-600">⭐ {c.loyalty_points} pts</p>}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">{c.phone || '—'}</td>
                        <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">{c.email || '—'}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{c.total_orders || 0}</td>
                        <td className="px-4 py-3 text-sm font-semibold text-gray-800 whitespace-nowrap">
                          PKR {parseFloat(c.total_spent || 0).toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">
                          {c.last_order_date ? new Date(c.last_order_date).toLocaleDateString() : '—'}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <button onClick={() => openDetail(c.id)} className="text-xs bg-gray-50 hover:bg-gray-100 text-gray-600 px-2.5 py-1 rounded-lg transition-colors font-medium">History</button>
                            <button onClick={() => openEdit(c)} className="text-xs bg-blue-50 hover:bg-blue-100 text-blue-600 px-2.5 py-1 rounded-lg transition-colors font-medium">Edit</button>
                            <button onClick={() => handleDelete(c.id, c.name)} className="text-xs bg-red-50 hover:bg-red-100 text-red-600 px-2.5 py-1 rounded-lg transition-colors font-medium">Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Add/Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <h2 className="text-lg font-semibold text-gray-800">{editId ? 'Edit Customer' : 'Add Customer'}</h2>
                <button onClick={close} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
              </div>
              <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
                {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">⚠️ {error}</div>}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name *</label>
                  <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                    placeholder="Customer name" required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone</label>
                    <input type="text" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                      placeholder="+92 300 0000000" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                    <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                      placeholder="email@example.com" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Address</label>
                  <textarea value={form.address} onChange={e => setForm({...form, address: e.target.value})} rows={2}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none"
                    placeholder="Customer address (for delivery)" />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={close} className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">Cancel</button>
                  <button type="submit" disabled={saving} className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white py-2.5 rounded-lg text-sm font-medium transition-colors">
                    {saving ? 'Saving...' : editId ? 'Update' : 'Add Customer'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Order History Modal */}
        {detailCustomer && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl">
                <h2 className="text-lg font-semibold text-gray-800">Customer History</h2>
                <button onClick={() => setDetailCustomer(null)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
              </div>
              {detailCustomer.loading ? (
                <div className="text-center py-10 text-gray-400"><p className="text-2xl animate-pulse">⏳</p></div>
              ) : (
                <div className="px-6 py-5 space-y-4">
                  {/* Customer Info */}
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-orange-500 rounded-full flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
                      {detailCustomer.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-800 text-lg">{detailCustomer.name}</h3>
                      <p className="text-sm text-gray-500">{detailCustomer.phone || 'No phone'} · {detailCustomer.email || 'No email'}</p>
                      {detailCustomer.address && <p className="text-xs text-gray-400 mt-0.5">📍 {detailCustomer.address}</p>}
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { label: 'Total Orders', value: detailCustomer.orders?.length || 0 },
                      { label: 'Total Spent',  value: `PKR ${detailCustomer.orders?.filter(o=>o.status==='completed').reduce((s,o)=>s+parseFloat(o.total_amount||0),0).toLocaleString()}` },
                      { label: 'Loyalty Pts',  value: detailCustomer.loyalty_points || 0 },
                    ].map(s => (
                      <div key={s.label} className="bg-gray-50 rounded-xl p-3 text-center">
                        <p className="font-bold text-gray-800">{s.value}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
                      </div>
                    ))}
                  </div>

                  {/* Order History */}
                  <div>
                    <h3 className="text-sm font-semibold text-gray-700 mb-2">Order History</h3>
                    {!detailCustomer.orders || detailCustomer.orders.length === 0 ? (
                      <p className="text-sm text-gray-400 text-center py-6">No orders yet</p>
                    ) : (
                      <div className="space-y-2">
                        {detailCustomer.orders.map(order => (
                          <div key={order.id} className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
                            <div>
                              <p className="text-sm font-semibold text-orange-600">{order.order_number}</p>
                              <p className="text-xs text-gray-400">{new Date(order.created_at).toLocaleDateString()} · {order.item_count} items</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-bold text-gray-800">PKR {parseFloat(order.total_amount).toLocaleString()}</p>
                              <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_CONFIG[order.status]?.badge || 'bg-gray-100 text-gray-600'}`}>
                                {order.status}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </Layout>
    </>
  );
}
