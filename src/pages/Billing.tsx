import { useState, useEffect } from 'react';
import { X, Printer, Eye, CheckCircle, Clock, Receipt, Search, CreditCard, Banknote, Smartphone } from 'lucide-react';
import toast from 'react-hot-toast';
import Header from '../components/layout/Header';
import PageWrapper from '../components/layout/PageWrapper';
import StatusBadge from '../components/ui/StatusBadge';
import { useLang } from '../context/LanguageContext';
import type { Invoice, PaymentStatus } from '../types';
import { useApi } from '../hooks/useApi';
import { invoices as invApi } from '../services/api';

const PAYMENT_METHODS = [
  { id: 'Cash',   icon: Banknote,    color: '#10B981' },
  { id: 'Card',   icon: CreditCard,  color: '#3B82F6' },
  { id: 'Bank',   icon: Receipt,     color: '#8B5CF6' },
  { id: 'Online', icon: Smartphone,  color: '#F59E0B' },
];

function escHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function printA4(inv: Invoice) {
  const win = window.open('', '_blank', 'width=794,height=1123');
  if (!win) {
    toast.error('Please allow pop-ups to print');
    return;
  }
  win.document.write(`<!DOCTYPE html><html><head>
<meta charset="UTF-8">
<title>Invoice ${escHtml(inv.id.toUpperCase())}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;900&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Inter', sans-serif; color: #111827; background: #fff; padding: 0; }
  .page { width: 794px; min-height: 1123px; padding: 56px 56px 48px; }
  .inv-header { display: flex; justify-content: space-between; align-items: flex-start; padding-bottom: 32px; border-bottom: 2px solid #F3F4F6; margin-bottom: 32px; }
  .brand-name { font-size: 26px; font-weight: 900; color: #111827; letter-spacing: -0.5px; }
  .brand-name span { color: #D97706; }
  .brand-sub { font-size: 11px; font-weight: 600; letter-spacing: 2px; text-transform: uppercase; color: #9CA3AF; margin-top: 3px; }
  .brand-addr { font-size: 12px; color: #6B7280; margin-top: 8px; line-height: 1.6; }
  .inv-meta { text-align: right; }
  .inv-label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: #9CA3AF; }
  .inv-id { font-size: 24px; font-weight: 900; color: #111827; margin: 4px 0; }
  .inv-date { font-size: 13px; color: #6B7280; }
  .status-badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; margin-top: 8px;
    background: ${inv.paymentStatus === 'paid' ? '#D1FAE5' : '#FEF3C7'};
    color: ${inv.paymentStatus === 'paid' ? '#065F46' : '#92400E'}; }
  .parties { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 32px; }
  .party-label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: #9CA3AF; margin-bottom: 10px; }
  .party-name { font-size: 16px; font-weight: 800; color: #111827; }
  .party-detail { font-size: 13px; color: #6B7280; margin-top: 3px; line-height: 1.5; }
  .item-table { width: 100%; border-collapse: collapse; margin-bottom: 28px; }
  .item-table thead tr { background: #F9FAFB; }
  .item-table th { padding: 10px 14px; text-align: left; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #6B7280; }
  .item-table th:last-child { text-align: right; }
  .item-table td { padding: 13px 14px; font-size: 13px; color: #374151; border-bottom: 1px solid #F3F4F6; }
  .item-table td:last-child { text-align: right; font-weight: 600; color: #111827; }
  .item-table tr:last-child td { border-bottom: none; }
  .totals { margin-left: auto; width: 280px; }
  .total-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 13px; color: #6B7280; border-bottom: 1px solid #F3F4F6; }
  .total-final { display: flex; justify-content: space-between; padding: 14px 0 0; font-size: 20px; font-weight: 900; color: #111827; }
  .total-final .amount { color: #D97706; }
  .inv-footer { margin-top: 48px; padding-top: 24px; border-top: 1px solid #F3F4F6; display: flex; justify-content: space-between; align-items: center; }
  .footer-thank { font-size: 14px; font-weight: 700; color: #374151; }
  .footer-note { font-size: 12px; color: #9CA3AF; margin-top: 3px; }
  .footer-right { text-align: right; font-size: 12px; color: #9CA3AF; }
  .watermark { font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; color: #D1D5DB; margin-top: 32px; text-align: center; }
</style></head><body>
<div class="page">
  <div class="inv-header">
    <div>
      <div class="brand-name">Demo <span>Motors</span></div>
      <div class="brand-sub">Three-Wheeler &amp; Motorcycle Service</div>
      <div class="brand-addr">123 Demo Street, Colombo, Sri Lanka<br>Tel: +94 70 000 0000 | info@example.com</div>
    </div>
    <div class="inv-meta">
      <div class="inv-label">Invoice</div>
      <div class="inv-id">${escHtml(inv.id.toUpperCase())}</div>
      <div class="inv-date">${escHtml(inv.date)}</div>
      <div><span class="status-badge">${escHtml(inv.paymentStatus.toUpperCase())}</span></div>
    </div>
  </div>

  <div class="parties">
    <div>
      <div class="party-label">Bill To</div>
      <div class="party-name">${escHtml(inv.customerName)}</div>
      <div class="party-detail">${escHtml(inv.vehicle)}<br>${escHtml(inv.plate)}</div>
    </div>
    <div>
      <div class="party-label">Invoice Details</div>
      <div class="party-detail">
        Invoice Date: <strong>${escHtml(inv.date)}</strong><br>
        Due Date: <strong>${escHtml(inv.dueDate)}</strong><br>
        ${inv.paymentMethod ? `Payment Method: <strong>${escHtml(inv.paymentMethod)}</strong>` : ''}
      </div>
    </div>
  </div>

  <table class="item-table">
    <thead><tr>
      <th style="width:50%">Description</th>
      <th>Qty</th>
      <th>Unit Price</th>
      <th>Amount</th>
    </tr></thead>
    <tbody>
      ${inv.items.map(item => `
        <tr>
          <td>${escHtml(item.description)}</td>
          <td>${item.quantity}</td>
          <td>Rs. ${item.unitPrice.toLocaleString()}</td>
          <td>Rs. ${item.total.toLocaleString()}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  <div class="totals">
    <div class="total-row"><span>Subtotal</span><span>Rs. ${inv.subtotal.toLocaleString()}</span></div>
    <div class="total-row"><span>Tax (0%)</span><span>Rs. 0</span></div>
    <div class="total-final"><span>Total</span><span class="amount">Rs. ${inv.total.toLocaleString()}</span></div>
  </div>

  <div class="inv-footer">
    <div>
      <div class="footer-thank">Thank you for choosing Demo Motors!</div>
      <div class="footer-note">We appreciate your business and look forward to serving you again.</div>
    </div>
    <div class="footer-right">
      <div>Hotline: +94 70 000 0000</div>
      <div>www.demomotors.example.com</div>
    </div>
  </div>

  <div class="watermark">Generated by Demo Motors Management System</div>
</div>
</body></html>`);
  win.document.close();
  setTimeout(() => win.print(), 400);
}

export default function Billing() {
  const { T } = useLang();
  const { data: invoices, refresh } = useApi(invApi.list, [] as Invoice[]);
  const [selected,       setSelected]       = useState<Invoice | null>(null);
  const [payDialog,      setPayDialog]      = useState<Invoice | null>(null);
  const [selectedMethod, setSelectedMethod] = useState('Cash');
  const [filter,         setFilter]         = useState<'all' | PaymentStatus>('all');
  const [search,         setSearch]         = useState('');

  /* Lock body scroll when modal open */
  useEffect(() => {
    document.body.style.overflow = selected ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [selected]);

  /* ESC key closes modal */
  useEffect(() => {
    if (!selected) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') setSelected(null); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [selected]);

  const filtered = (filter === 'all' ? invoices : invoices.filter(i => i.paymentStatus === filter))
    .filter(i => !search ||
      i.customerName.toLowerCase().includes(search.toLowerCase()) ||
      i.plate.toLowerCase().includes(search.toLowerCase()) ||
      i.id.toLowerCase().includes(search.toLowerCase())
    );

  const totalPaid    = invoices.filter(i => i.paymentStatus === 'paid').reduce((a, i) => a + i.total, 0);
  const totalPending = invoices.filter(i => i.paymentStatus !== 'paid').reduce((a, i) => a + i.total, 0);

  const openPayDialog = (inv: Invoice) => {
    setSelectedMethod('Cash');
    setPayDialog(inv);
  };

  const markPaid = async () => {
    if (!payDialog) return;
    try {
      await invApi.markPaid(payDialog.id, selectedMethod);
      setSelected(s => s?.id === payDialog.id ? { ...s, paymentStatus: 'paid', paymentMethod: selectedMethod } : s);
      toast.success(`Paid via ${selectedMethod}`);
      setPayDialog(null);
      refresh();
    } catch (e: any) {
      toast.error(e.message || 'Update failed');
    }
  };

  const counts = {
    all: invoices.length,
    paid: invoices.filter(i => i.paymentStatus === 'paid').length,
    pending: invoices.filter(i => i.paymentStatus === 'pending').length,
    partial: invoices.filter(i => i.paymentStatus === 'partial').length,
  };

  return (
    <PageWrapper>
    <div className="page">
      <Header
        title={T.invoices}
        subtitle="Manage payments and generate invoices"
        breadcrumb={T.billing}
      />

      <div className="page-content space-y-5">

        {/* KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: T.collectedRevenue, value: `Rs. ${totalPaid.toLocaleString()}`,   icon: <CheckCircle size={20} color="#10B981" />, color: '#10B981' },
            { label: T.pendingAmount,    value: `Rs. ${totalPending.toLocaleString()}`, icon: <Clock size={20} color="#F59E0B" />,       color: '#F59E0B' },
            { label: T.totalInvoices,    value: String(invoices.length),                icon: <Receipt size={20} color="#3B82F6" />,    color: '#3B82F6' },
          ].map(s => (
            <div key={s.label} className="card rounded-2xl p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                style={{ background: s.color + '14', border: `1px solid ${s.color}20` }}>
                {s.icon}
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#3E4E63' }}>{s.label}</p>
                <p className="text-[22px] font-black leading-tight mt-0.5" style={{ color: '#EFF3F8' }}>{s.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Search + Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#3E4E63' }} />
            <input className="input input-search pl-9" placeholder="Search customer, plate, invoice..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="chips-row flex-shrink-0">
            {(['all', 'paid', 'pending', 'partial'] as const).map(s => (
              <button key={s} onClick={() => setFilter(s)}
                className={`chip ${filter === s ? 'active' : ''}`}>
                {s === 'all' ? `${T.all} (${counts.all})` : `${T[s as keyof typeof T] || s} (${counts[s as keyof typeof counts] ?? 0})`}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile cards */}
        <div className="md:hidden space-y-3">
          {filtered.map(inv => (
            <div key={inv.id} className="card rounded-2xl p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[12px] font-mono font-black" style={{ color: '#F59E0B' }}>{inv.id.toUpperCase()}</span>
                  <p className="font-semibold text-[13px] mt-0.5" style={{ color: '#EFF3F8' }}>{inv.customerName}</p>
                  <p className="text-[11px]" style={{ color: '#8898AA' }}>{inv.vehicle}</p>
                </div>
                <StatusBadge status={inv.paymentStatus} />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <span className="plate-tag">{inv.plate}</span>
                  <p className="text-[11px] mt-1" style={{ color: '#64748B' }}>{inv.date}</p>
                </div>
                <p className="font-bold text-[18px]" style={{ color: '#EFF3F8' }}>Rs. {inv.total.toLocaleString()}</p>
              </div>
              <div className="flex items-center gap-2 pt-1" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                <button onClick={() => setSelected(inv)} className="btn btn-sm btn-secondary flex-1">
                  <Eye size={13} /> {T.viewInvoice}
                </button>
                <button onClick={() => printA4(inv)} className="btn btn-sm btn-icon btn-ghost" aria-label="Print invoice">
                  <Printer size={13} color="#F59E0B" />
                </button>
                {inv.paymentStatus !== 'paid' && (
                  <button onClick={() => openPayDialog(inv)} className="btn btn-sm"
                    style={{ background: 'rgba(16,185,129,0.1)', color: '#10B981', border: '1px solid rgba(16,185,129,0.2)' }}>
                    {T.markPaid}
                  </button>
                )}
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="py-12 text-center card rounded-2xl">
              <Receipt size={28} color="#1E2A3D" className="mx-auto mb-3" />
              <p className="text-[13px]" style={{ color: '#3E4E63' }}>{T.noData}</p>
            </div>
          )}
        </div>

        {/* Desktop table */}
        <div className="hidden md:block card rounded-2xl overflow-hidden">
          <table className="data-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Customer</th>
                <th>Vehicle</th>
                <th>Date</th>
                <th style={{ textAlign: 'right' }}>{T.amount}</th>
                <th>{T.payment}</th>
                <th>{T.status}</th>
                <th style={{ width: 130 }}>{T.actions}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(inv => (
                <tr key={inv.id}>
                  <td>
                    <span className="text-[12px] font-mono font-black" style={{ color: '#F59E0B' }}>
                      {inv.id.toUpperCase()}
                    </span>
                  </td>
                  <td>
                    <p className="font-semibold text-[13px]" style={{ color: '#EFF3F8' }}>{inv.customerName}</p>
                  </td>
                  <td>
                    <p className="text-[13px]" style={{ color: '#8898AA' }}>{inv.vehicle}</p>
                    <span className="plate-tag mt-0.5 inline-block">{inv.plate}</span>
                  </td>
                  <td className="text-[13px]" style={{ color: '#64748B' }}>{inv.date}</td>
                  <td style={{ textAlign: 'right' }}>
                    <p className="font-bold text-[14px]" style={{ color: '#EFF3F8' }}>
                      Rs. {inv.total.toLocaleString()}
                    </p>
                    <p className="text-[11px]" style={{ color: '#3E4E63' }}>{inv.items.length} items</p>
                  </td>
                  <td className="text-[12px]" style={{ color: '#64748B' }}>
                    {inv.paymentMethod?.trim() || '—'}
                  </td>
                  <td><StatusBadge status={inv.paymentStatus} /></td>
                  <td>
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => setSelected(inv)}
                        className="btn btn-sm btn-icon btn-ghost" title={T.viewInvoice} aria-label={T.viewInvoice}>
                        <Eye size={13} color="#3B82F6" />
                      </button>
                      <button onClick={() => printA4(inv)}
                        className="btn btn-sm btn-icon btn-ghost" title={T.print} aria-label={T.print}>
                        <Printer size={13} color="#F59E0B" />
                      </button>
                      {inv.paymentStatus !== 'paid' && (
                        <button onClick={() => openPayDialog(inv)}
                          className="btn btn-sm"
                          style={{ background: 'rgba(16,185,129,0.1)', color: '#10B981', border: '1px solid rgba(16,185,129,0.2)' }}>
                          {T.markPaid}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="py-16 text-center">
              <Receipt size={28} color="#1E2A3D" className="mx-auto mb-3" />
              <p className="text-[13px]" style={{ color: '#3E4E63' }}>{T.noData}</p>
            </div>
          )}
        </div>
      </div>

      {/* Detail modal */}
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)} role="dialog" aria-modal="true" aria-label="Invoice Details">
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div>
                    <div className="flex items-center gap-3">
                      <h2 className="text-[18px] font-black" style={{ color: '#EFF3F8' }}>
                        {selected.id.toUpperCase()}
                      </h2>
                      <StatusBadge status={selected.paymentStatus} />
                    </div>
                    <p className="text-[12px] mt-0.5" style={{ color: '#3E4E63' }}>
                      {selected.date} · {selected.vehicle} · {selected.plate}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => printA4(selected)} className="btn btn-secondary btn-sm">
                    <Printer size={13} /> {T.print} A4
                  </button>
                  <button onClick={() => setSelected(null)} className="btn btn-icon btn-ghost" aria-label="Close"><X size={15} /></button>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-4">
              {/* Bill to */}
              <div className="grid grid-cols-2 gap-4 p-4 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div>
                  <p className="label">Customer</p>
                  <p className="text-[15px] font-bold" style={{ color: '#EFF3F8' }}>{selected.customerName}</p>
                </div>
                <div>
                  <p className="label">Vehicle</p>
                  <p className="text-[14px] font-semibold" style={{ color: '#EFF3F8' }}>{selected.vehicle}</p>
                  <span className="plate-tag mt-0.5 inline-block">{selected.plate}</span>
                </div>
              </div>

              {/* Items */}
              <div>
                <p className="section-title">Line Items</p>
                <div className="card rounded-xl overflow-hidden table-scroll">
                  <table className="data-table" style={{ minWidth: 400 }}>
                    <thead>
                      <tr>
                        <th>Description</th>
                        <th>Qty</th>
                        <th style={{ textAlign: 'right' }}>Unit Price</th>
                        <th style={{ textAlign: 'right' }}>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selected.items.map((item, i) => (
                        <tr key={i}>
                          <td style={{ color: '#EFF3F8' }}>{item.description}</td>
                          <td>{item.quantity}</td>
                          <td style={{ textAlign: 'right' }}>Rs. {item.unitPrice.toLocaleString()}</td>
                          <td style={{ textAlign: 'right', color: '#EFF3F8', fontWeight: 700 }}>
                            Rs. {item.total.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Total */}
              <div className="flex items-center justify-between p-4 rounded-xl"
                style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.12)' }}>
                <div>
                  <p className="text-[13px] font-semibold" style={{ color: '#64748B' }}>Grand Total</p>
                  {selected.paymentMethod && (
                    <p className="text-[11px]" style={{ color: '#3E4E63' }}>Paid via: {selected.paymentMethod}</p>
                  )}
                </div>
                <p className="text-[28px] font-black" style={{ color: '#F59E0B' }}>
                  Rs. {selected.total.toLocaleString()}
                </p>
              </div>

              {selected.paymentStatus !== 'paid' && (
                <button onClick={() => { setSelected(null); openPayDialog(selected); }} className="btn btn-primary w-full btn-lg">
                  <CheckCircle size={16} /> {T.markPaid}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Payment Method Dialog ── */}
      {payDialog && (
        <div className="modal-overlay" onClick={() => setPayDialog(null)} role="dialog" aria-modal="true" aria-label="Mark as Paid" style={{ zIndex: 300 }}>
          <div className="modal scale-in" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-[18px] font-black" style={{ color: '#EFF3F8' }}>{T.markPaid}</h2>
                  <p className="text-[12px] mt-0.5" style={{ color: '#3E4E63' }}>
                    {payDialog.customerName} · Rs. {payDialog.total.toLocaleString()}
                  </p>
                </div>
                <button onClick={() => setPayDialog(null)} className="btn btn-icon btn-ghost" aria-label="Close"><X size={15} /></button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <p className="section-title">{T.paymentMethod}</p>
              <div className="grid grid-cols-2 gap-3">
                {PAYMENT_METHODS.map(m => (
                  <button
                    key={m.id}
                    onClick={() => setSelectedMethod(m.id)}
                    className="flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all text-left"
                    style={{
                      background: selectedMethod === m.id ? m.color + '18' : 'rgba(255,255,255,0.03)',
                      border: `1.5px solid ${selectedMethod === m.id ? m.color + '50' : 'rgba(255,255,255,0.06)'}`,
                    }}
                  >
                    <m.icon size={16} color={selectedMethod === m.id ? m.color : '#3E4E63'} />
                    <span className="text-[13px] font-semibold"
                      style={{ color: selectedMethod === m.id ? m.color : '#64748B' }}>
                      {m.id}
                    </span>
                  </button>
                ))}
              </div>

              <div className="p-3 rounded-xl" style={{ background: 'rgba(16,185,129,0.05)', border: '1px solid rgba(16,185,129,0.1)' }}>
                <p className="text-[12px]" style={{ color: '#10B981' }}>
                  Marking Rs. {payDialog.total.toLocaleString()} as paid via <strong>{selectedMethod}</strong>
                </p>
              </div>
            </div>

            <div className="px-6 pb-6 flex gap-3">
              <button onClick={() => setPayDialog(null)} className="btn btn-secondary flex-1">{T.cancel}</button>
              <button onClick={markPaid} className="btn btn-primary flex-1">
                <CheckCircle size={14} /> {T.markPaid}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    </PageWrapper>
  );
}
