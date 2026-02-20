// PATH: pages/accounts/index.js

import { useState, useEffect } from 'react';
import Head from 'next/head';
import Layout from '../../components/layout/Layout';
import {
  Wallet, Plus, Search, Pencil, Trash2, Loader2,
  AlertTriangle, Save, X, CheckCircle2, XCircle,
  Clock, Download, CalendarDays, ArrowRight,
  Banknote, CreditCard, Building2, Smartphone,
  TrendingUp, TrendingDown, Target, BarChart2,
  Tag, FileText, Hash, User, Receipt, ChevronDown,
  FolderOpen, FolderPlus, Layers, BadgePercent
} from 'lucide-react';

const PAYMENT_METHODS = [
  { key: 'cash',          label: 'Cash',          icon: Banknote,   color: 'text-emerald-500', bg: 'bg-emerald-50' },
  { key: 'card',          label: 'Card',          icon: CreditCard, color: 'text-blue-500',    bg: 'bg-blue-50' },
  { key: 'bank_transfer', label: 'Bank Transfer', icon: Building2,  color: 'text-violet-500',  bg: 'bg-violet-50' },
  { key: 'mobile',        label: 'Mobile Pay',    icon: Smartphone, color: 'text-orange-500',  bg: 'bg-orange-50' },
];

const STATUS_CONFIG = {
  paid:      { badge: 'bg-emerald-50 text-emerald-700 border border-emerald-200', dot: 'bg-emerald-500', icon: CheckCircle2, label: 'Paid' },
  pending:   { badge: 'bg-amber-50 text-amber-700 border border-amber-200',       dot: 'bg-amber-400',   icon: Clock,        label: 'Pending' },
  cancelled: { badge: 'bg-red-50 text-red-600 border border-red-200',             dot: 'bg-red-500',     icon: XCircle,      label: 'Cancelled' },
};

const CATEGORY_ICONS_LIST = ['💰','🏠','👥','⚡','📦','🔧','📢','🚗','💸','🍽️','📱','🎯','🧾','🛒'];
const CATEGORY_COLORS = [
  'bg-blue-100 text-blue-700',   'bg-purple-100 text-purple-700',
  'bg-yellow-100 text-yellow-700','bg-orange-100 text-orange-700',
  'bg-red-100 text-red-700',     'bg-pink-100 text-pink-700',
  'bg-teal-100 text-teal-700',   'bg-gray-100 text-gray-700',
  'bg-green-100 text-green-700', 'bg-indigo-100 text-indigo-700',
];

const EMPTY_FORM = {
  category_id: '', title: '', amount: '', payment_method: 'cash',
  paid_to: '', reference_no: '', expense_date: new Date().toISOString().split('T')[0],
  notes: '', status: 'paid',
};

function getRange(preset) {
  const today = new Date();
  const fmt   = d => d.toISOString().split('T')[0];
  if (preset === 'today')      return { from: fmt(today), to: fmt(today) };
  if (preset === 'yesterday')  { const d = new Date(today); d.setDate(d.getDate()-1); return { from: fmt(d), to: fmt(d) }; }
  if (preset === 'week')       { const d = new Date(today); d.setDate(d.getDate()-6); return { from: fmt(d), to: fmt(today) }; }
  if (preset === 'month')      { return { from: fmt(new Date(today.getFullYear(), today.getMonth(), 1)), to: fmt(today) }; }
  if (preset === 'last_month') { const s = new Date(today.getFullYear(), today.getMonth()-1, 1); const e = new Date(today.getFullYear(), today.getMonth(), 0); return { from: fmt(s), to: fmt(e) }; }
  return { from: fmt(new Date(today.getFullYear(), today.getMonth(), 1)), to: fmt(today) };
}

function MiniBar({ value, max, color = 'bg-orange-400' }) {
  const pct = max > 0 ? Math.max((value / max) * 100, 2) : 0;
  return (
    <div className="flex-1 bg-gray-100 rounded-full h-2">
      <div className={`${color} h-2 rounded-full transition-all`} style={{ width: `${pct}%` }} />
    </div>
  );
}

const iClass = "w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 bg-white transition-all placeholder:text-gray-300 hover:border-gray-300";
const sClass = "w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 bg-white transition-all hover:border-gray-300 cursor-pointer appearance-none";

const FormLabel = ({ icon: Icon, children }) => (
  <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
    {Icon && <Icon size={11} className="text-gray-400" />} {children}
  </label>
);

export default function AccountsPage() {
  const today      = new Date().toISOString().split('T')[0];
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];

  const [activeTab, setActiveTab]       = useState('overview');
  const [dateFrom, setDateFrom]         = useState(monthStart);
  const [dateTo, setDateTo]             = useState(today);
  const [activePreset, setActivePreset] = useState('month');

  const [summary, setSummary]           = useState(null);
  const [expenses, setExpenses]         = useState([]);
  const [categories, setCategories]     = useState([]);
  const [summaryLoading, setSummaryLoading]   = useState(true);
  const [expensesLoading, setExpensesLoading] = useState(false);

  const [filterCat, setFilterCat]       = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterMethod, setFilterMethod] = useState('');
  const [search, setSearch]             = useState('');

  const [showModal, setShowModal]     = useState(false);
  const [form, setForm]               = useState(EMPTY_FORM);
  const [editId, setEditId]           = useState(null);
  const [formError, setFormError]     = useState('');
  const [saving, setSaving]           = useState(false);

  const [showCatModal, setShowCatModal] = useState(false);
  const [catForm, setCatForm]           = useState({ name: '', icon: '💰', color: 'bg-gray-100 text-gray-700' });
  const [catSaving, setCatSaving]       = useState(false);

  const fetchSummary = async (from, to) => {
    setSummaryLoading(true);
    const res  = await fetch(`/api/accounts/summary?from=${from}&to=${to}`);
    const data = await res.json();
    setSummary(data); setSummaryLoading(false);
  };

  const fetchExpenses = async () => {
    setExpensesLoading(true);
    let url = `/api/accounts/expenses?from=${dateFrom}&to=${dateTo}`;
    if (filterCat)    url += `&category_id=${filterCat}`;
    if (filterStatus) url += `&status=${filterStatus}`;
    if (filterMethod) url += `&payment_method=${filterMethod}`;
    const res  = await fetch(url);
    const data = await res.json();
    setExpenses(Array.isArray(data) ? data : []);
    setExpensesLoading(false);
  };

  const fetchCategories = async () => {
    const res  = await fetch('/api/accounts/categories');
    const data = await res.json();
    setCategories(Array.isArray(data) ? data : []);
  };

  useEffect(() => { fetchSummary(dateFrom, dateTo); fetchCategories(); }, []);
  useEffect(() => { if (activeTab === 'expenses') fetchExpenses(); }, [activeTab, dateFrom, dateTo, filterCat, filterStatus, filterMethod]);

  const applyPreset = (preset) => {
    setActivePreset(preset);
    const { from, to } = getRange(preset);
    setDateFrom(from); setDateTo(to);
    fetchSummary(from, to);
  };

  const openAdd  = () => { setForm({ ...EMPTY_FORM, expense_date: today }); setEditId(null); setFormError(''); setShowModal(true); };
  const openEdit = (exp) => {
    setForm({
      category_id: exp.category_id || '', title: exp.title, amount: exp.amount,
      payment_method: exp.payment_method, paid_to: exp.paid_to || '',
      reference_no: exp.reference_no || '',
      expense_date: exp.expense_date ? exp.expense_date.slice(0, 10) : today,
      notes: exp.notes || '', status: exp.status,
    });
    setEditId(exp.id); setFormError(''); setShowModal(true);
  };
  const closeModal = () => { setShowModal(false); setForm(EMPTY_FORM); setEditId(null); setFormError(''); };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setFormError('');
    const url    = editId ? `/api/accounts/expenses/${editId}` : '/api/accounts/expenses';
    const method = editId ? 'PUT' : 'POST';
    const res    = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    const data   = await res.json();
    setSaving(false);
    if (res.ok) { closeModal(); fetchExpenses(); fetchSummary(dateFrom, dateTo); }
    else setFormError(data.message || 'Something went wrong');
  };

  const handleDelete = async (id, title) => {
    if (!confirm(`Delete expense "${title}"?`)) return;
    await fetch(`/api/accounts/expenses/${id}`, { method: 'DELETE' });
    fetchExpenses(); fetchSummary(dateFrom, dateTo);
  };

  const handleAddCategory = async (e) => {
    e.preventDefault(); setCatSaving(true);
    await fetch('/api/accounts/categories', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(catForm) });
    setCatSaving(false); setShowCatModal(false);
    setCatForm({ name: '', icon: '💰', color: 'bg-gray-100 text-gray-700' });
    fetchCategories();
  };

  const handleDeleteCat = async (id, name) => {
    if (!confirm(`Remove category "${name}"?`)) return;
    await fetch(`/api/accounts/categories?id=${id}`, { method: 'DELETE' });
    fetchCategories();
  };

  const exportCSV = () => {
    if (!filteredExpenses.length) return;
    const headers = ['Date', 'Title', 'Category', 'Amount', 'Payment', 'Paid To', 'Ref No', 'Status', 'Notes'];
    const rows = filteredExpenses.map(e => [
      e.expense_date?.slice(0,10), e.title, e.category_name || 'Uncategorized',
      e.amount, e.payment_method, e.paid_to || '', e.reference_no || '', e.status, e.notes || '',
    ]);
    const csv  = [headers, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a'); a.href = url; a.download = `expenses_${dateFrom}_${dateTo}.csv`; a.click();
  };

  const filteredExpenses = expenses.filter(e =>
    e.title.toLowerCase().includes(search.toLowerCase()) ||
    (e.paid_to || '').toLowerCase().includes(search.toLowerCase()) ||
    (e.category_name || '').toLowerCase().includes(search.toLowerCase())
  );

  const s = summary || {};
  const netProfit = s.netProfit || 0;

  const TABS = [
    { key: 'overview',   label: 'Overview',    icon: BarChart2 },
    { key: 'expenses',   label: 'Expense Log', icon: Receipt },
    { key: 'categories', label: 'Categories',  icon: FolderOpen },
  ];

  const PRESETS = [
    { key: 'today', label: 'Today' }, { key: 'yesterday', label: 'Yesterday' },
    { key: 'week', label: 'Last 7 Days' }, { key: 'month', label: 'This Month' },
    { key: 'last_month', label: 'Last Month' },
  ];

  return (
    <>
      <Head><title>Accounts & Expenses — RestoPOS</title></Head>
      <Layout>
        <div className="space-y-5">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-sm shadow-orange-200">
                  <Wallet size={18} className="text-white" />
                </div>
                Accounts & Expenses
              </h1>
              <p className="text-sm text-gray-400 mt-1 ml-11 flex items-center gap-1.5">
                <CalendarDays size={12} /> {dateFrom} <ArrowRight size={11} /> {dateTo}
              </p>
            </div>
            <button onClick={openAdd}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm shadow-orange-200 hover:shadow-md active:scale-95 w-fit">
              <Plus size={16} /> Add Expense
            </button>
          </div>

          {/* Date Filters */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-wrap items-center gap-3">
            <div className="flex gap-1.5 bg-gray-100 p-1 rounded-xl">
              {PRESETS.map(p => (
                <button key={p.key} onClick={() => applyPreset(p.key)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                    activePreset === p.key ? 'bg-white shadow-sm text-gray-800' : 'text-gray-400 hover:text-gray-600'
                  }`}>
                  {p.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 ml-auto flex-wrap">
              <div className="relative">
                <CalendarDays size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" />
                <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
                  className="border border-gray-200 rounded-xl pl-9 pr-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white transition-all hover:border-gray-300 cursor-pointer" />
              </div>
              <ArrowRight size={14} className="text-gray-300 flex-shrink-0" />
              <div className="relative">
                <CalendarDays size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" />
                <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
                  className="border border-gray-200 rounded-xl pl-9 pr-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white transition-all hover:border-gray-300 cursor-pointer" />
              </div>
              <button onClick={() => { setActivePreset('custom'); fetchSummary(dateFrom, dateTo); }}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm shadow-orange-200 active:scale-95">
                Apply
              </button>
            </div>
          </div>

          {/* Primary KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Total Revenue',  value: `PKR ${parseFloat(s.totalRevenue || 0).toLocaleString()}`,  icon: Banknote,    grad: 'from-emerald-500 to-teal-500',  light: 'bg-emerald-50 border-emerald-100' },
              { label: 'Total Expenses', value: `PKR ${parseFloat(s.totalExpenses || 0).toLocaleString()}`, icon: Receipt,     grad: 'from-red-500 to-rose-500',       light: 'bg-red-50 border-red-100' },
              { label: 'Net Profit',     value: `PKR ${parseFloat(netProfit || 0).toLocaleString()}`,       icon: netProfit >= 0 ? TrendingUp : TrendingDown, grad: netProfit >= 0 ? 'from-blue-500 to-cyan-500' : 'from-red-500 to-rose-500', light: netProfit >= 0 ? 'bg-blue-50 border-blue-100' : 'bg-red-50 border-red-100' },
              { label: 'Profit Margin',  value: `${s.profitMargin || 0}%`,                                  icon: BadgePercent, grad: 'from-violet-500 to-purple-500', light: 'bg-violet-50 border-violet-100' },
            ].map(stat => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className={`rounded-2xl p-4 border ${stat.light} flex items-center gap-3.5`}>
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${stat.grad} flex items-center justify-center flex-shrink-0 shadow-sm`}>
                    <Icon size={18} className="text-white" />
                  </div>
                  <div className="min-w-0">
                    <p className={`text-lg font-bold truncate text-gray-800 leading-none ${summaryLoading ? 'animate-pulse opacity-40' : ''}`}>
                      {summaryLoading ? '...' : stat.value}
                    </p>
                    <p className="text-xs text-gray-400 mt-1 font-medium">{stat.label}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Secondary KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Pending Expenses', value: `PKR ${parseFloat(s.pendingExpenses || 0).toLocaleString()}`, icon: Clock,      grad: 'from-amber-500 to-yellow-500' },
              { label: 'Total Entries',    value: `${s.expenseCount || 0} entries`,                              icon: Layers,     grad: 'from-gray-500 to-slate-500' },
              { label: 'Avg Daily Expense',value: `PKR ${s.dailyExpenses?.length > 0 ? (parseFloat(s.totalExpenses||0)/s.dailyExpenses.length).toFixed(0) : 0}`, icon: BarChart2, grad: 'from-blue-500 to-cyan-500' },
              { label: 'Top Category',     value: s.byCategory?.[0]?.name || '—',                               icon: Target,     grad: 'from-orange-500 to-amber-500' },
            ].map(s2 => {
              const Icon = s2.icon;
              return (
                <div key={s2.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${s2.grad} flex items-center justify-center flex-shrink-0 shadow-sm`}>
                    <Icon size={15} className="text-white" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-gray-800 truncate">{summaryLoading ? '...' : s2.value}</p>
                    <p className="text-xs text-gray-400 font-medium">{s2.label}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Tabs */}
          <div className="flex gap-1 bg-gray-100 p-1 rounded-2xl w-fit">
            {TABS.map(tab => {
              const TabIcon = tab.icon;
              return (
                <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    activeTab === tab.key ? 'bg-white shadow-sm text-gray-800' : 'text-gray-400 hover:text-gray-600'
                  }`}>
                  <TabIcon size={14} /> {tab.label}
                </button>
              );
            })}
          </div>

          {/* ── OVERVIEW TAB ── */}
          {activeTab === 'overview' && (
            <div className="space-y-5">
              {!summaryLoading && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                  <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <div className="w-7 h-7 bg-orange-50 rounded-lg flex items-center justify-center"><BarChart2 size={14} className="text-orange-500" /></div>
                    Revenue vs Expenses
                  </h3>
                  <div className="space-y-3">
                    {[
                      { label: 'Revenue',  value: s.totalRevenue || 0,          color: 'bg-emerald-500', max: Math.max(s.totalRevenue||0, s.totalExpenses||0) },
                      { label: 'Expenses', value: s.totalExpenses || 0,         color: 'bg-red-400',     max: Math.max(s.totalRevenue||0, s.totalExpenses||0) },
                      { label: 'Profit',   value: Math.max(netProfit || 0, 0),  color: 'bg-blue-500',    max: Math.max(s.totalRevenue||0, s.totalExpenses||0) },
                    ].map(b => (
                      <div key={b.label} className="flex items-center gap-3">
                        <span className="text-xs text-gray-400 font-semibold w-16 text-right flex-shrink-0">{b.label}</span>
                        <div className="flex-1 bg-gray-100 rounded-full h-7 overflow-hidden">
                          <div className={`${b.color} h-full rounded-full flex items-center justify-end pr-3 transition-all`}
                            style={{ width: `${b.max > 0 ? Math.max((b.value / b.max) * 100, 3) : 0}%` }}>
                            <span className="text-xs text-white font-bold whitespace-nowrap">PKR {parseFloat(b.value).toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* By Category */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                  <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <div className="w-7 h-7 bg-orange-50 rounded-lg flex items-center justify-center"><FolderOpen size={14} className="text-orange-500" /></div>
                    Expenses by Category
                  </h3>
                  {summaryLoading ? (
                    <div className="space-y-2">{[1,2,3].map(i => <div key={i} className="h-8 bg-gray-100 rounded-xl animate-pulse" />)}</div>
                  ) : !s.byCategory?.length ? (
                    <div className="text-center py-10 text-gray-300 text-sm">No expense data</div>
                  ) : (
                    <div className="space-y-3">
                      {s.byCategory.map(cat => {
                        const maxVal = s.byCategory[0]?.total || 1;
                        return (
                          <div key={cat.name} className="flex items-center gap-3">
                            <span className="text-lg flex-shrink-0">{cat.icon}</span>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-1.5">
                                <span className="text-xs font-semibold text-gray-700 truncate">{cat.name}</span>
                                <span className="text-xs text-gray-400 flex-shrink-0 ml-2 font-medium">PKR {parseFloat(cat.total).toLocaleString()}</span>
                              </div>
                              <MiniBar value={cat.total} max={maxVal} color="bg-gradient-to-r from-orange-400 to-amber-400" />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* By Payment Method */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                  <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <div className="w-7 h-7 bg-blue-50 rounded-lg flex items-center justify-center"><Wallet size={14} className="text-blue-500" /></div>
                    By Payment Method
                  </h3>
                  {summaryLoading ? (
                    <div className="space-y-2">{[1,2,3].map(i => <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />)}</div>
                  ) : !s.byPaymentMethod?.length ? (
                    <div className="text-center py-10 text-gray-300 text-sm">No data</div>
                  ) : (
                    <div className="space-y-3">
                      {s.byPaymentMethod.map(pm => {
                        const pmCfg = PAYMENT_METHODS.find(m => m.key === pm.payment_method);
                        const PmIcon = pmCfg?.icon;
                        return (
                          <div key={pm.payment_method} className="flex items-center justify-between bg-gray-50 hover:bg-orange-50/20 rounded-xl px-4 py-3 transition-colors">
                            <div className="flex items-center gap-3">
                              <div className={`w-8 h-8 ${pmCfg?.bg || 'bg-gray-100'} rounded-lg flex items-center justify-center`}>
                                {PmIcon && <PmIcon size={14} className={pmCfg?.color || 'text-gray-500'} />}
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-gray-800">{pmCfg?.label || pm.payment_method}</p>
                                <p className="text-xs text-gray-400">{pm.count} transactions</p>
                              </div>
                            </div>
                            <p className="text-sm font-bold text-gray-800">PKR {parseFloat(pm.total).toLocaleString()}</p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ── EXPENSE LOG TAB ── */}
          {activeTab === 'expenses' && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-wrap gap-3 items-center">
                <div className="relative">
                  <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-300" />
                  <input type="text" placeholder="Search expenses..." value={search} onChange={e => setSearch(e.target.value)}
                    className="w-56 border border-gray-200 rounded-xl pl-9 pr-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 transition-all placeholder:text-gray-300 hover:border-gray-300" />
                  {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500"><X size={13} /></button>}
                </div>

                {[
                  { val: filterCat,    set: setFilterCat,    opts: [['', 'All Categories'], ...categories.map(c => [c.id, `${c.icon} ${c.name}`])] },
                  { val: filterStatus, set: setFilterStatus, opts: [['','All Statuses'],['paid','Paid'],['pending','Pending'],['cancelled','Cancelled']] },
                  { val: filterMethod, set: setFilterMethod, opts: [['','All Methods'], ...PAYMENT_METHODS.map(m => [m.key, m.label])] },
                ].map((f, idx) => (
                  <div key={idx} className="relative">
                    <select value={f.val} onChange={e => f.set(e.target.value)}
                      className="border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white transition-all hover:border-gray-300 cursor-pointer appearance-none pr-8">
                      {f.opts.map(([val, label]) => <option key={val} value={val}>{label}</option>)}
                    </select>
                    <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" />
                  </div>
                ))}

                <button onClick={exportCSV} disabled={!filteredExpenses.length}
                  className="ml-auto inline-flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:opacity-50 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm shadow-emerald-200 active:scale-95">
                  <Download size={14} /> Export CSV
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                {expensesLoading ? (
                  <div className="text-center py-20">
                    <Loader2 size={24} className="text-orange-400 animate-spin mx-auto mb-3" />
                    <p className="text-sm text-gray-400">Loading expenses...</p>
                  </div>
                ) : filteredExpenses.length === 0 ? (
                  <div className="text-center py-20">
                    <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                      <Receipt size={22} className="text-gray-200" />
                    </div>
                    <p className="text-sm font-semibold text-gray-400">No expenses found</p>
                    <button onClick={openAdd} className="inline-flex items-center gap-1.5 text-orange-500 text-sm font-semibold hover:text-orange-600 mt-3">
                      <Plus size={14} /> Add first expense
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="bg-gray-50/80 border-b border-gray-100">
                            {['Date', 'Title', 'Category', 'Amount', 'Payment', 'Paid To', 'Status', 'Actions'].map(h => (
                              <th key={h} className="text-left px-4 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                          {filteredExpenses.map(exp => {
                            const sc   = STATUS_CONFIG[exp.status];
                            const SIcon = sc?.icon;
                            const pm   = PAYMENT_METHODS.find(m => m.key === exp.payment_method);
                            const PmIcon = pm?.icon;
                            return (
                              <tr key={exp.id} className="hover:bg-orange-50/20 transition-colors group">
                                <td className="px-4 py-3.5 text-xs font-mono text-gray-400 whitespace-nowrap">
                                  {new Date(exp.expense_date).toLocaleDateString('en-PK', { day:'2-digit', month:'short', year:'numeric' })}
                                </td>
                                <td className="px-4 py-3.5">
                                  <p className="text-sm font-semibold text-gray-800 group-hover:text-orange-600 transition-colors">{exp.title}</p>
                                  {exp.reference_no && <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1"><Hash size={9} />Ref: {exp.reference_no}</p>}
                                  {exp.notes && <p className="text-xs text-gray-300 truncate max-w-40 mt-0.5">{exp.notes}</p>}
                                </td>
                                <td className="px-4 py-3.5">
                                  {exp.category_name ? (
                                    <span className={`text-xs px-2.5 py-1 rounded-full font-semibold whitespace-nowrap ${exp.category_color || 'bg-gray-100 text-gray-600'}`}>
                                      {exp.category_icon} {exp.category_name}
                                    </span>
                                  ) : <span className="text-gray-300 text-xs">—</span>}
                                </td>
                                <td className="px-4 py-3.5 whitespace-nowrap">
                                  <span className="text-sm font-bold text-red-600">PKR {parseFloat(exp.amount).toLocaleString()}</span>
                                </td>
                                <td className="px-4 py-3.5">
                                  <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${pm?.color || 'text-gray-500'} ${pm?.bg || 'bg-gray-50'} px-2.5 py-1.5 rounded-lg whitespace-nowrap`}>
                                    {PmIcon && <PmIcon size={11} />} {pm?.label || exp.payment_method}
                                  </span>
                                </td>
                                <td className="px-4 py-3.5 text-sm text-gray-500 whitespace-nowrap font-medium">{exp.paid_to || <span className="text-gray-200">—</span>}</td>
                                <td className="px-4 py-3.5">
                                  <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-semibold ${sc?.badge}`}>
                                    <div className={`w-1.5 h-1.5 rounded-full ${sc?.dot}`} /> {sc?.label}
                                  </span>
                                </td>
                                <td className="px-4 py-3.5">
                                  <div className="flex items-center gap-1.5">
                                    <button onClick={() => openEdit(exp)}
                                      className="inline-flex items-center gap-1 text-xs bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200 px-2.5 py-1.5 rounded-lg font-semibold transition-all active:scale-95">
                                      <Pencil size={10} />
                                    </button>
                                    <button onClick={() => handleDelete(exp.id, exp.title)}
                                      className="inline-flex items-center gap-1 text-xs bg-red-50 hover:bg-red-100 text-red-500 border border-red-200 px-2.5 py-1.5 rounded-lg font-semibold transition-all active:scale-95">
                                      <Trash2 size={10} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    <div className="px-4 py-3 bg-gray-50/80 border-t border-gray-100 flex items-center justify-between">
                      <p className="text-xs text-gray-400 font-medium">{filteredExpenses.length} expenses shown</p>
                      <p className="text-sm font-bold text-red-600">
                        Paid Total: PKR {filteredExpenses.filter(e => e.status === 'paid').reduce((s, e) => s + parseFloat(e.amount || 0), 0).toLocaleString()}
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* ── CATEGORIES TAB ── */}
          {activeTab === 'categories' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button onClick={() => setShowCatModal(true)}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm shadow-orange-200 active:scale-95">
                  <FolderPlus size={15} /> Add Category
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.length === 0 ? (
                  <div className="col-span-3 bg-white rounded-2xl border border-gray-100 p-14 text-center">
                    <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                      <FolderOpen size={22} className="text-gray-200" />
                    </div>
                    <p className="text-sm font-medium text-gray-400">No categories yet</p>
                  </div>
                ) : categories.map(cat => (
                  <div key={cat.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center justify-between gap-4 hover:shadow-md hover:-translate-y-0.5 transition-all group">
                    <div className="flex items-center gap-3">
                      <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-xl ${cat.color}`}>{cat.icon}</div>
                      <div>
                        <p className="font-bold text-gray-800 group-hover:text-orange-600 transition-colors">{cat.name}</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {cat.expense_count} expenses · PKR {parseFloat(cat.total_spent).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <button onClick={() => handleDeleteCat(cat.id, cat.name)}
                      className="w-7 h-7 rounded-lg bg-red-50 hover:bg-red-100 text-red-400 hover:text-red-600 flex items-center justify-center transition-all flex-shrink-0 active:scale-95">
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── Add/Edit Expense Modal ── */}
        {showModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto">
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl z-10">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-sm">
                    {editId ? <Pencil size={14} className="text-white" /> : <Plus size={16} className="text-white" />}
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-gray-800">{editId ? 'Edit Expense' : 'Add Expense'}</h2>
                    <p className="text-xs text-gray-400">{editId ? 'Update expense details' : 'Record a new expense entry'}</p>
                  </div>
                </div>
                <button onClick={closeModal} className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-all">
                  <X size={15} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
                {formError && (
                  <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                    <AlertTriangle size={15} className="flex-shrink-0" /> {formError}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <FormLabel icon={FileText}>Title / Description *</FormLabel>
                    <input type="text" value={form.title} onChange={e => setForm({...form, title: e.target.value})}
                      className={iClass} placeholder="e.g. Monthly Rent, Electricity Bill" required />
                  </div>

                  <div>
                    <FormLabel icon={Banknote}>Amount (PKR) *</FormLabel>
                    <input type="number" min="0" step="1" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})}
                      className={iClass} placeholder="0" required />
                  </div>

                  <div>
                    <FormLabel icon={CalendarDays}>Date *</FormLabel>
                    <input type="date" value={form.expense_date} onChange={e => setForm({...form, expense_date: e.target.value})}
                      className={iClass} required />
                  </div>

                  <div>
                    <FormLabel icon={FolderOpen}>Category</FormLabel>
                    <div className="relative">
                      <select value={form.category_id} onChange={e => setForm({...form, category_id: e.target.value})} className={sClass + ' pr-8'}>
                        <option value="">-- Select Category --</option>
                        {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
                      </select>
                      <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <FormLabel icon={Wallet}>Payment Method</FormLabel>
                    <div className="relative">
                      <select value={form.payment_method} onChange={e => setForm({...form, payment_method: e.target.value})} className={sClass + ' pr-8'}>
                        {PAYMENT_METHODS.map(m => <option key={m.key} value={m.key}>{m.label}</option>)}
                      </select>
                      <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <FormLabel icon={User}>Paid To</FormLabel>
                    <input type="text" value={form.paid_to} onChange={e => setForm({...form, paid_to: e.target.value})}
                      className={iClass} placeholder="Vendor / Person name" />
                  </div>

                  <div>
                    <FormLabel icon={Hash}>Reference No.</FormLabel>
                    <input type="text" value={form.reference_no} onChange={e => setForm({...form, reference_no: e.target.value})}
                      className={iClass} placeholder="Invoice / Receipt no." />
                  </div>

                  <div>
                    <FormLabel icon={CheckCircle2}>Status</FormLabel>
                    <div className="relative">
                      <select value={form.status} onChange={e => setForm({...form, status: e.target.value})} className={sClass + ' pr-8'}>
                        <option value="paid">Paid</option>
                        <option value="pending">Pending</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" />
                    </div>
                  </div>

                  <div className="col-span-2">
                    <FormLabel icon={FileText}>Notes</FormLabel>
                    <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} rows={2}
                      className={iClass + ' resize-none'} placeholder="Additional details..." />
                  </div>
                </div>

                <div className="flex gap-3 pt-1">
                  <button type="button" onClick={closeModal}
                    className="flex-1 inline-flex items-center justify-center gap-2 border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-all">
                    <X size={14} /> Cancel
                  </button>
                  <button type="submit" disabled={saving}
                    className="flex-1 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:opacity-60 text-white py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm shadow-orange-200 active:scale-95">
                    {saving ? <><Loader2 size={14} className="animate-spin" /> Saving...</> : editId ? <><Save size={14} /> Update</> : <><Plus size={14} /> Add Expense</>}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ── Add Category Modal ── */}
        {showCatModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-sm">
                    <FolderPlus size={15} className="text-white" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-gray-800">Add Category</h2>
                    <p className="text-xs text-gray-400">Create a new expense category</p>
                  </div>
                </div>
                <button onClick={() => setShowCatModal(false)} className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-all">
                  <X size={15} />
                </button>
              </div>
              <form onSubmit={handleAddCategory} className="px-6 py-5 space-y-4">
                <div>
                  <FormLabel icon={Tag}>Category Name *</FormLabel>
                  <input type="text" value={catForm.name} onChange={e => setCatForm({...catForm, name: e.target.value})}
                    className={iClass} placeholder="e.g. Marketing, Supplies" required />
                </div>

                <div>
                  <FormLabel>Icon</FormLabel>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORY_ICONS_LIST.map(ic => (
                      <button key={ic} type="button" onClick={() => setCatForm({...catForm, icon: ic})}
                        className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center transition-all active:scale-95 ${
                          catForm.icon === ic ? 'bg-orange-100 ring-2 ring-orange-400 shadow-sm' : 'bg-gray-100 hover:bg-gray-200'
                        }`}>
                        {ic}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <FormLabel>Color</FormLabel>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORY_COLORS.map(color => (
                      <button key={color} type="button" onClick={() => setCatForm({...catForm, color})}
                        className={`px-3 py-1 rounded-full text-xs font-bold ${color} transition-all active:scale-95 ${
                          catForm.color === color ? 'ring-2 ring-offset-1 ring-gray-400 shadow-sm' : ''
                        }`}>
                        {catForm.icon}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Live Preview */}
                <div className="bg-gray-50 rounded-2xl p-4 flex items-center gap-3 border border-gray-100">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${catForm.color}`}>{catForm.icon}</div>
                  <div>
                    <p className="text-sm font-bold text-gray-800">{catForm.name || 'Category Name'}</p>
                    <span className={`inline-block text-xs px-2.5 py-0.5 rounded-full font-semibold mt-0.5 ${catForm.color}`}>{catForm.icon} Preview</span>
                  </div>
                </div>

                <div className="flex gap-3 pt-1">
                  <button type="button" onClick={() => setShowCatModal(false)}
                    className="flex-1 inline-flex items-center justify-center gap-2 border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-all">
                    <X size={14} /> Cancel
                  </button>
                  <button type="submit" disabled={catSaving}
                    className="flex-1 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:opacity-60 text-white py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm shadow-orange-200 active:scale-95">
                    {catSaving ? <><Loader2 size={14} className="animate-spin" /> Saving...</> : <><FolderPlus size={14} /> Add Category</>}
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