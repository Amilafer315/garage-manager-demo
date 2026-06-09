import { Router, Request, Response, NextFunction } from 'express';
import { query, queryOne } from '../config/db';

const router = Router();

function mapCustomer(c: any) {
  return {
    id:          c.id,
    name:        c.name,
    phone:       c.phone,
    email:       c.email ?? undefined,
    address:     c.notes ?? undefined,   // notes used as address for now
    isVip:       c.is_vip,
    languagePref: c.language_pref,
    totalJobs:   Number(c.appointment_count ?? 0),
    totalSpent:  Number(c.total_spent ?? 0),
    lastVisit:   c.last_visit ? new Date(c.last_visit).toISOString().split('T')[0] : '',
    vehicleCount: Number(c.vehicle_count ?? 0),
    createdAt:   c.created_at,
  };
}

// GET /api/customers
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const rows = await query(`
      SELECT
        c.*,
        COUNT(DISTINCT v.id)::INT    AS vehicle_count,
        COUNT(DISTINCT a.id)::INT    AS appointment_count,
        COALESCE(SUM(inv.total_amount), 0) AS total_spent,
        MAX(a.scheduled_at)          AS last_visit
      FROM customers c
      LEFT JOIN vehicles     v   ON v.customer_id  = c.id
      LEFT JOIN appointments a   ON a.customer_id  = c.id
      LEFT JOIN invoices     inv ON inv.customer_id = c.id
      GROUP BY c.id
      ORDER BY c.created_at DESC
    `);
    res.json(rows.map(mapCustomer));
  } catch (err) {
    next(err);
  }
});

// GET /api/customers/:id
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const customer = await queryOne(`SELECT * FROM customers WHERE id = $1`, [req.params.id]);
    if (!customer) return res.status(404).json({ error: 'Customer not found' });

    const [vehicles, appointments] = await Promise.all([
      query(`SELECT * FROM vehicles WHERE customer_id = $1 ORDER BY created_at DESC`, [req.params.id]),
      query(`
        SELECT a.id, a.status, a.scheduled_at, s.name_en AS service_en, m.name AS mechanic_name
        FROM appointments a
        JOIN services s ON s.id = a.service_id
        LEFT JOIN mechanics m ON m.id = a.mechanic_id
        WHERE a.customer_id = $1 ORDER BY a.scheduled_at DESC LIMIT 20
      `, [req.params.id]),
    ]);

    res.json({ ...mapCustomer(customer), vehicles, appointments });
  } catch (err) {
    next(err);
  }
});

// POST /api/customers
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, phone, email, address, languagePref } = req.body;
    if (!name?.trim() || !phone?.trim()) {
      return res.status(400).json({ error: 'name and phone are required' });
    }
    const customer = await queryOne(`
      INSERT INTO customers (name, phone, email, notes, language_pref)
      VALUES ($1,$2,$3,$4,$5)
      ON CONFLICT (phone) DO UPDATE
        SET name = EXCLUDED.name,
            email = COALESCE(EXCLUDED.email, customers.email),
            updated_at = NOW()
      RETURNING *
    `, [name.trim(), phone.trim(), email?.trim() ?? null, address?.trim() ?? null, languagePref ?? 'si']);
    res.status(201).json(mapCustomer(customer));
  } catch (err) {
    next(err);
  }
});

// PATCH /api/customers/:id
router.patch('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, phone, email, address } = req.body;
    const customer = await queryOne(`
      UPDATE customers SET
        name       = COALESCE($1, name),
        phone      = COALESCE($2, phone),
        email      = COALESCE($3, email),
        notes      = COALESCE($4, notes),
        updated_at = NOW()
      WHERE id = $5 RETURNING *
    `, [name?.trim() ?? null, phone?.trim() ?? null, email?.trim() ?? null, address?.trim() ?? null, req.params.id]);
    if (!customer) return res.status(404).json({ error: 'Customer not found' });
    res.json(mapCustomer(customer));
  } catch (err) { next(err); }
});

// DELETE /api/customers/:id
router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await query(`UPDATE customers SET is_active = false, updated_at = NOW() WHERE id = $1`, [req.params.id]);
    res.json({ ok: true });
  } catch (err) { next(err); }
});

// POST /api/customers/:id/vehicles
router.post('/:id/vehicles', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { plate, make, model, year, type, color, engineCc } = req.body;
    if (!plate) return res.status(400).json({ error: 'plate required' });
    const v = await queryOne(`
      INSERT INTO vehicles (customer_id, plate, make, model, year, type, color, engine_cc)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *
    `, [req.params.id, plate.toUpperCase(), make ?? '', model ?? '', year ?? null, type ?? 'three_wheel', color ?? '', engineCc ?? null]);
    res.status(201).json(v);
  } catch (err) {
    next(err);
  }
});

export default router;
