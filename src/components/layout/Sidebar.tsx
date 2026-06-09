import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Calendar, ClipboardList, Package,
  Receipt, Users, Settings, Wrench, Bell, ChevronRight,
  Languages, TrendingUp, BarChart2, LogOut,
} from 'lucide-react';
import { useLang } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useLiveClock } from '../../hooks/useLiveClock';
import { useApi } from '../../hooks/useApi';
import { dashboard } from '../../services/api';
import type { DashboardData } from '../../services/api';

const NAV_MAIN = [
  { to: '/',             icon: LayoutDashboard, key: 'dashboard'    as const, end: true  },
  { to: '/appointments', icon: Calendar,         key: 'appointments' as const             },
  { to: '/jobs',         icon: ClipboardList,    key: 'jobCards'     as const             },
  { to: '/inventory',    icon: Package,          key: 'inventory'    as const             },
  { to: '/billing',      icon: Receipt,          key: 'billing'      as const             },
  { to: '/customers',    icon: Users,            key: 'customers'    as const             },
  { to: '/reports',      icon: BarChart2,        key: 'reports'      as const             },
];

const EMPTY: DashboardData = {
  kpis: { todayAppointments: 0, activeJobs: 0, lowStockCount: 0, revenueMtd: 0 },
  revenueData: [], serviceData: [], mechanics: [], lowStock: [], todayAppts: [],
};

function NavItem({ to, icon: Icon, label, badge, end }: {
  to: string; icon: any; label: string; badge?: number; end?: boolean;
}) {
  return (
    <NavLink to={to} end={end} className="block">
      {({ isActive }) => (
        <div
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer relative overflow-hidden transition-all duration-150"
          style={{
            background: isActive
              ? 'linear-gradient(135deg, rgba(245,158,11,0.13) 0%, rgba(245,158,11,0.05) 100%)'
              : 'transparent',
            border: `1px solid ${isActive ? 'rgba(245,158,11,0.22)' : 'transparent'}`,
          }}
          onMouseEnter={e => {
            if (!isActive) {
              const el = e.currentTarget as HTMLDivElement;
              el.style.background = 'rgba(255,255,255,0.04)';
              el.style.borderColor = 'rgba(255,255,255,0.08)';
            }
          }}
          onMouseLeave={e => {
            if (!isActive) {
              const el = e.currentTarget as HTMLDivElement;
              el.style.background = 'transparent';
              el.style.borderColor = 'transparent';
            }
          }}
        >
          {isActive && (
            <motion.div
              layoutId="activeBar"
              className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r-full"
              style={{ background: '#F59E0B' }}
            />
          )}
          <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: isActive ? 'rgba(245,158,11,0.2)' : 'rgba(255,255,255,0.04)' }}>
            <Icon size={14} color={isActive ? '#F59E0B' : '#475569'} strokeWidth={isActive ? 2.5 : 2} />
          </div>
          <span className="text-[13px] flex-1 leading-none"
            style={{ fontWeight: isActive ? 700 : 500, color: isActive ? '#EFF3F8' : '#64748B' }}>
            {label}
          </span>
          {badge ? (
            <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full flex-shrink-0"
              style={{
                background: isActive ? 'rgba(245,158,11,0.25)' : 'rgba(255,255,255,0.08)',
                color: isActive ? '#F59E0B' : '#475569',
              }}>
              {badge}
            </span>
          ) : isActive ? <ChevronRight size={11} color="#F59E0B" /> : null}
        </div>
      )}
    </NavLink>
  );
}

export default function Sidebar() {
  const { T, lang, toggle } = useLang();
  const { logout } = useAuth();
  const now = useLiveClock();
  const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });

  const { data: dash } = useApi(dashboard.get, EMPTY);
  const { activeJobs, todayAppointments, revenueMtd } = dash.kpis;

  return (
    <motion.aside
      initial={{ x: -270 }}
      animate={{ x: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="sidebar-aside hidden lg:flex fixed left-0 top-0 h-full flex-col z-50 select-none"
      style={{
        width: 260,
        background: 'linear-gradient(180deg, #090E1C 0%, #060911 55%, #040710 100%)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      {/* ── BRAND ─────────────────────────────────────── */}
      <div className="px-5 pt-5 pb-4">
        <div className="flex justify-end mb-3">
          <div className="relative">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.94 }}
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.07)' }}
              aria-label="Notifications"
            >
              <Bell size={14} color="#64748B" />
            </motion.button>
            {dash.kpis.lowStockCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #F59E0B, #D97706)', boxShadow: '0 2px 6px rgba(245,158,11,0.5)' }}>
                <span className="text-[9px] font-black" style={{ color: '#060911' }}>
                  {dash.kpis.lowStockCount}
                </span>
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4 mb-4">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ duration: 0.65, delay: 0.2, type: 'spring', stiffness: 180 }}
            className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0"
            style={{
              background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
              boxShadow: '0 0 28px rgba(245,158,11,0.5), 0 8px 20px rgba(0,0,0,0.4)',
            }}
          >
            <Wrench size={26} color="#050810" strokeWidth={2.5} />
          </motion.div>
          <motion.div initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.35 }}>
            <div className="text-[28px] font-black leading-none tracking-tight" style={{ color: '#EFF3F8' }}>
              අසංක
            </div>
            <div className="text-[17px] font-bold mt-0.5 leading-none" style={{ color: '#F59E0B' }}>
              මෝටර්ස්
            </div>
            <div className="text-[9px] font-semibold mt-1.5 uppercase tracking-[2px]" style={{ color: '#2A3A50' }}>
              Tri-Wheel &amp; Bike Service
            </div>
          </motion.div>
        </div>

        <div className="flex items-center justify-between px-3 py-2.5 rounded-xl"
          style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.1)' }}>
          <div className="flex items-center gap-2">
            <span className="live-dot" />
            <span className="text-[11px] font-semibold" style={{ color: '#10B981' }}>{T.liveSystem}</span>
          </div>
          <span className="text-[12px] font-black mono-num" style={{ color: '#10B981' }}>{timeStr}</span>
        </div>
      </div>

      {/* ── NAVIGATION ────────────────────────────────── */}
      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
        <p className="px-3 mb-2 text-[9.5px] font-bold tracking-[2.5px] uppercase" style={{ color: '#1A2637' }}>
          NAVIGATION
        </p>
        {NAV_MAIN.map(({ to, icon, key, end }, idx) => (
          <motion.div
            key={to}
            initial={{ opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.32, delay: 0.15 + idx * 0.055 }}
          >
            <NavItem
              to={to}
              icon={icon}
              label={T[key]}
              end={end}
              badge={
                to === '/appointments' ? (todayAppointments > 0 ? todayAppointments : undefined)
                : to === '/jobs' ? (activeJobs > 0 ? activeJobs : undefined)
                : undefined
              }
            />
          </motion.div>
        ))}
      </nav>

      {/* ── TODAY SNAPSHOT ────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.65 }}
        className="mx-3 mb-2 rounded-2xl overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(245,158,11,0.07) 0%, rgba(245,158,11,0.03) 100%)',
          border: '1px solid rgba(245,158,11,0.12)',
        }}
      >
        <div className="px-4 pt-3 pb-3">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[9.5px] font-bold tracking-[2px] uppercase" style={{ color: '#F59E0B' }}>{T.today}</p>
            <TrendingUp size={12} color="#F59E0B" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[
              { value: activeJobs,          label: lang === 'en' ? 'Active Jobs'   : 'සක්‍රීය', color: '#F59E0B' },
              { value: todayAppointments,   label: lang === 'en' ? 'Appointments'  : 'හමුවීම්', color: '#3B82F6' },
              { value: dash.kpis.lowStockCount, label: lang === 'en' ? 'Low Stock' : 'අඩු තොගය', color: '#EF4444' },
              { value: dash.todayAppts.length, label: lang === 'en' ? 'Today Appts' : 'අද හමු', color: '#8B5CF6' },
            ].map((s, i) => (
              <div key={i} className="flex items-center gap-2 px-2 py-1.5 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.025)' }}>
                <div className="text-[20px] font-black leading-none mono-num" style={{ color: s.color }}>{s.value}</div>
                <div className="text-[9.5px] font-semibold leading-tight" style={{ color: '#3E4E63' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="px-4 py-2.5 border-t" style={{ borderColor: 'rgba(245,158,11,0.1)' }}>
          <div className="flex items-center justify-between">
            <span className="text-[10.5px] font-semibold" style={{ color: '#3E4E63' }}>
              {lang === 'en' ? "Revenue MTD" : 'මාස ආදායම'}
            </span>
            <span className="text-[13px] font-black" style={{ color: '#F59E0B' }}>
              Rs. {revenueMtd.toLocaleString()}
            </span>
          </div>
        </div>
      </motion.div>

      {/* ── LANGUAGE TOGGLE ───────────────────────────── */}
      <div className="px-3 pb-1">
        <button
          onClick={toggle}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all"
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
          onMouseEnter={e => {
            const el = e.currentTarget as HTMLButtonElement;
            el.style.borderColor = 'rgba(245,158,11,0.2)';
            el.style.background = 'rgba(245,158,11,0.05)';
          }}
          onMouseLeave={e => {
            const el = e.currentTarget as HTMLButtonElement;
            el.style.borderColor = 'rgba(255,255,255,0.06)';
            el.style.background = 'rgba(255,255,255,0.03)';
          }}
        >
          <Languages size={14} color="#64748B" />
          <span className="text-[12.5px] font-semibold flex-1 text-left" style={{ color: '#4B5563' }}>
            {lang === 'en' ? 'Switch to සිංහල' : 'Switch to English'}
          </span>
          <div className="relative flex items-center rounded-full flex-shrink-0"
            style={{
              width: 34, height: 19,
              background: lang === 'si' ? 'linear-gradient(135deg, #F59E0B, #D97706)' : 'rgba(255,255,255,0.1)',
              padding: 2,
              justifyContent: lang === 'si' ? 'flex-end' : 'flex-start',
              transition: 'all 0.3s',
            }}>
            <div className="w-3.5 h-3.5 rounded-full" style={{ background: '#fff', boxShadow: '0 1px 4px rgba(0,0,0,0.3)' }} />
          </div>
        </button>
      </div>

      {/* ── LOGOUT ────────────────────────────────────── */}
      <div className="px-3 pb-1">
        <button
          onClick={logout}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all"
          style={{ background: 'rgba(239,68,68,0.04)', border: '1px solid rgba(239,68,68,0.08)' }}
          onMouseEnter={e => {
            const el = e.currentTarget as HTMLButtonElement;
            el.style.background = 'rgba(239,68,68,0.09)';
            el.style.borderColor = 'rgba(239,68,68,0.2)';
          }}
          onMouseLeave={e => {
            const el = e.currentTarget as HTMLButtonElement;
            el.style.background = 'rgba(239,68,68,0.04)';
            el.style.borderColor = 'rgba(239,68,68,0.08)';
          }}
        >
          <div className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: 'rgba(239,68,68,0.1)' }}>
            <LogOut size={13} color="#F87171" />
          </div>
          <span className="text-[12.5px] font-semibold" style={{ color: '#F87171' }}>Sign Out</span>
        </button>
      </div>

      {/* ── SETTINGS LINK ─────────────────────────────── */}
      <div className="px-3 pb-5 pt-1">
        <NavLink to="/settings">
          {({ isActive }) => (
            <div
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all cursor-pointer"
              style={{
                background: isActive ? 'rgba(245,158,11,0.08)' : 'transparent',
                color: isActive ? '#64748B' : '#2A3A50',
              }}
              onMouseEnter={e => {
                if (!isActive) {
                  const el = e.currentTarget as HTMLDivElement;
                  el.style.background = 'rgba(255,255,255,0.04)';
                  el.style.color = '#64748B';
                }
              }}
              onMouseLeave={e => {
                if (!isActive) {
                  const el = e.currentTarget as HTMLDivElement;
                  el.style.background = 'transparent';
                  el.style.color = '#2A3A50';
                }
              }}
            >
              <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{ background: isActive ? 'rgba(245,158,11,0.15)' : 'rgba(255,255,255,0.04)' }}>
                <Settings size={13} color={isActive ? '#F59E0B' : 'currentColor'} />
              </div>
              <span className="text-[13px] font-medium">{T.settings}</span>
              <span className="ml-auto text-[9px] font-semibold px-1.5 py-0.5 rounded"
                style={{ background: 'rgba(255,255,255,0.05)', color: '#3E4E63' }}>
                v2.0
              </span>
            </div>
          )}
        </NavLink>
      </div>
    </motion.aside>
  );
}
