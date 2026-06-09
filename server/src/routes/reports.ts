import { Router, Request, Response, NextFunction } from 'express';
import { query } from '../config/db';

const router = Router();

// GET /api/reports/summary
router.get('/summary', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const rows = await query(`
      SELECT
        (SELECT COUNT(*) FROM customers)::INT                                               AS total_customers,
        (SELECT COUNT(*) FROM job_cards)::INT                                               AS total_jobs,
        (SELECT COALESCE(SUM(total_amount),0) FROM invoices WHERE payment_status='paid')::NUMERIC AS total_revenue,
        (SELECT COUNT(*) FROM invoices WHERE payment_status='paid')::INT                   AS total_paid,
        (SELECT COALESCE(AVG(total_amount),0) FROM invoices WHERE payment_status='paid')::NUMERIC AS avg_invoice,
        (SELECT COALESCE(SUM(total_amount),0) FROM invoices
         WHERE payment_status='paid'
         AND DATE_TRUNC('month', created_at) = DATE_TRUNC('month', NOW()))::NUMERIC        AS revenue_this_month,
        (SELECT COALESCE(SUM(total_amount),0) FROM invoices
         WHERE payment_status='paid'
         AND DATE_TRUNC('month', created_at) = DATE_TRUNC('month', NOW() - INTERVAL '1 month'))::NUMERIC AS revenue_last_month,
        (SELECT COUNT(*) FROM appointments WHERE DATE(scheduled_at) = CURRENT_DATE)::INT   AS today_appts,
        (SELECT COUNT(*) FROM job_cards WHERE status='completed' AND DATE(updated_at) = CURRENT_DATE)::INT AS completed_today
    `);
    const r = rows[0] ?? {};
    const thisMonth  = Number(r.revenue_this_month ?? 0);
    const lastMonth  = Number(r.revenue_last_month ?? 0);
    const momChange  = lastMonth === 0 ? null : ((thisMonth - lastMonth) / lastMonth) * 100;
    res.json({
      totalCustomers:   r.total_customers  ?? 0,
      totalJobs:        r.total_jobs       ?? 0,
      totalRevenue:     Number(r.total_revenue ?? 0),
      totalPaidInvoices:r.total_paid       ?? 0,
      avgInvoiceValue:  Number(r.avg_invoice ?? 0),
      revenueThisMonth: thisMonth,
      revenueLastMonth: lastMonth,
      momChange:        momChange !== null ? Number(momChange.toFixed(1)) : null,
      todayAppointments:r.today_appts      ?? 0,
      completedToday:   r.completed_today  ?? 0,
    });
  } catch (err) { next(err); }
});

// GET /api/reports/revenue — monthly revenue last 12 months
router.get('/revenue', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const rows = await query(`
      SELECT
        TO_CHAR(m, 'Mon') AS month,
        TO_CHAR(m, 'YYYY-MM') AS month_key,
        COALESCE(SUM(i.total_amount), 0)::NUMERIC AS revenue,
        COUNT(DISTINCT i.id)::INT                  AS invoice_count,
        COUNT(DISTINCT jc.id)::INT                 AS job_count
      FROM generate_series(
        DATE_TRUNC('month', NOW()) - INTERVAL '11 months',
        DATE_TRUNC('month', NOW()),
        '1 month'::interval
      ) AS m
      LEFT JOIN invoices i
        ON DATE_TRUNC('month', i.created_at) = m AND i.payment_status = 'paid'
      LEFT JOIN job_cards jc
        ON DATE_TRUNC('month', jc.created_at) = m
      GROUP BY m ORDER BY m
    `);
    res.json(rows.map((r: any) => ({
      month:        r.month,
      monthKey:     r.month_key,
      revenue:      Number(r.revenue),
      invoiceCount: r.invoice_count,
      jobCount:     r.job_count,
    })));
  } catch (err) { next(err); }
});

// GET /api/reports/services — top services by appointments
router.get('/services', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const rows = await query(`
      SELECT
        s.name_en AS name,
        s.name_si AS name_si,
        COUNT(a.id)::INT AS count,
        COALESCE(SUM(i.total_amount), 0)::NUMERIC AS revenue
      FROM services s
      LEFT JOIN appointments a ON a.service_id = s.id
      LEFT JOIN job_cards jc  ON jc.appointment_id = a.id
      LEFT JOIN invoices i    ON i.job_card_id = jc.id AND i.payment_status = 'paid'
      GROUP BY s.id, s.name_en, s.name_si
      HAVING COUNT(a.id) > 0
      ORDER BY count DESC
      LIMIT 10
    `);
    res.json(rows.map((r: any) => ({
      name:    r.name,
      nameSi:  r.name_si,
      count:   r.count,
      revenue: Number(r.revenue),
    })));
  } catch (err) { next(err); }
});

// GET /api/reports/mechanics — mechanic performance
router.get('/mechanics', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const rows = await query(`
      SELECT
        m.id,
        m.name,
        m.specializations,
        COUNT(jc.id)::INT AS total_jobs,
        COUNT(jc.id) FILTER (WHERE jc.status = 'completed')::INT AS completed_jobs,
        COUNT(jc.id) FILTER (WHERE jc.status IN ('pending','in_progress','waiting_parts'))::INT AS active_jobs,
        COALESCE(SUM(i.total_amount) FILTER (WHERE i.payment_status = 'paid'), 0)::NUMERIC AS revenue_generated
      FROM mechanics m
      LEFT JOIN job_cards jc ON jc.mechanic_id = m.id
      LEFT JOIN invoices  i  ON i.job_card_id = jc.id
      WHERE m.is_active = true
      GROUP BY m.id, m.name, m.specializations
      ORDER BY completed_jobs DESC
    `);
    res.json(rows.map((r: any) => ({
      id:               r.id,
      name:             r.name,
      specializations:  r.specializations ?? [],
      totalJobs:        r.total_jobs,
      completedJobs:    r.completed_jobs,
      activeJobs:       r.active_jobs,
      revenueGenerated: Number(r.revenue_generated),
    })));
  } catch (err) { next(err); }
});

// GET /api/reports/parts — most used parts
router.get('/parts', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const rows = await query(`
      SELECT
        p.name,
        p.category,
        p.unit_price,
        p.cost_price,
        COALESCE(SUM(jcp.quantity), 0)::INT AS total_used,
        COALESCE(SUM(jcp.quantity * jcp.unit_price), 0)::NUMERIC AS revenue
      FROM parts p
      LEFT JOIN job_card_parts jcp ON jcp.part_id = p.id
      WHERE p.is_active = true
      GROUP BY p.id, p.name, p.category, p.unit_price, p.cost_price
      ORDER BY total_used DESC
      LIMIT 10
    `);
    res.json(rows.map((r: any) => ({
      name:      r.name,
      category:  r.category,
      unitPrice: Number(r.unit_price),
      costPrice: Number(r.cost_price),
      totalUsed: r.total_used,
      revenue:   Number(r.revenue),
    })));
  } catch (err) { next(err); }
});

// GET /api/reports/activity — recent system activity
router.get('/activity', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const rows = await query(`
      SELECT type, label, color, ts FROM (
        SELECT
          'job'        AS type,
          'Job #' || UPPER(LEFT(jc.id::text,8)) || ' — ' ||
            c.name || ' · ' || INITCAP(REPLACE(jc.status,'_',' '))  AS label,
          CASE jc.status
            WHEN 'completed'     THEN '#10B981'
            WHEN 'in_progress'   THEN '#8B5CF6'
            WHEN 'waiting_parts' THEN '#F59E0B'
            ELSE '#64748B' END                                        AS color,
          jc.updated_at AS ts
        FROM job_cards jc
        JOIN customers c ON c.id = jc.customer_id
        WHERE jc.updated_at >= NOW() - INTERVAL '48 hours'

        UNION ALL

        SELECT
          'appointment' AS type,
          'New appointment — ' || c.name || ', ' || s.name_en AS label,
          '#3B82F6' AS color,
          a.created_at  AS ts
        FROM appointments a
        JOIN customers c ON c.id = a.customer_id
        JOIN services  s ON s.id = a.service_id
        WHERE a.created_at >= NOW() - INTERVAL '48 hours'

        UNION ALL

        SELECT
          'invoice' AS type,
          'Invoice ' || i.invoice_number || ' — Rs. ' ||
            TO_CHAR(i.total_amount,'FM999,999,999') ||
            CASE i.payment_status WHEN 'paid' THEN ' (Paid)' ELSE ' (Pending)' END AS label,
          CASE i.payment_status WHEN 'paid' THEN '#10B981' ELSE '#F59E0B' END AS color,
          i.created_at  AS ts
        FROM invoices i
        WHERE i.created_at >= NOW() - INTERVAL '48 hours'

        UNION ALL

        SELECT
          'stock' AS type,
          'Low stock: ' || p.name || ' (' || p.stock || ' remaining)' AS label,
          '#EF4444' AS color,
          NOW() - INTERVAL '1 hour' AS ts
        FROM parts p
        WHERE p.stock <= p.min_stock AND p.is_active = true
        LIMIT 3
      ) ev
      ORDER BY ts DESC
      LIMIT 20
    `);

    res.json(rows.map((r: any, i: number) => ({
      id:    i,
      type:  r.type,
      label: r.label,
      color: r.color,
      ts:    r.ts,
    })));
  } catch (err) { next(err); }
});

export default router;
