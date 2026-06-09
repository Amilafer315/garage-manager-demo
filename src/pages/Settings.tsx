import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Building2, Clock, Bell, Info, Save, Wrench,
  Phone, Mail, Globe, MapPin, DollarSign, Hash, Target,
  CheckCircle2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Header from '../components/layout/Header';
import PageWrapper from '../components/layout/PageWrapper';
import { useLang } from '../context/LanguageContext';
import { useApi } from '../hooks/useApi';
import { settingsApi } from '../services/api';
import type { GarageSettings } from '../services/api';

const TABS = [
  { id: 'profile',       icon: Building2, labelEn: 'Garage Profile',     labelSi: 'ගැරේජ් ප්‍රොෆයිල්' },
  { id: 'business',      icon: DollarSign, labelEn: 'Business',          labelSi: 'ව්‍යාපාර' },
  { id: 'hours',         icon: Clock,      labelEn: 'Operating Hours',   labelSi: 'කාර්යාල වේලා' },
  { id: 'notifications', icon: Bell,       labelEn: 'Notifications',     labelSi: 'දැනුම්දීම්' },
  { id: 'about',         icon: Info,       labelEn: 'About',             labelSi: 'ගැන' },
] as const;

type TabId = typeof TABS[number]['id'];

const EMPTY_SETTINGS: GarageSettings = {
  garage_name: '', garage_name_si: '', tagline: '',
  address: '', phone: '', email: '', website: '',
  tax_rate: '0', currency: 'Rs.', invoice_prefix: 'INV',
  daily_revenue_target: '150000', hours_start: '08:00', hours_end: '18:00',
  working_days: '1,2,3,4,5,6', total_bays: '8', low_stock_threshold: '5',
  whatsapp_enabled: 'false', sms_enabled: 'false',
};

function Toggle({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className="relative flex items-center rounded-full flex-shrink-0"
      style={{
        width: 46, height: 26,
        background: enabled ? 'linear-gradient(135deg, #F59E0B, #D97706)' : 'rgba(255,255,255,0.1)',
        padding: 3,
        justifyContent: enabled ? 'flex-end' : 'flex-start',
        transition: 'all 0.3s',
        border: `1px solid ${enabled ? 'rgba(245,158,11,0.4)' : 'rgba(255,255,255,0.1)'}`,
      }}
      role="switch"
      aria-checked={enabled}
    >
      <div className="w-5 h-5 rounded-full" style={{ background: '#fff', boxShadow: '0 1px 4px rgba(0,0,0,0.4)' }} />
    </button>
  );
}

function FieldRow({ label, sub, children }: { label: string; sub?: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-start py-5"
      style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
      <div className="md:col-span-2">
        <p className="text-[13.5px] font-semibold" style={{ color: '#EFF3F8' }}>{label}</p>
        {sub && <p className="text-[12px] mt-0.5" style={{ color: '#3E4E63' }}>{sub}</p>}
      </div>
      <div className="md:col-span-3">{children}</div>
    </div>
  );
}

export default function Settings() {
  const { T, lang } = useLang();
  const { data: loadedSettings, loading } = useApi(settingsApi.get, EMPTY_SETTINGS);
  const [form, setForm] = useState<GarageSettings>(EMPTY_SETTINGS);
  const [activeTab, setActiveTab] = useState<TabId>('profile');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (loadedSettings && loadedSettings.garage_name) {
      setForm(loadedSettings);
    }
  }, [loadedSettings]);

  const set = (key: keyof GarageSettings) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm(f => ({ ...f, [key]: e.target.value }));
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await settingsApi.update(form);
      setSaved(true);
      toast.success(T.settingsSaved);
    } catch (e: any) {
      toast.error(e.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const toggleBool = (key: 'whatsapp_enabled' | 'sms_enabled') => {
    setForm(f => ({ ...f, [key]: f[key] === 'true' ? 'false' : 'true' }));
    setSaved(false);
  };

  return (
    <PageWrapper>
      <div className="page">
        <Header
          title={T.settings}
          subtitle={lang === 'si' ? 'ගැරේජ් සැකසුම් කළමනාකරණය' : 'Manage your garage configuration'}
          breadcrumb={T.settings}
        />

        <div className="page-content">
          <div className="flex flex-col lg:flex-row gap-6">

            {/* Sidebar tabs */}
            <div className="lg:w-56 flex-shrink-0">
              <nav className="space-y-1 lg:sticky lg:top-6">
                {TABS.map(tab => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all"
                      style={{
                        background: isActive ? 'rgba(245,158,11,0.1)' : 'transparent',
                        border: `1px solid ${isActive ? 'rgba(245,158,11,0.2)' : 'transparent'}`,
                        color: isActive ? '#F59E0B' : '#64748B',
                      }}
                    >
                      <Icon size={15} />
                      <span className="text-[13px] font-semibold">
                        {lang === 'si' ? tab.labelSi : tab.labelEn}
                      </span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Main content */}
            <div className="flex-1 min-w-0">
              {loading ? (
                <div className="card rounded-2xl p-12 text-center">
                  <div className="shimmer-bar h-4 rounded-full w-48 mx-auto mb-3" />
                  <div className="shimmer-bar h-4 rounded-full w-32 mx-auto" />
                </div>
              ) : (
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="card rounded-2xl overflow-hidden"
                >
                  {/* ── Garage Profile ── */}
                  {activeTab === 'profile' && (
                    <div>
                      <div className="px-7 py-5 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                        <h2 className="text-[16px] font-black" style={{ color: '#EFF3F8' }}>
                          {lang === 'si' ? 'ගැරේජ් ප්‍රොෆයිල්' : 'Garage Profile'}
                        </h2>
                        <p className="text-[12px] mt-0.5" style={{ color: '#3E4E63' }}>
                          {lang === 'si' ? 'ඉන්වොයිස් හා ලේඛනවල පෙන්වෙන තොරතුරු' : 'This information appears on invoices and documents'}
                        </p>
                      </div>
                      <div className="px-7">
                        <FieldRow label={T.garageName} sub="Shown on invoices and reports">
                          <div className="flex items-center gap-2">
                            <Building2 size={14} color="#3E4E63" className="flex-shrink-0" />
                            <input className="input flex-1" value={form.garage_name} onChange={set('garage_name')}
                              placeholder="Asanka Motors" />
                          </div>
                        </FieldRow>
                        <FieldRow label={T.garageNameSi} sub="සිංහල නම ඉන්වොයිසියේ">
                          <input className="input" value={form.garage_name_si} onChange={set('garage_name_si')}
                            placeholder="අසංක මෝටර්ස්" />
                        </FieldRow>
                        <FieldRow label={T.tagline}>
                          <input className="input" value={form.tagline} onChange={set('tagline')}
                            placeholder="Three-Wheeler & Motorcycle Service" />
                        </FieldRow>
                        <FieldRow label={T.address}>
                          <div className="flex items-center gap-2">
                            <MapPin size={14} color="#3E4E63" className="flex-shrink-0" />
                            <input className="input flex-1" value={form.address} onChange={set('address')}
                              placeholder="Colombo, Sri Lanka" />
                          </div>
                        </FieldRow>
                        <FieldRow label={T.phone}>
                          <div className="flex items-center gap-2">
                            <Phone size={14} color="#3E4E63" className="flex-shrink-0" />
                            <input className="input flex-1" value={form.phone} onChange={set('phone')}
                              placeholder="011-XXX-XXXX" />
                          </div>
                        </FieldRow>
                        <FieldRow label={T.email}>
                          <div className="flex items-center gap-2">
                            <Mail size={14} color="#3E4E63" className="flex-shrink-0" />
                            <input className="input flex-1" type="email" value={form.email} onChange={set('email')}
                              placeholder="info@asankamotors.lk" />
                          </div>
                        </FieldRow>
                        <FieldRow label={T.website}>
                          <div className="flex items-center gap-2">
                            <Globe size={14} color="#3E4E63" className="flex-shrink-0" />
                            <input className="input flex-1" value={form.website} onChange={set('website')}
                              placeholder="www.asankamotors.lk" />
                          </div>
                        </FieldRow>
                      </div>
                    </div>
                  )}

                  {/* ── Business Settings ── */}
                  {activeTab === 'business' && (
                    <div>
                      <div className="px-7 py-5 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                        <h2 className="text-[16px] font-black" style={{ color: '#EFF3F8' }}>
                          {lang === 'si' ? 'ව්‍යාපාර සැකසුම්' : 'Business Settings'}
                        </h2>
                      </div>
                      <div className="px-7">
                        <FieldRow label={T.taxRate} sub="Applied to all invoices">
                          <div className="flex items-center gap-2">
                            <input className="input" type="number" min="0" max="100" step="0.5"
                              value={form.tax_rate} onChange={set('tax_rate')} style={{ maxWidth: 120 }} />
                            <span className="text-[13px]" style={{ color: '#64748B' }}>%</span>
                          </div>
                        </FieldRow>
                        <FieldRow label={T.invoicePrefix} sub="E.g. INV → INV-2026-0001">
                          <div className="flex items-center gap-2">
                            <Hash size={14} color="#3E4E63" className="flex-shrink-0" />
                            <input className="input" value={form.invoice_prefix} onChange={set('invoice_prefix')}
                              style={{ maxWidth: 140 }} placeholder="INV" />
                          </div>
                        </FieldRow>
                        <FieldRow label={T.dailyTarget} sub="Used for sidebar progress bar">
                          <div className="flex items-center gap-2">
                            <Target size={14} color="#3E4E63" className="flex-shrink-0" />
                            <input className="input" type="number" min="0"
                              value={form.daily_revenue_target} onChange={set('daily_revenue_target')}
                              style={{ maxWidth: 200 }} />
                          </div>
                        </FieldRow>
                        <FieldRow label={T.totalBays} sub="Maximum concurrent jobs on floor">
                          <input className="input" type="number" min="1" max="20"
                            value={form.total_bays} onChange={set('total_bays')}
                            style={{ maxWidth: 100 }} />
                        </FieldRow>
                        <FieldRow label={lang === 'si' ? 'අඩු තොග සීමාව' : 'Low Stock Threshold'}
                          sub="Alert when stock falls below this">
                          <input className="input" type="number" min="0"
                            value={form.low_stock_threshold} onChange={set('low_stock_threshold')}
                            style={{ maxWidth: 100 }} />
                        </FieldRow>
                      </div>
                    </div>
                  )}

                  {/* ── Operating Hours ── */}
                  {activeTab === 'hours' && (
                    <div>
                      <div className="px-7 py-5 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                        <h2 className="text-[16px] font-black" style={{ color: '#EFF3F8' }}>
                          {lang === 'si' ? 'කාර්යාල වේලා' : 'Operating Hours'}
                        </h2>
                      </div>
                      <div className="px-7">
                        <FieldRow label={T.hoursStart}>
                          <input className="input" type="time" value={form.hours_start} onChange={set('hours_start')}
                            style={{ maxWidth: 160 }} />
                        </FieldRow>
                        <FieldRow label={T.hoursEnd}>
                          <input className="input" type="time" value={form.hours_end} onChange={set('hours_end')}
                            style={{ maxWidth: 160 }} />
                        </FieldRow>
                        <FieldRow label={lang === 'si' ? 'වැඩ කරන දින' : 'Working Days'}>
                          <div className="flex flex-wrap gap-2">
                            {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d, i) => {
                              const days = form.working_days.split(',').map(Number);
                              const active = days.includes(i);
                              return (
                                <button
                                  key={d}
                                  type="button"
                                  onClick={() => {
                                    const arr = days.includes(i) ? days.filter(x => x !== i) : [...days, i].sort();
                                    setForm(f => ({ ...f, working_days: arr.join(',') }));
                                    setSaved(false);
                                  }}
                                  className="chip"
                                  style={active ? { background: 'var(--gold-dim)', color: 'var(--gold)', borderColor: 'rgba(245,158,11,0.28)' } : {}}
                                >
                                  {d}
                                </button>
                              );
                            })}
                          </div>
                        </FieldRow>
                      </div>
                    </div>
                  )}

                  {/* ── Notifications ── */}
                  {activeTab === 'notifications' && (
                    <div>
                      <div className="px-7 py-5 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                        <h2 className="text-[16px] font-black" style={{ color: '#EFF3F8' }}>
                          {lang === 'si' ? 'දැනුම්දීම් සැකසුම්' : 'Notification Settings'}
                        </h2>
                      </div>
                      <div className="px-7">
                        <FieldRow label={T.whatsappEnabled}
                          sub={lang === 'si' ? 'Twilio හරහා WhatsApp' : 'Via Twilio WhatsApp API'}>
                          <Toggle enabled={form.whatsapp_enabled === 'true'} onToggle={() => toggleBool('whatsapp_enabled')} />
                        </FieldRow>
                        <FieldRow label={T.smsEnabled}
                          sub={lang === 'si' ? 'Twilio SMS' : 'Via Twilio SMS'}>
                          <Toggle enabled={form.sms_enabled === 'true'} onToggle={() => toggleBool('sms_enabled')} />
                        </FieldRow>

                        <div className="py-4 mt-2 rounded-xl px-4"
                          style={{ background: 'rgba(59,130,246,0.05)', border: '1px solid rgba(59,130,246,0.12)' }}>
                          <p className="text-[12.5px] font-semibold mb-1" style={{ color: '#3B82F6' }}>
                            {lang === 'si' ? 'Twilio සැකසුම්' : 'Twilio Configuration'}
                          </p>
                          <p className="text-[12px]" style={{ color: '#64748B' }}>
                            {lang === 'si'
                              ? 'Twilio credentials .env ගොනුවේ TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN ලෙස සකසන්න.'
                              : 'Configure Twilio credentials in your .env file: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_NUMBER.'}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ── About ── */}
                  {activeTab === 'about' && (
                    <div>
                      <div className="px-7 py-5 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                        <h2 className="text-[16px] font-black" style={{ color: '#EFF3F8' }}>
                          {lang === 'si' ? 'පද්ධතිය ගැන' : 'About System'}
                        </h2>
                      </div>
                      <div className="px-7 py-6 space-y-4">
                        {/* Logo */}
                        <div className="flex items-center gap-5 p-5 rounded-2xl"
                          style={{ background: 'linear-gradient(135deg,rgba(245,158,11,0.07),rgba(245,158,11,0.03))', border: '1px solid rgba(245,158,11,0.15)' }}>
                          <div className="w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0"
                            style={{ background: 'linear-gradient(135deg, #F59E0B, #D97706)', boxShadow: '0 0 28px rgba(245,158,11,0.4)' }}>
                            <Wrench size={30} color="#050810" strokeWidth={2.5} />
                          </div>
                          <div>
                            <p className="text-[22px] font-black" style={{ color: '#EFF3F8' }}>{form.garage_name || 'Asanka Motors'}</p>
                            <p className="text-[13px]" style={{ color: '#F59E0B' }}>{form.tagline || 'Three-Wheeler & Motorcycle Service'}</p>
                            <p className="text-[11px] mt-1" style={{ color: '#3E4E63' }}>{form.address}</p>
                          </div>
                        </div>

                        {[
                          { label: T.systemVersion, value: 'v2.0.0 (2026)' },
                          { label: 'Tech Stack', value: 'React 18 + TypeScript + Node.js + PostgreSQL 17' },
                          { label: 'Database', value: 'PostgreSQL 17 (Local)' },
                          { label: 'API', value: 'http://localhost:3001' },
                          { label: 'Frontend', value: 'http://localhost:5174' },
                        ].map(row => (
                          <div key={row.label} className="flex items-center justify-between py-3"
                            style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                            <span className="text-[12.5px] font-semibold" style={{ color: '#3E4E63' }}>{row.label}</span>
                            <span className="text-[12.5px] font-mono" style={{ color: '#64748B' }}>{row.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Footer Save */}
                  {activeTab !== 'about' && (
                    <div className="px-7 py-5 flex items-center justify-between"
                      style={{ borderTop: '1px solid rgba(255,255,255,0.06)', background: 'rgba(0,0,0,0.15)' }}>
                      <p className="text-[12px]" style={{ color: '#3E4E63' }}>
                        {saved
                          ? (lang === 'si' ? '✓ සුරකිණා' : '✓ Changes saved')
                          : (lang === 'si' ? 'සුරකිමු ලෙස ශේෂ වෙනස්කම් ඇත' : 'Unsaved changes')}
                      </p>
                      <button
                        onClick={handleSave}
                        disabled={saving}
                        className="btn btn-primary"
                      >
                        {saving ? (
                          <span className="flex items-center gap-2">
                            <span className="w-3.5 h-3.5 rounded-full border-2 border-t-transparent border-black/40 animate-spin" />
                            {lang === 'si' ? 'සුරකිමින්...' : 'Saving...'}
                          </span>
                        ) : saved ? (
                          <span className="flex items-center gap-2"><CheckCircle2 size={14} /> {T.settingsSaved}</span>
                        ) : (
                          <span className="flex items-center gap-2"><Save size={14} /> {T.saveSettings}</span>
                        )}
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
