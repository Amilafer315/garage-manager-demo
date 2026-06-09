import { Router, Request, Response, NextFunction } from 'express';
import { query, queryOne } from '../config/db';

const router = Router();

const SERVICE_COLORS = ['#F59E0B','#3B82F6','#10B981','#8B5CF6','#EF4444'];

// GET /api/dashboard
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    const [kpis, revenueRows, serviceRows, mechanicRows, lowStockRows, todayApptRows] = await Promise.all([
      // KPIs
      queryOne(`
        SELECT
          (SELECT COUNT(*) FROM appointments
           WHERE DATE(scheduled_at) = $1)::INT                              AS today_appointments,
          (SELECT COUNT(*) FROM job_cards
           WHERE status IN ('pending','in_progress','waiting_parts'))::INT  AS active_jobs,
          (SELECT COUNT(*) FROM parts
           WHERE stock <= min_stock AND is_active = true)::INT              AS low_stock_count,
          (SELECT COALESCE(SUM(total_amount),0)
           FROM invoices
           WHERE DATE_TRUNC('month', created_at) = DATE_TRUNC('month', NOW()))::NUMERIC AS revenue_mtd
      `, [today]),

      // Monthly revenue — last 6 months
      query(`
        SELECT
          TO_CHAR(m, 'Mon') AS month,
          COALESCE(SUM(i.total_amount), 0)::NUMERIC  AS revenue,
          COUNT(i.id)::INT                            AS jobs
        FROM generate_series(
          DATE_TRUNC('month', NOW()) - INTERVAL '5 months',
          DATE_TRUNC('month', NOW()),
          '1 month'::interval
        ) AS m
        LEFT JOIN invoices i ON DATE_TRUNC('month', i.created_at) = m
        GROUP BY m ORDER BY m
      `),

      // Service breakdown (last 30 days)
      query(`
        SELECT
          sc.name_en AS name,
          COUNT(a.id)::INT AS value
        FROM service_categories sc
        LEFT JOIN services s    ON s.category_id = sc.id
        LEFT JOIN appointments a ON a.service_id = s.id
          AND a.created_at >= NOW() - INTERVAL '30 days'
        GROUP BY sc.id, sc.name_en
        ORDER BY value DESC
        LIMIT 5
      `),

      // Mechanics with active job count
      query(`
        SELECT
          m.id, m.name, m.specializations,
          COUNT(jc.id) FILTER (
            WHERE jc.status IN ('pending','in_progress','waiting_parts')
          )::INT AS active_jobs
        FROM mechanics m
        LEFT JOIN job_cards jc ON jc.mechanic_id = m.id
        WHERE m.is_active = true
        GROUP BY m.id, m.name, m.specializations
        ORDER BY m.name
      `),

      // Low stock parts
      query(`
        SELECT id, name, stock, min_stock, unit_price
        FROM parts
        WHERE stock <= min_stock AND is_active = true
        ORDER BY (stock::float / NULLIF(min_stock,0))
        LIMIT 5
      `),

      // Today's appointments
      query(`
        SELECT
          a.id, a.status,
          TO_CHAR(a.scheduled_at AT TIME ZONE 'Asia/Colombo', 'HH24:MI') AS time,
          c.name  AS customer_name,
          c.phone,
          v.plate, v.make, v.model,
          s.name_en AS service_en,
          m.name    AS mechanic_name
        FROM appointments a
        JOIN customers  c ON c.id = a.customer_id
        JOIN vehicles   v ON v.id = a.vehicle_id
        JOIN services   s ON s.id = a.service_id
        LEFT JOIN mechanics m ON m.id = a.mechanic_id
        WHERE DATE(a.scheduled_at AT TIME ZONE 'Asia/Colombo') = $1
        ORDER BY a.scheduled_at
      `, [today]),
    ]);

    // Augment service breakdown with colors and ensure minimum entries
    const serviceData = serviceRows.map((s: any, i: number) => ({
      name:  s.name,
      value: s.value || 0,
      color: SERVICE_COLORS[i % SERVICE_COLORS.length],
    }));

    const mechanics = mechanicRows.map((m: any) => ({
      id:         m.id,
      name:       m.name,
      specialty:  m.specializations?.join(', ') ?? '',
      activeJobs: m.active_jobs,
      avatar:     m.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0,2),
    }));

    const todayAppts = todayApptRows.map((a: any) => ({
      id:           a.id,
      time:         a.time,
      customerName: a.customer_name,
      phone:        a.phone,
      vehicle:      `${a.make ?? ''} ${a.model ?? ''}`.trim(),
      plate:        a.plate,
      service:      a.service_en,
      mechanic:     a.mechanic_name ?? '',
      status:       a.status,
    }));

    res.json({
      kpis: {
        todayAppointments: kpis?.today_appointments ?? 0,
        activeJobs:        kpis?.active_jobs ?? 0,
        lowStockCount:     kpis?.low_stock_count ?? 0,
        revenueMtd:        Number(kpis?.revenue_mtd ?? 0),
      },
      revenueData:   revenueRows.map((r: any) => ({ month: r.month, revenue: Number(r.revenue), jobs: r.jobs })),
      serviceData,
      mechanics,
      lowStock: lowStockRows.map((p: any) => ({
        id:       p.id,
        name:     p.name,
        stock:    p.stock,
        minStock: p.min_stock,
      })),
      todayAppts,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
