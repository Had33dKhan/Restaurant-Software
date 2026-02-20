// PATH: pages/menu/index.js

import { useState, useEffect } from 'react';
import Head from 'next/head';
import Layout from '../../components/layout/Layout';
import {
  UtensilsCrossed, FolderOpen, Plus, Search, Filter,
  CheckCircle2, XCircle, Pencil, Trash2, Loader2,
  Leaf, Drumstick, Sprout, ChevronDown, X,
  Tag, DollarSign, AlignLeft, Save,
  AlertTriangle, Package, ListFilter,
  SlidersHorizontal, BadgeCheck
} from 'lucide-react';

const ITEM_TYPES = ['veg', 'non-veg', 'vegan'];
const TYPE_CONFIG = {
  'veg':     { label: 'Veg',     badge: 'bg-green-50 text-green-700 border border-green-200',        icon: Leaf,      iconColor: 'text-green-500' },
  'non-veg': { label: 'Non-Veg', badge: 'bg-red-50 text-red-700 border border-red-200',              icon: Drumstick, iconColor: 'text-red-500' },
  'vegan':   { label: 'Vegan',   badge: 'bg-emerald-50 text-emerald-700 border border-emerald-200',  icon: Sprout,    iconColor: 'text-emerald-500' },
};

const EMPTY_FORM = { category_id: '', name: '', description: '', price: '', item_type: 'veg', status: 'available' };

const inputClass = "w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 bg-white transition-all placeholder:text-gray-300 hover:border-gray-300";
const selectClass = "w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 bg-white transition-all hover:border-gray-300 cursor-pointer appearance-none pr-8";

export default function MenuPage() {
  const [items, setItems]               = useState([]);
  const [categories, setCategories]     = useState([]);
  const [loading, setLoading]           = useState(true);
  const [showModal, setShowModal]       = useState(false);
  const [form, setForm]                 = useState(EMPTY_FORM);
  const [editId, setEditId]             = useState(null);
  const [error, setError]               = useState('');
  const [saving, setSaving]             = useState(false);
  const [search, setSearch]             = useState('');
  const [filterCat, setFilterCat]       = useState('all');
  const [filterType, setFilterType]     = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [togglingId, setTogglingId]     = useState(null);

  const fetchItems = async () => {
    setLoading(true);
    const [itemsRes, catsRes] = await Promise.all([fetch('/api/menu'), fetch('/api/categories')]);
    const itemsData = await itemsRes.json();
    const catsData  = await catsRes.json();
    setItems(Array.isArray(itemsData) ? itemsData : []);
    setCategories(Array.isArray(catsData) ? catsData.filter(c => c.status === 'active') : []);
    setLoading(false);
  };

  useEffect(() => { fetchItems(); }, []);

  const openAdd  = () => { setForm(EMPTY_FORM); setEditId(null); setError(''); setShowModal(true); };
  const openEdit = (item) => {
    setForm({ category_id: item.category_id || '', name: item.name, description: item.description || '', price: item.price, item_type: item.item_type, status: item.status });
    setEditId(item.id); setError(''); setShowModal(true);
  };
  const close = () => { setShowModal(false); setForm(EMPTY_FORM); setEditId(null); setError(''); };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    const url    = editId ? `/api/menu/${editId}` : '/api/menu';
    const method = editId ? 'PUT' : 'POST';
    const res    = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    const data   = await res.json();
    setSaving(false);
    if (res.ok) { close(); fetchItems(); } else setError(data.message || 'Something went wrong');
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}"?`)) return;
    await fetch(`/api/menu/${id}`, { method: 'DELETE' });
    fetchItems();
  };

  const toggleStatus = async (item) => {
    setTogglingId(item.id);
    const newStatus = item.status === 'available' ? 'unavailable' : 'available';
    await fetch(`/api/menu/${item.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...item, status: newStatus }) });
    await fetchItems();
    setTogglingId(null);
  };

  const filtered = items.filter(item => {
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchCat    = filterCat    === 'all' || String(item.category_id) === String(filterCat);
    const matchType   = filterType   === 'all' || item.item_type === filterType;
    const matchStatus = filterStatus === 'all' || item.status === filterStatus;
    return matchSearch && matchCat && matchType && matchStatus;
  });

  const grouped = categories.reduce((acc, cat) => {
    const catItems = filtered.filter(i => String(i.category_id) === String(cat.id));
    if (catItems.length > 0) acc.push({ cat, items: catItems });
    return acc;
  }, []);
  const uncategorized = filtered.filter(i => !i.category_id);
  if (uncategorized.length > 0) grouped.push({ cat: { id: null, name: 'Uncategorized' }, items: uncategorized });

  const totalActive   = items.filter(i => i.status === 'available').length;
  const totalInactive = items.filter(i => i.status === 'unavailable').length;
  const hasFilters = search || filterCat !== 'all' || filterType !== 'all' || filterStatus !== 'all';

  return (
    <>
      <Head><title>Menu Items — RestoPOS</title></Head>
      <Layout>
        <div className="space-y-5">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-sm shadow-orange-200">
                  <UtensilsCrossed size={18} className="text-white" />
                </div>
                Menu Items
              </h1>
              <p className="text-sm text-gray-400 mt-1 ml-11">{items.length} total items across {categories.length} categories</p>
            </div>
            <div className="flex items-center gap-2.5">
              <a href="/categories"
                className="inline-flex items-center gap-2 border border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-600 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all">
                <FolderOpen size={15} /> Manage Categories
              </a>
              <button onClick={openAdd}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm shadow-orange-200 hover:shadow-md hover:shadow-orange-200 active:scale-95">
                <Plus size={16} /> Add Menu Item
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Total Items',  value: items.length,      icon: Package,      bg: 'from-blue-500 to-cyan-500',    light: 'bg-blue-50 border-blue-100' },
              { label: 'Available',    value: totalActive,       icon: CheckCircle2, bg: 'from-emerald-500 to-teal-500', light: 'bg-emerald-50 border-emerald-100' },
              { label: 'Unavailable',  value: totalInactive,     icon: XCircle,      bg: 'from-red-500 to-rose-500',     light: 'bg-red-50 border-red-100' },
              { label: 'Categories',   value: categories.length, icon: FolderOpen,   bg: 'from-orange-500 to-amber-500', light: 'bg-orange-50 border-orange-100' },
            ].map(s => {
              const Icon = s.icon;
              return (
                <div key={s.label} className={`rounded-2xl p-4 border ${s.light} flex items-center gap-3.5`}>
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${s.bg} flex items-center justify-center flex-shrink-0 shadow-sm`}>
                    <Icon size={18} className="text-white" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-800 leading-none">{s.value}</p>
                    <p className="text-xs text-gray-400 mt-1 font-medium">{s.label}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Filters */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
            <div className="flex flex-wrap gap-3 items-center">
              <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider flex-shrink-0">
                <SlidersHorizontal size={13} /> Filters
              </div>
              <div className="relative flex-1 min-w-44">
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-300" />
                <input
                  type="text"
                  placeholder="Search items..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl pl-9 pr-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 transition-all placeholder:text-gray-300 hover:border-gray-300"
                />
              </div>
              <div className="relative">
                <select value={filterCat} onChange={e => setFilterCat(e.target.value)} className="border border-gray-200 rounded-xl pl-3.5 pr-7 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white transition-all hover:border-gray-300 cursor-pointer appearance-none">
                  <option value="all">All Categories</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" />
              </div>
              <div className="relative">
                <select value={filterType} onChange={e => setFilterType(e.target.value)} className="border border-gray-200 rounded-xl pl-3.5 pr-7 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white transition-all hover:border-gray-300 cursor-pointer appearance-none">
                  <option value="all">All Types</option>
                  {ITEM_TYPES.map(t => <option key={t} value={t}>{TYPE_CONFIG[t].label}</option>)}
                </select>
                <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" />
              </div>
              <div className="relative">
                <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="border border-gray-200 rounded-xl pl-3.5 pr-7 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white transition-all hover:border-gray-300 cursor-pointer appearance-none">
                  <option value="all">All Status</option>
                  <option value="available">Available</option>
                  <option value="unavailable">Unavailable</option>
                </select>
                <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" />
              </div>
              {hasFilters && (
                <button
                  onClick={() => { setSearch(''); setFilterCat('all'); setFilterType('all'); setFilterStatus('all'); }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-red-500 bg-gray-50 hover:bg-red-50 border border-gray-200 hover:border-red-200 px-3 py-2.5 rounded-xl transition-all"
                >
                  <X size={12} /> Clear
                </button>
              )}
            </div>
          </div>

          {/* Items */}
          {loading ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm text-center py-20">
              <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Loader2 size={24} className="text-orange-500 animate-spin" />
              </div>
              <p className="text-sm font-medium text-gray-400">Loading menu items...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm text-center py-20">
              <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <UtensilsCrossed size={26} className="text-gray-200" />
              </div>
              <p className="text-sm font-semibold text-gray-400">No menu items found</p>
              {hasFilters
                ? <p className="text-xs text-gray-300 mt-1">Try adjusting your filters</p>
                : <button onClick={openAdd} className="inline-flex items-center gap-1.5 text-orange-500 text-sm font-semibold hover:text-orange-600 mt-3">
                    <Plus size={14} /> Add first item
                  </button>
              }
            </div>
          ) : (
            <div className="space-y-5">
              {grouped.map(({ cat, items: groupItems }) => (
                <div key={cat.id || 'none'}>
                  <div className="flex items-center gap-2.5 mb-3">
                    <div className="w-7 h-7 bg-orange-50 rounded-lg flex items-center justify-center">
                      <FolderOpen size={13} className="text-orange-500" />
                    </div>
                    <h3 className="text-sm font-bold text-gray-700">{cat.name}</h3>
                    <span className="text-xs font-semibold bg-gray-100 text-gray-400 px-2.5 py-1 rounded-full">{groupItems.length} items</span>
                  </div>

                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-gray-50/80 border-b border-gray-100">
                          {['#', 'Item Name', 'Type', 'Price', 'Status', 'Actions'].map(h => (
                            <th key={h} className="text-left px-4 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {groupItems.map((item, i) => {
                          const tc = TYPE_CONFIG[item.item_type] || TYPE_CONFIG.veg;
                          const TypeIcon = tc.icon;
                          const isToggling = togglingId === item.id;
                          return (
                            <tr key={item.id} className="hover:bg-orange-50/30 transition-colors group">
                              <td className="px-4 py-3.5 text-xs font-semibold text-gray-300 w-8">{i + 1}</td>
                              <td className="px-4 py-3.5">
                                <p className="text-sm font-semibold text-gray-800 group-hover:text-orange-600 transition-colors">{item.name}</p>
                                {item.description && <p className="text-xs text-gray-400 mt-0.5 line-clamp-1 max-w-xs">{item.description}</p>}
                              </td>
                              <td className="px-4 py-3.5">
                                <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-semibold ${tc.badge}`}>
                                  <TypeIcon size={11} className={tc.iconColor} />
                                  {tc.label}
                                </span>
                              </td>
                              <td className="px-4 py-3.5 whitespace-nowrap">
                                <span className="text-sm font-bold text-gray-800">PKR {Number(item.price).toLocaleString()}</span>
                              </td>
                              <td className="px-4 py-3.5">
                                <button
                                  onClick={() => toggleStatus(item)}
                                  disabled={isToggling}
                                  className={`inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-semibold transition-all cursor-pointer border active:scale-95 ${
                                    item.status === 'available'
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                      : 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100'
                                  }`}
                                >
                                  {isToggling
                                    ? <Loader2 size={11} className="animate-spin" />
                                    : item.status === 'available'
                                    ? <CheckCircle2 size={11} />
                                    : <XCircle size={11} />
                                  }
                                  {item.status === 'available' ? 'Available' : 'Unavailable'}
                                </button>
                              </td>
                              <td className="px-4 py-3.5">
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => openEdit(item)}
                                    className="inline-flex items-center gap-1.5 text-xs bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200 px-2.5 py-1.5 rounded-lg transition-all font-semibold active:scale-95"
                                  >
                                    <Pencil size={11} /> Edit
                                  </button>
                                  <button
                                    onClick={() => handleDelete(item.id, item.name)}
                                    className="inline-flex items-center gap-1.5 text-xs bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 px-2.5 py-1.5 rounded-lg transition-all font-semibold active:scale-95"
                                  >
                                    <Trash2 size={11} /> Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-sm">
                    {editId ? <Pencil size={14} className="text-white" /> : <Plus size={16} className="text-white" />}
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-gray-800">{editId ? 'Edit Menu Item' : 'Add Menu Item'}</h2>
                    <p className="text-xs text-gray-400">{editId ? 'Update the item details' : 'Fill in the details below'}</p>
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
                    <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wide flex items-center gap-1.5">
                      <Tag size={11} /> Item Name *
                    </label>
                    <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                      className={inputClass} placeholder="e.g. Chicken Burger" required />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wide flex items-center gap-1.5">
                      <FolderOpen size={11} /> Category
                    </label>
                    <div className="relative">
                      <select value={form.category_id} onChange={e => setForm({...form, category_id: e.target.value})} className={selectClass}>
                        <option value="">No Category</option>
                        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                      <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wide flex items-center gap-1.5">
                      <DollarSign size={11} /> Price (PKR) *
                    </label>
                    <input type="number" min="0" step="0.01" value={form.price} onChange={e => setForm({...form, price: e.target.value})}
                      className={inputClass} placeholder="0.00" required />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wide flex items-center gap-1.5">
                      <Leaf size={11} /> Item Type
                    </label>
                    <div className="relative">
                      <select value={form.item_type} onChange={e => setForm({...form, item_type: e.target.value})} className={selectClass}>
                        {ITEM_TYPES.map(t => <option key={t} value={t}>{TYPE_CONFIG[t].label}</option>)}
                      </select>
                      <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wide flex items-center gap-1.5">
                      <BadgeCheck size={11} /> Status
                    </label>
                    <div className="relative">
                      <select value={form.status} onChange={e => setForm({...form, status: e.target.value})} className={selectClass}>
                        <option value="available">Available</option>
                        <option value="unavailable">Unavailable</option>
                      </select>
                      <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" />
                    </div>
                  </div>

                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wide flex items-center gap-1.5">
                      <AlignLeft size={11} /> Description
                    </label>
                    <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})}
                      className={inputClass + ' resize-none'} rows={3} placeholder="Optional description of the item..." />
                  </div>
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
                      ? <><Save size={14} /> Update Item</>
                      : <><Plus size={14} /> Add Item</>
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