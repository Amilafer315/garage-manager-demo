import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cron from 'node-cron';
import { pool } from './config/db';
import { logger } from './config/logger';
import { errorHandler } from './middleware/errorHandler';
import ivrRouter          from './routes/ivr';
import appointmentsRouter from './routes/appointments';
import customersRouter    from './routes/customers';
import servicesRouter     from './routes/services';
import jobCardsRouter     from './routes/job-cards';
import partsRouter        from './routes/parts';
import mechanicsRouter    from './routes/mechanics';
import invoicesRouter     from './routes/invoices';
import dashboardRouter    from './routes/dashboard';
import reportsRouter      from './routes/reports';
import settingsRouter     from './routes/settings';

dotenv.config();

const app  = express();
const PORT = Number(process.env.PORT) || 3001;

// ─── CORS ─────────────────────────────────────────────────────────────────────
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  process.env.FRONTEND_URL,
].filter(Boolean) as string[];

app.use(cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true);
    const allowed =
      allowedOrigins.some(o => origin === o) ||
      /^https:\/\/garage-manager-demo(-[a-z0-9]+)?\.vercel\.app$/.test(origin);
    if (allowed) return cb(null, true);
    cb(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── HEALTH CHECK ─────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString(), service: 'Demo Motors API v2' });
});

// ─── API ROUTES ───────────────────────────────────────────────────────────────
app.use('/api/dashboard',    dashboardRouter);
app.use('/api/appointments', appointmentsRouter);
app.use('/api/customers',    customersRouter);
app.use('/api/services',     servicesRouter);
app.use('/api/job-cards',    jobCardsRouter);
app.use('/api/parts',        partsRouter);
app.use('/api/mechanics',    mechanicsRouter);
app.use('/api/invoices',     invoicesRouter);
app.use('/api/reports',      reportsRouter);
app.use('/api/settings',     settingsRouter);

// ─── IVR (Twilio webhooks) ───────────────────────────────────────────────────
app.use('/ivr', ivrRouter);

// ─── 404 ─────────────────────────────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ error: 'Not found' }));

// ─── GLOBAL ERROR HANDLER ────────────────────────────────────────────────────
app.use(errorHandler);

// ─── CRON JOBS ────────────────────────────────────────────────────────────────
cron.schedule('0 * * * *', async () => {
  logger.info('Cron: checking 24h appointment reminders');
});

cron.schedule('30 * * * *', async () => {
  logger.info('Cron: checking 1h appointment reminders');
});

// ─── START ────────────────────────────────────────────────────────────────────
async function runMigrations() {
  // Add payment_method column to invoices (idempotent)
  await pool.query(`ALTER TABLE invoices ADD COLUMN IF NOT EXISTS payment_method VARCHAR(50)`).catch(() => {});
  await pool.query(`ALTER TABLE invoices ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW()`).catch(() => {});
  await pool.query(`ALTER TABLE customers ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true`).catch(() => {});
  await pool.query(`ALTER TABLE appointments ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW()`).catch(() => {});
  await pool.query(`
    CREATE TABLE IF NOT EXISTS garage_settings (
      key VARCHAR(100) PRIMARY KEY, value TEXT, updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `).catch(() => {});
  logger.info('Migrations applied ✅');
}

async function start() {
  try {
    await pool.query('SELECT 1');
    logger.info('Database connected ✅');
    await runMigrations();
    app.listen(PORT, () => {
      logger.info(`Server   → http://localhost:${PORT}`);
      logger.info(`Health   → http://localhost:${PORT}/health`);
      logger.info(`Dashboard → http://localhost:${PORT}/api/dashboard`);
    });
  } catch (err) {
    logger.error('Failed to start', err);
    process.exit(1);
  }
}

start();
