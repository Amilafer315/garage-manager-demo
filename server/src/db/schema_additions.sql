-- =====================================================
-- Asanka Motors — Schema Additions
-- Run AFTER schema.sql
-- =====================================================

-- ─── PARTS / INVENTORY ───────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS parts (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name           VARCHAR(200) NOT NULL,
  sku            VARCHAR(50)  NOT NULL UNIQUE,
  category       VARCHAR(60)  NOT NULL,
  stock          INTEGER      NOT NULL DEFAULT 0,
  min_stock      INTEGER      NOT NULL DEFAULT 0,
  unit_price     NUMERIC(10,2) NOT NULL,
  cost_price     NUMERIC(10,2) NOT NULL,
  supplier       VARCHAR(100),
  last_restocked TIMESTAMPTZ  DEFAULT NOW(),
  is_active      BOOLEAN      DEFAULT true,
  created_at     TIMESTAMPTZ  DEFAULT NOW(),
  updated_at     TIMESTAMPTZ  DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_parts_sku      ON parts(sku);
CREATE INDEX IF NOT EXISTS idx_parts_category ON parts(category);
CREATE INDEX IF NOT EXISTS idx_parts_stock    ON parts(stock) WHERE stock <= min_stock;

CREATE TRIGGER trg_parts_updated_at
  BEFORE UPDATE ON parts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ─── JOB CARD PARTS ──────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS job_card_parts (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_card_id UUID NOT NULL REFERENCES job_cards(id) ON DELETE CASCADE,
  part_id     UUID REFERENCES parts(id),
  part_name   VARCHAR(200) NOT NULL,   -- cached name for historical records
  quantity    NUMERIC(8,2) NOT NULL DEFAULT 1,
  unit_price  NUMERIC(10,2) NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_jcp_job  ON job_card_parts(job_card_id);
CREATE INDEX IF NOT EXISTS idx_jcp_part ON job_card_parts(part_id);

-- ─── INVOICE NUMBER SEQUENCE ─────────────────────────────────────────────────

CREATE SEQUENCE IF NOT EXISTS invoice_num_seq START 1001;

-- ─── DASHBOARD VIEW ──────────────────────────────────────────────────────────

CREATE OR REPLACE VIEW v_monthly_revenue AS
SELECT
  DATE_TRUNC('month', i.created_at) AS month_start,
  TO_CHAR(DATE_TRUNC('month', i.created_at), 'Mon')  AS month,
  COALESCE(SUM(i.total_amount), 0)::NUMERIC           AS revenue,
  COUNT(i.id)::INT                                     AS jobs
FROM invoices i
GROUP BY DATE_TRUNC('month', i.created_at)
ORDER BY month_start;
