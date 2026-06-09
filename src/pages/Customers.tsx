import { useState, useEffect } from 'react';
import { X, User, Phone, Mail, MapPin, Car, TrendingUp, Search, Edit2, Trash2, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import Header from '../components/layout/Header';
import PageWrapper from '../components/layout/PageWrapper';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { useLang } from '../context/LanguageContext';
import type { Customer } from '../types';
import { useApi } from '../hooks/useApi';
import { customers as custApi } from '../services/api';

const AVATAR_COLORS = ['#F59E0B','#3B82F6','#10B981','#8B5CF6','#EC4899','#F97316'];

function initials(name: string) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

export default function Customers() {
  const { T } = useLang();
  const { data: customers, refresh } = useApi(custApi.list, [] as Customer[]);
  const [showModal,  setShowModal]  = useState(false);
  const [selected,   setSelected]   = useState<Customer | null>(null);
  const [editCust,   setEditCust]   = useState<Customer | null>(null);
  const [delCust,    setDelCust]    = useState<Customer | null>(null);
  const [addVehFor,  setAddVehFor]  = useState<Customer | null>(null);
  const [search,     setSearch]     = useState('');
  const [form,       setForm]       = useState({ name: '', phone: '', email: '', address: '' });
  const [editForm,   setEditForm]   = useState({ name: '', phone: '', email: '', address: '' });
  const [vehForm,    setVehForm]    = useState({ plate: '', make: '', model: '', year: '', color: '' });
  const [saving,     setSaving]     = useState(false);

  const anyOpen = showModal || !!selected || !!editCust || !!addVehFor;
  useEffect(() => {
    document.body.style.overflow = anyOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [anyOpen]);

  useEffect(() => {
    if (!anyOpen) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showModal) setShowModal(false);
        else if (editCust) setEditCust(null);
        else if (addVehFor) setAddVehFor(null);
        else setSelected(null);
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [anyOpen, showModal, editCust, addVehFor]);

  useEffect(() => {
    if (!editCust) return;
    setEditForm({ name: editCust.name, phone: editCust.phone, email: editCust.email || '', address: editCust.address || '' });
  }, [editCust]);

  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search)
  );

  const custVehicles = (c: Customer): any[] => (c as any).vehicles ?? [];

  /* ── Create ── */
  const handleAdd = async () => {
    if (!form.name.trim() || !form.phone.trim()) { toast.error('Name and phone are required'); return; }
    setSaving(true);
    try {
      await custApi.create({ name: form.name, phone: form.phone, email: form.email || undefined, address: form.address || undefined });
      setShowModal(false);
      setForm({ name: '', phone: '', email: '', address: '' });
      toast.success(`${form.name} added`);
      refresh();
    } catch (e: any) { toast.error(e.message || 'Failed to add customer'); }
    finally { setSaving(false); }
  };

  /* ── Edit ── */
  const handleEdit = async () => {
    if (!editCust) return;
    setSaving(true);
    try {
      await custApi.update(editCust.id, { name: editForm.name, phone: editForm.phone, email: editForm.email || undefined, address: editForm.address || undefined });
      toast.success('Customer updated');
      const updated = { ...editCust, ...editForm };
      if (selected?.id === editCust.id) setSelected(updated as Customer);
      setEditCust(null);
      refresh();
    } catch (e: any) { toast.error(e.message || 'Update failed'); }
    finally { setSaving(false); }
  };

  /* ── Delete ── */
  const handleDelete = async () => {
    if (!delCust) return;
    try {
      await custApi.delete(delCust.id);
      toast.success(`${delCust.name} removed`);
      if (selected?.id === delCust.id) setSelected(null);
      setDelCust(null);
      refresh();
    } catch (e: any) { toast.error(e.message || 'Delete failed'); }
  };

  /* ── Add Vehicle ── */
  const handleAddVehicle = async () => {
    if (!addVehFor) return;
    if (!vehForm.plate.trim()) { toast.error('Plate number is required'); return; }
    setSaving(true);
    try {
      await custApi.addVehicle(addVehFor.id, {
        plate: vehForm.plate, make: vehForm.make, model: vehForm.model,
        year: vehForm.year ? parseInt(vehForm.year) : undefined, color: vehForm.color,
      });
      toast.success(`Vehicle ${vehForm.plate} added`);
      setVehForm({ plate: '', make: '', model: '', year: '', color: '' });
      setAddVehFor(null);
      refresh();
    } catch (e: any) { toast.error(e.message || 'Failed to add vehicle'); }
    finally { setSaving(false); }
  };

  return (
    <PageWrapper>
    <div className="page">
      <Header
        title={T.customers}
        subtitle="Customer profiles and vehicle history"
        breadcrumb={T.customers}
        onAdd={() => setShowModal(true)}
        addLabel={T.addCustomer}
        extra={
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#3E4E63' }} />
            <input className="input input-search pl-9 text-[13px]" style={{ width: 200, height: 34 }}
              placeholder="Name or phone..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        }
      />

      <div className="page-content space-y-5">

        {/* Mobile search */}
        <div className="md:hidden relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#3E4E63' }} />
          <input className="input input-search pl-9" placeholder="Search by name or phone..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        {/* Summary strip */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-6 px-1">
          <p className="text-[13px] font-medium" style={{ color: '#3E4E63' }}>{filtered.length} customers</p>
          <div className="h-4 w-px" style={{ background: 'rgba(255,255,255,0.06)' }} />
          <p className="text-[13px] font-medium" style={{ color: '#3E4E63' }}>
            Rs. {customers.reduce((a, c) => a + c.totalSpent, 0).toLocaleString()} lifetime value
          </p>
          <div className="h-4 w-px" style={{ background: 'rgba(255,255,255,0.06)' }} />
          <p className="text-[13px] font-medium" style={{ color: '#3E4E63' }}>
            {customers.reduce((a, c) => a + c.totalJobs, 0)} total jobs
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.length === 0 ? (
            <div className="col-span-full py-16 text-center card rounded-2xl">
              <User size={28} color="#1E2A3D" className="mx-auto mb-3" />
              <p className="text-[13px]" style={{ color: '#3E4E63' }}>{T.noData}</p>
            </div>
          ) : filtered.map((c, i) => {
            const color = AVATAR_COLORS[i % AVATAR_COLORS.length];
            const cvs = custVehicles(c);
            return (
              <div key={c.id} className="card rounded-2xl p-5 fade-up" style={{ animationDelay: `${i * 35}ms` }}>
                {/* Top row */}
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center font-black text-[13px] flex-shrink-0 cursor-pointer"
                    style={{ background: color + '18', color, border: `1px solid ${color}28` }}
                    onClick={() => setSelected(c)}>
                    {initials(c.name)}
                  </div>
                  <div className="flex-1 min-w-0 cursor-pointer" onClick={() => setSelected(c)}>
                    <p className="font-bold text-[14px] truncate" style={{ color: '#EFF3F8' }}>{c.name}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <Phone size={10} color="#3E4E63" />
                      <span className="text-[11.5px]" style={{ color: '#3E4E63' }}>{c.phone}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {c.totalSpent >= 200000 && (
                      <span className="badge badge-gold text-[9px]">VIP</span>
                    )}
                    <button onClick={() => setEditCust(c)} className="btn btn-sm btn-icon btn-ghost" aria-label="Edit">
                      <Edit2 size={12} color="#64748B" />
                    </button>
                    <button onClick={() => setDelCust(c)} className="btn btn-sm btn-icon btn-ghost" aria-label="Delete">
                      <Trash2 size={12} color="#EF4444" />
                    </button>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-2 p-3 rounded-xl mb-3"
                  style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.04)' }}>
                  {[
                    { v: String(c.totalJobs),                      l: T.totalJobs.split(' ')[0] || 'Jobs' },
                    { v: `Rs.${(c.totalSpent/1000).toFixed(0)}K`,  l: 'Spent' },
                    { v: String(cvs.length),                       l: T.vehicles },
                  ].map(s => (
                    <div key={s.l} className="text-center">
                      <p className="text-[15px] font-black leading-none" style={{ color }}>{s.v}</p>
                      <p className="text-[9.5px] font-semibold mt-0.5" style={{ color: '#3E4E63' }}>{s.l}</p>
                    </div>
                  ))}
                </div>

                {/* Vehicles */}
                {cvs.length > 0 && (
                  <div className="space-y-1.5">
                    {cvs.slice(0, 2).map(v => (
                      <div key={v.id} className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg"
                        style={{ background: 'rgba(255,255,255,0.018)' }}>
                        <Car size={11} color="#3E4E63" />
                        <span className="text-[11.5px] flex-1 truncate" style={{ color: '#64748B' }}>
                          {v.year} {v.make} {v.model}
                        </span>
                        <span className="plate-tag">{v.plate}</span>
                      </div>
                    ))}
                    {cvs.length > 2 && (
                      <p className="text-[10px] pl-2" style={{ color: '#3E4E63' }}>+{cvs.length - 2} more</p>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between mt-3">
                  <p className="text-[10px]" style={{ color: '#1E2A3D' }}>Last visit: {c.lastVisit}</p>
                  <button onClick={() => setSelected(c)} className="text-[11px] font-semibold" style={{ color: '#F59E0B' }}>
                    View details →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Customer Detail Modal ── */}
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)} role="dialog" aria-modal="true" aria-label="Customer Details">
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center font-black text-[16px]"
                    style={{ background: 'rgba(245,158,11,0.12)', color: '#F59E0B', border: '1px solid rgba(245,158,11,0.2)' }}>
                    {initials(selected.name)}
                  </div>
                  <div>
                    <h2 className="text-[18px] font-black" style={{ color: '#EFF3F8' }}>{selected.name}</h2>
                    <p className="text-[12px]" style={{ color: '#3E4E63' }}>{T.lastVisit}: {selected.lastVisit}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => { setSelected(null); setEditCust(selected); }}
                    className="btn btn-sm btn-secondary" aria-label="Edit customer">
                    <Edit2 size={13} /> Edit
                  </button>
                  <button onClick={() => setSelected(null)} className="btn btn-icon btn-ghost" aria-label="Close"><X size={15} /></button>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-5">
              {/* Contact */}
              <div className="space-y-2.5">
                {[
                  { icon: <Phone size={14} color="#F59E0B" />, val: selected.phone },
                  selected.email ? { icon: <Mail size={14} color="#3B82F6" />, val: selected.email } : null,
                  selected.address ? { icon: <MapPin size={14} color="#10B981" />, val: selected.address } : null,
                ].filter((row): row is NonNullable<typeof row> => Boolean(row)).map((row, i) => (
                  <div key={i} className="flex items-center gap-3 px-4 py-2.5 rounded-xl"
                    style={{ background: 'rgba(255,255,255,0.025)' }}>
                    {row.icon}
                    <span className="text-[13px]" style={{ color: '#8898AA' }}>{row.val}</span>
                  </div>
                ))}
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: T.totalJobs, value: selected.totalJobs, icon: <TrendingUp size={15} color="#F59E0B" />, color: '#F59E0B' },
                  { label: 'Spent', value: `Rs.${(selected.totalSpent/1000).toFixed(0)}K`, icon: <TrendingUp size={15} color="#10B981" />, color: '#10B981' },
                  { label: T.vehicles, value: custVehicles(selected).length, icon: <Car size={15} color="#3B82F6" />, color: '#3B82F6' },
                ].map(s => (
                  <div key={s.label} className="p-3 rounded-xl text-center"
                    style={{ background: s.color + '0d', border: `1px solid ${s.color}18` }}>
                    <div className="flex justify-center mb-1">{s.icon}</div>
                    <p className="text-[18px] font-black" style={{ color: s.color }}>{s.value}</p>
                    <p className="text-[10px] font-semibold" style={{ color: '#3E4E63' }}>{s.label}</p>
                  </div>
                ))}
              </div>

              {/* Vehicles */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="section-title">{T.registeredVehicles}</p>
                  <button onClick={() => { setSelected(null); setAddVehFor(selected); }}
                    className="btn btn-sm btn-secondary">
                    <Plus size={12} /> {T.addVehicle}
                  </button>
                </div>
                <div className="space-y-2">
                  {custVehicles(selected).map(v => (
                    <div key={v.id} className="flex items-center gap-3 p-3 rounded-xl"
                      style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.05)' }}>
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                        style={{ background: 'rgba(245,158,11,0.08)' }}>
                        <Car size={15} color="#F59E0B" />
                      </div>
                      <div className="flex-1">
                        <p className="text-[13px] font-bold" style={{ color: '#EFF3F8' }}>
                          {v.year} {v.make} {v.model}
                        </p>
                        <p className="text-[11px]" style={{ color: '#3E4E63' }}>
                          {v.color}{v.mileage ? ` · ${v.mileage.toLocaleString()} km` : ''}
                        </p>
                      </div>
                      <span className="plate-tag">{v.plate}</span>
                    </div>
                  ))}
                  {custVehicles(selected).length === 0 && (
                    <p className="text-[12px] py-2" style={{ color: '#3E4E63' }}>No vehicles registered</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Edit Customer Modal ── */}
      {editCust && (
        <div className="modal-overlay" onClick={() => setEditCust(null)} role="dialog" aria-modal="true" aria-label="Edit Customer">
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-[18px] font-black" style={{ color: '#EFF3F8' }}>{T.editCustomer}</h2>
                  <p className="text-[12px] mt-0.5" style={{ color: '#3E4E63' }}>{editCust.phone}</p>
                </div>
                <button onClick={() => setEditCust(null)} className="btn btn-icon btn-ghost" aria-label="Close"><X size={15} /></button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="label">Full Name *</label>
                <input className="input" value={editForm.name}
                  onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div>
                <label className="label">{T.phone} *</label>
                <input type="tel" className="input" value={editForm.phone}
                  onChange={e => setEditForm(f => ({ ...f, phone: e.target.value }))} />
              </div>
              <div>
                <label className="label">Email</label>
                <input type="email" className="input" value={editForm.email}
                  onChange={e => setEditForm(f => ({ ...f, email: e.target.value }))} />
              </div>
              <div>
                <label className="label">Address</label>
                <input className="input" value={editForm.address}
                  onChange={e => setEditForm(f => ({ ...f, address: e.target.value }))} />
              </div>
            </div>
            <div className="px-6 pb-6 flex gap-3">
              <button onClick={() => setEditCust(null)} className="btn btn-secondary flex-1">{T.cancel}</button>
              <button onClick={handleEdit} disabled={saving} className="btn btn-primary flex-1">
                <Edit2 size={14} /> {saving ? 'Saving...' : T.save}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Add Vehicle Modal ── */}
      {addVehFor && (
        <div className="modal-overlay" onClick={() => setAddVehFor(null)} role="dialog" aria-modal="true" aria-label="Add Vehicle">
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 460 }}>
            <div className="p-6 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-[18px] font-black" style={{ color: '#EFF3F8' }}>{T.addVehicle}</h2>
                  <p className="text-[12px] mt-0.5" style={{ color: '#3E4E63' }}>{addVehFor.name}</p>
                </div>
                <button onClick={() => setAddVehFor(null)} className="btn btn-icon btn-ghost" aria-label="Close"><X size={15} /></button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="label">{T.plateNumber} *</label>
                <input className="input" placeholder="CAB-1234"
                  value={vehForm.plate} onChange={e => setVehForm(f => ({ ...f, plate: e.target.value.toUpperCase() }))} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Make</label>
                  <input className="input" placeholder="Bajaj"
                    value={vehForm.make} onChange={e => setVehForm(f => ({ ...f, make: e.target.value }))} />
                </div>
                <div>
                  <label className="label">Model</label>
                  <input className="input" placeholder="RE 4-Stroke"
                    value={vehForm.model} onChange={e => setVehForm(f => ({ ...f, model: e.target.value }))} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Year</label>
                  <input className="input" type="number" placeholder="2020"
                    value={vehForm.year} onChange={e => setVehForm(f => ({ ...f, year: e.target.value }))} />
                </div>
                <div>
                  <label className="label">Color</label>
                  <input className="input" placeholder="Black"
                    value={vehForm.color} onChange={e => setVehForm(f => ({ ...f, color: e.target.value }))} />
                </div>
              </div>
            </div>
            <div className="px-6 pb-6 flex gap-3">
              <button onClick={() => setAddVehFor(null)} className="btn btn-secondary flex-1">{T.cancel}</button>
              <button onClick={handleAddVehicle} disabled={saving} className="btn btn-primary flex-1">
                <Car size={14} /> {saving ? 'Adding...' : T.addVehicle}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Add Modal ── */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)} role="dialog" aria-modal="true" aria-label="Add Customer">
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-[18px] font-black" style={{ color: '#EFF3F8' }}>{T.addCustomer}</h2>
                  <p className="text-[12px] mt-0.5" style={{ color: '#3E4E63' }}>Register a new customer</p>
                </div>
                <button onClick={() => setShowModal(false)} className="btn btn-icon btn-ghost" aria-label="Close"><X size={15} /></button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label htmlFor="cust-name" className="label">Full Name *</label>
                <input id="cust-name" className="input" placeholder="Customer full name"
                  value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div>
                <label htmlFor="cust-phone" className="label">{T.phone} *</label>
                <input id="cust-phone" type="tel" className="input" placeholder="07X-XXXXXXX"
                  value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
              </div>
              <div>
                <label htmlFor="cust-email" className="label">Email (optional)</label>
                <input id="cust-email" type="email" className="input" placeholder="email@gmail.com"
                  value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
              </div>
              <div>
                <label htmlFor="cust-addr" className="label">Address (optional)</label>
                <input id="cust-addr" className="input" placeholder="City, Province"
                  value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} />
              </div>
            </div>
            <div className="px-6 pb-6 flex gap-3">
              <button onClick={() => setShowModal(false)} className="btn btn-secondary flex-1">{T.cancel}</button>
              <button onClick={handleAdd} disabled={saving} className="btn btn-primary flex-1">
                <User size={14} /> {saving ? 'Adding...' : T.addCustomer}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Confirm Delete ── */}
      <ConfirmDialog
        open={!!delCust}
        title={T.deleteCustomer}
        message={delCust ? `Remove ${delCust.name} from the system? Their vehicle history will be preserved.` : ''}
        confirmLabel={T.delete}
        cancelLabel={T.cancel}
        danger
        onConfirm={handleDelete}
        onClose={() => setDelCust(null)}
      />
    </div>
    </PageWrapper>
  );
}
