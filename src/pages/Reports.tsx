import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import {
  TrendingUp, TrendingDown, Wrench, Users, Receipt,
  Package, Award, ArrowUpRight, ArrowDownRight,
  BarChart2, PieChart as PieIcon, ListChecks,
} from 'lucide-react';
import Header from '../components/layout/Header';
import PageWrapper from '../components/layout/PageWrapper';
import { useLang } from '../context/LanguageContext';
import { useApi } from '../hooks/useApi';
import { reportsApi } from '../services/api';
import type { ReportSummary, RevenueRow, ServiceReport, MechanicReport, PartReport } from '../services/api';

/* ── Chart tooltip ── */
function ChartTip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="card-raised rounded-xl px-4 py-3 shadow-2xl"
      style={{ border: '1px solid rgba(245,158,11,0.2)', minWidth: 150 }}>
      <p className="text-[11px] font-semibold mb-2" style={{ color: '#64748B' }}>{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} className="text-[14px] font-bold" style={{ color: p.color || '#F59E0B' }}>
          {p.dataKey === 'revenue' ? `Rs. ${Number(p.value).toLocaleString()}` : p.value}
        </p>
      ))}
    </div>
  );
}

/* ── Summary KPI card ── */
function KpiCard({ title, value, sub, icon, color, trend, trendLabel }: {
  title: string; value: string; sub?: string; icon: React.ReactNode;
  color: string; trend?: number | null; trendLabel?: string;
}) {
  const up = (trend ?? 0) >= 0;
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-5 relative overflow-hidden"
    >
      <div className="absolute -right-6 -top-6 w-28 h-28 rounded-full blur-2xl pointer-events-none"
        style={{ background: color, opacity: 0.07 }} />
      <div className="relative">
        <div className="flex items-start justify-between mb-4">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: color + '18', border: `1px solid ${color}25` }}>
            {icon}
          </div>
          {trend !== null && trend !== undefined && (
            <div className="flex items-center gap-1 px-2 py-1 rounded-lg"
              style={{ background: up ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)' }}>
              {up ? <ArrowUpRight size={11} color="#10B981" /> : <ArrowDownRight size={11} color="#EF4444" />}
              <span className="text-[11px] font-bold" style={{ color: up ? '#10B981' : '#EF4444' }}>
                {Math.abs(trend)}%
              </span>
            </div>
          )}
        </div>
        <p className="text-[11px] font-semibold uppercase tracking-widest mb-1" style={{ color: '#3E4E63' }}>{title}</p>
        <p className="text-[26px] font-black leading-none mono-num" style={{ color: '#EFF3F8' }}>{value}</p>
        {sub && <p className="text-[11px] mt-1" style={{ color: '#64748B' }}>{sub}</p>}
        {trendLabel && <p className="text-[11px] mt-0.5" style={{ color: '#3E4E63' }}>{trendLabel}</p>}
      </div>
    </motion.div>
  );
}

const COLORS = ['#F59E0B', '#3B82F6', '#10B981', '#8B5CF6', '#EF4444', '#F97316', '#06B6D4', '#84CC16', '#EC4899', '#A78BFA'];

type Tab = 'overview' | 'services' | 'mechanics' | 'parts';

export default function Reports() {
  const { T, lang } = useLang();
  const [tab, setTab] = useState<Tab>('overview');

  const { data: summary, loading: l1 } = useApi(reportsApi.summary, null as unknown as ReportSummary);
  const { data: revenue, loading: l2 } = useApi(reportsApi.revenue, [] as RevenueRow[]);
  const { data: services, loading: l3 } = useApi(reportsApi.services, [] as ServiceReport[]);
  const { data: mechanics, loading: l4 } = useApi(reportsApi.mechanics, [] as MechanicReport[]);
  const { data: partsData, loading: l5 } = useApi(reportsApi.parts, [] as PartReport[]);

  const loading = l1 || l2 || l3 || l4 || l5;

  const tabs = [
    { id: 'overview' as Tab,  icon: BarChart2,   labelEn: 'Overview',    labelSi: 'දළ විශ්ලේෂණය' },
    { id: 'services' as Tab,  icon: PieIcon,     labelEn: 'Services',    labelSi: 'සේවා' },
    { id: 'mechanics' as Tab, icon: Wrench,      labelEn: 'Mechanics',   labelSi: 'මෙකැනික්' },
    { id: 'parts' as Tab,     icon: Package,     labelEn: 'Parts',       labelSi: 'කොටස්' },
  ];

  return (
    <PageWrapper>
      <div className="page">
        <Header
          title={T.reports}
          subtitle={lang === 'si' ? 'ව්‍යාපාර ක්‍රියාකාරිත්වය විශ්ලේෂණය' : 'Business performance analytics'}
          breadcrumb={T.reports}
        />

        <div className="page-content space-y-6">

          {/* Tab bar */}
          <div className="chips-row">
            {tabs.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`chip flex items-center gap-2 ${tab === t.id ? 'active' : ''}`}
              >
                <t.icon size={12} />
                {lang === 'si' ? t.labelSi : t.labelEn}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="card rounded-2xl p-5 h-28 shimmer-bar" />
              ))}
            </div>
          ) : (
            <>
              {/* ── OVERVIEW ── */}
              {tab === 'overview' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                  {/* KPI cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <KpiCard
                      title={T.totalRevenue}
                      value={`Rs. ${((summary?.totalRevenue ?? 0) / 1000).toFixed(0)}K`}
                      sub={lang === 'si' ? 'ගෙවූ ඉන්වොයිස් සිට' : 'From paid invoices'}
                      icon={<TrendingUp size={17} color="#F59E0B" strokeWidth={2.5} />}
                      color="#F59E0B"
                      trend={summary?.momChange ?? null}
                      trendLabel={T.vsLastMonth}
                    />
                    <KpiCard
                      title={lang === 'si' ? 'ගනුදෙනුකරුවන්' : 'Total Customers'}
                      value={String(summary?.totalCustomers ?? 0)}
                      icon={<Users size={17} color="#3B82F6" strokeWidth={2.5} />}
                      color="#3B82F6"
                    />
                    <KpiCard
                      title={lang === 'si' ? 'මුළු කාර්ය' : 'Total Jobs'}
                      value={String(summary?.totalJobs ?? 0)}
                      sub={`${summary?.completedToday ?? 0} ${lang === 'si' ? 'අද නිම' : 'completed today'}`}
                      icon={<Wrench size={17} color="#8B5CF6" strokeWidth={2.5} />}
                      color="#8B5CF6"
                    />
                    <KpiCard
                      title={T.avgJobValue}
                      value={`Rs. ${(summary?.avgInvoiceValue ?? 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
                      icon={<Receipt size={17} color="#10B981" strokeWidth={2.5} />}
                      color="#10B981"
                    />
                  </div>

                  {/* Month comparison */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="card p-5">
                      <p className="section-title mb-3">{T.revenueThisMonth}</p>
                      <p className="text-[30px] font-black mono-num" style={{ color: '#F59E0B' }}>
                        Rs. {((summary?.revenueThisMonth ?? 0)).toLocaleString()}
                      </p>
                      {summary?.momChange !== null && summary?.momChange !== undefined && (
                        <div className="flex items-center gap-2 mt-2">
                          {(summary.momChange ?? 0) >= 0
                            ? <TrendingUp size={14} color="#10B981" />
                            : <TrendingDown size={14} color="#EF4444" />}
                          <span className="text-[13px] font-semibold"
                            style={{ color: (summary.momChange ?? 0) >= 0 ? '#10B981' : '#EF4444' }}>
                            {Math.abs(summary.momChange)}% {T.vsLastMonth}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="card p-5">
                      <p className="section-title mb-3">{T.revenueLastMonth}</p>
                      <p className="text-[30px] font-black mono-num" style={{ color: '#64748B' }}>
                        Rs. {((summary?.revenueLastMonth ?? 0)).toLocaleString()}
                      </p>
                      <p className="text-[12px] mt-2" style={{ color: '#3E4E63' }}>
                        {summary?.totalPaidInvoices ?? 0} {lang === 'si' ? 'ගෙවූ ඉන්වොයිස්' : 'paid invoices total'}
                      </p>
                    </div>
                  </div>

                  {/* Revenue chart */}
                  <div className="card p-5 lg:p-6">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <p className="text-[15px] font-bold" style={{ color: '#EFF3F8' }}>{T.revenueReport}</p>
                        <p className="text-[12px] mt-0.5" style={{ color: '#3E4E63' }}>{T.last12Months}</p>
                      </div>
                    </div>
                    <ResponsiveContainer width="100%" height={220}>
                      <AreaChart data={revenue} margin={{ left: -8, right: 4 }}>
                        <defs>
                          <linearGradient id="rGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#F59E0B" stopOpacity={0.22} />
                            <stop offset="100%" stopColor="#F59E0B" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="month" tick={{ fill: '#3E4E63', fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: '#3E4E63', fontSize: 10 }} axisLine={false} tickLine={false}
                          tickFormatter={v => `${(v / 1000).toFixed(0)}K`} />
                        <Tooltip content={<ChartTip />} cursor={{ stroke: 'rgba(245,158,11,0.12)', strokeWidth: 1 }} />
                        <Area type="monotone" dataKey="revenue" stroke="#F59E0B" strokeWidth={2.5}
                          fill="url(#rGrad)"
                          dot={{ fill: '#F59E0B', r: 4, strokeWidth: 0 }}
                          activeDot={{ r: 6, strokeWidth: 2.5, stroke: '#060911', fill: '#F59E0B' }} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Job count bar */}
                  <div className="card p-5 lg:p-6">
                    <p className="text-[15px] font-bold mb-4" style={{ color: '#EFF3F8' }}>
                      {lang === 'si' ? 'මාසික කාර්ය ප්‍රමාණය' : 'Monthly Job Volume'}
                    </p>
                    <ResponsiveContainer width="100%" height={120}>
                      <BarChart data={revenue} barSize={30}>
                        <XAxis dataKey="month" tick={{ fill: '#3E4E63', fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis hide />
                        <Tooltip content={<ChartTip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                        <Bar dataKey="jobCount" radius={[5, 5, 0, 0]}>
                          {revenue.map((_, i) => (
                            <Cell key={i}
                              fill={i === revenue.length - 1 ? '#F59E0B' : '#1E3A5F'}
                              opacity={i === revenue.length - 1 ? 1 : 0.75} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </motion.div>
              )}

              {/* ── SERVICES ── */}
              {tab === 'services' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
                  <div className="card rounded-2xl overflow-hidden">
                    <div className="px-6 py-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                      <p className="text-[15px] font-bold" style={{ color: '#EFF3F8' }}>{T.topServices}</p>
                      <p className="text-[12px] mt-0.5" style={{ color: '#3E4E63' }}>
                        {lang === 'si' ? 'ඇපොයින්ට්මන්ට් ගණනින්' : 'Ranked by appointment count'}
                      </p>
                    </div>
                    {services.length === 0 ? (
                      <div className="py-12 text-center">
                        <ListChecks size={28} color="#1E2A3D" className="mx-auto mb-3" />
                        <p className="text-[13px]" style={{ color: '#3E4E63' }}>{T.noReportData}</p>
                      </div>
                    ) : (
                      <>
                        {/* Bar chart */}
                        <div className="px-6 pt-5 pb-2">
                          <ResponsiveContainer width="100%" height={180}>
                            <BarChart data={services.slice(0, 8)} layout="vertical" margin={{ left: 0, right: 60 }}>
                              <XAxis type="number" hide />
                              <YAxis type="category" dataKey={lang === 'si' ? 'nameSi' : 'name'}
                                tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false}
                                width={160} />
                              <Tooltip
                                formatter={(v: any) => [v, lang === 'si' ? 'ගණන' : 'Count']}
                                contentStyle={{ background: '#131A24', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 10, fontSize: 12 }}
                                itemStyle={{ color: '#EFF3F8' }}
                              />
                              <Bar dataKey="count" radius={[0, 5, 5, 0]}>
                                {services.slice(0, 8).map((_, i) => (
                                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                ))}
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>

                        {/* Table */}
                        <div className="table-scroll">
                          <table className="data-table" style={{ minWidth: 500 }}>
                            <thead>
                              <tr>
                                <th>#</th>
                                <th>{lang === 'si' ? 'සේවාව' : 'Service'}</th>
                                <th style={{ textAlign: 'right' }}>{T.invoiceCount}</th>
                                <th style={{ textAlign: 'right' }}>{lang === 'si' ? 'ආදායම' : 'Revenue'}</th>
                              </tr>
                            </thead>
                            <tbody>
                              {services.map((s, i) => (
                                <tr key={i}>
                                  <td>
                                    <span className="text-[12px] font-bold" style={{ color: COLORS[i % COLORS.length] }}>
                                      #{i + 1}
                                    </span>
                                  </td>
                                  <td>
                                    <div className="flex items-center gap-2.5">
                                      <div className="w-2 h-2 rounded-sm flex-shrink-0"
                                        style={{ background: COLORS[i % COLORS.length] }} />
                                      <span className="text-[13px] font-semibold" style={{ color: '#EFF3F8' }}>
                                        {lang === 'si' ? s.nameSi : s.name}
                                      </span>
                                    </div>
                                  </td>
                                  <td style={{ textAlign: 'right' }}>
                                    <span className="text-[13px] font-bold" style={{ color: '#EFF3F8' }}>{s.count}</span>
                                  </td>
                                  <td style={{ textAlign: 'right' }}>
                                    <span className="text-[13px] font-semibold" style={{ color: '#F59E0B' }}>
                                      Rs. {s.revenue.toLocaleString()}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </>
                    )}
                  </div>
                </motion.div>
              )}

              {/* ── MECHANICS ── */}
              {tab === 'mechanics' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
                  {mechanics.length === 0 ? (
                    <div className="card rounded-2xl py-16 text-center">
                      <Wrench size={28} color="#1E2A3D" className="mx-auto mb-3" />
                      <p className="text-[13px]" style={{ color: '#3E4E63' }}>{T.noReportData}</p>
                    </div>
                  ) : (
                    <>
                      {/* Performance cards */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {mechanics.map((m, i) => {
                          const completionRate = m.totalJobs > 0
                            ? Math.round((m.completedJobs / m.totalJobs) * 100) : 0;
                          const color = completionRate >= 80 ? '#10B981' : completionRate >= 60 ? '#F59E0B' : '#EF4444';
                          return (
                            <motion.div
                              key={m.id}
                              initial={{ opacity: 0, y: 18 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.07 }}
                              className="card p-5"
                            >
                              <div className="flex items-center gap-3 mb-4">
                                <div className="w-11 h-11 rounded-xl flex items-center justify-center font-black text-[13px]"
                                  style={{ background: COLORS[i % COLORS.length] + '18', color: COLORS[i % COLORS.length] }}>
                                  {m.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                                </div>
                                <div>
                                  <p className="text-[14px] font-bold" style={{ color: '#EFF3F8' }}>{m.name}</p>
                                  <p className="text-[11px]" style={{ color: '#3E4E63' }}>
                                    {m.specializations?.join(', ') || 'General'}
                                  </p>
                                </div>
                              </div>

                              {/* Completion ring */}
                              <div className="flex items-center gap-4 mb-4">
                                <div className="relative w-14 h-14 flex-shrink-0">
                                  <svg width="56" height="56" viewBox="0 0 56 56" style={{ transform: 'rotate(-90deg)' }}>
                                    <circle cx="28" cy="28" r="22" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4.5" />
                                    <circle cx="28" cy="28" r="22" fill="none" stroke={color} strokeWidth="4.5"
                                      strokeLinecap="round"
                                      strokeDasharray={2 * Math.PI * 22}
                                      strokeDashoffset={2 * Math.PI * 22 * (1 - completionRate / 100)} />
                                  </svg>
                                  <div className="absolute inset-0 flex items-center justify-center">
                                    <span className="text-[11px] font-black" style={{ color }}>{completionRate}%</span>
                                  </div>
                                </div>
                                <div>
                                  <p className="text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: '#3E4E63' }}>
                                    {T.completionRate}
                                  </p>
                                  <p className="text-[12px]" style={{ color: '#64748B' }}>
                                    {m.completedJobs} / {m.totalJobs} {lang === 'si' ? 'කාර්ය' : 'jobs'}
                                  </p>
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-2 p-3 rounded-xl"
                                style={{ background: 'rgba(255,255,255,0.025)' }}>
                                <div>
                                  <p className="text-[10px] uppercase tracking-wider font-semibold" style={{ color: '#3E4E63' }}>
                                    {lang === 'si' ? 'සක්‍රීය' : 'Active'}
                                  </p>
                                  <p className="text-[18px] font-black" style={{ color: '#8B5CF6' }}>{m.activeJobs}</p>
                                </div>
                                <div>
                                  <p className="text-[10px] uppercase tracking-wider font-semibold" style={{ color: '#3E4E63' }}>
                                    {lang === 'si' ? 'ආදායම' : 'Revenue'}
                                  </p>
                                  <p className="text-[13px] font-bold" style={{ color: '#F59E0B' }}>
                                    Rs.{(m.revenueGenerated / 1000).toFixed(0)}K
                                  </p>
                                </div>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>

                      {/* Summary table */}
                      <div className="card rounded-2xl overflow-hidden table-scroll">
                        <table className="data-table" style={{ minWidth: 600 }}>
                          <thead>
                            <tr>
                              <th>{lang === 'si' ? 'මෙකැනික්' : 'Mechanic'}</th>
                              <th style={{ textAlign: 'right' }}>{lang === 'si' ? 'මුළු කාර්ය' : 'Total Jobs'}</th>
                              <th style={{ textAlign: 'right' }}>{T.jobsCompleted}</th>
                              <th style={{ textAlign: 'right' }}>{lang === 'si' ? 'සක්‍රීය' : 'Active'}</th>
                              <th style={{ textAlign: 'right' }}>{T.revenueGenerated}</th>
                              <th style={{ textAlign: 'right' }}>{T.completionRate}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {mechanics.map((m, i) => {
                              const rate = m.totalJobs > 0 ? Math.round((m.completedJobs / m.totalJobs) * 100) : 0;
                              const col = rate >= 80 ? '#10B981' : rate >= 60 ? '#F59E0B' : '#EF4444';
                              return (
                                <tr key={m.id}>
                                  <td>
                                    <div className="flex items-center gap-2.5">
                                      <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-black flex-shrink-0"
                                        style={{ background: COLORS[i % COLORS.length] + '18', color: COLORS[i % COLORS.length] }}>
                                        {m.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                                      </div>
                                      <div>
                                        <p className="text-[13px] font-semibold" style={{ color: '#EFF3F8' }}>{m.name}</p>
                                        <p className="text-[11px]" style={{ color: '#3E4E63' }}>
                                          {m.specializations?.slice(0, 2).join(', ') || '—'}
                                        </p>
                                      </div>
                                    </div>
                                  </td>
                                  <td style={{ textAlign: 'right' }}>
                                    <span className="text-[13px]" style={{ color: '#64748B' }}>{m.totalJobs}</span>
                                  </td>
                                  <td style={{ textAlign: 'right' }}>
                                    <span className="text-[13px] font-bold" style={{ color: '#10B981' }}>{m.completedJobs}</span>
                                  </td>
                                  <td style={{ textAlign: 'right' }}>
                                    <span className="text-[13px]" style={{ color: '#8B5CF6' }}>{m.activeJobs}</span>
                                  </td>
                                  <td style={{ textAlign: 'right' }}>
                                    <span className="text-[13px] font-bold" style={{ color: '#F59E0B' }}>
                                      Rs. {m.revenueGenerated.toLocaleString()}
                                    </span>
                                  </td>
                                  <td style={{ textAlign: 'right' }}>
                                    <div className="flex items-center justify-end gap-2">
                                      <div className="w-16 h-1.5 rounded-full overflow-hidden"
                                        style={{ background: 'rgba(255,255,255,0.06)' }}>
                                        <div className="h-full rounded-full" style={{ width: `${rate}%`, background: col }} />
                                      </div>
                                      <span className="text-[12px] font-bold w-9" style={{ color: col }}>{rate}%</span>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}
                </motion.div>
              )}

              {/* ── PARTS ── */}
              {tab === 'parts' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
                  <div className="card rounded-2xl overflow-hidden">
                    <div className="px-6 py-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                      <div className="flex items-center gap-2">
                        <Award size={16} color="#F59E0B" />
                        <p className="text-[15px] font-bold" style={{ color: '#EFF3F8' }}>{T.mostUsedParts}</p>
                      </div>
                    </div>
                    {partsData.length === 0 ? (
                      <div className="py-12 text-center">
                        <Package size={28} color="#1E2A3D" className="mx-auto mb-3" />
                        <p className="text-[13px]" style={{ color: '#3E4E63' }}>{T.noReportData}</p>
                      </div>
                    ) : (
                      <>
                        <div className="px-6 pt-5 pb-2">
                          <ResponsiveContainer width="100%" height={200}>
                            <BarChart data={partsData.slice(0, 8)} margin={{ left: 0, right: 10 }}>
                              <XAxis dataKey="name" tick={{ fill: '#64748B', fontSize: 10 }}
                                axisLine={false} tickLine={false}
                                tickFormatter={v => v.length > 12 ? v.slice(0, 12) + '…' : v} />
                              <YAxis hide />
                              <Tooltip
                                formatter={(v: any, name: any) => [v, name === 'totalUsed' ? (lang === 'si' ? 'ගණන' : 'Count') : 'Revenue']}
                                contentStyle={{ background: '#131A24', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 10, fontSize: 12 }}
                                itemStyle={{ color: '#EFF3F8' }}
                              />
                              <Bar dataKey="totalUsed" radius={[4, 4, 0, 0]}>
                                {partsData.slice(0, 8).map((_, i) => (
                                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                ))}
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                        <div className="table-scroll">
                          <table className="data-table" style={{ minWidth: 550 }}>
                            <thead>
                              <tr>
                                <th>#</th>
                                <th>{lang === 'si' ? 'කොටස' : 'Part'}</th>
                                <th>{T.category}</th>
                                <th style={{ textAlign: 'right' }}>{T.timesUsed}</th>
                                <th style={{ textAlign: 'right' }}>
                                  {lang === 'si' ? 'ආදායම' : 'Revenue'}
                                </th>
                                <th style={{ textAlign: 'right' }}>{T.margin}</th>
                              </tr>
                            </thead>
                            <tbody>
                              {partsData.map((p, i) => {
                                const margin = p.unitPrice > 0
                                  ? Math.round(((p.unitPrice - p.costPrice) / p.unitPrice) * 100) : 0;
                                return (
                                  <tr key={i}>
                                    <td>
                                      <span className="text-[12px] font-bold" style={{ color: COLORS[i % COLORS.length] }}>
                                        #{i + 1}
                                      </span>
                                    </td>
                                    <td>
                                      <p className="text-[13px] font-semibold" style={{ color: '#EFF3F8' }}>{p.name}</p>
                                    </td>
                                    <td>
                                      <span className="chip" style={{ fontSize: 11, height: 22, cursor: 'default' }}>
                                        {p.category}
                                      </span>
                                    </td>
                                    <td style={{ textAlign: 'right' }}>
                                      <span className="text-[13px] font-bold" style={{ color: '#EFF3F8' }}>{p.totalUsed}</span>
                                    </td>
                                    <td style={{ textAlign: 'right' }}>
                                      <span className="text-[13px] font-semibold" style={{ color: '#F59E0B' }}>
                                        Rs. {p.revenue.toLocaleString()}
                                      </span>
                                    </td>
                                    <td style={{ textAlign: 'right' }}>
                                      <span className="text-[12px] font-bold" style={{ color: '#10B981' }}>
                                        {margin}%
                                      </span>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Summary stats */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="card p-4">
                      <p className="section-title">{lang === 'si' ? 'හොදම කොටස' : 'Top Part'}</p>
                      <p className="text-[15px] font-bold mt-1" style={{ color: '#EFF3F8' }}>
                        {partsData[0]?.name?.split(' ').slice(0, 2).join(' ') || '—'}
                      </p>
                      <p className="text-[12px]" style={{ color: '#3E4E63' }}>
                        {partsData[0]?.totalUsed ?? 0} {lang === 'si' ? 'වතාවක්' : 'times'}
                      </p>
                    </div>
                    <div className="card p-4">
                      <p className="section-title">{lang === 'si' ? 'හොද ලාභ' : 'Best Margin'}</p>
                      {(() => {
                        const best = [...partsData].sort((a, b) => {
                          const am = a.unitPrice > 0 ? (a.unitPrice - a.costPrice) / a.unitPrice : 0;
                          const bm = b.unitPrice > 0 ? (b.unitPrice - b.costPrice) / b.unitPrice : 0;
                          return bm - am;
                        })[0];
                        const m = best && best.unitPrice > 0
                          ? Math.round(((best.unitPrice - best.costPrice) / best.unitPrice) * 100) : 0;
                        return (
                          <>
                            <p className="text-[15px] font-bold mt-1" style={{ color: '#EFF3F8' }}>
                              {best?.name?.split(' ').slice(0, 2).join(' ') || '—'}
                            </p>
                            <p className="text-[12px]" style={{ color: '#10B981' }}>{m}% margin</p>
                          </>
                        );
                      })()}
                    </div>
                    <div className="card p-4">
                      <p className="section-title">{lang === 'si' ? 'ව්‍යාපාරික ලාභ' : 'Parts Revenue'}</p>
                      <p className="text-[15px] font-bold mt-1" style={{ color: '#F59E0B' }}>
                        Rs. {partsData.reduce((a, p) => a + p.revenue, 0).toLocaleString()}
                      </p>
                    </div>
                    <div className="card p-4">
                      <p className="section-title">{lang === 'si' ? 'කොටස් වර්ග' : 'Categories'}</p>
                      <p className="text-[15px] font-bold mt-1" style={{ color: '#3B82F6' }}>
                        {new Set(partsData.map(p => p.category)).size}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </>
          )}
        </div>
      </div>
    </PageWrapper>
  );
}
