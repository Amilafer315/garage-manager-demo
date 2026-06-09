import { Router, Request, Response, NextFunction } from 'express';
import { query, queryOne } from '../config/db';

const router = Router();

function mapJobCard(row: any) {
  return {
    id:                  row.id,
    customerId:          row.customer_id,
    customerName:        row.customer_name,
    vehicle:             `${row.make ?? ''} ${row.model ?? ''}`.trim(),
    plate:               row.plate,
    phone:               row.customer_phone,
    mechanic:            row.mechanic_name ?? '',
    service:             row.service_en ?? row.service_si ?? '',
    description:         row.description ?? '',
    findings:            row.findings ?? '',
    status:              mapStatus(row.status),
    startDate:           row.started_at  ? new Date(row.started_at).toISOString().split('T')[0]  : '',
    estimatedCompletion: row.completed_at ? new Date(row.completed_at).toISOString().split('T')[0] : '',
    labour:              Number(row.labour_cost ?? 0),
    totalCost:           Number(row.total_cost ?? 0),
    partsUsed:           row.parts_used ?? [],
  };
}

function mapStatus(s: string): string {
  // DB uses in_progress/waiting_parts, frontend uses in-progress/waiting-parts
  return s.replace(/_/g, '-');
}

// GET /api/job-cards
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const rows = await query(`
      SELECT
        jc.id, jc.customer_id, jc.status, jc.description, jc.findings,
        jc.started_at, jc.completed_at, jc.created_at,
        c.name  AS customer_name,
        c.phone AS customer_phone,
        v.plate, v.make, v.model,
        m.name  AS mechanic_name,
        s.name_en AS service_en,
        s.name_si AS service_si,
        COALESCE(inv.subtotal,      0) AS labour_cost,
        COALESCE(inv.total_amount,  0) AS total_cost,
        COALESCE(
          json_agg(
            json_build_object(
              'partId',    jcp.part_id,
              'partName',  jcp.part_name,
              'quantity',  jcp.quantity,
              'unitPrice', jcp.unit_price
            ) ORDER BY jcp.created_at
          ) FILTER (WHERE jcp.id IS NOT NULL),
          '[]'
        ) AS parts_used
      FROM job_cards jc
      JOIN customers  c  ON c.id  = jc.customer_id
      JOIN vehicles   v  ON v.id  = jc.vehicle_id
      LEFT JOIN mechanics   m  ON m.id  = jc.mechanic_id
      LEFT JOIN appointments a  ON a.id  = jc.appointment_id
      LEFT JOIN services     s  ON s.id  = a.service_id
      LEFT JOIN invoices     inv ON inv.job_card_id = jc.id
      LEFT JOIN job_card_parts jcp ON jcp.job_card_id = jc.id
      GROUP BY jc.id, c.name, c.phone, v.plate, v.make, v.model,
               m.name, s.name_en, s.name_si, inv.subtotal, inv.total_amount
      ORDER BY jc.created_at DESC
      LIMIT 200
    `);
    res.json(rows.map(mapJobCard));
  } catch (err) {
    next(err);
  }
});

// GET /api/job-cards/:id
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const row = await queryOne(`
      SELECT
        jc.*, c.name AS customer_name, c.phone AS customer_phone,
        v.plate, v.make, v.model, m.name AS mechanic_name,
        s.name_en AS service_en, s.name_si AS service_si
      FROM job_cards jc
      JOIN customers c ON c.id = jc.customer_id
      JOIN vehicles  v ON v.id = jc.vehicle_id
      LEFT JOIN mechanics   m ON m.id = jc.mechanic_id
      LEFT JOIN appointments a ON a.id = jc.appointment_id
      LEFT JOIN services s ON s.id = a.service_id
      WHERE jc.id = $1
    `, [req.params.id]);
    if (!row) return res.status(404).json({ error: 'Job card not found' });
    res.json(mapJobCard(row));
  } catch (err) {
    next(err);
  }
});

// POST /api/job-cards
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { customerId, vehicleId, mechanicId, appointmentId, description, serviceName } = req.body;
    if (!customerId || !vehicleId) return res.status(400).json({ error: 'customerId and vehicleId required' });
    const jc = await queryOne(`
      INSERT INTO job_cards (customer_id, vehicle_id, mechanic_id, appointment_id, description, status, started_at)
      VALUES ($1,$2,$3,$4,$5,'pending', NOW()) RETURNING *
    `, [customerId, vehicleId, mechanicId ?? null, appointmentId ?? null, description ?? '']);
    res.status(201).json(jc);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/job-cards/:id/status
router.patch('/:id/status', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status } = req.body;
    // Convert frontend dash to DB underscore
    const dbStatus = status.replace(/-/g, '_');
    const jc = await queryOne(`
      UPDATE job_cards SET
        status       = $1,
        completed_at = CASE WHEN $1 = 'completed' THEN NOW() ELSE completed_at END
      WHERE id = $2 RETURNING *
    `, [dbStatus, req.params.id]);
    if (!jc) return res.status(404).json({ error: 'Job card not found' });
    res.json(jc);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/job-cards/:id — update description / mechanic
router.patch('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { description, mechanicId, labourCost } = req.body;
    const jc = await queryOne(`
      UPDATE job_cards SET
        description  = COALESCE($1, description),
        mechanic_id  = COALESCE($2, mechanic_id),
        updated_at   = NOW()
      WHERE id = $3 RETURNING *
    `, [description ?? null, mechanicId ?? null, req.params.id]);
    if (!jc) return res.status(404).json({ error: 'Job card not found' });
    res.json(jc);
  } catch (err) { next(err); }
});

// DELETE /api/job-cards/:id
router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await query(`DELETE FROM job_card_parts WHERE job_card_id = $1`, [req.params.id]);
    await query(`DELETE FROM job_cards WHERE id = $1`, [req.params.id]);
    res.json({ ok: true });
  } catch (err) { next(err); }
});

// POST /api/job-cards/:id/parts  — add a part to a job
router.post('/:id/parts', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { partId, partName, quantity, unitPrice } = req.body;
    if (!partName || !quantity || !unitPrice) {
      return res.status(400).json({ error: 'partName, quantity, unitPrice required' });
    }
    // Deduct from stock if partId given
    if (partId) {
      const ok = await queryOne(
        `UPDATE parts SET stock = stock - $1 WHERE id = $2 AND stock >= $1 RETURNING id`,
        [quantity, partId]
      );
      if (!ok) return res.status(409).json({ error: 'Insufficient stock' });
    }
    const jcp = await queryOne(`
      INSERT INTO job_card_parts (job_card_id, part_id, part_name, quantity, unit_price)
      VALUES ($1,$2,$3,$4,$5) RETURNING *
    `, [req.params.id, partId ?? null, partName, quantity, unitPrice]);
    res.status(201).json(jcp);
  } catch (err) {
    next(err);
  }
});

export default router;
