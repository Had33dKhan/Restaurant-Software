// PATH: pages/inventory/index.js

import { useState, useEffect } from 'react';
import Head from 'next/head';
import Layout from '../../components/layout/Layout';
import {
  Boxes, Plus, Search, Pencil, Trash2, Loader2,
  AlertTriangle, Save, X, CheckCircle2, XCircle,
  PackageCheck, PackageX, TrendingUp, Banknote,
  Tag, ChevronDown, Bell, RefreshCw, Building2,
  Hash, Layers, ArrowUpCircle
} from 'lucide-react';

const STATUS_CONFIG = {
  in_stock:     { label: 'In Stock',     badge: 'bg-emerald-50 text-emerald-700 border border-emerald-200', dot: 'bg-emerald-500', row: '',              icon: CheckCircle2, iconColor: 'text-emerald-500', grad: 'from-emerald-500 to-teal-500',   light: 'bg-emerald-50 border-emerald-100' },
  low_stock:    { label: 'Low Stock',    badge: 'bg-amber-50 text-amber-700 border border-amber-200',       dot: 'bg-amber-400',   row: 'bg-amber-50/40', icon: AlertTriangle, iconColor: 'text-amber-500',  grad: 'from-amber-500 to-yellow-500',   light: 'bg-amber-50 border-amber-100' },
  out_of_stock: { label: 'Out of Stock', badge: 'bg-red-50 text-red-700 border border-red-200',             dot: 'bg-red-500',     row: 'bg-red-50/30',   icon: XCircle,      iconColor: 'text-red-500',    grad: 'from-red-500 to-rose-500',       light: 'bg-red-50 border-red-100' },
};

const UNITS = ['kg', 'g', 'L', 'ml', 'pcs', 'dozen', 'box', 'pack', 'bottle', 'bag', 'other'];
const EMPTY_FORM = { name: '', unit: 'kg', quantity: '', min_quantity: '', cost_per_unit: '', supplier: '' };

const inputClass = "w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 bg-white transition-all placeholder:text-gray-300 hover:border-gray-300";
const selectClass = "w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 bg-white transition-all hover:border-gray-300 cursor-pointer appearance-none";

export default function InventoryPage() {
  const [items, setItems]             = useState([]);
  const [loading, setLoading]         = useState(true);
  const [showModal, setShowModal]     = useState(false);
  const [showRestock, setShowRestock] = useState(null);
  const [restockAmt, setRestockAmt]   = useState('');
  const [form, setForm]               = useState(EMPTY_FORM);
  const [editId, setEditId]           = useState(null);
  const [error, setError]             = useState('');
  const [saving, setSaving]           = useState(false);
  const [search, setSearch]           = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const fetchItems = async () => {
    setLoading(true);
    const res  = await fetch('/api/inventory');
    const data = await res.json();
    setItems(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => { fetchItems(); }, []);

  const openAdd  = () => { setForm(EMPTY_FORM); setEditId(null); setError(''); setShowModal(true); };
  const openEdit = (item) => {
    setForm({ name: item.name, unit: item.unit || 'kg', quantity: item.quantity, min_quantity: item.min_quantity, cost_per_unit: item.cost_per_unit, supplier: item.supplier || '' });
    setEditId(item.id); setError(''); setShowModal(true);
  };
  const close = () => { setShowModal(false); setForm(EMPTY_FORM); setEditId(null); setError(''); };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    const url    = editId ? `/api/inventory/${editId}` : '/api/inventory';
    const method = editId ? 'PUT' : 'POST';
    const res    = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    const data   = await res.json();
    setSaving(false);
    if (res.ok) { close(); fetchItems(); }
    else setError(data.message || 'Something went wrong');
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}" from inventory?`)) return;
    await fetch(`/api/inventory/${id}`, { method: 'DELETE' });
    fetchItems();
  };

  const handleRestock = async () => {
    if (!restockAmt || parseFloat(restockAmt) <= 0) return;
    const res = await fetch('/api/inventory/restock', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: showRestock.id, amount: restockAmt }),
    });
    if (res.ok) { setShowRestock(null); setRestockAmt(''); fetchItems(); }
  };

  const filtered = items.filter(item => {
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase()) || (item.supplier || '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'all' || item.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const inStockCount    = items.filter(i => i.status === 'in_stock').length;
  const lowStockCount   = items.filter(i => i.status === 'low_stock').length;
  const outOfStockCount = items.filter(i => i.status === 'out_of_stock').length;
  const totalValue      = items.reduce((s, i) => s + parseFloat(i.quantity || 0) * parseFloat(i.cost_per_unit || 0), 0);
  const alertCount      = lowStockCount + outOfStockCount;

  return (
    <>
      <Head><title>Inventory — RestoPOS</title></Head>
      <Layout>
        <div className="space-y-5">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-sm shadow-orange-200">
                  <Boxes size={18} className="text-white" />
                </div>
                Inventory
              </h1>
              <p className="text-sm text-gray-400 mt-1 ml-11">{items.length} items tracked</p>
            </div>
            <button onClick={openAdd}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm shadow-orange-200 hover:shadow-md active:scale-95 w-fit">
              <Plus size={16} /> Add Item
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'In Stock',     value: inStockCount,                          icon: PackageCheck, grad: 'from-emerald-500 to-teal-500',  light: 'bg-emerald-50 border-emerald-100' },
              { label: 'Low Stock',    value: lowStockCount,                         icon: AlertTriangle,grad: 'from-amber-500 to-yellow-500',   light: 'bg-amber-50 border-amber-100' },
              { label: 'Out of Stock', value: outOfStockCount,                       icon: PackageX,     grad: 'from-red-500 to-rose-500',       light: 'bg-red-50 border-red-100' },
              { label: 'Total Value',  value: `PKR ${totalValue.toLocaleString()}`,  icon: Banknote,     grad: 'from-blue-500 to-cyan-500',      light: 'bg-blue-50 border-blue-100' },
            ].map(s => {
              const Icon = s.icon;
              return (
                <div key={s.label} className={`rounded-2xl p-4 border ${s.light} flex items-center gap-3.5`}>
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${s.grad} flex items-center justify-center flex-shrink-0 shadow-sm`}>
                    <Icon size={18} className="text-white" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xl font-bold text-gray-800 truncate leading-none">{s.value}</p>
                    <p className="text-xs text-gray-400 mt-1 font-medium">{s.label}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Alert Banner */}
          {alertCount > 0 && (
            <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl px-5 py-4 flex items-center gap-3.5">
              <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Bell size={18} className="text-amber-600" />
              </div>
              <div className="flex-1">
                <p className="font-bold text-amber-800 text-sm">Stock Alert</p>
                <p className="text-amber-700 text-xs mt-0.5">
                  {outOfStockCount > 0 && <><span className="font-semibold">{outOfStockCount}</span> item(s) out of stock. </>}
                  {lowStockCount > 0   && <><span className="font-semibold">{lowStockCount}</span> item(s) running low.</>}
                  {' '}Please restock soon.
                </p>
              </div>
              <button onClick={() => setFilterStatus('low_stock')}
                className="inline-flex items-center gap-1.5 text-xs bg-amber-200 hover:bg-amber-300 text-amber-800 px-3 py-2 rounded-xl font-bold transition-all whitespace-nowrap active:scale-95">
                <AlertTriangle size={11} /> View Low Stock
              </button>
            </div>
          )}

          {/* Filters */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-wrap gap-3 items-center">
            <div className="relative flex-1 min-w-52">
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-300" />
              <input type="text" placeholder="Search by name or supplier..." value={search} onChange={e => setSearch(e.target.value)}
                className="w-full border border-gray-200 rounded-xl pl-9 pr-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 transition-all placeholder:text-gray-300 hover:border-gray-300" />
              {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500"><X size={13} /></button>}
            </div>
            <div className="flex gap-1.5 bg-gray-100 p-1 rounded-xl">
              {[
                { key: 'all',          label: `All (${items.length})` },
                { key: 'in_stock',     label: `In Stock (${inStockCount})` },
                { key: 'low_stock',    label: `Low (${lowStockCount})` },
                { key: 'out_of_stock', label: `Out (${outOfStockCount})` },
              ].map(tab => (
                <button key={tab.key} onClick={() => setFilterStatus(tab.key)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                    filterStatus === tab.key ? 'bg-white shadow-sm text-gray-800' : 'text-gray-400 hover:text-gray-600'
                  }`}>
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {loading ? (
              <div className="text-center py-20">
                <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Loader2 size={24} className="text-orange-500 animate-spin" />
                </div>
                <p className="text-sm font-medium text-gray-400">Loading inventory...</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-20">
                <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Boxes size={26} className="text-gray-200" />
                </div>
                <p className="text-sm font-semibold text-gray-400">No items found</p>
                <button onClick={openAdd} className="inline-flex items-center gap-1.5 text-orange-500 text-sm font-semibold hover:text-orange-600 mt-3">
                  <Plus size={14} /> Add first item
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50/80 border-b border-gray-100">
                      {['#', 'Item Name', 'Unit', 'Quantity', 'Min Qty', 'Cost/Unit', 'Total Value', 'Supplier', 'Status', 'Actions'].map(h => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filtered.map((item, i) => {
                      const cfg      = STATUS_CONFIG[item.status];
                      const StatusIcon = cfg.icon;
                      const rowValue = parseFloat(item.quantity || 0) * parseFloat(item.cost_per_unit || 0);
                      return (
                        <tr key={item.id} className={`transition-colors hover:bg-orange-50/20 group ${cfg.row}`}>
                          <td className="px-4 py-3.5 text-xs font-semibold text-gray-300">{i + 1}</td>
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                <StatusIcon size={13} className={cfg.iconColor} />
                              </div>
                              <span className="text-sm font-semibold text-gray-800 group-hover:text-orange-600 transition-colors">{item.name}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="inline-flex items-center gap-1 text-xs font-semibold bg-gray-50 border border-gray-200 text-gray-600 px-2.5 py-1 rounded-lg">
                              <Hash size={10} className="text-gray-300" />{item.unit || '—'}
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className={`text-sm font-bold ${
                              item.status === 'out_of_stock' ? 'text-red-600' :
                              item.status === 'low_stock'    ? 'text-amber-600' : 'text-gray-800'
                            }`}>
                              {parseFloat(item.quantity).toLocaleString()}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-sm text-gray-400 font-medium">{parseFloat(item.min_quantity).toLocaleString()}</td>
                          <td className="px-4 py-3.5 text-sm text-gray-600 whitespace-nowrap font-medium">
                            PKR {parseFloat(item.cost_per_unit || 0).toLocaleString()}
                          </td>
                          <td className="px-4 py-3.5 text-sm font-bold text-gray-700 whitespace-nowrap">
                            PKR {rowValue.toLocaleString()}
                          </td>
                          <td className="px-4 py-3.5">
                            {item.supplier ? (
                              <span className="inline-flex items-center gap-1.5 text-xs text-gray-500 font-medium">
                                <Building2 size={11} className="text-gray-300" /> {item.supplier}
                              </span>
                            ) : <span className="text-gray-200 text-xs">—</span>}
                          </td>
                          <td className="px-4 py-3.5">
                            <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-semibold whitespace-nowrap ${cfg.badge}`}>
                              <div className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} /> {cfg.label}
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-1.5">
                              <button onClick={() => { setShowRestock(item); setRestockAmt(''); }}
                                className="inline-flex items-center gap-1 text-xs bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 px-2.5 py-1.5 rounded-lg transition-all font-semibold active:scale-95 whitespace-nowrap">
                                <ArrowUpCircle size={11} /> Restock
                              </button>
                              <button onClick={() => openEdit(item)}
                                className="inline-flex items-center gap-1 text-xs bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200 px-2.5 py-1.5 rounded-lg transition-all font-semibold active:scale-95">
                                <Pencil size={11} />
                              </button>
                              <button onClick={() => handleDelete(item.id, item.name)}
                                className="inline-flex items-center gap-1 text-xs bg-red-50 hover:bg-red-100 text-red-500 border border-red-200 px-2.5 py-1.5 rounded-lg transition-all font-semibold active:scale-95">
                                <Trash2 size={11} />
                              </button>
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

        {/* ── ADD / EDIT MODAL ── */}
        {showModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-sm">
                    {editId ? <Pencil size={14} className="text-white" /> : <Plus size={16} className="text-white" />}
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-gray-800">{editId ? 'Edit Item' : 'Add Inventory Item'}</h2>
                    <p className="text-xs text-gray-400">{editId ? 'Update item details' : 'Track a new stock item'}</p>
                  </div>
                </div>
                <button onClick={close} className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-all">
                  <X size={15} />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
                {error && (
                  <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                    <AlertTriangle size={15} className="flex-shrink-0" /> {error}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                      <Tag size={11} className="text-gray-400" /> Item Name *
                    </label>
                    <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                      className={inputClass} placeholder="e.g. Chicken, Tomatoes, Oil" required />
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                      <Hash size={11} className="text-gray-400" /> Unit
                    </label>
                    <div className="relative">
                      <select value={form.unit} onChange={e => setForm({...form, unit: e.target.value})} className={selectClass + ' pr-8'}>
                        {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                      </select>
                      <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                      <Banknote size={11} className="text-gray-400" /> Cost/Unit (PKR)
                    </label>
                    <input type="number" min="0" step="0.01" value={form.cost_per_unit} onChange={e => setForm({...form, cost_per_unit: e.target.value})}
                      className={inputClass} placeholder="0.00" />
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                      <Boxes size={11} className="text-gray-400" /> Current Quantity
                    </label>
                    <input type="number" min="0" step="0.01" value={form.quantity} onChange={e => setForm({...form, quantity: e.target.value})}
                      className={inputClass} placeholder="0" />
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                      <AlertTriangle size={11} className="text-gray-400" /> Minimum Quantity
                    </label>
                    <input type="number" min="0" step="0.01" value={form.min_quantity} onChange={e => setForm({...form, min_quantity: e.target.value})}
                      className={inputClass} placeholder="0" />
                    <p className="text-xs text-gray-300 mt-1">Alert triggers below this level</p>
                  </div>

                  <div className="col-span-2">
                    <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                      <Building2 size={11} className="text-gray-400" /> Supplier
                    </label>
                    <input type="text" value={form.supplier} onChange={e => setForm({...form, supplier: e.target.value})}
                      className={inputClass} placeholder="Supplier name or contact" />
                  </div>
                </div>

                {/* Value preview */}
                {form.quantity && form.cost_per_unit && (
                  <div className="flex items-center gap-2.5 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
                    <Banknote size={14} className="text-blue-500 flex-shrink-0" />
                    <span className="text-xs text-blue-700 font-semibold">
                      Total stock value: PKR {(parseFloat(form.quantity || 0) * parseFloat(form.cost_per_unit || 0)).toLocaleString()}
                    </span>
                  </div>
                )}

                <div className="flex gap-3 pt-1">
                  <button type="button" onClick={close}
                    className="flex-1 inline-flex items-center justify-center gap-2 border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-all">
                    <X size={14} /> Cancel
                  </button>
                  <button type="submit" disabled={saving}
                    className="flex-1 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:opacity-60 text-white py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm shadow-orange-200 active:scale-95">
                    {saving
                      ? <><Loader2 size={14} className="animate-spin" /> Saving...</>
                      : editId
                      ? <><Save size={14} /> Update Item</>
                      : <><Plus size={14} /> Add Item</>
                    }
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ── RESTOCK MODAL ── */}
        {showRestock && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-sm">
                    <ArrowUpCircle size={15} className="text-white" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-gray-800">Restock Item</h2>
                    <p className="text-xs text-gray-400 truncate max-w-40">{showRestock.name}</p>
                  </div>
                </div>
                <button onClick={() => setShowRestock(null)} className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-all">
                  <X size={15} />
                </button>
              </div>

              <div className="px-6 py-5 space-y-4">
                {/* Current stock info */}
                <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 space-y-2">
                  <p className="font-bold text-gray-800 text-sm">{showRestock.name}</p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400 font-medium flex items-center gap-1.5"><Boxes size={12} /> Current stock</span>
                    <span className={`font-bold ${
                      showRestock.status === 'out_of_stock' ? 'text-red-600' :
                      showRestock.status === 'low_stock'    ? 'text-amber-600' : 'text-emerald-600'
                    }`}>
                      {parseFloat(showRestock.quantity).toLocaleString()} {showRestock.unit}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400 font-medium flex items-center gap-1.5"><AlertTriangle size={12} /> Minimum level</span>
                    <span className="text-gray-600 font-semibold">{parseFloat(showRestock.min_quantity).toLocaleString()} {showRestock.unit}</span>
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                    <TrendingUp size={11} className="text-gray-400" /> Add Quantity ({showRestock.unit})
                  </label>
                  <input type="number" min="0.01" step="0.01" value={restockAmt} onChange={e => setRestockAmt(e.target.value)}
                    className={inputClass} placeholder="Enter amount to add" autoFocus />
                  {restockAmt && parseFloat(restockAmt) > 0 && (
                    <div className="mt-2 flex items-center gap-2 bg-emerald-50 border border-emerald-100 rounded-xl px-3.5 py-2.5">
                      <CheckCircle2 size={13} className="text-emerald-500 flex-shrink-0" />
                      <p className="text-xs text-emerald-700 font-semibold">
                        New stock: {(parseFloat(showRestock.quantity) + parseFloat(restockAmt || 0)).toLocaleString()} {showRestock.unit}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setShowRestock(null)}
                    className="flex-1 inline-flex items-center justify-center gap-2 border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-all">
                    <X size={14} /> Cancel
                  </button>
                  <button onClick={handleRestock} disabled={!restockAmt || parseFloat(restockAmt) <= 0}
                    className="flex-1 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:opacity-50 text-white py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm shadow-emerald-200 active:scale-95">
                    <ArrowUpCircle size={14} /> Confirm Restock
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </Layout>
    </>
  );
}