// PATH: pages/deals/index.js

import { useState, useEffect } from 'react';
import Head from 'next/head';
import Layout from '../../components/layout/Layout';
import {
  Zap, Plus, Search, Pencil, Trash2, Loader2,
  AlertTriangle, Save, X, UtensilsCrossed, Package,
  BadgePercent, CheckCircle2, XCircle, CalendarDays,
  ChevronDown, DollarSign, Tag, AlignLeft, Minus,
  TrendingUp, TrendingDown, Sparkles, Clock,
  ToggleLeft, ToggleRight, ShoppingBag, Gift
} from 'lucide-react';

const TYPE_CONFIG = {
  combo:    { label: 'Combo',    icon: UtensilsCrossed, color: 'bg-blue-50 text-blue-700 border border-blue-200',     grad: 'from-blue-500 to-cyan-500',    iconBg: 'bg-blue-50' },
  discount: { label: 'Discount', icon: BadgePercent,    color: 'bg-emerald-50 text-emerald-700 border border-emerald-200', grad: 'from-emerald-500 to-teal-500', iconBg: 'bg-emerald-50' },
  bundle:   { label: 'Bundle',   icon: Package,         color: 'bg-violet-50 text-violet-700 border border-violet-200',  grad: 'from-violet-500 to-purple-500', iconBg: 'bg-violet-50' },
};

const EMPTY_FORM = { name: '', description: '', deal_type: 'combo', deal_price: '', status: 'active', start_date: '', end_date: '', items: [] };

const inputClass = "w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 bg-white transition-all placeholder:text-gray-300 hover:border-gray-300";
const selectClass = "w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 bg-white transition-all hover:border-gray-300 cursor-pointer appearance-none";

export default function DealsPage() {
  const [deals, setDeals]         = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm]           = useState(EMPTY_FORM);
  const [editId, setEditId]       = useState(null);
  const [error, setError]         = useState('');
  const [saving, setSaving]       = useState(false);
  const [filterStatus, setFilterStatus]           = useState('all');
  const [search, setSearch]                       = useState('');
  const [selectedMenuItem, setSelectedMenuItem]   = useState('');
  const [selectedQty, setSelectedQty]             = useState(1);
  const [togglingId, setTogglingId]               = useState(null);

  const fetchDeals = async () => {
    setLoading(true);
    const res  = await fetch('/api/deals');
    const data = await res.json();
    setDeals(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  const fetchMenuItems = async () => {
    const res  = await fetch('/api/menu?status=available');
    const data = await res.json();
    setMenuItems(Array.isArray(data) ? data : []);
  };

  useEffect(() => { fetchDeals(); fetchMenuItems(); }, []);

  const openAdd = () => { setForm(EMPTY_FORM); setEditId(null); setError(''); setShowModal(true); };

  const openEdit = async (deal) => {
    const res  = await fetch(`/api/deals/${deal.id}`);
    const data = await res.json();
    setForm({
      name: data.name, description: data.description || '',
      deal_type: data.deal_type, deal_price: data.deal_price,
      status: data.status,
      start_date: data.start_date ? data.start_date.slice(0, 10) : '',
      end_date:   data.end_date   ? data.end_date.slice(0, 10)   : '',
      items: data.items.map(i => ({ menu_item_id: i.menu_item_id, quantity: i.quantity, name: i.item_name, price: i.item_price })),
    });
    setEditId(deal.id); setError(''); setShowModal(true);
  };

  const close = () => { setShowModal(false); setForm(EMPTY_FORM); setEditId(null); setError(''); setSelectedMenuItem(''); setSelectedQty(1); };

  const addItemToForm = () => {
    if (!selectedMenuItem) return;
    const item = menuItems.find(m => String(m.id) === String(selectedMenuItem));
    if (!item) return;
    const exists = form.items.find(i => String(i.menu_item_id) === String(item.id));
    if (exists) {
      setForm(prev => ({ ...prev, items: prev.items.map(i => String(i.menu_item_id) === String(item.id) ? { ...i, quantity: i.quantity + parseInt(selectedQty) } : i) }));
    } else {
      setForm(prev => ({ ...prev, items: [...prev.items, { menu_item_id: item.id, quantity: parseInt(selectedQty), name: item.name, price: parseFloat(item.price) }] }));
    }
    setSelectedMenuItem(''); setSelectedQty(1);
  };

  const removeItemFromForm = (menu_item_id) => setForm(prev => ({ ...prev, items: prev.items.filter(i => i.menu_item_id !== menu_item_id) }));

  const updateItemQty = (menu_item_id, qty) => {
    if (qty < 1) { removeItemFromForm(menu_item_id); return; }
    setForm(prev => ({ ...prev, items: prev.items.map(i => i.menu_item_id === menu_item_id ? { ...i, quantity: qty } : i) }));
  };

  const originalPrice = form.items.reduce((sum, i) => sum + parseFloat(i.price || 0) * parseInt(i.quantity || 1), 0);
  const savings       = originalPrice - parseFloat(form.deal_price || 0);
  const savingsPct    = originalPrice > 0 ? ((savings / originalPrice) * 100).toFixed(0) : 0;

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    const url    = editId ? `/api/deals/${editId}` : '/api/deals';
    const method = editId ? 'PUT' : 'POST';
    const res    = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    const data   = await res.json();
    setSaving(false);
    if (res.ok) { close(); fetchDeals(); }
    else setError(data.message || 'Something went wrong');
  };

  const handleToggle = async (deal) => {
    setTogglingId(deal.id);
    const newStatus = deal.status === 'active' ? 'inactive' : 'active';
    await fetch(`/api/deals/${deal.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    });
    await fetchDeals();
    setTogglingId(null);
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete deal "${name}"? This cannot be undone.`)) return;
    await fetch(`/api/deals/${id}`, { method: 'DELETE' });
    fetchDeals();
  };

  const filtered      = deals.filter(d => {
    const matchStatus = filterStatus === 'all' || d.status === filterStatus;
    const matchSearch = d.name.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const activeCount   = deals.filter(d => d.status === 'active').length;
  const inactiveCount = deals.filter(d => d.status === 'inactive').length;
  const avgSaving     = deals.length ? deals.reduce((s, d) => s + parseFloat(d.discount_percent || 0), 0) / deals.length : 0;

  return (
    <>
      <Head><title>Deals & Combos — RestoPOS</title></Head>
      <Layout>
        <div className="space-y-5">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-sm shadow-orange-200">
                  <Zap size={18} className="text-white" />
                </div>
                Deals & Combos
              </h1>
              <p className="text-sm text-gray-400 mt-1 ml-11">{deals.length} deals created</p>
            </div>
            <button onClick={openAdd}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm shadow-orange-200 hover:shadow-md active:scale-95 w-fit">
              <Plus size={16} /> Create Deal
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Total Deals',  value: deals.length,              icon: Gift,         grad: 'from-blue-500 to-cyan-500',    light: 'bg-blue-50 border-blue-100' },
              { label: 'Active Deals', value: activeCount,               icon: CheckCircle2, grad: 'from-emerald-500 to-teal-500', light: 'bg-emerald-50 border-emerald-100' },
              { label: 'Inactive',     value: inactiveCount,             icon: XCircle,      grad: 'from-gray-400 to-slate-400',   light: 'bg-gray-50 border-gray-100' },
              { label: 'Avg. Saving',  value: `${avgSaving.toFixed(0)}%`, icon: BadgePercent, grad: 'from-orange-500 to-amber-500', light: 'bg-orange-50 border-orange-100' },
            ].map(s => {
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
            <div className="relative flex-1 min-w-44">
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-300" />
              <input type="text" placeholder="Search deals..." value={search} onChange={e => setSearch(e.target.value)}
                className="w-full border border-gray-200 rounded-xl pl-9 pr-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 transition-all placeholder:text-gray-300 hover:border-gray-300" />
              {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500"><X size={13} /></button>}
            </div>
            <div className="flex gap-1.5 bg-gray-100 p-1 rounded-xl">
              {[
                { key: 'all',      label: `All (${deals.length})` },
                { key: 'active',   label: `Active (${activeCount})` },
                { key: 'inactive', label: `Inactive (${inactiveCount})` },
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

          {/* Deals Grid */}
          {loading ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm text-center py-20">
              <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Loader2 size={24} className="text-orange-500 animate-spin" />
              </div>
              <p className="text-sm font-medium text-gray-400">Loading deals...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm text-center py-20">
              <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Zap size={26} className="text-orange-300" />
              </div>
              <p className="text-sm font-semibold text-gray-400">No deals found</p>
              <button onClick={openAdd} className="inline-flex items-center gap-1.5 text-orange-500 text-sm font-semibold hover:text-orange-600 mt-3">
                <Plus size={14} /> Create your first deal
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map(deal => {
                const tc       = TYPE_CONFIG[deal.deal_type];
                const TypeIcon = tc?.icon;
                const isActive = deal.status === 'active';
                const isToggling = togglingId === deal.id;
                return (
                  <div key={deal.id}
                    className={`bg-white rounded-2xl border-2 shadow-sm transition-all hover:shadow-lg hover:-translate-y-0.5 ${
                      isActive ? 'border-gray-100' : 'border-gray-100 opacity-65'
                    }`}>

                    {/* Card Top */}
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`w-10 h-10 ${tc?.iconBg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                            {TypeIcon && <TypeIcon size={18} className={tc?.color.split(' ')[1]} />}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-gray-800 truncate">{deal.name}</p>
                            <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-semibold ${tc?.color}`}>
                              {TypeIcon && <TypeIcon size={9} />} {tc?.label}
                            </span>
                          </div>
                        </div>

                        {/* Toggle */}
                        <button onClick={() => handleToggle(deal)} disabled={isToggling}
                          className={`relative flex-shrink-0 w-11 h-6 rounded-full transition-all ${
                            isActive ? 'bg-emerald-500 shadow-sm shadow-emerald-200' : 'bg-gray-200'
                          } disabled:opacity-60`}>
                          {isToggling
                            ? <div className="absolute inset-0 flex items-center justify-center"><Loader2 size={12} className="text-white animate-spin" /></div>
                            : <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform duration-300 ${isActive ? 'translate-x-6' : 'translate-x-1'}`} />
                          }
                        </button>
                      </div>

                      {deal.description && <p className="text-xs text-gray-400 mb-3 line-clamp-2 leading-relaxed">{deal.description}</p>}

                      {/* Pricing */}
                      <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-100 rounded-xl p-3 flex items-center justify-between">
                        <div>
                          <p className="text-xl font-bold text-orange-600">PKR {parseFloat(deal.deal_price).toLocaleString()}</p>
                          {parseFloat(deal.original_price) > 0 && (
                            <p className="text-xs text-gray-400 line-through">PKR {parseFloat(deal.original_price).toLocaleString()}</p>
                          )}
                        </div>
                        {parseFloat(deal.discount_percent) > 0 && (
                          <span className="inline-flex items-center gap-1 bg-emerald-500 text-white text-xs font-bold px-2.5 py-1.5 rounded-lg">
                            <BadgePercent size={11} /> {parseFloat(deal.discount_percent).toFixed(0)}% OFF
                          </span>
                        )}
                      </div>

                      {/* Meta info */}
                      <div className="mt-3 space-y-1">
                        <p className="text-xs text-gray-400 flex items-center gap-1.5">
                          <Package size={11} className="text-gray-300" />
                          {deal.item_count} item type{deal.item_count !== 1 ? 's' : ''} included
                        </p>
                        {(deal.start_date || deal.end_date) && (
                          <p className="text-xs text-gray-400 flex items-center gap-1.5">
                            <CalendarDays size={11} className="text-gray-300" />
                            {deal.start_date ? new Date(deal.start_date).toLocaleDateString() : '—'}
                            {' → '}
                            {deal.end_date ? new Date(deal.end_date).toLocaleDateString() : 'No expiry'}
                          </p>
                        )}
                        <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full border ${
                          isActive ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-gray-50 text-gray-400 border-gray-200'
                        }`}>
                          {isActive ? <CheckCircle2 size={9} /> : <XCircle size={9} />}
                          {isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>

                    {/* Card Actions */}
                    <div className="flex gap-2 px-4 pb-4">
                      <button onClick={() => openEdit(deal)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200 text-xs font-semibold py-2 rounded-xl transition-all active:scale-95">
                        <Pencil size={12} /> Edit
                      </button>
                      <button onClick={() => handleDelete(deal.id, deal.name)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-500 border border-red-200 text-xs font-semibold py-2 rounded-xl transition-all active:scale-95">
                        <Trash2 size={12} /> Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ── ADD / EDIT MODAL ── */}
        {showModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto">

              {/* Sticky Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl z-10">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-sm">
                    {editId ? <Pencil size={14} className="text-white" /> : <Zap size={15} className="text-white" />}
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-gray-800">{editId ? 'Edit Deal' : 'Create New Deal'}</h2>
                    <p className="text-xs text-gray-400">{editId ? 'Update deal details and pricing' : 'Set up your deal and add items'}</p>
                  </div>
                </div>
                <button onClick={close} className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-all">
                  <X size={15} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
                {error && (
                  <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                    <AlertTriangle size={15} className="flex-shrink-0" /> {error}
                  </div>
                )}

                {/* Basic Info */}
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5"><Sparkles size={11} /> Basic Info</p>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5"><Tag size={11} className="text-gray-400" /> Deal Name *</label>
                      <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                        className={inputClass} placeholder="e.g. Family Combo, Lunch Special, Student Deal" required />
                    </div>

                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5"><Zap size={11} className="text-gray-400" /> Deal Type</label>
                      <div className="relative">
                        <select value={form.deal_type} onChange={e => setForm({...form, deal_type: e.target.value})} className={selectClass + ' pr-8'}>
                          <option value="combo">Combo</option>
                          <option value="discount">Discount</option>
                          <option value="bundle">Bundle</option>
                        </select>
                        <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" />
                      </div>
                    </div>

                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5"><CheckCircle2 size={11} className="text-gray-400" /> Status</label>
                      <div className="relative">
                        <select value={form.status} onChange={e => setForm({...form, status: e.target.value})} className={selectClass + ' pr-8'}>
                          <option value="active">Active</option>
                          <option value="inactive">Inactive</option>
                        </select>
                        <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" />
                      </div>
                    </div>

                    <div className="col-span-2">
                      <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5"><AlignLeft size={11} className="text-gray-400" /> Description</label>
                      <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={2}
                        className={inputClass + ' resize-none'} placeholder="What's included in this deal..." />
                    </div>

                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5"><CalendarDays size={11} className="text-gray-400" /> Available From</label>
                      <input type="date" value={form.start_date} onChange={e => setForm({...form, start_date: e.target.value})} className={inputClass} />
                    </div>

                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5"><Clock size={11} className="text-gray-400" /> Expires On</label>
                      <input type="date" value={form.end_date} onChange={e => setForm({...form, end_date: e.target.value})} className={inputClass} />
                      <p className="text-xs text-gray-300 mt-1">Leave blank for no expiry</p>
                    </div>
                  </div>
                </div>

                {/* Items Picker */}
                <div className="border-t border-gray-100 pt-4">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5"><ShoppingBag size={11} /> Deal Items *</p>

                  <div className="flex gap-2 mb-3">
                    <div className="relative flex-1">
                      <select value={selectedMenuItem} onChange={e => setSelectedMenuItem(e.target.value)}
                        className={selectClass + ' pr-8'}>
                        <option value="">-- Select menu item --</option>
                        {menuItems.map(m => (
                          <option key={m.id} value={m.id}>{m.name} — PKR {parseFloat(m.price).toLocaleString()}</option>
                        ))}
                      </select>
                      <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" />
                    </div>
                    <input type="number" min="1" max="20" value={selectedQty} onChange={e => setSelectedQty(e.target.value)}
                      className="w-16 border border-gray-200 rounded-xl px-2 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 text-center transition-all" />
                    <button type="button" onClick={addItemToForm}
                      className="inline-flex items-center gap-1.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all active:scale-95 shadow-sm shadow-orange-200 whitespace-nowrap">
                      <Plus size={14} /> Add
                    </button>
                  </div>

                  {form.items.length === 0 ? (
                    <div className="bg-gray-50 rounded-2xl p-6 text-center border border-dashed border-gray-200">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center mx-auto mb-2 border border-gray-100">
                        <Package size={18} className="text-gray-200" />
                      </div>
                      <p className="text-xs text-gray-400 font-medium">No items added yet</p>
                      <p className="text-xs text-gray-300 mt-0.5">Select items above to build your deal</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {form.items.map(item => (
                        <div key={item.menu_item_id} className="flex items-center gap-3 bg-gray-50 hover:bg-orange-50/30 rounded-xl px-4 py-3 border border-gray-100 transition-colors">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-gray-800 truncate">{item.name}</p>
                            <p className="text-xs text-gray-400">PKR {parseFloat(item.price).toLocaleString()} each</p>
                          </div>
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            <button type="button" onClick={() => updateItemQty(item.menu_item_id, item.quantity - 1)}
                              className="w-6 h-6 bg-white border border-gray-200 hover:bg-gray-100 rounded-lg flex items-center justify-center shadow-sm transition-all">
                              <Minus size={10} className="text-gray-500" />
                            </button>
                            <span className="w-6 text-center text-xs font-bold text-gray-800">{item.quantity}</span>
                            <button type="button" onClick={() => updateItemQty(item.menu_item_id, item.quantity + 1)}
                              className="w-6 h-6 bg-orange-500 hover:bg-orange-600 text-white rounded-lg flex items-center justify-center shadow-sm transition-all">
                              <Plus size={10} />
                            </button>
                          </div>
                          <p className="text-sm font-bold text-gray-700 w-24 text-right flex-shrink-0">
                            PKR {(parseFloat(item.price) * item.quantity).toLocaleString()}
                          </p>
                          <button type="button" onClick={() => removeItemFromForm(item.menu_item_id)}
                            className="w-6 h-6 flex items-center justify-center text-gray-300 hover:text-red-400 transition-colors flex-shrink-0">
                            <X size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Pricing */}
                <div className="border-t border-gray-100 pt-4">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5"><DollarSign size={11} /> Deal Pricing</p>
                  <div className="grid grid-cols-2 gap-4 items-end">
                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5"><Tag size={11} className="text-gray-400" /> Original Price</label>
                      <div className="w-full border border-gray-100 rounded-xl px-3.5 py-2.5 text-sm bg-gray-50 text-gray-500 font-semibold">
                        PKR {originalPrice.toLocaleString()}
                        <span className="text-xs text-gray-300 font-normal ml-1">(auto)</span>
                      </div>
                    </div>
                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5"><DollarSign size={11} className="text-gray-400" /> Deal Price (PKR) *</label>
                      <input type="number" min="0" step="1" value={form.deal_price} onChange={e => setForm({...form, deal_price: e.target.value})}
                        className={inputClass} placeholder="Enter deal price" required />
                    </div>
                  </div>

                  {/* Savings preview */}
                  {form.deal_price && parseFloat(form.deal_price) > 0 && originalPrice > 0 && (
                    <div className={`mt-3 rounded-xl p-3.5 flex items-center gap-2.5 border ${
                      savings > 0
                        ? 'bg-emerald-50 border-emerald-200'
                        : 'bg-red-50 border-red-200'
                    }`}>
                      {savings > 0
                        ? <TrendingUp size={15} className="text-emerald-500 flex-shrink-0" />
                        : <TrendingDown size={15} className="text-red-500 flex-shrink-0" />
                      }
                      <span className={`text-sm font-semibold ${savings > 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                        {savings > 0
                          ? `Customer saves PKR ${savings.toLocaleString()} (${savingsPct}% off)`
                          : 'Deal price is higher than original price'
                        }
                      </span>
                    </div>
                  )}
                </div>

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
                      ? <><Save size={14} /> Update Deal</>
                      : <><Zap size={14} /> Create Deal</>
                    }
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </Layout>
    </>
  );
}