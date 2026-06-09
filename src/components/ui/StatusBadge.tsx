type S = 'confirmed' | 'pending' | 'cancelled' | 'completed' | 'in-progress' | 'waiting-parts' | 'paid' | 'partial';

const cfg: Record<S, { cls: string; label: string }> = {
  confirmed:       { cls: 'badge-green',  label: 'Confirmed'     },
  pending:         { cls: 'badge-gold',   label: 'Pending'       },
  cancelled:       { cls: 'badge-red',    label: 'Cancelled'     },
  completed:       { cls: 'badge-blue',   label: 'Completed'     },
  'in-progress':   { cls: 'badge-purple', label: 'In Progress'   },
  'waiting-parts': { cls: 'badge-gold',   label: 'Parts Needed'  },
  paid:            { cls: 'badge-green',  label: 'Paid'          },
  partial:         { cls: 'badge-gold',   label: 'Partial'       },
};

export default function StatusBadge({ status }: { status: S }) {
  const c = cfg[status];
  return (
    <span role="status" aria-label={c.label} className={`badge ${c.cls}`}>
      {c.label}
    </span>
  );
}
