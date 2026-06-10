import { useState, useEffect, Fragment } from 'react';
import { X, Wrench, Clock, ChevronDown, ChevronUp, Package, Search, Edit2, Trash2, Plus, Receipt } from 'lucide-react';
import toast from 'react-hot-toast';
import Header from '../components/layout/Header';
import PageWrapper from '../components/layout/PageWrapper';
import StatusBadge from '../components/ui/StatusBadge';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { useLang } from '../context/LanguageContext';
import type { JobCard, JobStatus } from '../types';
import { useApi } from '../hooks/useApi';
import { jobCards as jcApi, mechanicsApi, customers as custApiStatic, parts as partsApi, invoices as invoicesApi } from '../services/api';

const SERVICES = [
  'Full Service', 'Engine Overhaul', 'Engine Tune-Up', 'Oil Change',
  'Chain & Sprocket Service', 'Brake Service', 'Tyre Service',
  'Electrical Repair', 'Carburettor Service', 'Clutch Service',
  'Battery Replacement', 'Body Repair', 'Gear Oil Change',
  'Suspension Service', 'Lighting Service',
];

const STATUS_META: Record<JobStatus, { color: string; next?: { status: JobStatus; label: string } }> = {
  pending:         { color: '#64748B', next: { status: 'in-progress', label: 'Start Job'      } },
  'in-progress':   { color: '#8B5CF6', next: { status: 'completed',   label: 'Mark Complete' } },
  'waiting-parts': { color: '#F59E0B', next: { status: 'in-progress', label: 'Resume'        } },
  completed:       { color: '#3B82F6' },
};

const EMPTY_FORM = { customerName: '', phone: '', vehicle: '', plate: '', mechanic: '', service: 'Full Service', description: '', labour: '' };

export default function JobCards() {
  const { T } = useLang();
  const { data: jobs, refresh } = useApi(jcApi.list, [] as JobCard[]);
  const { data: mechList }      = useApi(mechanicsApi.list, []);
  const { data: partsList }     = useApi(partsApi.list, []);

  const [showModal, setShowModal]   = useState(false);
  const [editJob,   setEditJob]     = useState<JobCard | null>(null);
  const [delJob,    setDelJob]      = useState<JobCard | null>(null);
  const [addPartsJob, setAddPartsJob] = useState<JobCard | null>(null);
  const [expanded,  setExpanded]    = useState<string | null>(null);
  const [filter,    setFilter]      = useState<'all' | JobStatus>('all');
  const [search,    setSearch]      = useState('');
  const [form,      setForm]        = useState(EMPTY_FORM);
  const [editForm,  setEditForm]    = useState({ description: '', mechanic: '' });
  const [partForm,  setPartForm]    = useState({ partId: '', partName: '', quantity: '1', unitPrice: '' });
  const [saving,    setSaving]      = useState(false);

  const anyOpen = showModal || !!editJob || !!addPartsJob;
  useEffect(() => {
    document.body.style.overflow = anyOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [anyOpen]);

  useEffect(() => {
    if (!anyOpen) return;
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') { setShowModal(false); setEditJob(null); setAddPartsJob(null); } };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [anyOpen]);

  useEffect(() => {
    if (!editJob) return;
    setEditForm({ description: editJob.description || '', mechanic: editJob.mechanic });
  }, [editJob]);

  useEffect(() => {
    if (!addPartsJob) return;
    setPartForm({ partId: '', partName: '', quantity: '1', unitPrice: '' });
  }, [addPartsJob]);

  /* Sync part price when part selected */
  const onPartSelect = (id: string) => {
    const p = partsList.find(x => x.id === id);
    setPartForm(f => ({ ...f, partId: id, partName: p?.name ?? '', unitPrice: String(p?.unitPrice ?? '') }));
  };

  const filtered = (filter === 'all' ? jobs : jobs.filter(j => j.status === filter))
    .filter(j => !search ||
      j.customerName.toLowerCase().includes(search.toLowerCase()) ||
      j.plate.toLowerCase().includes(search.toLowerCase()) ||
      j.service.toLowerCase().includes(search.toLowerCase())
    );

  const counts: Record<string, number> = {
    all: jobs.length,
    pending: jobs.filter(j => j.status === 'pending').length,
    'in-progress': jobs.filter(j => j.status === 'in-progress').length,
    'waiting-parts': jobs.filter(j => j.status === 'waiting-parts').length,
    completed: jobs.filter(j => j.status === 'completed').length,
  };

  const filterLabel = (s: string) => {
    const map: Record<string, string> = {
      all: `${T.all} (${counts.all})`,
      pending: `${T.pending} (${counts.pending})`,
      'in-progress': `${T.inProgress} (${counts['in-progress']})`,
      'waiting-parts': `${T.waitingParts} (${counts['waiting-parts']})`,
      completed: `${T.completed} (${counts.completed})`,
    };
    return map[s] ?? s;
  };

  /* ── Create ── */
  const handleAdd = async () => {
    if (!form.customerName.trim() || !form.vehicle.trim()) {
      toast.error('Customer name and vehicle are required');
      return;
    }
    setSaving(true);
    try {
      const cust = await custApiStatic.create({ name: form.customerName, phone: form.phone });
      const vparts = form.vehicle.trim().split(' ');
      const veh = await custApiStatic.addVehicle(cust.id, {
        plate: form.plate, make: vparts[0] ?? '', model: vparts.slice(1).join(' ') || '',
      }) as any;
      const mechObj = mechList.find(m => m.name === form.mechanic);
      await jcApi.create({
        customerId: cust.id, vehicleId: veh.id, mechanicId: mechObj?.id,
        description: form.description,
        customerName: form.customerName,
        phone: form.phone,
        vehicle: form.vehicle,
        plate: form.plate,
        mechanic: form.mechanic || mechList[0]?.name || '',
        service: form.service,
        labour: form.labour,
      });
      setShowModal(false);
      setForm(EMPTY_FORM);
      toast.success(`Job card created for ${form.customerName}`);
      refresh();
    } catch (e: any) { toast.error(e.message || 'Failed to create job card'); }
    finally { setSaving(false); }
  };

  /* ── Edit ── */
  const handleEdit = async () => {
    if (!editJob) return;
    setSaving(true);
    try {
      const mechObj = mechList.find(m => m.name === editForm.mechanic);
      await jcApi.update(editJob.id, { description: editForm.description, mechanicId: mechObj?.id });
      toast.success('Job card updated');
      setEditJob(null);
      refresh();
    } catch (e: any) { toast.error(e.message || 'Update failed'); }
    finally { setSaving(false); }
  };

  /* ── Delete ── */
  const handleDelete = async () => {
    if (!delJob) return;
    try {
      await jcApi.delete(delJob.id);
      toast.success('Job card deleted');
      setDelJob(null);
      refresh();
    } catch (e: any) { toast.error(e.message || 'Delete failed'); }
  };

  /* ── Advance status ── */
  const advanceStatus = async (job: JobCard, nextStatus: JobStatus) => {
    try {
      await jcApi.updateStatus(job.id, nextStatus);
      const labels: Record<JobStatus, string> = {
        'in-progress': 'Job started', completed: 'Job completed',
        pending: 'Job paused', 'waiting-parts': 'Waiting for parts',
      };
      toast.success(labels[nextStatus]);
      refresh();
    } catch (e: any) { toast.error(e.message || 'Update failed'); }
  };

  /* ── Add part ── */
  const handleAddPart = async () => {
    if (!addPartsJob) return;
    if (!partForm.partName.trim() || !partForm.unitPrice) { toast.error('Part name and price required'); return; }
    setSaving(true);
    try {
      await jcApi.addPart(addPartsJob.id, {
        partId: partForm.partId || undefined,
        partName: partForm.partName,
        quantity: parseInt(partForm.quantity) || 1,
        unitPrice: parseFloat(partForm.unitPrice),
      });
      toast.success(`Part added: ${partForm.partName}`);
      setPartForm({ partId: '', partName: '', quantity: '1', unitPrice: '' });
      refresh();
    } catch (e: any) { toast.error(e.message || 'Failed to add part'); }
    finally { setSaving(false); }
  };

  /* ── Create invoice ── */
  const handleCreateInvoice = async (job: JobCard) => {
    try {
      const items = [
        ...job.partsUsed.map(p => ({ description: p.partName, quantity: p.quantity, unitPrice: p.unitPrice })),
        { description: 'Labour', quantity: 1, unitPrice: job.labour },
      ];
      await invoicesApi.create({
        jobCardId: job.id, customerId: job.customerId, vehicleId: '',
        items, subtotal: job.totalCost,
        customerName: job.customerName,
        vehicle: job.vehicle,
        plate: job.plate,
        labour: job.labour,
      });
      toast.success('Invoice created');
      refresh();
    } catch (e: any) { toast.error(e.message || 'Failed to create invoice'); }
  };

  return (
    <PageWrapper>
    <div className="page">
      <Header
        title={T.jobCards}
        subtitle="Track all service work orders"
        breadcrumb={T.jobCards}
        onAdd={() => setShowModal(true)}
        addLabel={T.newJobCard}
      />

      <div className="page-content space-y-5">

        {/* Search + filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#3E4E63' }} />
            <input className="input input-search pl-9" placeholder="Search customer, plate, service..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="chips-row flex-shrink-0">
            {(['all', 'pending', 'in-progress', 'waiting-parts', 'completed'] as const).map(s => (
              <button key={s} onClick={() => setFilter(s)} className={`chip ${filter === s ? 'active' : ''}`}>
                {filterLabel(s)}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile cards */}
        <div className="md:hidden space-y-3">
          {filtered.map(job => {
            const meta = STATUS_META[job.status];
            return (
              <div key={job.id} className="card rounded-2xl p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[11px] font-mono font-bold" style={{ color: '#F59E0B' }}>#{job.id.toUpperCase()}</span>
                    <p className="font-semibold text-[14px] mt-0.5" style={{ color: '#EFF3F8' }}>{job.customerName}</p>
                    <p className="text-[11px]" style={{ color: '#3E4E63' }}>{job.phone}</p>
                  </div>
                  <StatusBadge status={job.status} />
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[12px]" style={{ color: '#8898AA' }}>{job.vehicle}</span>
                  <span className="plate-tag">{job.plate}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[12px]" style={{ color: '#64748B' }}>{job.service}</span>
                  <span className="text-[15px] font-black" style={{ color: '#EFF3F8' }}>Rs. {job.totalCost.toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap pt-1" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                  {meta.next && (
                    <button onClick={() => advanceStatus(job, meta.next!.status)}
                      className="btn btn-sm"
                      style={{ background: meta.color + '18', color: meta.color, border: `1px solid ${meta.color}30` }}>
                      {meta.next.label}
                    </button>
                  )}
                  <button onClick={() => setAddPartsJob(job)} className="btn btn-sm btn-icon btn-ghost" aria-label="Add part">
                    <Package size={13} color="#8B5CF6" />
                  </button>
                  <button onClick={() => setEditJob(job)} className="btn btn-sm btn-icon btn-ghost" aria-label="Edit">
                    <Edit2 size={13} color="#64748B" />
                  </button>
                  <button onClick={() => setDelJob(job)} className="btn btn-sm btn-icon btn-ghost" aria-label="Delete">
                    <Trash2 size={13} color="#EF4444" />
                  </button>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="py-12 text-center card rounded-2xl">
              <Wrench size={28} color="#1E2A3D" className="mx-auto mb-3" />
              <p className="text-[13px]" style={{ color: '#3E4E63' }}>{T.noData}</p>
            </div>
          )}
        </div>

        {/* Desktop table */}
        <div className="hidden md:block card rounded-2xl overflow-hidden">
          <div className="table-scroll">
            <table className="data-table" style={{ minWidth: 900 }}>
              <thead>
                <tr>
                  <th style={{ width: 80 }}>ID</th>
                  <th>Customer</th>
                  <th>Vehicle</th>
                  <th>Service</th>
                  <th>Mechanic</th>
                  <th>Status</th>
                  <th>Due</th>
                  <th style={{ textAlign: 'right' }}>Cost</th>
                  <th style={{ width: 160 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(job => {
                  const meta = STATUS_META[job.status];
                  const isOpen = expanded === job.id;
                  return (
                    <Fragment key={job.id}>
                      <tr>
                        <td>
                          <span className="text-[11px] font-mono font-bold" style={{ color: '#F59E0B' }}>
                            #{job.id.slice(0,6).toUpperCase()}
                          </span>
                        </td>
                        <td>
                          <p className="font-semibold text-[13px]" style={{ color: '#EFF3F8' }}>{job.customerName}</p>
                          <p className="text-[11px] mt-0.5" style={{ color: '#3E4E63' }}>{job.phone}</p>
                        </td>
                        <td>
                          <p className="text-[13px]" style={{ color: '#8898AA' }}>{job.vehicle}</p>
                          <span className="plate-tag mt-1 inline-block">{job.plate}</span>
                        </td>
                        <td><p className="text-[13px]" style={{ color: '#8898AA' }}>{job.service}</p></td>
                        <td>
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-md text-[10px] font-black flex items-center justify-center"
                              style={{ background: 'rgba(245,158,11,0.1)', color: '#F59E0B' }}>
                              {job.mechanic.split(' ').map(w => w[0]).join('').slice(0, 2)}
                            </div>
                            <span className="text-[12px]" style={{ color: '#64748B' }}>{job.mechanic.split(' ')[0]}</span>
                          </div>
                        </td>
                        <td><StatusBadge status={job.status} /></td>
                        <td>
                          <div className="flex items-center gap-1">
                            <Clock size={11} color="#3E4E63" />
                            <span className="text-[12px]" style={{ color: '#3E4E63' }}>{job.estimatedCompletion}</span>
                          </div>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <p className="text-[14px] font-black" style={{ color: '#EFF3F8' }}>
                            Rs. {job.totalCost.toLocaleString()}
                          </p>
                          <p className="text-[10px]" style={{ color: '#3E4E63' }}>{job.partsUsed.length} parts</p>
                        </td>
                        <td>
                          <div className="flex items-center gap-1 justify-end flex-wrap">
                            {meta.next && (
                              <button onClick={() => advanceStatus(job, meta.next!.status)}
                                className="btn btn-sm"
                                style={{ background: meta.color + '18', color: meta.color, border: `1px solid ${meta.color}30`, fontSize: 11 }}>
                                {meta.next.label}
                              </button>
                            )}
                            {job.status === 'completed' && (
                              <button onClick={() => handleCreateInvoice(job)}
                                className="btn btn-sm btn-icon btn-ghost" title="Create Invoice" aria-label="Create invoice">
                                <Receipt size={13} color="#10B981" />
                              </button>
                            )}
                            <button onClick={() => setAddPartsJob(job)}
                              className="btn btn-sm btn-icon btn-ghost" title="Add Part" aria-label="Add part">
                              <Package size={13} color="#8B5CF6" />
                            </button>
                            <button onClick={() => setEditJob(job)}
                              className="btn btn-sm btn-icon btn-ghost" title="Edit" aria-label="Edit job card">
                              <Edit2 size={13} color="#64748B" />
                            </button>
                            <button onClick={() => setDelJob(job)}
                              className="btn btn-sm btn-icon btn-ghost" title="Delete" aria-label="Delete job card">
                              <Trash2 size={13} color="#EF4444" />
                            </button>
                            <button onClick={() => setExpanded(isOpen ? null : job.id)}
                              className="btn btn-sm btn-icon btn-ghost" aria-label={isOpen ? 'Collapse' : 'Expand'}>
                              {isOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                            </button>
                          </div>
                        </td>
                      </tr>

                      {isOpen && (
                        <tr key={`${job.id}-detail`}>
                          <td colSpan={9} style={{ padding: 0 }}>
                            <div className="px-6 py-4"
                              style={{ background: 'rgba(0,0,0,0.25)', borderTop: '1px solid rgba(255,255,255,0.04)' }}>
                              <div className="grid grid-cols-2 gap-6">
                                <div>
                                  <p className="section-title">Problem Description</p>
                                  <p className="text-[13px]" style={{ color: '#64748B' }}>{job.description || '—'}</p>
                                </div>
                                {job.partsUsed.length > 0 && (
                                  <div>
                                    <p className="section-title flex items-center gap-1.5">
                                      <Package size={11} /> {T.partsUsed}
                                    </p>
                                    <div className="space-y-1.5">
                                      {job.partsUsed.map(p => (
                                        <div key={p.partId} className="flex items-center justify-between text-[13px]">
                                          <span style={{ color: '#64748B' }}>{p.partName} × {p.quantity}</span>
                                          <span className="font-semibold" style={{ color: '#EFF3F8' }}>
                                            Rs. {(p.quantity * p.unitPrice).toLocaleString()}
                                          </span>
                                        </div>
                                      ))}
                                      <div className="flex items-center justify-between text-[13px] pt-1"
                                        style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                                        <span style={{ color: '#64748B' }}>{T.labourShort}</span>
                                        <span className="font-semibold" style={{ color: '#EFF3F8' }}>Rs. {job.labour.toLocaleString()}</span>
                                      </div>
                                      <div className="flex items-center justify-between font-black pt-1">
                                        <span style={{ color: '#EFF3F8' }}>{T.totalCost}</span>
                                        <span style={{ color: '#F59E0B' }}>Rs. {job.totalCost.toLocaleString()}</span>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filtered.length === 0 && (
            <div className="py-16 text-center">
              <Wrench size={28} color="#1E2A3D" className="mx-auto mb-3" />
              <p className="text-[13px]" style={{ color: '#3E4E63' }}>{T.noData}</p>
            </div>
          )}
        </div>
      </div>

      {/* ── Add Job Modal ── */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)} role="dialog" aria-modal="true" aria-label="New Job Card">
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-[18px] font-black" style={{ color: '#EFF3F8' }}>{T.newJobCard}</h2>
                  <p className="text-[12px] mt-0.5" style={{ color: '#3E4E63' }}>Create a new work order</p>
                </div>
                <button onClick={() => setShowModal(false)} className="btn btn-icon btn-ghost" aria-label="Close"><X size={15} /></button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="job-name" className="label">{T.customerName} *</label>
                  <input id="job-name" className="input" placeholder="Full name"
                    value={form.customerName} onChange={e => setForm(f => ({ ...f, customerName: e.target.value }))} />
                </div>
                <div>
                  <label htmlFor="job-phone" className="label">{T.phone}</label>
                  <input id="job-phone" type="tel" className="input" placeholder="07X-XXXXXXX"
                    value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="job-vehicle" className="label">{T.vehicle} *</label>
                  <input id="job-vehicle" className="input" placeholder="Bajaj RE 4-Stroke"
                    value={form.vehicle} onChange={e => setForm(f => ({ ...f, vehicle: e.target.value }))} />
                </div>
                <div>
                  <label htmlFor="job-plate" className="label">{T.plateNumber}</label>
                  <input id="job-plate" className="input" placeholder="CAB-1234"
                    value={form.plate} onChange={e => setForm(f => ({ ...f, plate: e.target.value.toUpperCase() }))} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="job-service" className="label">{T.service}</label>
                  <select id="job-service" className="input" value={form.service}
                    onChange={e => setForm(f => ({ ...f, service: e.target.value }))}>
                    {SERVICES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="job-mechanic" className="label">{T.mechanic}</label>
                  <select id="job-mechanic" className="input" value={form.mechanic}
                    onChange={e => setForm(f => ({ ...f, mechanic: e.target.value }))}>
                    {mechList.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="job-desc" className="label">{T.description}</label>
                <textarea id="job-desc" className="input" rows={3} placeholder="Describe the issue..."
                  value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>
            </div>
            <div className="px-6 pb-6 flex gap-3">
              <button onClick={() => setShowModal(false)} className="btn btn-secondary flex-1">{T.cancel}</button>
              <button onClick={handleAdd} disabled={saving} className="btn btn-primary flex-1">
                <Wrench size={14} />
                {saving ? 'Creating...' : T.createJobCard}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Edit Modal ── */}
      {editJob && (
        <div className="modal-overlay" onClick={() => setEditJob(null)} role="dialog" aria-modal="true" aria-label="Edit Job Card">
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-[18px] font-black" style={{ color: '#EFF3F8' }}>{T.editJobCard}</h2>
                  <p className="text-[12px] mt-0.5" style={{ color: '#3E4E63' }}>#{editJob.id.slice(0,6).toUpperCase()} · {editJob.customerName}</p>
                </div>
                <button onClick={() => setEditJob(null)} className="btn btn-icon btn-ghost" aria-label="Close"><X size={15} /></button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="label">{T.mechanic}</label>
                <select className="input" value={editForm.mechanic}
                  onChange={e => setEditForm(f => ({ ...f, mechanic: e.target.value }))}>
                  {mechList.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">{T.description}</label>
                <textarea className="input" rows={4} value={editForm.description}
                  onChange={e => setEditForm(f => ({ ...f, description: e.target.value }))} />
              </div>
            </div>
            <div className="px-6 pb-6 flex gap-3">
              <button onClick={() => setEditJob(null)} className="btn btn-secondary flex-1">{T.cancel}</button>
              <button onClick={handleEdit} disabled={saving} className="btn btn-primary flex-1">
                <Edit2 size={14} />
                {saving ? 'Saving...' : T.save}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Add Parts Modal ── */}
      {addPartsJob && (
        <div className="modal-overlay" onClick={() => setAddPartsJob(null)} role="dialog" aria-modal="true" aria-label="Add Part">
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 480 }}>
            <div className="p-6 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-[18px] font-black" style={{ color: '#EFF3F8' }}>{T.addParts}</h2>
                  <p className="text-[12px] mt-0.5" style={{ color: '#3E4E63' }}>{addPartsJob.customerName} · {addPartsJob.plate}</p>
                </div>
                <button onClick={() => setAddPartsJob(null)} className="btn btn-icon btn-ghost" aria-label="Close"><X size={15} /></button>
              </div>
            </div>

            {/* Existing parts */}
            {addPartsJob.partsUsed.length > 0 && (
              <div className="px-6 pt-4">
                <p className="section-title mb-2">{T.partsUsed}</p>
                <div className="space-y-1.5">
                  {addPartsJob.partsUsed.map(p => (
                    <div key={p.partId} className="flex items-center justify-between text-[12px] px-3 py-1.5 rounded-lg"
                      style={{ background: 'rgba(255,255,255,0.03)' }}>
                      <span style={{ color: '#8898AA' }}>{p.partName} × {p.quantity}</span>
                      <span style={{ color: '#F59E0B' }}>Rs. {(p.quantity * p.unitPrice).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="p-6 space-y-3">
              <p className="section-title">{T.addNewPart}</p>
              <div>
                <label className="label">Select from inventory (optional)</label>
                <select className="input" value={partForm.partId} onChange={e => onPartSelect(e.target.value)}>
                  <option value="">— Enter manually —</option>
                  {partsList.filter(p => p.stock > 0).map(p => (
                    <option key={p.id} value={p.id}>{p.name} (Rs. {p.unitPrice})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Part Name *</label>
                  <input className="input" placeholder="Brake pad"
                    value={partForm.partName}
                    onChange={e => setPartForm(f => ({ ...f, partName: e.target.value }))} />
                </div>
                <div>
                  <label className="label">Unit Price (Rs.) *</label>
                  <input className="input" type="number" min="0" placeholder="0"
                    value={partForm.unitPrice}
                    onChange={e => setPartForm(f => ({ ...f, unitPrice: e.target.value }))} />
                </div>
              </div>
              <div>
                <label className="label">Quantity</label>
                <input className="input" type="number" min="1" value={partForm.quantity}
                  onChange={e => setPartForm(f => ({ ...f, quantity: e.target.value }))} />
              </div>
            </div>

            <div className="px-6 pb-6 flex gap-3">
              <button onClick={() => setAddPartsJob(null)} className="btn btn-secondary flex-1">{T.close}</button>
              <button onClick={handleAddPart} disabled={saving} className="btn btn-primary flex-1">
                <Plus size={14} />
                {saving ? 'Adding...' : T.addPart}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Confirm Delete ── */}
      <ConfirmDialog
        open={!!delJob}
        title={T.deleteJob}
        message={delJob ? `Permanently delete job card for ${delJob.customerName}? Parts and history will also be removed.` : ''}
        confirmLabel={T.delete}
        cancelLabel={T.cancel}
        danger
        onConfirm={handleDelete}
        onClose={() => setDelJob(null)}
      />
    </div>
    </PageWrapper>
  );
}
