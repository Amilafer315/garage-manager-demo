import { useState, useEffect } from 'react';
import { X, Calendar, Car, Phone, User, Wrench, Clock, MessageSquare, Search, Edit2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Header from '../components/layout/Header';
import PageWrapper from '../components/layout/PageWrapper';
import StatusBadge from '../components/ui/StatusBadge';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { useLang } from '../context/LanguageContext';
import type { Appointment, AppointmentStatus } from '../types';
import { useApi } from '../hooks/useApi';
import { appointments as apptApi, mechanicsApi, customers as custApiStatic, servicesApi as svcApiStatic } from '../services/api';

const TIME_SLOTS = [
  '08:00','08:30','09:00','09:30','10:00','10:30','11:00','11:30',
  '13:00','13:30','14:00','14:30','15:00','15:30','16:00','16:30',
];

const SERVICES = [
  'Oil Change', 'Full Service', 'Engine Tune-Up', 'Engine Overhaul',
  'Chain & Sprocket Service', 'Brake Service', 'Tyre Service',
  'Electrical Repair', 'Carburettor Service', 'Clutch Service',
  'Battery Replacement', 'Body Repair', 'Gear Oil Change',
  'Suspension Service', 'Lighting Service',
];

const ACCENT: Record<AppointmentStatus, string> = {
  confirmed: '#10B981', pending: '#F59E0B', cancelled: '#EF4444', completed: '#3B82F6',
};

const todayStr = () => new Date().toISOString().split('T')[0];
const EMPTY_FORM = { customerName: '', phone: '', vehicle: '', plate: '', date: todayStr(), time: '09:00', service: 'Oil Change', mechanic: '', notes: '' };

export default function Appointments() {
  const { T } = useLang();
  const { data: appts, refresh } = useApi(apptApi.list, [] as Appointment[]);
  const { data: mechList } = useApi(mechanicsApi.list, []);

  const [showModal, setShowModal]   = useState(false);
  const [editAppt,  setEditAppt]   = useState<Appointment | null>(null);
  const [delAppt,   setDelAppt]    = useState<Appointment | null>(null);
  const [filter, setFilter]        = useState<'all' | AppointmentStatus>('all');
  const [search,  setSearch]       = useState('');
  const [form, setForm]            = useState(EMPTY_FORM);
  const [editForm, setEditForm]    = useState({ date: '', time: '09:00', mechanic: '', notes: '', service: 'Oil Change' });
  const [saving, setSaving]        = useState(false);

  /* Body scroll lock */
  const anyOpen = showModal || !!editAppt;
  useEffect(() => {
    document.body.style.overflow = anyOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [anyOpen]);

  useEffect(() => {
    if (!anyOpen) return;
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') { setShowModal(false); setEditAppt(null); } };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [anyOpen]);

  /* Pre-fill edit form when opening */
  useEffect(() => {
    if (!editAppt) return;
    setEditForm({
      date: editAppt.date,
      time: editAppt.time,
      mechanic: editAppt.mechanic,
      notes: editAppt.notes || '',
      service: editAppt.service,
    });
  }, [editAppt]);

  const filtered = (filter === 'all' ? appts : appts.filter(a => a.status === filter))
    .filter(a =>
      !search ||
      a.customerName.toLowerCase().includes(search.toLowerCase()) ||
      a.plate.toLowerCase().includes(search.toLowerCase()) ||
      a.service.toLowerCase().includes(search.toLowerCase())
    );

  const grouped = filtered.reduce<Record<string, typeof appts>>((acc, a) => {
    (acc[a.date] = acc[a.date] || []).push(a);
    return acc;
  }, {});

  const counts = {
    all: appts.length,
    confirmed: appts.filter(a => a.status === 'confirmed').length,
    pending: appts.filter(a => a.status === 'pending').length,
    completed: appts.filter(a => a.status === 'completed').length,
    cancelled: appts.filter(a => a.status === 'cancelled').length,
  };

  /* ── Create ── */
  const handleAdd = async () => {
    if (!form.customerName.trim() || !form.phone.trim() || !form.vehicle.trim() || !form.plate.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }
    setSaving(true);
    try {
      const cust = await custApiStatic.create({ name: form.customerName, phone: form.phone });
      const parts = form.vehicle.trim().split(' ');
      const veh = await custApiStatic.addVehicle(cust.id, {
        plate: form.plate,
        make: parts[0] ?? '',
        model: parts.slice(1).join(' ') || '',
      }) as any;
      const services = await svcApiStatic.list();
      const svc = services.find(s => s.name_en === form.service) ?? services[0];
      const scheduledAt = `${form.date}T${form.time}:00+05:30`;
      await apptApi.create({
        customerId: cust.id, vehicleId: veh.id, serviceId: svc.id, scheduledAt, notes: form.notes || undefined,
        customerName: form.customerName,
        phone: form.phone,
        vehicle: form.vehicle,
        plate: form.plate,
        service: form.service,
        mechanic: form.mechanic || mechList[0]?.name || '',
        date: form.date,
        time: form.time,
      });
      setShowModal(false);
      setForm({ ...EMPTY_FORM, mechanic: mechList[0]?.name ?? '' });
      toast.success(`Appointment booked for ${form.customerName}`);
      refresh();
    } catch (e: any) {
      toast.error(e.message || 'Failed to book appointment');
    } finally { setSaving(false); }
  };

  /* ── Edit ── */
  const handleEdit = async () => {
    if (!editAppt) return;
    setSaving(true);
    try {
      const scheduledAt = `${editForm.date}T${editForm.time}:00+05:30`;
      await apptApi.update(editAppt.id, { scheduledAt, mechanicId: undefined, notes: editForm.notes });
      toast.success('Appointment updated');
      setEditAppt(null);
      refresh();
    } catch (e: any) {
      toast.error(e.message || 'Update failed');
    } finally { setSaving(false); }
  };

  /* ── Status change ── */
  const changeStatus = async (id: string, status: AppointmentStatus) => {
    try {
      await apptApi.updateStatus(id, status);
      const labels: Record<string, string> = { confirmed: 'Confirmed', completed: 'Checked in', cancelled: 'Cancelled' };
      toast.success(labels[status] || status);
      refresh();
    } catch (e: any) {
      toast.error(e.message || 'Update failed');
    }
  };

  /* ── Delete (cancel) ── */
  const handleDelete = async () => {
    if (!delAppt) return;
    try {
      await apptApi.delete(delAppt.id);
      toast.success('Appointment cancelled');
      setDelAppt(null);
      refresh();
    } catch (e: any) {
      toast.error(e.message || 'Failed to cancel');
    }
  };

  const takenSlots = appts.filter(a => a.date === form.date).map(a => a.time);
  const freeSlots  = TIME_SLOTS.filter(t => !takenSlots.includes(t));

  /* ── Action buttons ── */
  function ApptActions({ appt }: { appt: Appointment }) {
    return (
      <div className="flex items-center gap-1 flex-shrink-0">
        {appt.status === 'pending' && (
          <button onClick={() => changeStatus(appt.id, 'confirmed')}
            className="btn btn-sm" style={{ background: 'rgba(16,185,129,0.1)', color: '#10B981', border: '1px solid rgba(16,185,129,0.2)' }}>
            {T.confirm}
          </button>
        )}
        {appt.status === 'confirmed' && (
          <button onClick={() => changeStatus(appt.id, 'completed')}
            className="btn btn-sm" style={{ background: 'rgba(59,130,246,0.1)', color: '#3B82F6', border: '1px solid rgba(59,130,246,0.2)' }}>
            {T.checkin}
          </button>
        )}
        <button className="btn btn-sm btn-icon btn-ghost" title="WhatsApp" aria-label="WhatsApp">
          <MessageSquare size={13} color="#10B981" />
        </button>
        {appt.status !== 'cancelled' && appt.status !== 'completed' && (
          <button onClick={() => setEditAppt(appt)}
            className="btn btn-sm btn-icon btn-ghost" aria-label="Edit">
            <Edit2 size={13} color="#64748B" />
          </button>
        )}
        {appt.status !== 'cancelled' && appt.status !== 'completed' && (
          <button onClick={() => setDelAppt(appt)}
            className="btn btn-sm btn-icon btn-ghost" aria-label="Cancel appointment">
            <Trash2 size={13} color="#EF4444" />
          </button>
        )}
      </div>
    );
  }

  return (
    <PageWrapper>
    <div className="page">
      <Header
        title={T.appointments}
        subtitle="Manage vehicle service schedules"
        breadcrumb={T.appointments}
        onAdd={() => setShowModal(true)}
        addLabel={T.newAppointment}
      />

      <div className="page-content space-y-5">

        {/* Search + filter bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#3E4E63' }} />
            <input
              className="input input-search pl-9"
              placeholder="Search customer, plate, service..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="chips-row flex-shrink-0">
            {(['all', 'confirmed', 'pending', 'completed', 'cancelled'] as const).map(s => (
              <button key={s} onClick={() => setFilter(s)} className={`chip ${filter === s ? 'active' : ''}`}>
                {s === 'all' ? `${T.all} (${counts.all})` : `${T[s as keyof typeof T] || s} (${counts[s as keyof typeof counts] || 0})`}
              </button>
            ))}
          </div>
        </div>

        {/* Appointment groups */}
        {Object.keys(grouped).length === 0 ? (
          <div className="card rounded-2xl p-16 text-center">
            <Calendar size={32} color="#1E2A3D" className="mx-auto mb-3" />
            <p className="text-[14px] font-semibold" style={{ color: '#3E4E63' }}>{T.noData}</p>
          </div>
        ) : (
          Object.entries(grouped).sort().map(([date, dayAppts]) => (
            <div key={date} className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg"
                  style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.15)' }}>
                  <Calendar size={11} color="#F59E0B" />
                  <span className="text-[11px] font-bold" style={{ color: '#F59E0B' }}>{date}</span>
                </div>
                <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.04)' }} />
                <span className="text-[11px] font-medium" style={{ color: '#3E4E63' }}>
                  {dayAppts.length} appointments
                </span>
              </div>

              {dayAppts.map(appt => (
                <div key={appt.id}
                  className="card rounded-xl overflow-hidden fade-up"
                  style={{ borderLeft: `3px solid ${ACCENT[appt.status]}` }}>

                  {/* Mobile */}
                  <div className="md:hidden px-4 py-3 space-y-2">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="text-center flex-shrink-0">
                          <p className="text-[16px] font-black leading-none" style={{ color: '#EFF3F8' }}>{appt.time}</p>
                          <p className="text-[9px]" style={{ color: '#3E4E63' }}>{parseInt(appt.time) < 12 ? 'AM' : 'PM'}</p>
                        </div>
                        <div>
                          <p className="text-[13px] font-semibold" style={{ color: '#EFF3F8' }}>{appt.customerName}</p>
                          <div className="flex items-center gap-1">
                            <Phone size={9} color="#3E4E63" />
                            <span className="text-[10px]" style={{ color: '#3E4E63' }}>{appt.phone}</span>
                          </div>
                        </div>
                      </div>
                      <StatusBadge status={appt.status} />
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Car size={10} color="#3E4E63" />
                      <span className="text-[11px]" style={{ color: '#8898AA' }}>{appt.vehicle}</span>
                      <span className="plate-tag">{appt.plate}</span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Wrench size={10} color="#3E4E63" />
                      <span className="text-[11px]" style={{ color: '#8898AA' }}>{appt.service}</span>
                    </div>
                    <ApptActions appt={appt} />
                  </div>

                  {/* Desktop */}
                  <div className="hidden md:flex items-center gap-4 px-5 py-4">
                    <div className="text-center flex-shrink-0 w-14">
                      <p className="text-[18px] font-black leading-none" style={{ color: '#EFF3F8' }}>{appt.time}</p>
                      <p className="text-[9px] font-semibold mt-0.5" style={{ color: '#3E4E63' }}>{parseInt(appt.time) < 12 ? 'AM' : 'PM'}</p>
                    </div>
                    <div className="w-px h-10 flex-shrink-0" style={{ background: 'rgba(255,255,255,0.06)' }} />
                    <div className="flex-1 grid grid-cols-4 gap-4 items-center">
                      <div>
                        <p className="text-[13px] font-semibold" style={{ color: '#EFF3F8' }}>{appt.customerName}</p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <Phone size={10} color="#3E4E63" />
                          <p className="text-[11px]" style={{ color: '#3E4E63' }}>{appt.phone}</p>
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <Car size={11} color="#3E4E63" />
                          <p className="text-[12.5px] font-medium" style={{ color: '#8898AA' }}>{appt.vehicle}</p>
                        </div>
                        <span className="plate-tag mt-1 inline-block">{appt.plate}</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <Wrench size={11} color="#3E4E63" />
                          <p className="text-[12.5px] font-medium" style={{ color: '#8898AA' }}>{appt.service}</p>
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <User size={10} color="#3E4E63" />
                          <p className="text-[11px]" style={{ color: '#3E4E63' }}>{appt.mechanic.split(' ')[0]}</p>
                        </div>
                      </div>
                      <div className="flex justify-end"><StatusBadge status={appt.status} /></div>
                    </div>
                    <ApptActions appt={appt} />
                  </div>

                  {appt.notes && (
                    <div className="px-4 md:px-5 pb-3">
                      <p className="text-[11px]" style={{ color: '#3E4E63' }}>📋 {appt.notes}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))
        )}
      </div>

      {/* ── Add Modal ── */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)} role="dialog" aria-modal="true" aria-label="New Appointment">
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-[18px] font-black" style={{ color: '#EFF3F8' }}>{T.newAppointment}</h2>
                  <p className="text-[12px] mt-0.5" style={{ color: '#3E4E63' }}>Book a vehicle service slot</p>
                </div>
                <button onClick={() => setShowModal(false)} className="btn btn-icon btn-ghost" aria-label="Close">
                  <X size={15} />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="appt-name" className="label">{T.customerName} *</label>
                  <input id="appt-name" className="input" placeholder="Kamal Perera"
                    value={form.customerName} onChange={e => setForm(f => ({ ...f, customerName: e.target.value }))} />
                </div>
                <div>
                  <label htmlFor="appt-phone" className="label">{T.phone} *</label>
                  <input id="appt-phone" type="tel" className="input" placeholder="07X-XXXXXXX"
                    value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="appt-vehicle" className="label">{T.vehicle} *</label>
                  <input id="appt-vehicle" className="input" placeholder="Bajaj RE 4-Stroke"
                    value={form.vehicle} onChange={e => setForm(f => ({ ...f, vehicle: e.target.value }))} />
                </div>
                <div>
                  <label htmlFor="appt-plate" className="label">{T.plateNumber} *</label>
                  <input id="appt-plate" className="input" placeholder="CAB-1234"
                    value={form.plate} onChange={e => setForm(f => ({ ...f, plate: e.target.value.toUpperCase() }))} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="appt-service" className="label">{T.service}</label>
                  <select id="appt-service" className="input" value={form.service}
                    onChange={e => setForm(f => ({ ...f, service: e.target.value }))}>
                    {SERVICES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="appt-mechanic" className="label">{T.mechanic}</label>
                  <select id="appt-mechanic" className="input" value={form.mechanic}
                    onChange={e => setForm(f => ({ ...f, mechanic: e.target.value }))}>
                    {mechList.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="appt-date" className="label">{T.date}</label>
                  <input id="appt-date" type="date" className="input" value={form.date}
                    min={todayStr()}
                    onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
                </div>
                <div>
                  <label htmlFor="appt-time" className="label">{T.time}</label>
                  <select id="appt-time" className="input" value={form.time}
                    onChange={e => setForm(f => ({ ...f, time: e.target.value }))}>
                    {TIME_SLOTS.map(t => (
                      <option key={t} value={t} disabled={takenSlots.includes(t)}>
                        {t} {takenSlots.includes(t) ? '(Booked)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              {freeSlots.length > 0 && (
                <div className="p-3 rounded-xl" style={{ background: 'rgba(16,185,129,0.05)', border: '1px solid rgba(16,185,129,0.1)' }}>
                  <p className="text-[11px] font-bold mb-2.5" style={{ color: '#10B981' }}>
                    <Clock size={11} className="inline mr-1" />
                    {T.availableSlots} on {form.date}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {freeSlots.slice(0, 8).map(t => (
                      <button key={t} type="button"
                        onClick={() => setForm(f => ({ ...f, time: t }))}
                        className={`chip ${form.time === t ? 'active' : ''}`}>{t}</button>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <label htmlFor="appt-notes" className="label">{T.notes} (optional)</label>
                <textarea id="appt-notes" className="input" rows={2} placeholder="Special instructions..."
                  value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
              </div>
            </div>

            <div className="px-6 pb-6 flex gap-3">
              <button onClick={() => setShowModal(false)} className="btn btn-secondary flex-1">{T.cancel}</button>
              <button onClick={handleAdd} disabled={saving} className="btn btn-primary flex-1">
                <Calendar size={14} />
                {saving ? 'Booking...' : T.confirmAppt}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Edit Modal ── */}
      {editAppt && (
        <div className="modal-overlay" onClick={() => setEditAppt(null)} role="dialog" aria-modal="true" aria-label="Edit Appointment">
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-[18px] font-black" style={{ color: '#EFF3F8' }}>{T.editAppointment}</h2>
                  <p className="text-[12px] mt-0.5" style={{ color: '#3E4E63' }}>
                    {editAppt.customerName} · {editAppt.plate}
                  </p>
                </div>
                <button onClick={() => setEditAppt(null)} className="btn btn-icon btn-ghost" aria-label="Close"><X size={15} /></button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">{T.date}</label>
                  <input type="date" className="input" value={editForm.date} min={todayStr()}
                    onChange={e => setEditForm(f => ({ ...f, date: e.target.value }))} />
                </div>
                <div>
                  <label className="label">{T.time}</label>
                  <select className="input" value={editForm.time}
                    onChange={e => setEditForm(f => ({ ...f, time: e.target.value }))}>
                    {TIME_SLOTS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="label">{T.mechanic}</label>
                <select className="input" value={editForm.mechanic}
                  onChange={e => setEditForm(f => ({ ...f, mechanic: e.target.value }))}>
                  {mechList.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">{T.notes}</label>
                <textarea className="input" rows={2} value={editForm.notes}
                  onChange={e => setEditForm(f => ({ ...f, notes: e.target.value }))} />
              </div>
            </div>

            <div className="px-6 pb-6 flex gap-3">
              <button onClick={() => setEditAppt(null)} className="btn btn-secondary flex-1">{T.cancel}</button>
              <button onClick={handleEdit} disabled={saving} className="btn btn-primary flex-1">
                <Edit2 size={14} />
                {saving ? 'Saving...' : T.save}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Confirm Delete ── */}
      <ConfirmDialog
        open={!!delAppt}
        title={T.cancelAppt}
        message={delAppt ? `Cancel appointment for ${delAppt.customerName} on ${delAppt.date} at ${delAppt.time}?` : ''}
        confirmLabel={T.cancelAppt}
        cancelLabel={T.back}
        danger
        onConfirm={handleDelete}
        onClose={() => setDelAppt(null)}
      />
    </div>
    </PageWrapper>
  );
}
