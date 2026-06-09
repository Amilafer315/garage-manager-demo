import { useEffect } from 'react';
import { X, AlertTriangle } from 'lucide-react';

interface Props {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export default function ConfirmDialog({
  open, title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel',
  danger = false, onConfirm, onClose
}: Props) {
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Enter') { onConfirm(); onClose(); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onConfirm, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      style={{ zIndex: 300 }}
    >
      <div
        className="modal scale-in"
        style={{ maxWidth: 420 }}
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6">
          {/* Icon + Title */}
          <div className="flex items-start gap-4 mb-4">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: danger ? 'rgba(239,68,68,0.1)' : 'rgba(245,158,11,0.1)' }}
            >
              <AlertTriangle size={20} color={danger ? '#EF4444' : '#F59E0B'} />
            </div>
            <div className="flex-1">
              <h2 className="text-[16px] font-black" style={{ color: '#EFF3F8' }}>{title}</h2>
              <p className="text-[13px] mt-1.5 leading-relaxed" style={{ color: '#8898AA' }}>{message}</p>
            </div>
            <button onClick={onClose} className="btn btn-icon btn-ghost btn-sm flex-shrink-0" aria-label="Close">
              <X size={14} />
            </button>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-6">
            <button onClick={onClose} className="btn btn-secondary flex-1">{cancelLabel}</button>
            <button
              onClick={() => { onConfirm(); onClose(); }}
              className={`btn flex-1 ${danger ? 'btn-danger' : 'btn-primary'}`}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
