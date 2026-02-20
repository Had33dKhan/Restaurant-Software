// PATH: pages/categories/index.js

import { useState, useEffect } from 'react';
import Head from 'next/head';
import Layout from '../../components/layout/Layout';
import {
  FolderOpen, FolderPlus, Plus, Search, Pencil,
  Trash2, Loader2, AlertTriangle, Save, X,
  UtensilsCrossed, CheckCircle2, XCircle,
  AlignLeft, Tag, ChevronDown, BadgeCheck,
  LayoutGrid, Layers
} from 'lucide-react';

const EMPTY_FORM = { name: '', description: '', status: 'active' };

const inputClass = "w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 bg-white transition-all placeholder:text-gray-300 hover:border-gray-300";
const selectClass = "w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 bg-white transition-all hover:border-gray-300 cursor-pointer appearance-none";

// Soft color palette for category cards (cycles through)
const CARD_PALETTES = [
  { bg: 'bg-orange-50', border: 'border-orange-100', iconBg: 'bg-orange-100', iconColor: 'text-orange-500' },
  { bg: 'bg-blue-50',   border: 'border-blue-100',   iconBg: 'bg-blue-100',   iconColor: 'text-blue-500'   },
  { bg: 'bg-violet-50', border: 'border-violet-100', iconBg: 'bg-violet-100', iconColor: 'text-violet-500' },
  { bg: 'bg-emerald-50',border: 'border-emerald-100',iconBg: 'bg-emerald-100',iconColor: 'text-emerald-500'},
  { bg: 'bg-pink-50',   border: 'border-pink-100',   iconBg: 'bg-pink-100',   iconColor: 'text-pink-500'   },
  { bg: 'bg-amber-50',  border: 'border-amber-100',  iconBg: 'bg-amber-100',  iconColor: 'text-amber-500'  },
  { bg: 'bg-cyan-50',   border: 'border-cyan-100',   iconBg: 'bg-cyan-100',   iconColor: 'text-cyan-500'   },
  { bg: 'bg-rose-50',   border: 'border-rose-100',   iconBg: 'bg-rose-100',   iconColor: 'text-rose-500'   },
];

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [showModal, setShowModal]   = useState(false);
  const [form, setForm]             = useState(EMPTY_FORM);
  const [editId, setEditId]         = useState(null);
  const [error, setError]           = useState('');
  const [saving, setSaving]         = useState(false);
  const [search, setSearch]         = useState('');

  const fetchCats = async () => {
    setLoading(true);
    const res  = await fetch('/api/categories');
    const data = await res.json();
    setCategories(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => { fetchCats(); }, []);

  const openAdd  = () => { setForm(EMPTY_FORM); setEditId(null); setError(''); setShowModal(true); };
  const openEdit = (c) => { setForm({ name: c.name, description: c.description || '', status: c.status }); setEditId(c.id); setError(''); setShowModal(true); };
  const close    = () => { setShowModal(false); setForm(EMPTY_FORM); setEditId(null); setError(''); };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    const url    = editId ? `/api/categories/${editId}` : '/api/categories';
    const method = editId ? 'PUT' : 'POST';
    const res    = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    const data   = await res.json();
    setSaving(false);
    if (res.ok) { close(); fetchCats(); }
    else setError(data.message || 'Something went wrong');
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete category "${name}"?`)) return;
    const res  = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) alert(data.message);
    else fetchCats();
  };

  const filtered    = categories.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));
  const activeCount = categories.filter(c => c.status === 'active').length;
  const totalItems  = categories.reduce((s, c) => s + (c.item_count || 0), 0);

  return (
    <>
      <Head><title>Categories — RestoPOS</title></Head>
      <Layout>
        <div className="space-y-5">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-sm shadow-orange-200">
                  <Layers size={18} className="text-white" />
                </div>
                Menu Categories
              </h1>
              <p className="text-sm text-gray-400 mt-1 ml-11">{categories.length} categories · {totalItems} total items</p>
            </div>
            <button onClick={openAdd}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm shadow-orange-200 hover:shadow-md active:scale-95 w-fit">
              <Plus size={16} /> Add Category
            </button>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Total',    value: categories.length, icon: LayoutGrid,   grad: 'from-blue-500 to-cyan-500',    light: 'bg-blue-50 border-blue-100' },
              { label: 'Active',   value: activeCount,       icon: CheckCircle2, grad: 'from-emerald-500 to-teal-500', light: 'bg-emerald-50 border-emerald-100' },
              { label: 'Inactive', value: categories.length - activeCount, icon: XCircle, grad: 'from-gray-400 to-slate-400', light: 'bg-gray-50 border-gray-100' },
            ].map(s => {
              const Icon = s.icon;
              return (
                <div key={s.label} className={`rounded-2xl p-4 border ${s.light} flex items-center gap-3`}>
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.grad} flex items-center justify-center flex-shrink-0 shadow-sm`}>
                    <Icon size={16} className="text-white" />
                  </div>
                  <div>
                    <p className="text-xl font-bold text-gray-800 leading-none">{s.value}</p>
                    <p className="text-xs text-gray-400 mt-1 font-medium">{s.label}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Search */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
            <div className="relative max-w-xs">
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-300" />
              <input
                type="text"
                placeholder="Search categories..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full border border-gray-200 rounded-xl pl-9 pr-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 transition-all placeholder:text-gray-300 hover:border-gray-300"
              />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500">
                  <X size={13} />
                </button>
              )}
            </div>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm text-center py-20">
              <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Loader2 size={24} className="text-orange-500 animate-spin" />
              </div>
              <p className="text-sm font-medium text-gray-400">Loading categories...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm text-center py-20">
              <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <FolderOpen size={26} className="text-gray-200" />
              </div>
              <p className="text-sm font-semibold text-gray-400">
                {search ? 'No categories match your search' : 'No categories yet'}
              </p>
              {!search && (
                <button onClick={openAdd} className="inline-flex items-center gap-1.5 text-orange-500 text-sm font-semibold hover:text-orange-600 mt-3">
                  <Plus size={14} /> Add first category
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map((cat, idx) => {
                const palette = CARD_PALETTES[idx % CARD_PALETTES.length];
                const isActive = cat.status === 'active';
                return (
                  <div key={cat.id}
                    className={`bg-white rounded-2xl border-2 ${palette.border} shadow-sm p-5 flex flex-col gap-3 hover:shadow-lg transition-all group hover:-translate-y-0.5`}>

                    {/* Top row */}
                    <div className="flex items-start justify-between gap-2">
                      <div className={`w-11 h-11 ${palette.iconBg} rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}>
                        <FolderOpen size={20} className={palette.iconColor} />
                      </div>
                      <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-semibold border ${
                        isActive
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-gray-50 text-gray-400 border-gray-200'
                      }`}>
                        {isActive ? <CheckCircle2 size={10} /> : <XCircle size={10} />}
                        {isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>

                    {/* Name & description */}
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-800 group-hover:text-orange-600 transition-colors">{cat.name}</h3>
                      <p className="text-xs text-gray-400 mt-1 line-clamp-2 leading-relaxed">
                        {cat.description || 'No description provided'}
                      </p>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                      <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${palette.iconColor} ${palette.iconBg} px-2.5 py-1 rounded-lg`}>
                        <UtensilsCrossed size={11} /> {cat.item_count || 0} items
                      </span>
                      <div className="flex gap-1.5">
                        <button onClick={() => openEdit(cat)}
                          className="inline-flex items-center gap-1 text-xs bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200 px-2.5 py-1.5 rounded-lg transition-all font-semibold active:scale-95">
                          <Pencil size={10} /> Edit
                        </button>
                        <button onClick={() => handleDelete(cat.id, cat.name)}
                          className="inline-flex items-center gap-1 text-xs bg-red-50 hover:bg-red-100 text-red-500 border border-red-200 px-2.5 py-1.5 rounded-lg transition-all font-semibold active:scale-95">
                          <Trash2 size={10} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">

              {/* Modal Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-sm">
                    {editId ? <Pencil size={14} className="text-white" /> : <FolderPlus size={15} className="text-white" />}
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-gray-800">{editId ? 'Edit Category' : 'Add Category'}</h2>
                    <p className="text-xs text-gray-400">{editId ? 'Update category details' : 'Create a new menu category'}</p>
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

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                    <Tag size={11} className="text-gray-400" /> Category Name *
                  </label>
                  <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                    className={inputClass} placeholder="e.g. Burgers, Drinks, Desserts" required />
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                    <AlignLeft size={11} className="text-gray-400" /> Description
                  </label>
                  <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})}
                    className={inputClass + ' resize-none'} rows={3} placeholder="Optional description" />
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                    <BadgeCheck size={11} className="text-gray-400" /> Status
                  </label>
                  <div className="relative">
                    <select value={form.status} onChange={e => setForm({...form, status: e.target.value})} className={selectClass + ' pr-8'}>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                    <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" />
                  </div>
                  {/* Status preview */}
                  <div className={`mt-2 inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border ${
                    form.status === 'active'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-gray-50 text-gray-400 border-gray-200'
                  }`}>
                    {form.status === 'active' ? <CheckCircle2 size={11} /> : <XCircle size={11} />}
                    Category will be {form.status === 'active' ? 'visible on menu' : 'hidden from menu'}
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
                      ? <><Save size={14} /> Update</>
                      : <><Plus size={14} /> Add Category</>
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