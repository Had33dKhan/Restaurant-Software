// PATH: pages/tables/index.js

import { useState, useEffect } from 'react';
import Head from 'next/head';
import Layout from '../../components/layout/Layout';
import {
  LayoutGrid, List, Plus, Armchair, CheckCircle2,
  XCircle, Calendar, Sparkles, Users, Pencil, Trash2,
  Home, TreePine, Star, Wine, ChevronDown, X,
  Loader2, AlertTriangle, Save, RefreshCw,
  SlidersHorizontal
} from 'lucide-react';

const SECTIONS = ['indoor', 'outdoor', 'vip', 'bar'];
const STATUSES = ['available', 'occupied', 'reserved', 'cleaning'];

const STATUS_CONFIG = {
  available: {
    label: 'Available',
    badge: 'text-emerald-700 bg-emerald-50 ring-1 ring-emerald-200',
    dot: 'bg-emerald-500',
    icon: CheckCircle2,
    iconColor: 'text-emerald-500',
    rowBg: '',
    borderAccent: 'border-l-emerald-500',
    statColor: 'text-emerald-600',
  },
  occupied: {
    label: 'Occupied',
    badge: 'text-red-700 bg-red-50 ring-1 ring-red-200',
    dot: 'bg-red-500',
    icon: XCircle,
    iconColor: 'text-red-500',
    rowBg: 'bg-red-50/40',
    borderAccent: 'border-l-red-500',
    statColor: 'text-red-600',
  },
  reserved: {
    label: 'Reserved',
    badge: 'text-amber-700 bg-amber-50 ring-1 ring-amber-200',
    dot: 'bg-amber-500',
    icon: Calendar,
    iconColor: 'text-amber-500',
    rowBg: 'bg-amber-50/30',
    borderAccent: 'border-l-amber-500',
    statColor: 'text-amber-600',
  },
  cleaning: {
    label: 'Cleaning',
    badge: 'text-blue-700 bg-blue-50 ring-1 ring-blue-200',
    dot: 'bg-blue-400',
    icon: Sparkles,
    iconColor: 'text-blue-500',
    rowBg: 'bg-blue-50/20',
    borderAccent: 'border-l-blue-400',
    statColor: 'text-blue-600',
  },
};

const SECTION_CONFIG = {
  indoor:  { label: 'Indoor',  icon: Home,     textColor: 'text-slate-600',   bg: 'bg-slate-100'   },
  outdoor: { label: 'Outdoor', icon: TreePine,  textColor: 'text-emerald-700', bg: 'bg-emerald-100' },
  vip:     { label: 'VIP',     icon: Star,      textColor: 'text-amber-700',   bg: 'bg-amber-100'   },
  bar:     { label: 'Bar',     icon: Wine,      textColor: 'text-violet-700',  bg: 'bg-violet-100'  },
};

const EMPTY_FORM = { table_number: '', capacity: 4, section: 'indoor' };

const inputCls  = "w-full border border-gray-200 rounded-lg px-3.5 py-2.5 text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition placeholder:text-gray-400 hover:border-gray-300";
const selectCls = "w-full border border-gray-200 rounded-lg px-3.5 py-2.5 text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition hover:border-gray-300 cursor-pointer appearance-none";

export default function TablesPage() {
  const [tables, setTables]               = useState([]);
  const [loading, setLoading]             = useState(true);
  const [showModal, setShowModal]         = useState(false);
  const [form, setForm]                   = useState(EMPTY_FORM);
  const [editId, setEditId]               = useState(null);
  const [error, setError]                 = useState('');
  const [saving, setSaving]               = useState(false);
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
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    setStatusModal(null); fetchTables();
  };

  const filtered = tables.filter(t =>
    (filterSection === 'all' || t.section === filterSection) &&
    (filterStatus  === 'all' || t.status  === filterStatus)
  );

  const counts = STATUSES.reduce((a, s) => ({ ...a, [s]: tables.filter(t => t.status === s).length }), {});

  return (
    <>
      <Head><title>Table Management — RestoPOS</title></Head>
      <Layout>
        <div className="space-y-5">

          {/* ── Header ── */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-widest text-orange-500 uppercase mb-1">Floor Plan</p>
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Table Management</h1>
              <p className="text-sm text-gray-400 mt-0.5">{tables.length} tables · {SECTIONS.length} sections</p>
            </div>
            <button onClick={openAdd}
              className="inline-flex items-center gap-2 bg-gray-900 hover:bg-gray-800 text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-all active:scale-95 w-fit shadow-sm">
              <Plus size={15} /> Add Table
            </button>
          </div>

          {/* ── Stats — clickable filters ── */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {STATUSES.map(s => {
              const cfg  = STATUS_CONFIG[s];
              const Icon = cfg.icon;
              const active = filterStatus === s;
              return (
                <button key={s}
                  onClick={() => setFilterStatus(active ? 'all' : s)}
                  className={`bg-white rounded-xl p-4 text-left flex items-center justify-between border-l-4 ${cfg.borderAccent} transition-all hover:shadow-md active:scale-[0.98] shadow-sm ${
                    active ? 'ring-2 ring-gray-900 ring-offset-2' : 'border border-gray-100 border-l-4'
                  }`}>
                  <div>
                    <p className={`text-2xl font-bold leading-none ${cfg.statColor}`}>{counts[s] || 0}</p>
                    <p className="text-xs text-gray-400 font-medium mt-1.5">{cfg.label}</p>
                  </div>
                  <Icon size={16} className={`${cfg.iconColor} opacity-30`} />
                </button>
              );
            })}
          </div>

          {/* ── Toolbar ── */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-3 flex flex-wrap items-center gap-3">
            <SlidersHorizontal size={13} className="text-gray-300 flex-shrink-0" />

            {/* Section pills */}
            <div className="flex gap-1.5 flex-wrap">
              <button onClick={() => setFilterSection('all')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${filterSection === 'all' ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-100'}`}>
                All Sections
              </button>
              {SECTIONS.map(sec => {
                const sc   = SECTION_CONFIG[sec];
                const Icon = sc.icon;
                return (
                  <button key={sec} onClick={() => setFilterSection(filterSection === sec ? 'all' : sec)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                      filterSection === sec ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-100'
                    }`}>
                    <Icon size={11} /> {sc.label}
                  </button>
                );
              })}
            </div>

            <div className="hidden sm:block w-px h-4 bg-gray-100 mx-1" />

            {/* Status dropdown */}
            <div className="relative">
              <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                className="border border-gray-200 rounded-lg pl-3 pr-8 py-2 text-xs font-semibold text-gray-600 bg-white focus:outline-none focus:ring-2 focus:ring-orange-400 hover:border-gray-300 cursor-pointer appearance-none">
                <option value="all">All Statuses</option>
                {STATUSES.map(s => <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>)}
              </select>
              <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>

            {/* View toggle */}
            <div className="ml-auto flex items-center gap-0.5 bg-gray-100 p-0.5 rounded-lg">
              {[['grid', LayoutGrid], ['list', List]].map(([mode, Icon]) => (
                <button key={mode} onClick={() => setViewMode(mode)}
                  className={`p-2 rounded-md transition-all ${viewMode === mode ? 'bg-white shadow-sm text-gray-800' : 'text-gray-400 hover:text-gray-600'}`}>
                  <Icon size={14} />
                </button>
              ))}
            </div>
          </div>

          {/* ── Content ── */}
          {loading ? (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm py-24 flex flex-col items-center gap-3">
              <Loader2 size={20} className="text-orange-400 animate-spin" />
              <p className="text-sm text-gray-400">Loading tables...</p>
            </div>

          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm py-24 flex flex-col items-center gap-3">
              <div className="w-12 h-12 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-center">
                <Armchair size={20} className="text-gray-300" />
              </div>
              <p className="text-sm font-semibold text-gray-400">No tables found</p>
              <button onClick={openAdd} className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-500 hover:text-orange-600 mt-1">
                <Plus size={13} /> Add your first table
              </button>
            </div>

          ) : viewMode === 'grid' ? (

            /* ── GRID ── */
            <div className="space-y-7">
              {SECTIONS.filter(sec => filterSection === 'all' || filterSection === sec).map(sec => {
                const secTables = filtered.filter(t => t.section === sec);
                if (!secTables.length) return null;
                const sc   = SECTION_CONFIG[sec];
                const Icon = sc.icon;
                return (
                  <div key={sec}>
                    <div className="flex items-center gap-3 mb-3">
                      <div className={`w-6 h-6 ${sc.bg} rounded-md flex items-center justify-center flex-shrink-0`}>
                        <Icon size={12} className={sc.textColor} />
                      </div>
                      <span className="text-xs font-bold uppercase tracking-widest text-gray-500">{sc.label}</span>
                      <div className="flex-1 h-px bg-gray-100" />
                      <span className="text-xs text-gray-400">{secTables.length}</span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                      {secTables.map(table => {
                        const cfg        = STATUS_CONFIG[table.status];
                        const StatusIcon = cfg.icon;
                        return (
                          <div key={table.id}
                            onClick={() => setStatusModal({ id: table.id, current: table.status, number: table.table_number })}
                            className="relative bg-white border border-gray-100 rounded-xl p-4 flex flex-col items-center gap-2.5 cursor-pointer hover:shadow-md hover:border-gray-200 transition-all group active:scale-[0.97] shadow-sm">

                            {/* Status dot */}
                            <span className={`absolute top-3 right-3 w-2 h-2 rounded-full ${cfg.dot}`} />

                            <div className="w-11 h-11 bg-gray-50 rounded-xl flex items-center justify-center border border-gray-100 group-hover:bg-gray-100 transition-colors">
                              <Armchair size={19} className="text-gray-400" />
                            </div>

                            <div className="text-center">
                              <p className="font-bold text-gray-800 text-sm">Table {table.table_number}</p>
                              <p className="text-xs text-gray-400 mt-0.5 flex items-center justify-center gap-1">
                                <Users size={9} /> {table.capacity}
                              </p>
                            </div>

                            <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${cfg.badge}`}>
                              {cfg.label}
                            </span>

                            {/* Hover actions */}
                            <div className="hidden group-hover:flex items-center gap-1">
                              <button onClick={e => { e.stopPropagation(); openEdit(table); }}
                                className="p-1.5 rounded-md bg-gray-100 hover:bg-blue-50 hover:text-blue-600 text-gray-400 transition-colors">
                                <Pencil size={11} />
                              </button>
                              <button onClick={e => { e.stopPropagation(); handleDelete(table.id, table.table_number); }}
                                className="p-1.5 rounded-md bg-gray-100 hover:bg-red-50 hover:text-red-500 text-gray-400 transition-colors">
                                <Trash2 size={11} />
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

            /* ── LIST ── */
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/60">
                    {['#', 'Table', 'Section', 'Capacity', 'Status', 'Actions'].map(h => (
                      <th key={h} className="text-left px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-gray-400 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((table, i) => {
                    const cfg  = STATUS_CONFIG[table.status];
                    const sc   = SECTION_CONFIG[table.section];
                    const SIcon = sc?.icon;
                    return (
                      <tr key={table.id} className={`border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors group ${cfg.rowBg}`}>
                        <td className="px-4 py-4 w-8 text-xs font-medium text-gray-300">{i + 1}</td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 bg-gray-50 border border-gray-100 rounded-lg flex items-center justify-center">
                              <Armchair size={14} className="text-gray-400" />
                            </div>
                            <span className="text-sm font-semibold text-gray-800">Table {table.table_number}</span>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          {sc && SIcon && (
                            <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-md ${sc.bg} ${sc.textColor}`}>
                              <SIcon size={10} /> {sc.label}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-4">
                          <span className="inline-flex items-center gap-1.5 text-xs text-gray-500 font-medium">
                            <Users size={10} className="text-gray-300" /> {table.capacity} seats
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-full font-semibold ${cfg.badge}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                            {cfg.label}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => setStatusModal({ id: table.id, current: table.status, number: table.table_number })}
                              className="inline-flex items-center gap-1.5 text-xs bg-white border border-gray-200 hover:border-orange-300 hover:text-orange-600 text-gray-600 px-2.5 py-1.5 rounded-lg font-semibold transition-all shadow-sm">
                              <RefreshCw size={10} /> Status
                            </button>
                            <button onClick={() => openEdit(table)}
                              className="inline-flex items-center gap-1.5 text-xs bg-white border border-gray-200 hover:border-blue-300 hover:text-blue-600 text-gray-600 px-2.5 py-1.5 rounded-lg font-semibold transition-all shadow-sm">
                              <Pencil size={10} /> Edit
                            </button>
                            <button onClick={() => handleDelete(table.id, table.table_number)}
                              className="p-1.5 bg-white border border-gray-200 hover:border-red-200 hover:text-red-500 text-gray-400 rounded-lg transition-all shadow-sm">
                              <Trash2 size={11} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className="px-4 py-3 border-t border-gray-50 bg-gray-50/50 flex items-center justify-between">
                <span className="text-xs text-gray-400">{filtered.length} table{filtered.length !== 1 ? 's' : ''} shown</span>
                <div className="flex items-center gap-4">
                  {STATUSES.filter(s => counts[s] > 0).map(s => (
                    <span key={s} className="flex items-center gap-1.5 text-xs text-gray-400">
                      <span className={`w-1.5 h-1.5 rounded-full ${STATUS_CONFIG[s].dot}`} />
                      {counts[s]} {STATUS_CONFIG[s].label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── ADD / EDIT MODAL ── */}
        {showModal && (
          <div className="fixed inset-0 bg-black/25 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 w-full max-w-md">
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <div>
                  <h2 className="text-base font-bold text-gray-900">{editId ? 'Edit Table' : 'New Table'}</h2>
                  <p className="text-xs text-gray-400 mt-0.5">{editId ? 'Update configuration' : 'Add to your floor plan'}</p>
                </div>
                <button onClick={closeModal} className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition-colors">
                  <X size={13} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
                {error && (
                  <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-3.5 py-2.5 rounded-lg text-xs font-medium">
                    <AlertTriangle size={13} className="flex-shrink-0" /> {error}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Table Number / Name *</label>
                  <input type="text" value={form.table_number}
                    onChange={e => setForm({ ...form, table_number: e.target.value })}
                    className={inputCls} placeholder="e.g. T1, 01, VIP-1" required />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Capacity (seats)</label>
                    <input type="number" min="1" max="20" value={form.capacity}
                      onChange={e => setForm({ ...form, capacity: parseInt(e.target.value) })}
                      className={inputCls} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Section</label>
                    <div className="relative">
                      <select value={form.section}
                        onChange={e => setForm({ ...form, section: e.target.value })}
                        className={selectCls + ' pr-8'}>
                        {SECTIONS.map(s => <option key={s} value={s}>{SECTION_CONFIG[s].label}</option>)}
                      </select>
                      <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* Section preview */}
                {(() => {
                  const sc   = SECTION_CONFIG[form.section];
                  const Icon = sc?.icon;
                  return (
                    <div className="flex items-center gap-2 px-3.5 py-2.5 bg-gray-50 border border-gray-100 rounded-lg">
                      {Icon && <Icon size={13} className={sc.textColor} />}
                      <span className="text-xs text-gray-500">Placed in <strong className="text-gray-700 font-semibold">{sc?.label}</strong> section</span>
                    </div>
                  );
                })()}

                <div className="flex gap-2.5 pt-1">
                  <button type="button" onClick={closeModal}
                    className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors">
                    Cancel
                  </button>
                  <button type="submit" disabled={saving}
                    className="flex-1 inline-flex items-center justify-center gap-2 bg-gray-900 hover:bg-gray-800 disabled:opacity-50 text-white py-2.5 rounded-lg text-sm font-semibold transition-all active:scale-95">
                    {saving
                      ? <><Loader2 size={13} className="animate-spin" /> Saving...</>
                      : editId
                      ? <><Save size={13} /> Update</>
                      : <><Plus size={13} /> Add Table</>}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ── STATUS MODAL ── */}
        {statusModal && (
          <div className="fixed inset-0 bg-black/25 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 w-full max-w-xs">
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                <div>
                  <h2 className="text-sm font-bold text-gray-900">Change Status</h2>
                  <p className="text-xs text-gray-400 mt-0.5">Table {statusModal.number}</p>
                </div>
                <button onClick={() => setStatusModal(null)} className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition-colors">
                  <X size={13} />
                </button>
              </div>
              <div className="p-4 grid grid-cols-2 gap-2">
                {STATUSES.map(s => {
                  const cfg    = STATUS_CONFIG[s];
                  const Icon   = cfg.icon;
                  const active = statusModal.current === s;
                  return (
                    <button key={s} onClick={() => handleStatusChange(statusModal.id, s)}
                      className={`flex items-center gap-2.5 px-3.5 py-3 rounded-xl border text-left transition-all active:scale-[0.97] ${
                        active
                          ? 'border-gray-900 bg-gray-900 shadow-sm'
                          : 'border-gray-100 bg-gray-50 hover:bg-white hover:border-gray-200 hover:shadow-sm'
                      }`}>
                      <Icon size={14} className={active ? 'text-white' : cfg.iconColor} />
                      <div className="min-w-0">
                        <p className={`text-xs font-bold ${active ? 'text-white' : 'text-gray-700'}`}>{cfg.label}</p>
                        {active && <p className="text-xs text-gray-400 mt-0.5">Current</p>}
                      </div>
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