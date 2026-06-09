import { Router, Request, Response, NextFunction } from 'express';
import { query, queryOne } from '../config/db';

const router = Router();

// GET /api/mechanics
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const rows = await query(`
      SELECT
        m.id, m.name, m.name_si, m.phone, m.specializations, m.is_active, m.created_at,
        COUNT(jc.id) FILTER (WHERE jc.status IN ('pending','in_progress','waiting_parts'))::INT AS active_jobs
      FROM mechanics m
      LEFT JOIN job_cards jc ON jc.mechanic_id = m.id
      WHERE m.is_active = true
      GROUP BY m.id
      ORDER BY m.name
    `);
    // Map to frontend shape
    const result = rows.map((m: any) => ({
      id:         m.id,
      name:       m.name,
      nameSi:     m.name_si,
      phone:      m.phone,
      specialty:  m.specializations ? m.specializations.join(', ') : '',
      activeJobs: m.active_jobs ?? 0,
      avatar:     m.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0,2),
    }));
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// POST /api/mechanics
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, nameSi, phone, specializations } = req.body;
    const m = await queryOne(`
      INSERT INTO mechanics (name, name_si, phone, specializations)
      VALUES ($1, $2, $3, $4) RETURNING *
    `, [name, nameSi, phone, specializations ?? []]);
    res.status(201).json(m);
  } catch (err) {
    next(err);
  }
});

export default router;
