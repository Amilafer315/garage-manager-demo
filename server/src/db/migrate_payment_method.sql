-- Migration: add payment_method column to invoices
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS payment_method VARCHAR(50);
-- Migration: add is_active to customers (if not exists)
ALTER TABLE customers ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;
-- Create garage_settings table
CREATE TABLE IF NOT EXISTS garage_settings (
  key        VARCHAR(100) PRIMARY KEY,
  value      TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
-- Seed default settings
INSERT INTO garage_settings (key, value) VALUES
  ('garage_name',           'Demo Motors'),
  ('garage_name_si',        'ඩෙමෝ මෝටර්ස්'),
  ('tagline',               'Three-Wheeler & Motorcycle Service'),
  ('address',               'Colombo, Sri Lanka'),
  ('phone',                 '011-XXX-XXXX'),
  ('email',                 'info@example.com'),
  ('website',               'www.demomotors.example.com'),
  ('tax_rate',              '0'),
  ('currency',              'Rs.'),
  ('invoice_prefix',        'INV'),
  ('daily_revenue_target',  '150000'),
  ('hours_start',           '08:00'),
  ('hours_end',             '18:00'),
  ('working_days',          '1,2,3,4,5,6'),
  ('total_bays',            '8'),
  ('low_stock_threshold',   '5'),
  ('whatsapp_enabled',      'false'),
  ('sms_enabled',           'false')
ON CONFLICT (key) DO NOTHING;
