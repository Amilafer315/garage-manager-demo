import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer
} from 'recharts';
import {
  TrendingUp, Wrench, Calendar, AlertTriangle,
  ArrowUpRight, ArrowDownRight, Activity,
  Zap, CheckCircle2, Timer, Gauge
} from 'lucide-react';
import Header from '../components/layout/Header';
import PageWrapper from '../components/layout/PageWrapper';
import StatusBadge from '../components/ui/StatusBadge';
import { useLang } from '../context/LanguageContext';
import { useCountUp } from '../hooks/useCountUp';
import { useLiveClock } from '../hooks/useLiveClock';
import { useApi } from '../hooks/useApi';
import { dashboard as dashboardApi } from '../services/api';
import type { DashboardData } from '../services/api';

const EMPTY_DASHBOARD: DashboardData = {
  kpis: { todayAppointments: 0, activeJobs: 0, lowStockCount: 0, revenueMtd: 0 },
  revenueData: [
    { month: 'Jan', revenue: 0, jobs: 0 }, { month: 'Feb', revenue: 0, jobs: 0 },
    { month: 'Mar', revenue: 0, jobs: 0 }, { month: 'Apr', revenue: 0, jobs: 0 },
    { month: 'May', revenue: 0, jobs: 0 }, { month: 'Jun', revenue: 0, jobs: 0 },
  ],
  serviceData: [],
  mechanics:   [],
  lowStock:    [],
  todayAppts:  [],
};

/* ── Recharts custom tooltip ── */
const ChartTip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="card-raised rounded-xl px-4 py-3 shadow-2xl"
      style={{ border: '1px solid rgba(245,158,11,0.2)', minWidth: 150 }}>
      <p className="text-[11px] font-semibold mb-2" style={{ color: '#64748B' }}>{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} className="text-[14px] font-bold" style={{ color: p.color || '#F59E0B' }}>
          {p.name === 'revenue' ? `Rs. ${Number(p.value).toLocaleString()}` : `${p.value} jobs`}
        </p>
      ))}
    </div>
  );
};

/* ── Animated KPI card ── */
function KpiCard({ title, rawValue, prefix = '', suffix = '', change, up, icon, accent, delay = 0 }: {
  title: string; rawValue: number; prefix?: string; suffix?: string;
  change?: string; up?: boolean; icon: React.ReactNode; accent: string; delay?: number;
}) {
  const animated = useCountUp(rawValue, 1400, delay);
  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.48, delay: delay / 1000, ease: [0.22, 1, 0.36, 1] }}
      className="card card-hover p-6 relative overflow-hidden"
      style={{ boxShadow: `0 2px 24px rgba(0,0,0,0.3)` }}
    >
      {/* Bg glow blob */}
      <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full blur-2xl pointer-events-none"
        style={{ background: accent, opacity: 0.07 }} />

      <div className="relative">
        <div className="flex items-start justify-between mb-5">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center"
            style={{ background: accent + '18', border: `1px solid ${accent}25` }}>
            {icon}
          </div>
          {change && (
            <div className="flex items-center gap-1 px-2 py-1 rounded-lg"
              style={{ background: up ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)' }}>
              {up
                ? <ArrowUpRight size={11} color="#10B981" />
                : <ArrowDownRight size={11} color="#EF4444" />}
              <span className="text-[11px] font-bold" style={{ color: up ? '#10B981' : '#EF4444' }}>
                {change}
              </span>
            </div>
          )}
        </div>
        <p className="text-[11px] font-semibold uppercase tracking-widest mb-2"
          style={{ color: '#3E4E63' }}>{title}</p>
        <p className="text-[32px] font-black leading-none mono-num" style={{ color: '#EFF3F8' }}>
          {prefix}{animated.toLocaleString()}{suffix}
        </p>
      </div>
    </motion.div>
  );
}

/* ── Circular progress ring ── */
function Ring({ pct, color, label, sub }: { pct: number; color: string; label: string; sub: string }) {
  const r = 28, circ = 2 * Math.PI * r;
  const [drawn, setDrawn] = useState(0);
  useEffect(() => {
    const timer = setTimeout(() => setDrawn(pct), 300);
    return () => clearTimeout(timer);
  }, [pct]);
  return (
    <div className="flex items-center gap-4">
      <div className="relative w-16 h-16 flex-shrink-0">
        <svg width="64" height="64" viewBox="0 0 64 64" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="32" cy="32" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="5" />
          <circle cx="32" cy="32" r={r} fill="none" stroke={color} strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={circ - (circ * drawn) / 100}
            style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.22,1,0.36,1)' }} />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-[12px] font-black mono-num" style={{ color }}>{drawn}%</span>
        </div>
      </div>
      <div className="min-w-0">
        <p className="text-[13px] font-semibold truncate" style={{ color: '#EFF3F8' }}>{label}</p>
        <p className="text-[11.5px] mt-0.5" style={{ color: '#3E4E63' }}>{sub}</p>
      </div>
    </div>
  );
}

/* ── Bay status data ── */
const BAYS = [
  { id: 1, status: 'busy', vehicle: 'DEMO-0003', job: 'Full Engine Service',  mech: 'Mechanic A' },
  { id: 2, status: 'busy', vehicle: 'DEMO-0001', job: 'Electrical Repair',    mech: 'Mechanic B' },
  { id: 3, status: 'done', vehicle: 'DEMO-0005', job: 'Chain & Brake',        mech: 'Mechanic D' },
  { id: 4, status: 'free', vehicle: '',           job: '',                     mech: '' },
  { id: 5, status: 'busy', vehicle: 'DEMO-0004', job: 'Tyre & Brake',         mech: 'Mechanic D' },
  { id: 6, status: 'busy', vehicle: 'DEMO-0006', job: 'Engine Overhaul',      mech: 'Mechanic A' },
  { id: 7, status: 'free', vehicle: '',           job: '',                     mech: '' },
  { id: 8, status: 'free', vehicle: '',           job: '',                     mech: '' },
];

const BAY_META = {
  busy: { label: 'In Use',    color: '#F59E0B', icon: <Wrench size={18} color="#F59E0B" /> },
  free: { label: 'Available', color: '#10B981', icon: <CheckCircle2 size={18} color="#10B981" /> },
  done: { label: 'Done',      color: '#3B82F6', icon: <CheckCircle2 size={18} color="#3B82F6" /> },
};

/* ── Activity feed data ── */
const ACTIVITY = [
  { id: 1, color: '#8B5CF6', text: 'Job #J1 started — Demo Mechanic A on TVS King engine service',   time: '2 min ago'  },
  { id: 2, color: '#10B981', text: 'Invoice INV-001 marked PAID — Rs. 48,500 (Cash)',                 time: '18 min ago' },
  { id: 3, color: '#F59E0B', text: 'New appointment — Hana Test, TVS King Deluxe, tomorrow 1 PM',    time: '34 min ago' },
  { id: 4, color: '#EF4444', text: 'Low stock alert — Air Filter below minimum (7 units)',            time: '1 hr ago'   },
  { id: 5, color: '#3B82F6', text: 'Job #J3 completed — Chain & Brake service by Demo Mechanic D',   time: '2 hr ago'   },
];

export default function Dashboard() {
  const { T, lang } = useLang();
  const now = useLiveClock();
  const [activityIndex, setActivityIndex] = useState(0);
  const { data: db } = useApi(dashboardApi.get, EMPTY_DASHBOARD);

  const busyBays   = BAYS.filter(b => b.status === 'busy').length;
  const todayAppts = db.todayAppts;
  const lowStock   = db.kpis.lowStockCount;
  const revMTD     = db.kpis.revenueMtd;
  const revenueData = db.revenueData;
  const serviceData = db.serviceData.length ? db.serviceData : [
    { name: 'Engine', value: 35, color: '#F59E0B' },
    { name: 'Brakes', value: 22, color: '#3B82F6' },
    { name: 'Tyres',  value: 18, color: '#10B981' },
    { name: 'Electrical', value: 15, color: '#8B5CF6' },
    { name: 'Other', value: 10, color: '#EF4444' },
  ];
  const mechanics = db.mechanics;

  useEffect(() => {
    const id = setInterval(() => setActivityIndex(i => (i + 1) % ACTIVITY.length), 4000);
    return () => clearInterval(id);
  }, []);

  const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const dateStr = now.toLocaleDateString(lang === 'si' ? 'si-LK' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <PageWrapper>
    <div className="page">
      <Header title={T.dashboard} subtitle={dateStr} breadcrumb={T.dashboard} />

      <div className="page-content space-y-6">

        {/* ── HERO BANNER ── */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="rounded-2xl overflow-hidden relative"
          style={{
            background: 'linear-gradient(135deg, #0D1526 0%, #0A1020 50%, #0D1526 100%)',
            border: '1px solid rgba(245,158,11,0.15)',
            boxShadow: '0 0 48px rgba(245,158,11,0.06), inset 0 1px 0 rgba(255,255,255,0.05)',
          }}
        >
          <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-[0.025]"
            style={{ background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.4) 2px, rgba(255,255,255,0.4) 4px)' }} />

          <div className="relative px-4 md:px-8 py-4 md:py-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 lg:gap-8">
            {/* Left: Live clock + activity */}
            <div className="flex items-start lg:items-center gap-4 lg:gap-7 flex-1 min-w-0">
              <div className="flex-shrink-0">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="live-dot" />
                  <span className="text-[10px] font-bold tracking-widest uppercase" style={{ color: '#10B981' }}>
                    LIVE
                  </span>
                </div>
                <p className="text-[28px] md:text-[36px] lg:text-[40px] font-black mono-num tracking-tight leading-none" style={{ color: '#EFF3F8' }}>
                  {timeStr}
                </p>
                <p className="text-[11px] font-medium mt-1" style={{ color: '#3E4E63' }}>{dateStr}</p>
              </div>

              {/* Divider + activity ticker — desktop only */}
              <div className="hidden lg:flex items-center gap-7 self-stretch">
                <div className="w-px h-20 self-center" style={{ background: 'rgba(255,255,255,0.07)' }} />
                <div style={{ minWidth: 280 }}>
                  <p className="text-[10px] font-bold tracking-widest uppercase mb-2.5"
                    style={{ color: '#3E4E63' }}>
                    {lang === 'si' ? 'අළුත්ම ක්‍රියාකාරකම්' : 'LATEST ACTIVITY'}
                  </p>
                  <AnimatePresence mode="wait">
                    <motion.div key={activityIndex}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.32 }}
                      className="flex items-start gap-3">
                      <div className="w-2 h-2 rounded-full flex-shrink-0 mt-1.5"
                        style={{ background: ACTIVITY[activityIndex].color }} />
                      <div>
                        <p className="text-[13.5px] font-medium leading-snug" style={{ color: '#8898AA' }}>
                          {ACTIVITY[activityIndex].text}
                        </p>
                        <p className="text-[11px] mt-0.5" style={{ color: '#3E4E63' }}>
                          {ACTIVITY[activityIndex].time}
                        </p>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* Right: Hero stats — 2×2 grid on mobile, row on desktop */}
            <div className="grid grid-cols-2 gap-2 lg:flex lg:items-center lg:gap-3 w-full lg:w-auto lg:flex-shrink-0">
              {[
                { v: `${busyBays}/8`,                                l: lang === 'si' ? 'බේ සක්‍රීය'    : 'Bays Active',  color: '#F59E0B' },
                { v: String(db.kpis.activeJobs),                    l: lang === 'si' ? 'සක්‍රීය කාර්ය' : 'Active Jobs',  color: '#8B5CF6' },
                { v: String(db.kpis.todayAppointments),             l: lang === 'si' ? 'හමුවීම්'       : 'Appointments', color: '#3B82F6' },
                { v: `Rs.${(revMTD / 1000).toFixed(0)}K`,           l: lang === 'si' ? 'ආදායම MTD'     : 'Revenue MTD',  color: '#10B981' },
              ].map(s => (
                <div key={s.l} className="hero-stat text-center">
                  <span className="text-[18px] lg:text-[22px] font-black mono-num" style={{ color: s.color }}>{s.v}</span>
                  <span className="text-[9px] lg:text-[10px] font-semibold uppercase tracking-wider" style={{ color: '#3E4E63' }}>
                    {s.l}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* ── KPI CARDS ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
          <KpiCard title={T.monthlyRevenue}  rawValue={Math.round(revMTD / 1000)} prefix="Rs. " suffix="K"
            icon={<TrendingUp size={18} color="#F59E0B" strokeWidth={2.5} />}
            accent="#F59E0B" delay={0} />
          <KpiCard title={T.activeJobs}      rawValue={db.kpis.activeJobs}
            icon={<Wrench size={18} color="#8B5CF6" strokeWidth={2.5} />}
            accent="#8B5CF6" delay={80} />
          <KpiCard title={T.todayAppts}      rawValue={db.kpis.todayAppointments}
            icon={<Calendar size={18} color="#3B82F6" strokeWidth={2.5} />}
            accent="#3B82F6" delay={160} />
          <KpiCard title={T.lowStock}        rawValue={lowStock}
            icon={<AlertTriangle size={18} color="#EF4444" strokeWidth={2.5} />}
            accent="#EF4444" delay={240} />
        </div>

        {/* ── BAY STATUS BOARD ── */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.35 }}
          className="card p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: 'rgba(245,158,11,0.1)' }}>
                <Gauge size={18} color="#F59E0B" />
              </div>
              <div>
                <p className="text-[15px] font-bold" style={{ color: '#EFF3F8' }}>
                  {lang === 'si' ? 'බේ තත්ත්ව පුවරුව' : 'Bay Status Board'}
                </p>
                <p className="text-[12px] mt-0.5" style={{ color: '#3E4E63' }}>
                  {lang === 'si' ? 'සජීවී ගැරේජ් තත්ත්වය' : 'Real-time garage floor view'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 md:gap-5 text-[11px] md:text-[12px] font-semibold flex-wrap">
              {[
                { color: '#F59E0B', label: `${BAYS.filter(b => b.status === 'busy').length} ${lang === 'si' ? 'කාර්යබුදු' : 'In Use'}` },
                { color: '#10B981', label: `${BAYS.filter(b => b.status === 'free').length} ${lang === 'si' ? 'නිදහස්' : 'Free'}` },
                { color: '#3B82F6', label: `${BAYS.filter(b => b.status === 'done').length} ${lang === 'si' ? 'නිම' : 'Done'}` },
              ].map(s => (
                <div key={s.label} className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: s.color }} />
                  <span style={{ color: '#64748B' }}>{s.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            {BAYS.map((bay, i) => {
              const meta = BAY_META[bay.status as keyof typeof BAY_META];
              return (
                <motion.div
                  key={bay.id}
                  initial={{ opacity: 0, scale: 0.88 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.32, delay: 0.4 + i * 0.06 }}
                  className={`bay-card bay-${bay.status}`}
                >
                  <p className="text-[10px] font-bold tracking-wider uppercase mb-3"
                    style={{ color: '#3E4E63' }}>
                    {lang === 'si' ? 'බේ' : 'BAY'} {bay.id}
                  </p>
                  <div className="mb-3">{meta.icon}</div>
                  {bay.status !== 'free' ? (
                    <>
                      <p className="text-[13px] font-bold leading-tight" style={{ color: meta.color }}>
                        {bay.vehicle}
                      </p>
                      <p className="text-[11.5px] mt-1 leading-tight" style={{ color: '#8898AA' }}>
                        {bay.job}
                      </p>
                      <p className="text-[11px] mt-0.5 font-semibold" style={{ color: '#3E4E63' }}>
                        {bay.mech}
                      </p>
                    </>
                  ) : (
                    <p className="text-[13px] font-bold" style={{ color: '#10B981' }}>
                      {lang === 'si' ? 'නිදහස්' : 'Free'}
                    </p>
                  )}
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* ── CHARTS ROW ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

          {/* Revenue area chart */}
          <motion.div className="lg:col-span-2 card p-5 lg:p-6"
            initial={{ opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.5 }}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-[15px] font-bold" style={{ color: '#EFF3F8' }}>{T.revenueOverview}</p>
                <p className="text-[12px] mt-0.5" style={{ color: '#3E4E63' }}>
                  {lang === 'si' ? 'ජන – මැයි 2026' : 'Jan – May 2026'}
                </p>
              </div>
              <div className="flex items-center gap-2 text-[12px]">
                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-amber-400" />
                  <span style={{ color: '#64748B' }}>{lang === 'si' ? 'ආදායම' : 'Revenue'}</span>
                </span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={revenueData} margin={{ left: -12, right: 4 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stopColor="#F59E0B" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="#F59E0B" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" tick={{ fill: '#3E4E63', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#3E4E63', fontSize: 10 }} axisLine={false} tickLine={false}
                  tickFormatter={v => `${(v / 1000).toFixed(0)}K`} />
                <Tooltip content={<ChartTip />} cursor={{ stroke: 'rgba(245,158,11,0.12)', strokeWidth: 1 }} />
                <Area type="monotone" dataKey="revenue" stroke="#F59E0B" strokeWidth={2.5}
                  fill="url(#revGrad)"
                  dot={{ fill: '#F59E0B', r: 4, strokeWidth: 0 }}
                  activeDot={{ r: 6, strokeWidth: 2.5, stroke: '#060911', fill: '#F59E0B' }} />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Service pie */}
          <motion.div className="card p-5 lg:p-6"
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.55 }}>
            <p className="text-[15px] font-bold mb-1" style={{ color: '#EFF3F8' }}>{T.serviceTypes}</p>
            <p className="text-[12px] mb-5" style={{ color: '#3E4E63' }}>
              {lang === 'si' ? 'මෙම මාසය' : 'This month'}
            </p>
            <div className="flex justify-center mb-4">
              <ResponsiveContainer width={140} height={140}>
                <PieChart>
                  <Pie data={serviceData} cx="50%" cy="50%"
                    innerRadius={40} outerRadius={62}
                    dataKey="value" paddingAngle={3}
                    startAngle={90} endAngle={450}>
                    {serviceData.map((e) => <Cell key={e.name} fill={e.color} strokeWidth={0} />)}
                  </Pie>
                  <Tooltip
                    formatter={(value: any) => [`${value}%`, '']}
                    contentStyle={{ background: '#131A24', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 10, fontSize: 12 }}
                    itemStyle={{ color: '#EFF3F8' }}
                    labelStyle={{ display: 'none' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2.5">
              {serviceData.map(s => (
                <div key={s.name} className="flex items-center gap-2.5">
                  <div className="w-2 h-2 rounded-sm flex-shrink-0" style={{ background: s.color }} />
                  <span className="text-[12px] flex-1 truncate" style={{ color: '#64748B' }}>{s.name}</span>
                  <div className="w-14 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)' }}>
                    <div className="h-full rounded-full" style={{ width: `${s.value}%`, background: s.color }} />
                  </div>
                  <span className="text-[12px] font-bold w-7 text-right" style={{ color: '#EFF3F8' }}>{s.value}%</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* ── BOTTOM ROW ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

          {/* Today's schedule */}
          <motion.div className="card p-5 lg:p-6"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.65 }}>
            <div className="flex items-center justify-between mb-5">
              <p className="text-[15px] font-bold" style={{ color: '#EFF3F8' }}>{T.todaySchedule}</p>
              <Link to="/appointments" className="text-[12px] font-semibold flex items-center gap-1"
                style={{ color: '#F59E0B' }}>
                {lang === 'si' ? 'සියල්ල' : 'View all'} <ArrowUpRight size={12} />
              </Link>
            </div>
            <div className="space-y-3">
              {todayAppts.map(appt => (
                <div key={appt.id} className="flex items-center gap-3 p-3 rounded-xl"
                  style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
                  <div className="flex-shrink-0 text-center w-12">
                    <p className="text-[14px] font-black" style={{ color: '#EFF3F8' }}>{appt.time}</p>
                    <p className="text-[9.5px]" style={{ color: '#3E4E63' }}>
                      {parseInt(appt.time) < 12 ? 'AM' : 'PM'}
                    </p>
                  </div>
                  <div className="w-px h-9 flex-shrink-0" style={{ background: 'rgba(255,255,255,0.05)' }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold truncate" style={{ color: '#EFF3F8' }}>
                      {appt.customerName}
                    </p>
                    <p className="text-[11.5px] truncate mt-0.5" style={{ color: '#3E4E63' }}>{appt.service}</p>
                  </div>
                  <StatusBadge status={appt.status} />
                </div>
              ))}
            </div>
          </motion.div>

          {/* Mechanic utilization rings */}
          <motion.div className="card p-5 lg:p-6"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.7 }}>
            <div className="flex items-center gap-2.5 mb-5">
              <Activity size={16} color="#F59E0B" />
              <p className="text-[15px] font-bold" style={{ color: '#EFF3F8' }}>{T.mechanicStatus}</p>
            </div>
            <div className="space-y-5">
              {mechanics.map((m) => {
                const pct = Math.min(100, Math.round((m.activeJobs / 4) * 100));
                const color = pct >= 75 ? '#EF4444' : pct >= 50 ? '#F59E0B' : '#10B981';
                return (
                  <Ring key={m.id}
                    pct={pct}
                    color={color}
                    label={m.name}
                    sub={`${m.activeJobs} jobs · ${m.specialty.split(' ')[0]}`}
                  />
                );
              })}
            </div>
          </motion.div>

          {/* Activity feed */}
          <motion.div className="card p-5 lg:p-6"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.75 }}>
            <div className="flex items-center gap-2.5 mb-5">
              <Timer size={16} color="#3B82F6" />
              <p className="text-[15px] font-bold" style={{ color: '#EFF3F8' }}>
                {lang === 'si' ? 'ක්‍රියාකාරකම් ෆීඩ්' : 'Activity Feed'}
              </p>
            </div>
            <div>
              {ACTIVITY.map((item, idx) => (
                <div key={item.id} className="activity-item"
                  style={{ opacity: activityIndex === idx ? 1 : 0.5, transition: 'opacity 0.3s' }}>
                  <div className="activity-dot" style={{ background: item.color }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[12.5px] leading-snug" style={{ color: '#8898AA' }}>
                      {item.text}
                    </p>
                    <p className="text-[10.5px] mt-0.5" style={{ color: '#3E4E63' }}>{item.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* ── Jobs bar + low stock ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <motion.div className="lg:col-span-2 card p-5 lg:p-6"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.8 }}>
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="text-[15px] font-bold" style={{ color: '#EFF3F8' }}>
                  {lang === 'si' ? 'මාසික කාර්ය ප්‍රමාණය' : 'Monthly Job Volume'}
                </p>
                <p className="text-[12px] mt-0.5" style={{ color: '#3E4E63' }}>
                  {lang === 'si' ? 'මාසය අනුව නිම කළ කාර්ය' : 'Total jobs completed per month'}
                </p>
              </div>
              <span className="text-[12px] font-bold px-3 py-1.5 rounded-lg"
                style={{ background: 'rgba(16,185,129,0.1)', color: '#10B981' }}>
                +18.5% YoY
              </span>
            </div>
            <ResponsiveContainer width="100%" height={110}>
              <BarChart data={revenueData} barSize={34}>
                <XAxis dataKey="month" tick={{ fill: '#3E4E63', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip content={<ChartTip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                <Bar dataKey="jobs" radius={[5, 5, 0, 0]}>
                  {revenueData.map((_, i) => (
                    <Cell key={i}
                      fill={i === revenueData.length - 1 ? '#F59E0B' : '#1E3A5F'}
                      opacity={i === revenueData.length - 1 ? 1 : 0.75} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Low stock */}
          <motion.div className="card p-5 lg:p-6"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.85 }}>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: 'rgba(239,68,68,0.1)' }}>
                <Zap size={17} color="#EF4444" />
              </div>
              <div>
                <p className="text-[14px] font-bold" style={{ color: '#EFF3F8' }}>
                  {lang === 'si' ? 'නැවත ඇණවුම' : 'Restock Needed'}
                </p>
                <p className="text-[11.5px]" style={{ color: '#EF4444' }}>
                  {lowStock} {lang === 'si' ? ' අයිතම අවදානමේ' : 'items critical'}
                </p>
              </div>
            </div>
            <div className="space-y-2.5">
              {db.lowStock.map(p => (
                <div key={p.id} className="p-3 rounded-xl"
                  style={{ background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.1)' }}>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-[12.5px] font-semibold truncate flex-1" style={{ color: '#EFF3F8' }}>
                      {p.name.split(' ').slice(0, 3).join(' ')}
                    </p>
                    <Link to="/inventory" className="text-[11px] font-bold ml-2 flex-shrink-0"
                      style={{ color: '#F59E0B' }}>
                      {lang === 'si' ? 'ඇණවුම →' : 'Order →'}
                    </Link>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="flex-1 h-1.5 rounded-full overflow-hidden"
                      style={{ background: 'rgba(255,255,255,0.06)' }}>
                      <div className="h-full rounded-full bg-red-500"
                        style={{ width: `${Math.min(100, (p.stock / Math.max(p.minStock, 1)) * 60)}%` }} />
                    </div>
                    <span className="text-[11px] font-bold" style={{ color: '#EF4444' }}>
                      {p.stock}/{p.minStock}
                    </span>
                  </div>
                </div>
              ))}
              {db.lowStock.length === 0 && (
                <p className="text-[12px] text-center py-4" style={{ color: '#3E4E63' }}>
                  {lang === 'si' ? 'සියලු අයිතම ප්‍රමාණවත්' : 'All items adequately stocked'}
                </p>
              )}
            </div>
          </motion.div>
        </div>

      </div>
    </div>
    </PageWrapper>
  );
}
