// PATH: pages/tables/index.js

import { useState, useEffect } from 'react';
import Head from 'next/head';
import Layout from '../../components/layout/Layout';
import {
  LayoutGrid, List, Plus, Armchair, CheckCircle2,
  XCircle, Calendar, Sparkles, Users, Pencil, Trash2,
  Home, TreePine, Star, Wine, ChevronDown, X,
  Loader2, AlertTriangle, Save, RefreshCw, Tag,
  SlidersHorizontal, Circle
} from 'lucide-react';

const SECTIONS = ['indoor', 'outdoor', 'vip', 'bar'];
const STATUSES = ['available', 'occupied', 'reserved', 'cleaning'];

const STATUS_CONFIG = {
  available: {
    label: 'Available', bg: 'bg-emerald-50', border: 'border-emerald-300',
    badge: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    cardBg: 'from-emerald-50 to-teal-50', dot: 'bg-emerald-500',
    icon: CheckCircle2, iconColor: 'text-emerald-500', glow: 'shadow-emerald-100',
  },
  occupied: {
    label: 'Occupied', bg: 'bg-red-50', border: 'border-red-300',
    badge: 'bg-red-50 text-red-700 border border-red-200',
    cardBg: 'from-red-50 to-rose-50', dot: 'bg-red-500',
    icon: XCircle, iconColor: 'text-red-500', glow: 'shadow-red-100',
  },
  reserved: {
    label: 'Reserved', bg: 'bg-amber-50', border: 'border-amber-300',
    badge: 'bg-amber-50 text-amber-700 border border-amber-200',
    cardBg: 'from-amber-50 to-yellow-50', dot: 'bg-amber-500',
    icon: Calendar, iconColor: 'text-amber-500', glow: 'shadow-amber-100',
  },
  cleaning: {
    label: 'Cleaning', bg: 'bg-blue-50', border: 'border-blue-300',
    badge: 'bg-blue-50 text-blue-700 border border-blue-200',
    cardBg: 'from-blue-50 to-cyan-50', dot: 'bg-blue-500',
    icon: Sparkles, iconColor: 'text-blue-500', glow: 'shadow-blue-100',
  },
};

const SECTION_CONFIG = {
  indoor:  { label: 'Indoor',  icon: Home,     color: 'text-slate-500',   bg: 'bg-slate-50'   },
  outdoor: { label: 'Outdoor', icon: TreePine,  color: 'text-emerald-500', bg: 'bg-emerald-50' },
  vip:     { label: 'VIP',     icon: Star,      color: 'text-amber-500',   bg: 'bg-amber-50'   },
  bar:     { label: 'Bar',     icon: Wine,      color: 'text-purple-500',  bg: 'bg-purple-50'  },
};

const STAT_GRADIENTS = {
  available: 'from-emerald-500 to-teal-500',
  occupied:  'from-red-500 to-rose-500',
  reserved:  'from-amber-500 to-yellow-500',
  cleaning:  'from-blue-500 to-cyan-500',
};

const EMPTY_FORM = { table_number: '', capacity: 4, section: 'indoor' };

const inputClass = "w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 bg-white transition-all placeholder:text-gray-300 hover:border-gray-300";
const selectClass = "w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 bg-white transition-all hover:border-gray-300 cursor-pointer appearance-none";

export default function TablesPage() {
  const [tables, setTables]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm]           = useState(EMPTY_FORM);
  const [editId, setEditId]       = useState(null);
  const [error, setError]         = useState('');
  const [saving, setSaving]       = useState(false);
  const [filterSection, setFilterSection] = useState('all');
  const [filterStatus, setFilterStatus]   = useState('all');
  const [viewMode, setViewMode]           = useState('grid');
  const [statusModal, setStatusModal]     = useState(null);

  const fetchTables = async () => {
    setLoading(true);
    const res  = await fetch('/api/tables');
    const data = await res.json();
    setTables(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => { fetchTables(); }, []);

  const openAdd  = () => { setForm(EMPTY_FORM); setEditId(null); setError(''); setShowModal(true); };
  const openEdit = (t) => {
    setForm({ table_number: t.table_number, capacity: t.capacity, section: t.section });
    setEditId(t.id); setError(''); setShowModal(true);
  };
  const closeModal = () => { setShowModal(false); setForm(EMPTY_FORM); setEditId(null); setError(''); };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    const url    = editId ? `/api/tables/${editId}` : '/api/tables';
    const method = editId ? 'PUT' : 'POST';
    const body   = editId ? { ...form, status: tables.find(t => t.id === editId)?.status } : form;
    const res    = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const data   = await res.json();
    setSaving(false);
    if (res.ok) { closeModal(); fetchTables(); }
    else setError(data.message || 'Something went wrong');
  };

  const handleDelete = async (id, number) => {
    if (!confirm(`Delete Table ${number}? This cannot be undone.`)) return;
    await fetch(`/api/tables/${id}`, { method: 'DELETE' });
    fetchTables();
  };

  const handleStatusChange = async (id, status) => {
    await fetch('/api/tables/status', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    setStatusModal(null);
    fetchTables();
  };

  const filtered = tables.filter(t => {
    const matchSection = filterSection === 'all' || t.section === filterSection;
    const matchStatus  = filterStatus  === 'all' || t.status  === filterStatus;
    return matchSection && matchStatus;
  });

  const statsCounts = STATUSES.reduce((acc, s) => {
    acc[s] = tables.filter(t => t.status === s).length;
    return acc;
  }, {});

  return (
    <>
      <Head><title>Table Management — RestoPOS</title></Head>
      <Layout>
        <div className="space-y-5">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-sm shadow-orange-200">
                  <Armchair size={18} className="text-white" />
                </div>
                Table Management
              </h1>
              <p className="text-sm text-gray-400 mt-1 ml-11">{tables.length} tables configured across {SECTIONS.length} sections</p>
            </div>
            <button onClick={openAdd}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm shadow-orange-200 hover:shadow-md active:scale-95 w-fit">
              <Plus size={16} /> Add New Table
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {STATUSES.map(s => {
              const cfg = STATUS_CONFIG[s];
              const Icon = cfg.icon;
              return (
                <div key={s} className={`rounded-2xl p-4 border ${cfg.bg} ${cfg.border} flex items-center gap-3.5`}>
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${STAT_GRADIENTS[s]} flex items-center justify-center flex-shrink-0 shadow-sm`}>
                    <Icon size={18} className="text-white" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-800 leading-none">{statsCounts[s] || 0}</p>
                    <p className="text-xs text-gray-500 mt-1 font-medium">{cfg.label}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Filters + View Toggle */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-gray-400 uppercase tracking-wider">
              <SlidersHorizontal size={13} /> Filters
            </div>

            <div className="relative">
              <select value={filterSection} onChange={e => setFilterSection(e.target.value)}
                className="border border-gray-200 rounded-xl pl-3.5 pr-8 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white transition-all hover:border-gray-300 cursor-pointer appearance-none">
                <option value="all">All Sections</option>
                {SECTIONS.map(s => <option key={s} value={s}>{SECTION_CONFIG[s].label}</option>)}
              </select>
              <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" />
            </div>

            <div className="relative">
              <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                className="border border-gray-200 rounded-xl pl-3.5 pr-8 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white transition-all hover:border-gray-300 cursor-pointer appearance-none">
                <option value="all">All Statuses</option>
                {STATUSES.map(s => <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>)}
              </select>
              <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" />
            </div>

            <div className="ml-auto flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
              <button onClick={() => setViewMode('grid')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold transition-all ${
                  viewMode === 'grid' ? 'bg-white shadow-sm text-gray-800' : 'text-gray-400 hover:text-gray-600'
                }`}>
                <LayoutGrid size={14} /> Grid
              </button>
              <button onClick={() => setViewMode('list')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold transition-all ${
                  viewMode === 'list' ? 'bg-white shadow-sm text-gray-800' : 'text-gray-400 hover:text-gray-600'
                }`}>
                <List size={14} /> List
              </button>
            </div>
          </div>

          {/* Content */}
          {loading ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm text-center py-20">
              <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Loader2 size={24} className="text-orange-500 animate-spin" />
              </div>
              <p className="text-sm font-medium text-gray-400">Loading tables...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm text-center py-20">
              <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Armchair size={26} className="text-gray-200" />
              </div>
              <p className="text-sm font-semibold text-gray-400">No tables found</p>
              <button onClick={openAdd} className="inline-flex items-center gap-1.5 text-orange-500 text-sm font-semibold hover:text-orange-600 mt-3">
                <Plus size={14} /> Add your first table
              </button>
            </div>
          ) : viewMode === 'grid' ? (

            /* ── GRID VIEW ── */
            <div className="space-y-6">
              {SECTIONS.filter(sec => filterSection === 'all' || filterSection === sec).map(sec => {
                const sectionTables = filtered.filter(t => t.section === sec);
                if (sectionTables.length === 0) return null;
                const SecIcon = SECTION_CONFIG[sec].icon;
                return (
                  <div key={sec}>
                    <div className="flex items-center gap-2.5 mb-3">
                      <div className={`w-7 h-7 ${SECTION_CONFIG[sec].bg} rounded-lg flex items-center justify-center`}>
                        <SecIcon size={14} className={SECTION_CONFIG[sec].color} />
                      </div>
                      <h3 className="text-sm font-bold text-gray-700">{SECTION_CONFIG[sec].label} Section</h3>
                      <span className="text-xs font-semibold bg-gray-100 text-gray-400 px-2.5 py-1 rounded-full">{sectionTables.length} tables</span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                      {sectionTables.map(table => {
                        const cfg = STATUS_CONFIG[table.status];
                        const StatusIcon = cfg.icon;
                        return (
                          <div key={table.id}
                            className={`bg-gradient-to-br ${cfg.cardBg} border-2 ${cfg.border} rounded-2xl p-4 flex flex-col items-center gap-2.5 transition-all hover:shadow-lg ${cfg.glow} cursor-pointer relative group active:scale-95`}
                            onClick={() => setStatusModal({ id: table.id, current: table.status, number: table.table_number })}>

                            {/* Status dot */}
                            <div className={`absolute top-2.5 right-2.5 w-2.5 h-2.5 rounded-full ${cfg.dot} shadow-sm`} />

                            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm">
                              <Armchair size={22} className="text-gray-500" />
                            </div>
                            <div className="text-center">
                              <p className="font-bold text-gray-800 text-sm">Table {table.table_number}</p>
                              <p className="text-xs text-gray-400 flex items-center justify-center gap-1 mt-0.5">
                                <Users size={10} /> {table.capacity} seats
                              </p>
                            </div>
                            <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-semibold ${cfg.badge}`}>
                              <StatusIcon size={10} className={cfg.iconColor} />
                              {cfg.label}
                            </span>

                            {/* Hover actions */}
                            <div className="hidden group-hover:flex gap-1.5 mt-0.5">
                              <button
                                onClick={e => { e.stopPropagation(); openEdit(table); }}
                                className="inline-flex items-center gap-1 text-xs bg-white border border-gray-200 hover:bg-blue-50 hover:border-blue-200 text-gray-600 hover:text-blue-600 px-2 py-1.5 rounded-lg transition-all font-semibold shadow-sm"
                              >
                                <Pencil size={10} /> Edit
                              </button>
                              <button
                                onClick={e => { e.stopPropagation(); handleDelete(table.id, table.table_number); }}
                                className="inline-flex items-center gap-1 text-xs bg-white border border-red-200 hover:bg-red-50 text-red-500 px-2 py-1.5 rounded-lg transition-all font-semibold shadow-sm"
                              >
                                <Trash2 size={10} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

          ) : (

            /* ── LIST VIEW ── */
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50/80 border-b border-gray-100">
                    {['#', 'Table', 'Section', 'Capacity', 'Status', 'Actions'].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map((table, i) => {
                    const cfg = STATUS_CONFIG[table.status];
                    const StatusIcon = cfg.icon;
                    const sc = SECTION_CONFIG[table.section];
                    const SectionIcon = sc?.icon;
                    return (
                      <tr key={table.id} className="hover:bg-orange-50/20 transition-colors group">
                        <td className="px-4 py-3.5 text-xs font-semibold text-gray-300">{i + 1}</td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                              <Armchair size={15} className="text-gray-500" />
                            </div>
                            <span className="font-bold text-gray-800 text-sm group-hover:text-orange-600 transition-colors">Table {table.table_number}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg ${sc?.bg} ${sc?.color}`}>
                            {SectionIcon && <SectionIcon size={11} />}
                            {sc?.label}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 bg-gray-50 border border-gray-200 px-2.5 py-1.5 rounded-lg">
                            <Users size={11} className="text-gray-400" /> {table.capacity} seats
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-full font-semibold ${cfg.badge}`}>
                            <div className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                            {cfg.label}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setStatusModal({ id: table.id, current: table.status, number: table.table_number })}
                              className="inline-flex items-center gap-1.5 text-xs bg-orange-50 hover:bg-orange-100 text-orange-600 border border-orange-200 px-2.5 py-1.5 rounded-lg transition-all font-semibold active:scale-95"
                            >
                              <RefreshCw size={11} /> Status
                            </button>
                            <button
                              onClick={() => openEdit(table)}
                              className="inline-flex items-center gap-1.5 text-xs bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200 px-2.5 py-1.5 rounded-lg transition-all font-semibold active:scale-95"
                            >
                              <Pencil size={11} /> Edit
                            </button>
                            <button
                              onClick={() => handleDelete(table.id, table.table_number)}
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
          )}
        </div>

        {/* ── ADD / EDIT MODAL ── */}
        {showModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-sm">
                    {editId ? <Pencil size={14} className="text-white" /> : <Plus size={16} className="text-white" />}
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-gray-800">{editId ? 'Edit Table' : 'Add New Table'}</h2>
                    <p className="text-xs text-gray-400">{editId ? 'Update table details' : 'Configure your new table'}</p>
                  </div>
                </div>
                <button onClick={closeModal} className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-all">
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
                    <Tag size={11} className="text-gray-400" /> Table Number / Name *
                  </label>
                  <input type="text" value={form.table_number} onChange={e => setForm({ ...form, table_number: e.target.value })}
                    className={inputClass} placeholder="e.g. T1, 01, VIP-1" required />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                      <Users size={11} className="text-gray-400" /> Capacity (seats)
                    </label>
                    <input type="number" min="1" max="20" value={form.capacity}
                      onChange={e => setForm({ ...form, capacity: parseInt(e.target.value) })}
                      className={inputClass} />
                  </div>
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                      <Home size={11} className="text-gray-400" /> Section
                    </label>
                    <div className="relative">
                      <select value={form.section} onChange={e => setForm({ ...form, section: e.target.value })} className={selectClass + ' pr-8'}>
                        {SECTIONS.map(s => <option key={s} value={s}>{SECTION_CONFIG[s].label}</option>)}
                      </select>
                      <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* Section preview */}
                {form.section && (
                  <div className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border ${SECTION_CONFIG[form.section]?.bg} border-gray-100`}>
                    {(() => { const Icon = SECTION_CONFIG[form.section]?.icon; return Icon ? <Icon size={15} className={SECTION_CONFIG[form.section]?.color} /> : null; })()}
                    <span className={`text-xs font-semibold ${SECTION_CONFIG[form.section]?.color}`}>
                      Table will be placed in the {SECTION_CONFIG[form.section]?.label} section
                    </span>
                  </div>
                )}

                <div className="flex gap-3 pt-1">
                  <button type="button" onClick={closeModal}
                    className="flex-1 inline-flex items-center justify-center gap-2 border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-all">
                    <X size={14} /> Cancel
                  </button>
                  <button type="submit" disabled={saving}
                    className="flex-1 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:opacity-60 text-white py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm shadow-orange-200 active:scale-95">
                    {saving
                      ? <><Loader2 size={14} className="animate-spin" /> Saving...</>
                      : editId
                      ? <><Save size={14} /> Update Table</>
                      : <><Plus size={14} /> Add Table</>
                    }
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ── CHANGE STATUS MODAL ── */}
        {statusModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-orange-50 rounded-xl flex items-center justify-center">
                    <RefreshCw size={15} className="text-orange-500" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-gray-800">Change Status</h2>
                    <p className="text-xs text-gray-400">Table {statusModal.number}</p>
                  </div>
                </div>
                <button onClick={() => setStatusModal(null)} className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-all">
                  <X size={15} />
                </button>
              </div>
              <div className="px-5 py-4 grid grid-cols-2 gap-3">
                {STATUSES.map(s => {
                  const cfg = STATUS_CONFIG[s];
                  const Icon = cfg.icon;
                  const isActive = statusModal.current === s;
                  return (
                    <button key={s} onClick={() => handleStatusChange(statusModal.id, s)}
                      className={`flex flex-col items-center gap-2.5 p-4 rounded-2xl border-2 transition-all active:scale-95 ${
                        isActive ? `${cfg.bg} ${cfg.border} shadow-md ${cfg.glow}` : 'border-gray-100 hover:border-gray-300 bg-gray-50 hover:bg-white'
                      }`}>
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isActive ? 'bg-white shadow-sm' : 'bg-white border border-gray-100'}`}>
                        <Icon size={18} className={isActive ? cfg.iconColor : 'text-gray-300'} />
                      </div>
                      <span className={`text-xs font-bold ${isActive ? 'text-gray-800' : 'text-gray-500'}`}>{cfg.label}</span>
                      {isActive && (
                        <span className="text-xs text-gray-400 bg-white border border-gray-100 px-2 py-0.5 rounded-full font-medium">Current</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </Layout>
    </>
  );
}