import { useState, useEffect } from 'react';
import { X, AlertTriangle, Package, Search, TrendingUp, RefreshCw, Edit2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Header from '../components/layout/Header';
import PageWrapper from '../components/layout/PageWrapper';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { useLang } from '../context/LanguageContext';
import type { Part } from '../types';
import { useApi } from '../hooks/useApi';
import { parts as partsApi } from '../services/api';

const CATEGORIES = ['All', 'Lubricants', 'Filters', 'Brakes', 'Engine', 'Electrical', 'Chain & Drive', 'Ignition', 'Tyres'];

function stockStatus(p: Part) {
  if (p.stock === 0) return { cls: 'badge-red',  label: 'Out of Stock', pct: 0 };
  if (p.stock <= p.minStock) return { cls: 'badge-gold', label: 'Low Stock', pct: (p.stock / p.minStock) * 50 };
  return { cls: 'badge-green', label: 'In Stock', pct: Math.min(100, (p.stock / (p.minStock * 3)) * 100) };
}

function calcMargin(unitPrice: number, costPrice: number): string {
  if (!unitPrice || unitPrice <= 0) return '0';
  return (((unitPrice - costPrice) / unitPrice) * 100).toFixed(0);
}

const EMPTY_FORM = { name: '', sku: '', category: 'Lubricants', stock: '', minStock: '', unitPrice: '', costPrice: '', supplier: '' };

export default function Inventory() {
  const { T } = useLang();
  const { data: parts, refresh } = useApi(partsApi.list, [] as Part[]);
  const [showModal, setShowModal] = useState(false);
  const [editPart,  setEditPart]  = useState<Part | null>(null);
  const [delPart,   setDelPart]   = useState<Part | null>(null);
  const [category,  setCategory]  = useState('All');
  const [search,    setSearch]    = useState('');
  const [form,      setForm]      = useState(EMPTY_FORM);
  const [editForm,  setEditForm]  = useState(EMPTY_FORM);
  const [saving,    setSaving]    = useState(false);

  const anyOpen = showModal || !!editPart;
  useEffect(() => {
    document.body.style.overflow = anyOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [anyOpen]);

  useEffect(() => {
    if (!anyOpen) return;
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') { setShowModal(false); setEditPart(null); } };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [anyOpen]);

  useEffect(() => {
    if (!editPart) return;
    setEditForm({
      name: editPart.name, sku: editPart.sku, category: editPart.category,
      stock: String(editPart.stock), minStock: String(editPart.minStock),
      unitPrice: String(editPart.unitPrice), costPrice: String(editPart.costPrice),
      supplier: editPart.supplier,
    });
  }, [editPart]);

  const filtered = parts.filter(p =>
    (category === 'All' || p.category === category) &&
    (p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase()))
  );

  const lowStockCount = parts.filter(p => p.stock <= p.minStock).length;
  const totalValue = parts.reduce((a, p) => a + p.stock * p.costPrice, 0);

  const handleAdd = async () => {
    if (!form.name.trim()) { toast.error('Part name is required'); return; }
    setSaving(true);
    try {
      await partsApi.create({
        name: form.name, sku: form.sku, category: form.category,
        stock: Number(form.stock) || 0, minStock: Number(form.minStock) || 0,
        unitPrice: Number(form.unitPrice) || 0, costPrice: Number(form.costPrice) || 0,
        supplier: form.supplier,
      });
      setShowModal(false);
      setForm(EMPTY_FORM);
      toast.success(`${form.name} added to inventory`);
      refresh();
    } catch (e: any) { toast.error(e.message || 'Failed to add part'); }
    finally { setSaving(false); }
  };

  const handleEdit = async () => {
    if (!editPart) return;
    setSaving(true);
    try {
      await partsApi.update(editPart.id, {
        name: editForm.name, sku: editForm.sku, category: editForm.category,
        stock: Number(editForm.stock) || 0, minStock: Number(editForm.minStock) || 0,
        unitPrice: Number(editForm.unitPrice) || 0, costPrice: Number(editForm.costPrice) || 0,
        supplier: editForm.supplier,
      });
      toast.success(`${editForm.name} updated`);
      setEditPart(null);
      refresh();
    } catch (e: any) { toast.error(e.message || 'Update failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!delPart) return;
    try {
      await partsApi.delete(delPart.id);
      toast.success(`${delPart.name} removed from inventory`);
      setDelPart(null);
      refresh();
    } catch (e: any) { toast.error(e.message || 'Delete failed'); }
  };

  const restock = async (id: string, name: string, minStock: number) => {
    try {
      await partsApi.restock(id, minStock * 3);
      toast.success(`Restocked: ${name}`);
      refresh();
    } catch (e: any) {
      toast.error(e.message || 'Restock failed');
    }
  };

  return (
    <PageWrapper>
    <div className="page">
      <Header
        title={T.inventory}
        subtitle="Manage spare parts and stock levels"
        breadcrumb={T.inventory}
        onAdd={() => setShowModal(true)}
        addLabel={T.addPart}
        extra={
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#3E4E63' }} />
            <input className="input input-search pl-9 text-[13px]"
              style={{ width: 200, height: 34 }}
              placeholder="Search parts or SKU..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        }
      />

      <div className="page-content space-y-5">

        {/* Mobile search */}
        <div className="md:hidden relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#3E4E63' }} />
          <input
            className="input input-search pl-9"
            placeholder="Search parts or SKU..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Parts',   value: parts.length,                       color: '#3B82F6', icon: <Package size={16} color="#3B82F6" /> },
            { label: 'Low / Out',     value: lowStockCount,                       color: '#EF4444', icon: <AlertTriangle size={16} color="#EF4444" /> },
            { label: 'Stock Value',   value: `Rs. ${(totalValue/1000).toFixed(0)}K`, color: '#F59E0B', icon: <TrendingUp size={16} color="#F59E0B" /> },
            { label: 'Categories',    value: CATEGORIES.length - 1,              color: '#10B981', icon: <Package size={16} color="#10B981" /> },
          ].map(s => (
            <div key={s.label} className="card rounded-2xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: s.color + '14', border: `1px solid ${s.color}20` }}>
                {s.icon}
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#3E4E63' }}>{s.label}</p>
                <p className="text-[20px] font-black leading-tight" style={{ color: '#EFF3F8' }}>{s.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Category filter */}
        <div className="chips-row">
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setCategory(c)}
              className={`chip ${category === c ? 'active' : ''}`}>{c}</button>
          ))}
        </div>

        {/* Mobile cards */}
        <div className="md:hidden space-y-3">
          {filtered.map(part => {
            const ss = stockStatus(part);
            const margin = calcMargin(part.unitPrice, part.costPrice);
            const barColor = part.stock <= part.minStock
              ? (part.stock === 0 ? '#EF4444' : '#F59E0B') : '#10B981';
            return (
              <div key={part.id} className="card rounded-2xl p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-[13px]" style={{ color: '#EFF3F8' }}>{part.name}</p>
                    <span className="text-[11px] font-mono" style={{ color: '#64748B' }}>{part.sku}</span>
                  </div>
                  <span className={`badge ${ss.cls}`}>{ss.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="chip" style={{ fontSize: 11, height: 22, cursor: 'default' }}>{part.category}</span>
                  <span className="text-[12px] font-bold" style={{ color: '#10B981' }}>{margin}% margin</span>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider font-semibold mb-1" style={{ color: '#3E4E63' }}>Stock</p>
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                        <div className="h-full rounded-full transition-all" style={{ width: `${ss.pct}%`, background: barColor }} />
                      </div>
                      <span className="text-[13px] font-bold" style={{ color: '#EFF3F8' }}>{part.stock}</span>
                      <span className="text-[11px]" style={{ color: '#3E4E63' }}>/ {part.minStock} min</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[13px] font-semibold" style={{ color: '#EFF3F8' }}>Rs. {part.unitPrice.toLocaleString()}</p>
                    <p className="text-[11px]" style={{ color: '#64748B' }}>Rs. {part.costPrice.toLocaleString()} cost</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 pt-1" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                  {part.stock <= part.minStock && (
                    <button onClick={() => restock(part.id, part.name, part.minStock)} className="btn btn-sm flex-1"
                      style={{ background: 'rgba(245,158,11,0.1)', color: '#F59E0B', border: '1px solid rgba(245,158,11,0.2)' }}>
                      <RefreshCw size={11} /> {T.restock}
                    </button>
                  )}
                  <button onClick={() => setEditPart(part)} className="btn btn-sm btn-icon btn-ghost" aria-label="Edit">
                    <Edit2 size={13} color="#64748B" />
                  </button>
                  <button onClick={() => setDelPart(part)} className="btn btn-sm btn-icon btn-ghost" aria-label="Delete">
                    <Trash2 size={13} color="#EF4444" />
                  </button>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="py-12 text-center card rounded-2xl">
              <Package size={28} color="#1E2A3D" className="mx-auto mb-3" />
              <p className="text-[13px]" style={{ color: '#3E4E63' }}>{T.noData}</p>
            </div>
          )}
        </div>

        {/* Desktop table */}
        <div className="hidden md:block card rounded-2xl overflow-hidden">
          <table className="data-table">
            <thead>
              <tr>
                <th>Part</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Stock Level</th>
                <th>Sell Price</th>
                <th>Cost Price</th>
                <th>Margin</th>
                <th>Supplier</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(part => {
                const ss = stockStatus(part);
                const margin = calcMargin(part.unitPrice, part.costPrice);
                const barColor = part.stock <= part.minStock
                  ? (part.stock === 0 ? '#EF4444' : '#F59E0B') : '#10B981';
                return (
                  <tr key={part.id}>
                    <td>
                      <p className="font-semibold text-[13px]" style={{ color: '#EFF3F8' }}>{part.name}</p>
                      <p className="text-[11px] mt-0.5" style={{ color: '#3E4E63' }}>
                        Restocked: {part.lastRestocked}
                      </p>
                    </td>
                    <td>
                      <span className="text-[11.5px] font-mono font-semibold"
                        style={{ color: '#64748B' }}>{part.sku}</span>
                    </td>
                    <td>
                      <span className="chip" style={{ fontSize: 11, height: 22, cursor: 'default' }}>
                        {part.category}
                      </span>
                    </td>
                    <td style={{ minWidth: 140 }}>
                      <div className="flex items-center gap-2.5">
                        <div className="flex-1 h-1.5 rounded-full overflow-hidden"
                          style={{ background: 'rgba(255,255,255,0.06)', maxWidth: 72 }}>
                          <div className="h-full rounded-full transition-all"
                            style={{ width: `${ss.pct}%`, background: barColor }} />
                        </div>
                        <span className="text-[13px] font-bold" style={{ color: '#EFF3F8' }}>{part.stock}</span>
                        <span className="text-[11px]" style={{ color: '#3E4E63' }}>/ {part.minStock} min</span>
                      </div>
                    </td>
                    <td>
                      <span className="text-[13px] font-semibold" style={{ color: '#EFF3F8' }}>
                        Rs. {part.unitPrice.toLocaleString()}
                      </span>
                    </td>
                    <td>
                      <span className="text-[13px]" style={{ color: '#64748B' }}>
                        Rs. {part.costPrice.toLocaleString()}
                      </span>
                    </td>
                    <td>
                      <span className="text-[12px] font-bold" style={{ color: '#10B981' }}>{margin}%</span>
                    </td>
                    <td>
                      <span className="text-[12px]" style={{ color: '#64748B' }}>{part.supplier}</span>
                    </td>
                    <td><span className={`badge ${ss.cls}`}>{ss.label}</span></td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        {part.stock <= part.minStock && (
                          <button onClick={() => restock(part.id, part.name, part.minStock)}
                            className="btn btn-sm"
                            style={{ background: 'rgba(245,158,11,0.1)', color: '#F59E0B', border: '1px solid rgba(245,158,11,0.2)' }}>
                            <RefreshCw size={11} /> {T.restock}
                          </button>
                        )}
                        <button onClick={() => setEditPart(part)} className="btn btn-sm btn-icon btn-ghost" aria-label="Edit">
                          <Edit2 size={13} color="#64748B" />
                        </button>
                        <button onClick={() => setDelPart(part)} className="btn btn-sm btn-icon btn-ghost" aria-label="Delete">
                          <Trash2 size={13} color="#EF4444" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="py-16 text-center">
              <Package size={28} color="#1E2A3D" className="mx-auto mb-3" />
              <p className="text-[13px]" style={{ color: '#3E4E63' }}>{T.noData}</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)} role="dialog" aria-modal="true" aria-label="Add Part">
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-[18px] font-black" style={{ color: '#EFF3F8' }}>{T.addPart}</h2>
                  <p className="text-[12px] mt-0.5" style={{ color: '#3E4E63' }}>Add to inventory</p>
                </div>
                <button onClick={() => setShowModal(false)} className="btn btn-icon btn-ghost" aria-label="Close"><X size={15} /></button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label htmlFor="inv-name" className="label">{T.partName} *</label>
                <input id="inv-name" className="input" placeholder="Engine Oil 5W-30 (4L)"
                  value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="inv-sku" className="label">{T.sku}</label>
                  <input id="inv-sku" className="input" placeholder="EO-5W30-4L"
                    value={form.sku} onChange={e => setForm(f => ({ ...f, sku: e.target.value }))} />
                </div>
                <div>
                  <label htmlFor="inv-cat" className="label">{T.category}</label>
                  <select id="inv-cat" className="input" value={form.category}
                    onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                    {CATEGORIES.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="inv-stock" className="label">{T.stock}</label>
                  <input id="inv-stock" className="input" type="number" min="0" placeholder="0"
                    value={form.stock} onChange={e => setForm(f => ({ ...f, stock: e.target.value }))} />
                </div>
                <div>
                  <label htmlFor="inv-minstock" className="label">{T.minStock}</label>
                  <input id="inv-minstock" className="input" type="number" min="0" placeholder="5"
                    value={form.minStock} onChange={e => setForm(f => ({ ...f, minStock: e.target.value }))} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="inv-sell" className="label">{T.sellingPrice}</label>
                  <input id="inv-sell" className="input" type="number" min="0" placeholder="0"
                    value={form.unitPrice} onChange={e => setForm(f => ({ ...f, unitPrice: e.target.value }))} />
                </div>
                <div>
                  <label htmlFor="inv-cost" className="label">{T.costPrice}</label>
                  <input id="inv-cost" className="input" type="number" min="0" placeholder="0"
                    value={form.costPrice} onChange={e => setForm(f => ({ ...f, costPrice: e.target.value }))} />
                </div>
              </div>
              <div>
                <label htmlFor="inv-supplier" className="label">{T.supplier}</label>
                <input id="inv-supplier" className="input" placeholder="Supplier name"
                  value={form.supplier} onChange={e => setForm(f => ({ ...f, supplier: e.target.value }))} />
              </div>
            </div>
            <div className="px-6 pb-6 flex gap-3">
              <button onClick={() => setShowModal(false)} className="btn btn-secondary flex-1">{T.cancel}</button>
              <button onClick={handleAdd} disabled={saving} className="btn btn-primary flex-1">
                <Package size={14} /> {saving ? 'Adding...' : T.addPart}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Edit Modal ── */}
      {editPart && (
        <div className="modal-overlay" onClick={() => setEditPart(null)} role="dialog" aria-modal="true" aria-label="Edit Part">
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-[18px] font-black" style={{ color: '#EFF3F8' }}>{T.editPart}</h2>
                  <p className="text-[12px] mt-0.5" style={{ color: '#3E4E63' }}>{editPart.sku}</p>
                </div>
                <button onClick={() => setEditPart(null)} className="btn btn-icon btn-ghost" aria-label="Close"><X size={15} /></button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="label">{T.partName} *</label>
                <input className="input" value={editForm.name} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">{T.sku}</label>
                  <input className="input" value={editForm.sku} onChange={e => setEditForm(f => ({ ...f, sku: e.target.value }))} />
                </div>
                <div>
                  <label className="label">{T.category}</label>
                  <select className="input" value={editForm.category} onChange={e => setEditForm(f => ({ ...f, category: e.target.value }))}>
                    {CATEGORIES.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">{T.stock}</label>
                  <input className="input" type="number" min="0" value={editForm.stock}
                    onChange={e => setEditForm(f => ({ ...f, stock: e.target.value }))} />
                </div>
                <div>
                  <label className="label">{T.minStock}</label>
                  <input className="input" type="number" min="0" value={editForm.minStock}
                    onChange={e => setEditForm(f => ({ ...f, minStock: e.target.value }))} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">{T.sellingPrice}</label>
                  <input className="input" type="number" min="0" value={editForm.unitPrice}
                    onChange={e => setEditForm(f => ({ ...f, unitPrice: e.target.value }))} />
                </div>
                <div>
                  <label className="label">{T.costPrice}</label>
                  <input className="input" type="number" min="0" value={editForm.costPrice}
                    onChange={e => setEditForm(f => ({ ...f, costPrice: e.target.value }))} />
                </div>
              </div>
              <div>
                <label className="label">{T.supplier}</label>
                <input className="input" value={editForm.supplier}
                  onChange={e => setEditForm(f => ({ ...f, supplier: e.target.value }))} />
              </div>
            </div>
            <div className="px-6 pb-6 flex gap-3">
              <button onClick={() => setEditPart(null)} className="btn btn-secondary flex-1">{T.cancel}</button>
              <button onClick={handleEdit} disabled={saving} className="btn btn-primary flex-1">
                <Edit2 size={14} /> {saving ? 'Saving...' : T.save}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Confirm Delete ── */}
      <ConfirmDialog
        open={!!delPart}
        title={T.deletePart}
        message={delPart ? `Remove "${delPart.name}" from inventory? This cannot be undone.` : ''}
        confirmLabel={T.delete}
        cancelLabel={T.cancel}
        danger
        onConfirm={handleDelete}
        onClose={() => setDelPart(null)}
      />
    </div>
    </PageWrapper>
  );
}
