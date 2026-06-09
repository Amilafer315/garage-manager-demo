import { Router, Request, Response, NextFunction } from 'express';
import { query, queryOne } from '../config/db';

const router = Router();

function mapPart(p: any) {
  return {
    id:            p.id,
    name:          p.name,
    sku:           p.sku,
    category:      p.category,
    stock:         p.stock,
    minStock:      p.min_stock,
    unitPrice:     Number(p.unit_price),
    costPrice:     Number(p.cost_price),
    supplier:      p.supplier ?? '',
    lastRestocked: p.last_restocked ? new Date(p.last_restocked).toISOString().split('T')[0] : '',
  };
}

// GET /api/parts
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const rows = await query(`
      SELECT * FROM parts WHERE is_active = true ORDER BY category, name
    `);
    res.json(rows.map(mapPart));
  } catch (err) {
    next(err);
  }
});

// POST /api/parts
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, sku, category, stock, minStock, unitPrice, costPrice, supplier } = req.body;
    if (!name || !sku) return res.status(400).json({ error: 'name and sku are required' });
    const part = await queryOne(`
      INSERT INTO parts (name, sku, category, stock, min_stock, unit_price, cost_price, supplier, last_restocked)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8, NOW()) RETURNING *
    `, [name, sku, category, stock ?? 0, minStock ?? 0, unitPrice ?? 0, costPrice ?? 0, supplier ?? '']);
    res.status(201).json(mapPart(part));
  } catch (err) {
    next(err);
  }
});

// PATCH /api/parts/:id
router.patch('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { stock, unitPrice, costPrice, minStock } = req.body;
    const part = await queryOne(`
      UPDATE parts SET
        stock      = COALESCE($1, stock),
        unit_price = COALESCE($2, unit_price),
        cost_price = COALESCE($3, cost_price),
        min_stock  = COALESCE($4, min_stock),
        last_restocked = CASE WHEN $1 IS NOT NULL THEN NOW() ELSE last_restocked END,
        updated_at = NOW()
      WHERE id = $5 AND is_active = true RETURNING *
    `, [stock ?? null, unitPrice ?? null, costPrice ?? null, minStock ?? null, req.params.id]);
    if (!part) return res.status(404).json({ error: 'Part not found' });
    res.json(mapPart(part));
  } catch (err) {
    next(err);
  }
});

// DELETE /api/parts/:id
router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await query(`UPDATE parts SET is_active = false, updated_at = NOW() WHERE id = $1`, [req.params.id]);
    res.json({ ok: true });
  } catch (err) { next(err); }
});

// PATCH /api/parts/:id/restock  — add quantity to stock
router.patch('/:id/restock', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { quantity } = req.body;
    if (!quantity || quantity <= 0) return res.status(400).json({ error: 'quantity must be positive' });
    const part = await queryOne(`
      UPDATE parts SET stock = stock + $1, last_restocked = NOW(), updated_at = NOW()
      WHERE id = $2 AND is_active = true RETURNING *
    `, [quantity, req.params.id]);
    if (!part) return res.status(404).json({ error: 'Part not found' });
    res.json(mapPart(part));
  } catch (err) {
    next(err);
  }
});

export default router;
