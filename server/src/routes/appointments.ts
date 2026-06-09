import { Router, Request, Response, NextFunction } from 'express';
import { query, queryOne } from '../config/db';
import { getAvailableSlots } from '../services/slots';

const router = Router();

function mapAppt(a: any) {
  const dt = a.scheduled_at ? new Date(a.scheduled_at) : null;
  return {
    id:           a.id,
    refCode:      a.ref_code,
    customerId:   a.customer_id,
    customerName: a.customer_name,
    phone:        a.customer_phone,
    vehicle:      `${a.make ?? ''} ${a.model ?? ''}`.trim(),
    plate:        a.plate,
    date:         dt ? dt.toISOString().split('T')[0] : '',
    time:         dt ? dt.toLocaleTimeString('en-LK', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Colombo' }) : '',
    service:      a.service_en ?? a.service_si ?? '',
    mechanic:     a.mechanic_name ?? '',
    status:       a.status,
    notes:        a.customer_notes ?? undefined,
    bookedVia:    a.booked_via,
  };
}

// GET /api/appointments
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { date, status } = req.query as { date?: string; status?: string };
    const conditions: string[] = [];
    const params: any[] = [];
    if (date) {
      params.push(date);
      conditions.push(`DATE(a.scheduled_at AT TIME ZONE 'Asia/Colombo') = $${params.length}`);
    }
    if (status && status !== 'all') {
      params.push(status);
      conditions.push(`a.status = $${params.length}`);
    }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = await query(`
      SELECT
        a.id, a.ref_code, a.status, a.scheduled_at, a.customer_notes, a.booked_via,
        a.customer_id,
        c.name  AS customer_name,
        c.phone AS customer_phone,
        v.plate, v.make, v.model,
        s.name_en AS service_en,
        s.name_si AS service_si,
        m.name    AS mechanic_name
      FROM appointments a
      JOIN customers  c ON c.id = a.customer_id
      JOIN vehicles   v ON v.id = a.vehicle_id
      JOIN services   s ON s.id = a.service_id
      LEFT JOIN mechanics m ON m.id = a.mechanic_id
      ${where}
      ORDER BY a.scheduled_at DESC
      LIMIT 300
    `, params);
    res.json(rows.map(mapAppt));
  } catch (err) {
    next(err);
  }
});

// GET /api/appointments/available-slots?serviceId=&date=
router.get('/available-slots', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { serviceId, date } = req.query as { serviceId: string; date?: string };
    const slots = await getAvailableSlots(serviceId, date, 10);
    res.json(slots);
  } catch (err) {
    next(err);
  }
});

// POST /api/appointments
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { customerId, vehicleId, serviceId, slotId, scheduledAt, mechanicId, notes } = req.body;
    if (!customerId || !vehicleId || !serviceId) {
      return res.status(400).json({ error: 'customerId, vehicleId, serviceId required' });
    }
    const appt = await queryOne(`
      INSERT INTO appointments
        (customer_id, vehicle_id, service_id, slot_id, mechanic_id, status, scheduled_at, customer_notes, booked_via)
      VALUES ($1,$2,$3,$4,$5,'confirmed',$6,$7,'web')
      RETURNING *
    `, [customerId, vehicleId, serviceId, slotId ?? null, mechanicId ?? null, scheduledAt ?? null, notes ?? null]);
    // Mark slot unavailable
    if (slotId) {
      await query(`UPDATE time_slots SET is_available = false WHERE id = $1`, [slotId]);
    }
    res.status(201).json(appt);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/appointments/:id — edit full appointment
router.patch('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { scheduledAt, mechanicId, notes, serviceId } = req.body;
    const appt = await queryOne(`
      UPDATE appointments SET
        scheduled_at   = COALESCE($1, scheduled_at),
        mechanic_id    = COALESCE($2, mechanic_id),
        customer_notes = COALESCE($3, customer_notes),
        service_id     = COALESCE($4, service_id),
        updated_at     = NOW()
      WHERE id = $5 RETURNING *
    `, [scheduledAt ?? null, mechanicId ?? null, notes ?? null, serviceId ?? null, req.params.id]);
    if (!appt) return res.status(404).json({ error: 'Appointment not found' });
    res.json(appt);
  } catch (err) { next(err); }
});

// DELETE /api/appointments/:id
router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await query(`UPDATE appointments SET status = 'cancelled', updated_at = NOW() WHERE id = $1`, [req.params.id]);
    res.json({ ok: true });
  } catch (err) { next(err); }
});

// PATCH /api/appointments/:id/status
router.patch('/:id/status', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status } = req.body;
    const appt = await queryOne(
      `UPDATE appointments SET status = $1 WHERE id = $2 RETURNING *`,
      [status, req.params.id]
    );
    if (!appt) return res.status(404).json({ error: 'Appointment not found' });
    res.json(appt);
  } catch (err) {
    next(err);
  }
});

export default router;
