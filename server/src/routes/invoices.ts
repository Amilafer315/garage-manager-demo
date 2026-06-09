import { Router, Request, Response, NextFunction } from 'express';
import { query, queryOne, pool } from '../config/db';

const router = Router();

function mapInvoice(row: any) {
  return {
    id:            row.id,
    jobCardId:     row.job_card_id,
    customerName:  row.customer_name,
    vehicle:       `${row.make ?? ''} ${row.model ?? ''}`.trim(),
    plate:         row.plate,
    date:          row.created_at ? new Date(row.created_at).toISOString().split('T')[0] : '',
    dueDate:       row.created_at ? new Date(row.created_at).toISOString().split('T')[0] : '',
    items:         row.items ?? [],
    labour:        Number(row.subtotal ?? 0),
    subtotal:      Number(row.subtotal ?? 0),
    tax:           Number(row.tax_amount ?? 0),
    total:         Number(row.total_amount ?? 0),
    paymentStatus: mapPaymentStatus(row.payment_status),
    paymentMethod: row.payment_method ?? undefined,
    invoiceNumber: row.invoice_number,
  };
}

function mapPaymentStatus(s: string): string {
  if (s === 'unpaid') return 'pending';
  return s; // paid, partial stay same
}

// GET /api/invoices
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const rows = await query(`
      SELECT
        i.id, i.invoice_number, i.job_card_id, i.subtotal, i.tax_amount,
        i.total_amount, i.payment_status, i.paid_at, i.notes, i.created_at,
        c.name  AS customer_name,
        v.plate, v.make, v.model,
        COALESCE(
          json_agg(
            json_build_object(
              'description', ii.description,
              'quantity',    ii.quantity,
              'unitPrice',   ii.unit_price,
              'total',       ii.total
            ) ORDER BY ii.id
          ) FILTER (WHERE ii.id IS NOT NULL),
          '[]'
        ) AS items
      FROM invoices i
      JOIN customers c ON c.id = i.customer_id
      JOIN vehicles  v ON v.id = i.vehicle_id
      LEFT JOIN invoice_items ii ON ii.invoice_id = i.id
      GROUP BY i.id, c.name, v.plate, v.make, v.model
      ORDER BY i.created_at DESC
      LIMIT 200
    `);
    res.json(rows.map(mapInvoice));
  } catch (err) {
    next(err);
  }
});

// POST /api/invoices
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { jobCardId, customerId, vehicleId, items = [], subtotal = 0, taxAmount = 0, notes } = req.body;
    const total = Number(subtotal) + Number(taxAmount);
    const numRow = await client.query(`SELECT nextval('invoice_num_seq')::TEXT AS n`);
    const invoiceNumber = `INV-${new Date().getFullYear()}-${String(numRow.rows[0].n).padStart(4, '0')}`;
    const inv = await client.query(`
      INSERT INTO invoices (invoice_number, job_card_id, customer_id, vehicle_id, subtotal, tax_amount, total_amount, payment_status, notes)
      VALUES ($1,$2,$3,$4,$5,$6,$7,'unpaid',$8) RETURNING *
    `, [invoiceNumber, jobCardId ?? null, customerId, vehicleId, subtotal, taxAmount, total, notes ?? null]);
    for (const item of items) {
      await client.query(`
        INSERT INTO invoice_items (invoice_id, description, quantity, unit_price)
        VALUES ($1,$2,$3,$4)
      `, [inv.rows[0].id, item.description, item.quantity, item.unitPrice]);
    }
    await client.query('COMMIT');
    res.status(201).json(inv.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
});

// PATCH /api/invoices/:id/payment
router.patch('/:id/payment', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status, paymentMethod } = req.body;
    const dbStatus = status === 'pending' ? 'unpaid' : status;
    // Add payment_method column if it doesn't exist yet (idempotent)
    await query(`ALTER TABLE invoices ADD COLUMN IF NOT EXISTS payment_method VARCHAR(50)`).catch(() => {});
    const inv = await queryOne(`
      UPDATE invoices SET
        payment_status = $1,
        payment_method = COALESCE($2, payment_method),
        paid_at = CASE WHEN $1 = 'paid' THEN NOW() ELSE paid_at END,
        updated_at = NOW()
      WHERE id = $3 RETURNING *
    `, [dbStatus, paymentMethod ?? null, req.params.id]);
    if (!inv) return res.status(404).json({ error: 'Invoice not found' });
    res.json(mapInvoice({ ...inv, customer_name: '', plate: '', make: '', model: '', items: [] }));
  } catch (err) {
    next(err);
  }
});

// GET /api/invoices/job/:jobCardId — get invoice for a job card
router.get('/job/:jobCardId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const rows = await query(`
      SELECT i.*, c.name AS customer_name, v.plate, v.make, v.model,
        COALESCE(
          json_agg(json_build_object(
            'description', ii.description, 'quantity', ii.quantity,
            'unitPrice', ii.unit_price, 'total', ii.total
          ) ORDER BY ii.id) FILTER (WHERE ii.id IS NOT NULL), '[]') AS items
      FROM invoices i
      JOIN customers c ON c.id = i.customer_id
      JOIN vehicles  v ON v.id = i.vehicle_id
      LEFT JOIN invoice_items ii ON ii.invoice_id = i.id
      WHERE i.job_card_id = $1
      GROUP BY i.id, c.name, v.plate, v.make, v.model
    `, [req.params.jobCardId]);
    res.json(rows.map(mapInvoice));
  } catch (err) { next(err); }
});

export default router;
