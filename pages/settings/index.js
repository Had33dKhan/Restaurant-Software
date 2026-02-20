// PATH: pages/settings/index.js

import { useState, useEffect } from 'react';
import Head from 'next/head';
import Layout from '../../components/layout/Layout';
import {
  Utensils, CreditCard, Receipt, User, Info,
  Save, Check, Loader2, Phone, Mail, MapPin, Clock,
  DollarSign, Percent, Tag, ToggleLeft, ToggleRight,
  FileText, Eye, Lock, Shield, ChevronRight,
  AlertTriangle, CheckCircle2, XCircle, RefreshCw,
  Building2, Sparkles, Globe, BadgePercent, Server,
  KeyRound, RotateCcw
} from 'lucide-react';

const CURRENCIES = ['PKR', 'USD', 'EUR', 'GBP', 'AED', 'SAR', 'INR', 'BDT'];
const TIMEZONES  = ['Asia/Karachi', 'Asia/Dubai', 'Asia/Kolkata', 'Asia/Dhaka', 'Europe/London', 'America/New_York', 'America/Los_Angeles', 'Asia/Singapore'];

const TAB_CONFIG = [
  { key: 'restaurant', label: 'Restaurant',  icon: Utensils },
  { key: 'billing',    label: 'Billing',     icon: CreditCard },
  { key: 'receipt',    label: 'Receipt',     icon: Receipt },
  { key: 'account',   label: 'My Account',  icon: User },
  { key: 'system',    label: 'System Info', icon: Info },
];

function SaveButton({ saving, saved, onClick }) {
  return (
    <button
      onClick={onClick}
      disabled={saving}
      className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 shadow-sm ${
        saved
          ? 'bg-emerald-500 text-white shadow-emerald-200'
          : saving
          ? 'bg-orange-300 text-white cursor-not-allowed'
          : 'bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white hover:shadow-md hover:shadow-orange-200 active:scale-95'
      }`}
    >
      {saving ? (
        <><Loader2 size={15} className="animate-spin" /> Saving...</>
      ) : saved ? (
        <><Check size={15} /> Saved!</>
      ) : (
        <><Save size={15} /> Save Changes</>
      )}
    </button>
  );
}

function SettingRow({ label, hint, icon: Icon, children }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start gap-3 py-4 border-b border-gray-50 last:border-0 group">
      <div className="sm:w-60 flex-shrink-0 flex items-start gap-2.5 pt-0.5">
        {Icon && (
          <div className="w-7 h-7 rounded-lg bg-orange-50 flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:bg-orange-100 transition-colors">
            <Icon size={14} className="text-orange-500" />
          </div>
        )}
        <div>
          <p className="text-sm font-semibold text-gray-700">{label}</p>
          {hint && <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">{hint}</p>}
        </div>
      </div>
      <div className="flex-1 sm:pl-1">{children}</div>
    </div>
  );
}

function Toggle({ value, onChange, label }) {
  const isOn = value !== 'false' && value !== false;
  return (
    <div className="flex items-center gap-3">
      <button
        onClick={onChange}
        className={`relative w-12 h-6 rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-orange-300 focus:ring-offset-2 ${
          isOn ? 'bg-gradient-to-r from-orange-500 to-amber-400 shadow-sm shadow-orange-200' : 'bg-gray-200'
        }`}
      >
        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-md transition-all duration-300 ${
          isOn ? 'translate-x-7' : 'translate-x-1'
        }`} />
      </button>
      {label && (
        <span className={`text-sm font-medium transition-colors ${isOn ? 'text-orange-600' : 'text-gray-400'}`}>
          {isOn ? 'Enabled' : 'Disabled'}
        </span>
      )}
    </div>
  );
}

function SectionHeader({ title, subtitle, children }) {
  return (
    <div className="flex items-center justify-between mb-6 pb-5 border-b border-gray-100">
      <div>
        <h2 className="text-lg font-bold text-gray-800">{title}</h2>
        <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('restaurant');
  const [settings, setSettings]   = useState({});
  const [loading, setLoading]     = useState(true);
  const [saving, setSaving]       = useState(false);
  const [saved, setSaved]         = useState(false);

  const [pwForm, setPwForm]       = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [pwError, setPwError]     = useState('');
  const [pwSuccess, setPwSuccess] = useState('');
  const [pwSaving, setPwSaving]   = useState(false);
  const [showPw, setShowPw]       = useState({ current: false, new: false, confirm: false });

  const fetchSettings = async () => {
    setLoading(true);
    const res  = await fetch('/api/settings');
    const data = await res.json();
    setSettings(data);
    setLoading(false);
  };

  useEffect(() => { fetchSettings(); }, []);

  const set = (key, value) => setSettings(prev => ({ ...prev, [key]: value }));

  const handleSave = async (keys) => {
    setSaving(true); setSaved(false);
    const payload = keys.reduce((acc, k) => { acc[k] = settings[k] || ''; return acc; }, {});
    const res = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    setSaving(false);
    if (res.ok) { setSaved(true); setTimeout(() => setSaved(false), 3000); }
  };

  const handlePasswordChange = async () => {
    setPwError(''); setPwSuccess('');
    if (pwForm.new_password !== pwForm.confirm_password) { setPwError('New passwords do not match'); return; }
    if (pwForm.new_password.length < 6) { setPwError('Password must be at least 6 characters'); return; }
    setPwSaving(true);
    const res  = await fetch('/api/settings/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ current_password: pwForm.current_password, new_password: pwForm.new_password }),
    });
    const data = await res.json();
    setPwSaving(false);
    if (res.ok) { setPwSuccess(data.message); setPwForm({ current_password: '', new_password: '', confirm_password: '' }); }
    else setPwError(data.message);
  };

  const inputClass = "w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 bg-white transition-all placeholder:text-gray-300 hover:border-gray-300";
  const selectClass = "w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 bg-white transition-all hover:border-gray-300 cursor-pointer";

  const ActiveIcon = TAB_CONFIG.find(t => t.key === activeTab)?.icon;

  return (
    <>
      <Head><title>Settings — RestoPOS</title></Head>
      <Layout>
        <div className="space-y-6 max-w-4xl">

          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-sm">
                  <Sparkles size={18} className="text-white" />
                </div>
                Settings
              </h1>
              <p className="text-sm text-gray-400 mt-1 ml-11">Configure your RestoPOS system preferences</p>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-5">

            {/* Sidebar */}
            <div className="lg:w-52 flex-shrink-0">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                {TAB_CONFIG.map((tab, i) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key)}
                      className={`w-full flex items-center gap-3 px-4 py-3.5 text-sm font-medium transition-all border-b border-gray-50 last:border-0 relative ${
                        isActive
                          ? 'bg-gradient-to-r from-orange-50 to-amber-50 text-orange-600'
                          : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
                      }`}
                    >
                      {isActive && (
                        <div className="absolute left-0 top-2 bottom-2 w-1 bg-gradient-to-b from-orange-500 to-amber-400 rounded-r-full" />
                      )}
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 transition-all ${
                        isActive ? 'bg-orange-500 shadow-sm shadow-orange-200' : 'bg-gray-100'
                      }`}>
                        <Icon size={14} className={isActive ? 'text-white' : 'text-gray-400'} />
                      </div>
                      <span>{tab.label}</span>
                      {isActive && <ChevronRight size={14} className="ml-auto text-orange-400" />}
                    </button>
                  );
                })}
              </div>

              {/* Quick tip */}
              <div className="mt-3 bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-100 rounded-2xl p-4">
                <p className="text-xs font-semibold text-orange-700 mb-1">💡 Quick Tip</p>
                <p className="text-xs text-orange-600 leading-relaxed">Changes are saved per section. Click "Save Changes" in each tab.</p>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              {loading ? (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm text-center py-20">
                  <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Loader2 size={24} className="text-orange-500 animate-spin" />
                  </div>
                  <p className="text-sm font-medium text-gray-500">Loading settings...</p>
                  <p className="text-xs text-gray-300 mt-1">Please wait a moment</p>
                </div>
              ) : (
                <>
                  {/* ── RESTAURANT ── */}
                  {activeTab === 'restaurant' && (
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                      <SectionHeader title="Restaurant Information" subtitle="Basic details about your restaurant">
                        <SaveButton saving={saving} saved={saved}
                          onClick={() => handleSave(['restaurant_name','restaurant_tagline','phone','email','address','timezone'])} />
                      </SectionHeader>

                      <SettingRow label="Restaurant Name" hint="Appears on receipts and reports" icon={Building2}>
                        <input type="text" value={settings.restaurant_name || ''} onChange={e => set('restaurant_name', e.target.value)}
                          className={inputClass} placeholder="My Restaurant" />
                      </SettingRow>

                      <SettingRow label="Tagline" hint="Short description or slogan" icon={Sparkles}>
                        <input type="text" value={settings.restaurant_tagline || ''} onChange={e => set('restaurant_tagline', e.target.value)}
                          className={inputClass} placeholder="Serving quality food since..." />
                      </SettingRow>

                      <SettingRow label="Phone Number" hint="Contact number for customers" icon={Phone}>
                        <input type="text" value={settings.phone || ''} onChange={e => set('phone', e.target.value)}
                          className={inputClass} placeholder="+92 300 0000000" />
                      </SettingRow>

                      <SettingRow label="Email Address" hint="Business email for receipts" icon={Mail}>
                        <input type="email" value={settings.email || ''} onChange={e => set('email', e.target.value)}
                          className={inputClass} placeholder="info@restaurant.com" />
                      </SettingRow>

                      <SettingRow label="Address" hint="Full restaurant address" icon={MapPin}>
                        <textarea value={settings.address || ''} onChange={e => set('address', e.target.value)}
                          className={`${inputClass} resize-none`} rows={3}
                          placeholder="Street, City, Country" />
                      </SettingRow>

                      <SettingRow label="Timezone" hint="Used for reports and timestamps" icon={Clock}>
                        <select value={settings.timezone || 'Asia/Karachi'} onChange={e => set('timezone', e.target.value)} className={selectClass}>
                          {TIMEZONES.map(tz => <option key={tz} value={tz}>{tz}</option>)}
                        </select>
                      </SettingRow>
                    </div>
                  )}

                  {/* ── BILLING ── */}
                  {activeTab === 'billing' && (
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                      <SectionHeader title="Billing & Tax" subtitle="Configure taxes, currency and pricing">
                        <SaveButton saving={saving} saved={saved}
                          onClick={() => handleSave(['currency','tax_rate','tax_name','tax_enabled','service_charge','discount_max'])} />
                      </SectionHeader>

                      <SettingRow label="Currency" hint="Currency used for all prices" icon={DollarSign}>
                        <select value={settings.currency || 'PKR'} onChange={e => set('currency', e.target.value)} className={selectClass}>
                          {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </SettingRow>

                      <SettingRow label="Tax Enabled" hint="Toggle tax on all orders" icon={ToggleRight}>
                        <Toggle
                          value={settings.tax_enabled}
                          onChange={() => set('tax_enabled', settings.tax_enabled === 'true' ? 'false' : 'true')}
                          label
                        />
                      </SettingRow>

                      <SettingRow label="Tax Name" hint="e.g. GST, VAT, Sales Tax" icon={Tag}>
                        <input type="text" value={settings.tax_name || 'Tax'} onChange={e => set('tax_name', e.target.value)}
                          className={inputClass} placeholder="GST" />
                      </SettingRow>

                      <SettingRow label="Tax Rate (%)" hint="Applied to all orders" icon={Percent}>
                        <div className="flex items-center gap-3 flex-wrap">
                          <input type="number" min="0" max="100" step="0.5"
                            value={settings.tax_rate || '0'} onChange={e => set('tax_rate', e.target.value)}
                            className={`${inputClass} w-28`} />
                          <div className="flex items-center gap-1.5 bg-orange-50 border border-orange-100 rounded-lg px-3 py-1.5">
                            <span className="text-xs text-orange-600 font-medium">
                              PKR 1,000 → tax PKR {((1000 * parseFloat(settings.tax_rate || 0)) / 100).toFixed(0)}
                            </span>
                          </div>
                        </div>
                      </SettingRow>

                      <SettingRow label="Service Charge (%)" hint="Additional service fee (0 to disable)" icon={BadgePercent}>
                        <input type="number" min="0" max="50" step="0.5"
                          value={settings.service_charge || '0'} onChange={e => set('service_charge', e.target.value)}
                          className={`${inputClass} w-28`} />
                      </SettingRow>

                      <SettingRow label="Max Discount (%)" hint="Maximum discount staff can apply" icon={BadgePercent}>
                        <input type="number" min="0" max="100" step="1"
                          value={settings.discount_max || '100'} onChange={e => set('discount_max', e.target.value)}
                          className={`${inputClass} w-28`} />
                      </SettingRow>
                    </div>
                  )}

                  {/* ── RECEIPT ── */}
                  {activeTab === 'receipt' && (
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                      <SectionHeader title="Receipt Settings" subtitle="Customize what appears on printed receipts">
                        <SaveButton saving={saving} saved={saved}
                          onClick={() => handleSave(['receipt_header','receipt_footer','receipt_show_tax','receipt_show_logo','receipt_thank_you'])} />
                      </SectionHeader>

                      <SettingRow label="Receipt Header" hint="Text at the top of the receipt" icon={FileText}>
                        <textarea value={settings.receipt_header || ''} onChange={e => set('receipt_header', e.target.value)}
                          className={`${inputClass} resize-none`} rows={3}
                          placeholder={"Welcome to My Restaurant\nBest food in town!"} />
                      </SettingRow>

                      <SettingRow label="Receipt Footer" hint="Text at the bottom of the receipt" icon={FileText}>
                        <textarea value={settings.receipt_footer || ''} onChange={e => set('receipt_footer', e.target.value)}
                          className={`${inputClass} resize-none`} rows={3}
                          placeholder={"Thank you for dining with us!\nVisit us again soon."} />
                      </SettingRow>

                      <SettingRow label="Thank You Message" hint="Short message below total" icon={Sparkles}>
                        <input type="text" value={settings.receipt_thank_you || ''} onChange={e => set('receipt_thank_you', e.target.value)}
                          className={inputClass} placeholder="Thank you! Please come again." />
                      </SettingRow>

                      <SettingRow label="Show Tax on Receipt" hint="Display tax breakdown" icon={Receipt}>
                        <Toggle
                          value={settings.receipt_show_tax !== 'false' ? 'true' : 'false'}
                          onChange={() => set('receipt_show_tax', settings.receipt_show_tax === 'false' ? 'true' : 'false')}
                          label
                        />
                      </SettingRow>

                      {/* Preview */}
                      <div className="mt-6 pt-5 border-t border-gray-100">
                        <div className="flex items-center gap-2 mb-4">
                          <Eye size={14} className="text-gray-400" />
                          <p className="text-sm font-semibold text-gray-700">Receipt Preview</p>
                        </div>
                        <div className="bg-gray-50 border border-dashed border-gray-300 rounded-xl p-5 font-mono text-xs text-gray-600 space-y-1 max-w-xs mx-auto shadow-inner">
                          <p className="text-center font-bold text-sm text-gray-800">{settings.restaurant_name || 'My Restaurant'}</p>
                          {settings.receipt_header && <p className="text-center text-gray-500 whitespace-pre-line">{settings.receipt_header}</p>}
                          <div className="border-t border-dashed border-gray-300 my-2" />
                          <div className="flex justify-between"><span>Chicken Burger x1</span><span>PKR 500</span></div>
                          <div className="flex justify-between"><span>Cold Drink x2</span><span>PKR 200</span></div>
                          <div className="border-t border-dashed border-gray-300 my-2" />
                          <div className="flex justify-between"><span>Subtotal</span><span>PKR 700</span></div>
                          {settings.receipt_show_tax !== 'false' && (
                            <div className="flex justify-between text-gray-500"><span>{settings.tax_name || 'Tax'} ({settings.tax_rate || 0}%)</span><span>PKR {((700 * parseFloat(settings.tax_rate || 0)) / 100).toFixed(0)}</span></div>
                          )}
                          <div className="flex justify-between font-bold border-t border-dashed border-gray-300 pt-1 mt-1 text-gray-800">
                            <span>TOTAL</span><span>PKR {(700 + (700 * parseFloat(settings.tax_rate || 0) / 100)).toFixed(0)}</span>
                          </div>
                          <div className="border-t border-dashed border-gray-300 my-2" />
                          {settings.receipt_thank_you && <p className="text-center text-gray-600">{settings.receipt_thank_you}</p>}
                          {settings.receipt_footer && <p className="text-center text-gray-400 whitespace-pre-line">{settings.receipt_footer}</p>}
                          <p className="text-center text-gray-400">{settings.phone || ''}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ── ACCOUNT ── */}
                  {activeTab === 'account' && (
                    <div className="space-y-5">
                      {/* Profile */}
                      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                        <h2 className="text-lg font-bold text-gray-800 mb-1 flex items-center gap-2">
                          <User size={18} className="text-orange-500" /> My Profile
                        </h2>
                        <p className="text-xs text-gray-400 mb-5 pb-4 border-b border-gray-100">Your personal account information</p>

                        <div className="flex items-center gap-5">
                          <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-amber-400 rounded-2xl flex items-center justify-center text-white text-2xl font-bold flex-shrink-0 shadow-md shadow-orange-200">
                            {(settings.profile_name || 'A').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold text-gray-800 text-base">{settings.profile_name || 'Admin'}</p>
                            <p className="text-sm text-gray-500 flex items-center gap-1.5 mt-0.5">
                              <Mail size={12} className="text-gray-400" />
                              {settings.profile_email || 'admin@restaurant.com'}
                            </p>
                            <span className="inline-flex items-center gap-1 text-xs bg-red-50 text-red-600 border border-red-100 px-2.5 py-1 rounded-full mt-2 font-medium">
                              <Shield size={10} /> Super Admin
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Change Password */}
                      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                        <h2 className="text-lg font-bold text-gray-800 mb-1 flex items-center gap-2">
                          <Lock size={18} className="text-orange-500" /> Change Password
                        </h2>
                        <p className="text-xs text-gray-400 mb-5 pb-4 border-b border-gray-100">Keep your account secure with a strong password</p>

                        {pwError && (
                          <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm mb-4">
                            <XCircle size={16} className="flex-shrink-0" /> {pwError}
                          </div>
                        )}
                        {pwSuccess && (
                          <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm mb-4">
                            <CheckCircle2 size={16} className="flex-shrink-0" /> {pwSuccess}
                          </div>
                        )}

                        <div className="space-y-4 max-w-md">
                          {[
                            { key: 'current', label: 'Current Password', placeholder: 'Enter current password' },
                            { key: 'new',     label: 'New Password',     placeholder: 'Min 6 characters' },
                            { key: 'confirm', label: 'Confirm New Password', placeholder: 'Repeat new password' },
                          ].map(({ key, label, placeholder }) => (
                            <div key={key}>
                              <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                                <KeyRound size={13} className="text-gray-400" /> {label}
                              </label>
                              <div className="relative">
                                <input
                                  type={showPw[key] ? 'text' : 'password'}
                                  value={pwForm[`${key}_password`] || pwForm[`${key === 'current' ? 'current_password' : key === 'new' ? 'new_password' : 'confirm_password'}`]}
                                  onChange={e => setPwForm({ ...pwForm, [`${key === 'current' ? 'current_password' : key === 'new' ? 'new_password' : 'confirm_password'}`]: e.target.value })}
                                  className={`${inputClass} pr-10`}
                                  placeholder={placeholder}
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowPw(p => ({ ...p, [key]: !p[key] }))}
                                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500 transition-colors"
                                >
                                  <Eye size={15} />
                                </button>
                              </div>
                              {key === 'confirm' && pwForm.new_password && pwForm.confirm_password && (
                                pwForm.new_password !== pwForm.confirm_password
                                  ? <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1"><XCircle size={11} /> Passwords do not match</p>
                                  : <p className="text-xs text-emerald-500 mt-1.5 flex items-center gap-1"><CheckCircle2 size={11} /> Passwords match</p>
                              )}
                            </div>
                          ))}

                          <button
                            onClick={handlePasswordChange}
                            disabled={pwSaving}
                            className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:opacity-50 text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition-all hover:shadow-md hover:shadow-orange-200 active:scale-95"
                          >
                            {pwSaving ? <><Loader2 size={15} className="animate-spin" /> Changing...</> : <><Lock size={15} /> Change Password</>}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ── SYSTEM INFO ── */}
                  {activeTab === 'system' && (
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                      <h2 className="text-lg font-bold text-gray-800 mb-1 flex items-center gap-2">
                        <Server size={18} className="text-orange-500" /> System Information
                      </h2>
                      <p className="text-xs text-gray-400 mb-5 pb-4 border-b border-gray-100">Technical details about your RestoPOS installation</p>

                      <div className="space-y-0 rounded-xl overflow-hidden border border-gray-100">
                        {[
                          { label: 'Application',   value: 'RestoPOS — Restaurant Management System', icon: Utensils },
                          { label: 'Version',        value: '1.0.0', icon: Info },
                          { label: 'Framework',      value: 'Next.js (Pages Router)', icon: Globe },
                          { label: 'Styling',        value: 'Tailwind CSS v4', icon: Sparkles },
                          { label: 'Database',       value: 'MySQL', icon: Server },
                          { label: 'Runtime',        value: 'Node.js', icon: Server },
                          { label: 'Authentication', value: 'JWT (HTTP-only cookies)', icon: Shield },
                          { label: 'Built for',      value: 'Hamza — MetaByteCore', icon: User },
                        ].map((item, i) => {
                          const Icon = item.icon;
                          return (
                            <div key={item.label} className={`flex items-center justify-between px-4 py-3 border-b border-gray-50 last:border-0 ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}>
                              <div className="flex items-center gap-2.5 text-sm text-gray-500 w-44 flex-shrink-0">
                                <Icon size={13} className="text-gray-300 flex-shrink-0" />
                                {item.label}
                              </div>
                              <span className="text-sm font-semibold text-gray-800">{item.value}</span>
                            </div>
                          );
                        })}
                      </div>

                      {/* Modules Status */}
                      <div className="mt-6 pt-5 border-t border-gray-100">
                        <p className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-1.5">
                          <CheckCircle2 size={14} className="text-emerald-500" /> Modules Status
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {[
                            'Login & Auth', 'Dashboard', 'Table Management',
                            'Menu & Categories', 'Orders', 'Kitchen Display',
                            'Billing', 'Customers', 'Inventory',
                            'Reports', 'Settings', 'User Management',
                          ].map(mod => (
                            <div key={mod} className="flex items-center gap-2 bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-2.5 group hover:bg-emerald-100 transition-colors">
                              <CheckCircle2 size={13} className="text-emerald-500 flex-shrink-0" />
                              <span className="text-xs font-semibold text-emerald-800">{mod}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Danger Zone */}
                      <div className="mt-6 pt-5 border-t border-gray-100">
                        <p className="text-sm font-bold text-red-600 mb-3 flex items-center gap-1.5">
                          <AlertTriangle size={14} /> Danger Zone
                        </p>
                        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center justify-between gap-4">
                          <div>
                            <p className="text-sm font-bold text-red-700">Reset All Settings</p>
                            <p className="text-xs text-red-400 mt-0.5">This will reset all settings to default values. This action cannot be undone.</p>
                          </div>
                          <button
                            onClick={() => {
                              if (confirm('Reset all settings to default? This cannot be undone.')) {
                                fetch('/api/settings', {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({
                                    restaurant_name: 'My Restaurant', tax_rate: '10',
                                    currency: 'PKR', address: '', phone: '',
                                    receipt_footer: 'Thank you for dining with us!',
                                    tax_enabled: 'true', tax_name: 'Tax',
                                    service_charge: '0', discount_max: '100',
                                  }),
                                }).then(() => fetchSettings());
                              }
                            }}
                            className="inline-flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap flex-shrink-0 active:scale-95"
                          >
                            <RotateCcw size={14} /> Reset
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </Layout>
    </>
  );
}