import { Router, Request, Response, NextFunction } from 'express';
import { query } from '../config/db';

const router = Router();

const DEFAULTS: Record<string, string> = {
  garage_name:           'Demo Motors',
  garage_name_si:        'ඩෙමෝ මෝටර්ස්',
  tagline:               'Three-Wheeler & Motorcycle Service',
  address:               '123 Demo Street, Colombo, Sri Lanka',
  phone:                 '+94 70 000 0000',
  email:                 'demo@example.com',
  website:               'www.demomotors.example.com',
  tax_rate:              '0',
  currency:              'Rs.',
  invoice_prefix:        'INV',
  daily_revenue_target:  '150000',
  hours_start:           '08:00',
  hours_end:             '18:00',
  working_days:          '1,2,3,4,5,6',
  total_bays:            '8',
  low_stock_threshold:   '5',
  whatsapp_enabled:      'false',
  sms_enabled:           'false',
};

async function ensureTable() {
  await query(`
    CREATE TABLE IF NOT EXISTS garage_settings (
      key        VARCHAR(100) PRIMARY KEY,
      value      TEXT,
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);
}

// GET /api/settings
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    await ensureTable();
    const rows = await query('SELECT key, value FROM garage_settings');
    const settings: Record<string, string> = { ...DEFAULTS };
    for (const r of rows as Array<{key:string;value:string}>) {
      settings[r.key] = r.value;
    }
    res.json(settings);
  } catch (err) { next(err); }
});

// PATCH /api/settings
router.patch('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await ensureTable();
    const updates = req.body as Record<string, string>;
    for (const [key, value] of Object.entries(updates)) {
      await query(`
        INSERT INTO garage_settings (key, value)
        VALUES ($1, $2)
        ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
      `, [key, String(value)]);
    }
    res.json({ ok: true });
  } catch (err) { next(err); }
});

export default router;
