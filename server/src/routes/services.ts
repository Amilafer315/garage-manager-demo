import { Router, Request, Response, NextFunction } from 'express';
import { query } from '../config/db';

const router = Router();

// GET /api/services
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const rows = await query(`
      SELECT
        s.id, s.name_en, s.name_si, s.name_ta, s.category_id,
        s.duration_min_min, s.duration_max_min, s.base_price,
        s.requires_mechanic_review,
        sc.name_en AS category_en, sc.name_si AS category_si, sc.ivr_key
      FROM services s
      JOIN service_categories sc ON sc.id = s.category_id
      WHERE s.is_active = true
      ORDER BY sc.ivr_key, s.name_en
    `);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/services/categories
router.get('/categories', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const rows = await query(`SELECT * FROM service_categories ORDER BY ivr_key`);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

export default router;
