-- =====================================================
-- Asanka Motors — Database Schema
-- PostgreSQL 17
-- =====================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";  -- for fuzzy search

-- ─── ENUMS ───────────────────────────────────────────────────────────

CREATE TYPE appointment_status AS ENUM (
  'pending', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show'
);

CREATE TYPE job_status AS ENUM (
  'pending', 'in_progress', 'waiting_parts', 'completed', 'cancelled'
);

CREATE TYPE notification_channel AS ENUM ('whatsapp', 'sms', 'voice');
CREATE TYPE notification_status  AS ENUM ('pending', 'sent', 'failed', 'delivered');
CREATE TYPE ivr_language         AS ENUM ('si', 'en', 'ta');
CREATE TYPE vehicle_type         AS ENUM ('three_wheel', 'motorcycle', 'car', 'van', 'other');
CREATE TYPE payment_status       AS ENUM ('unpaid', 'partial', 'paid');

-- ─── MECHANICS ───────────────────────────────────────────────────────

CREATE TABLE mechanics (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          VARCHAR(100) NOT NULL,
  name_si       VARCHAR(100),
  phone         VARCHAR(20),
  specializations TEXT[],       -- e.g. ['engine','electrical']
  is_active     BOOLEAN DEFAULT true,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─── SERVICE CATALOG ─────────────────────────────────────────────────

CREATE TABLE service_categories (
  id      SMALLSERIAL PRIMARY KEY,
  name_en VARCHAR(60) NOT NULL,
  name_si VARCHAR(60) NOT NULL,
  name_ta VARCHAR(60) NOT NULL,
  ivr_key SMALLINT UNIQUE NOT NULL    -- keypad number in IVR menu
);

CREATE TABLE services (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id      SMALLINT REFERENCES service_categories(id),
  name_en          VARCHAR(120) NOT NULL,
  name_si          VARCHAR(120) NOT NULL,
  name_ta          VARCHAR(120) NOT NULL,
  duration_min_min INTEGER NOT NULL,   -- minimum minutes
  duration_max_min INTEGER NOT NULL,   -- maximum minutes
  base_price       NUMERIC(10,2),
  requires_mechanic_review BOOLEAN DEFAULT false,
  is_active        BOOLEAN DEFAULT true
);

-- ─── CUSTOMERS ───────────────────────────────────────────────────────

CREATE TABLE customers (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name            VARCHAR(100) NOT NULL,
  phone           VARCHAR(20)  NOT NULL UNIQUE,
  email           VARCHAR(150),
  language_pref   ivr_language DEFAULT 'si',
  is_vip          BOOLEAN DEFAULT false,
  notes           TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_customers_phone ON customers(phone);
CREATE INDEX idx_customers_name  ON customers USING gin(name gin_trgm_ops);

-- ─── VEHICLES ────────────────────────────────────────────────────────

CREATE TABLE vehicles (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id  UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  plate        VARCHAR(20) NOT NULL UNIQUE,
  make         VARCHAR(60),
  model        VARCHAR(60),
  year         SMALLINT,
  type         vehicle_type DEFAULT 'three_wheel',
  engine_cc    SMALLINT,
  color        VARCHAR(40),
  notes        TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_vehicles_customer ON vehicles(customer_id);
CREATE INDEX idx_vehicles_plate    ON vehicles(plate);

-- ─── TIME SLOTS ──────────────────────────────────────────────────────

CREATE TABLE time_slots (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slot_date    DATE NOT NULL,
  start_time   TIME NOT NULL,
  end_time     TIME NOT NULL,
  mechanic_id  UUID REFERENCES mechanics(id),
  bay_number   SMALLINT,
  is_available BOOLEAN DEFAULT true,
  UNIQUE(slot_date, start_time, mechanic_id)
);

CREATE INDEX idx_slots_date_avail ON time_slots(slot_date, is_available);

-- ─── APPOINTMENTS ────────────────────────────────────────────────────

CREATE TABLE appointments (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ref_code        VARCHAR(12) NOT NULL UNIQUE,   -- e.g. AM-2847
  customer_id     UUID NOT NULL REFERENCES customers(id),
  vehicle_id      UUID NOT NULL REFERENCES vehicles(id),
  service_id      UUID NOT NULL REFERENCES services(id),
  slot_id         UUID REFERENCES time_slots(id),
  mechanic_id     UUID REFERENCES mechanics(id),
  status          appointment_status DEFAULT 'pending',
  scheduled_at    TIMESTAMPTZ,
  estimated_ready TIMESTAMPTZ,
  actual_start    TIMESTAMPTZ,
  actual_end      TIMESTAMPTZ,
  customer_notes  TEXT,
  mechanic_notes  TEXT,
  requires_review BOOLEAN DEFAULT false,    -- mechanic must confirm
  booked_via      VARCHAR(20) DEFAULT 'ivr', -- 'ivr','web','manual'
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_appt_customer    ON appointments(customer_id);
CREATE INDEX idx_appt_status      ON appointments(status);
CREATE INDEX idx_appt_scheduled   ON appointments(scheduled_at);

-- ─── IVR SESSIONS ────────────────────────────────────────────────────

CREATE TABLE ivr_sessions (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  call_sid     VARCHAR(60) UNIQUE,           -- Twilio CallSid
  caller_phone VARCHAR(20) NOT NULL,
  language     ivr_language DEFAULT 'si',
  state        VARCHAR(50) DEFAULT 'LANGUAGE_SELECT',
  session_data JSONB DEFAULT '{}',           -- stores partial answers
  customer_id  UUID REFERENCES customers(id),
  appointment_id UUID REFERENCES appointments(id),
  started_at   TIMESTAMPTZ DEFAULT NOW(),
  ended_at     TIMESTAMPTZ,
  completed    BOOLEAN DEFAULT false
);

-- ─── SYMPTOM DIAGNOSES ───────────────────────────────────────────────

CREATE TABLE symptom_checks (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ivr_session_id UUID REFERENCES ivr_sessions(id),
  answers        JSONB NOT NULL,             -- recorded symptom answers
  suggested_service_id UUID REFERENCES services(id),
  requires_mechanic_callback BOOLEAN DEFAULT false,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

-- ─── NOTIFICATIONS ───────────────────────────────────────────────────

CREATE TABLE notifications (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  appointment_id  UUID REFERENCES appointments(id),
  customer_id     UUID REFERENCES customers(id),
  channel         notification_channel NOT NULL,
  status          notification_status DEFAULT 'pending',
  message_body    TEXT,
  twilio_sid      VARCHAR(60),
  scheduled_for   TIMESTAMPTZ,
  sent_at         TIMESTAMPTZ,
  error_message   TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_notif_scheduled ON notifications(scheduled_for, status);

-- ─── JOB CARDS ───────────────────────────────────────────────────────

CREATE TABLE job_cards (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  appointment_id  UUID REFERENCES appointments(id),
  customer_id     UUID NOT NULL REFERENCES customers(id),
  vehicle_id      UUID NOT NULL REFERENCES vehicles(id),
  mechanic_id     UUID REFERENCES mechanics(id),
  status          job_status DEFAULT 'pending',
  description     TEXT,
  findings        TEXT,
  started_at      TIMESTAMPTZ,
  completed_at    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── INVOICES ────────────────────────────────────────────────────────

CREATE TABLE invoices (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invoice_number  VARCHAR(20) NOT NULL UNIQUE,
  job_card_id     UUID REFERENCES job_cards(id),
  customer_id     UUID NOT NULL REFERENCES customers(id),
  vehicle_id      UUID NOT NULL REFERENCES vehicles(id),
  subtotal        NUMERIC(12,2) NOT NULL DEFAULT 0,
  tax_amount      NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_amount    NUMERIC(12,2) NOT NULL DEFAULT 0,
  payment_status  payment_status DEFAULT 'unpaid',
  paid_at         TIMESTAMPTZ,
  notes           TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── INVOICE LINE ITEMS ──────────────────────────────────────────────

CREATE TABLE invoice_items (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invoice_id  UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  description VARCHAR(200) NOT NULL,
  quantity    NUMERIC(8,2) NOT NULL DEFAULT 1,
  unit_price  NUMERIC(10,2) NOT NULL,
  total       NUMERIC(12,2) GENERATED ALWAYS AS (quantity * unit_price) STORED
);

-- ─── AUTO-UPDATE updated_at ──────────────────────────────────────────

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_customers_updated_at
  BEFORE UPDATE ON customers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_appointments_updated_at
  BEFORE UPDATE ON appointments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ─── REF CODE GENERATOR ──────────────────────────────────────────────

CREATE SEQUENCE appointment_ref_seq START 1000;

CREATE OR REPLACE FUNCTION generate_ref_code()
RETURNS TRIGGER AS $$
BEGIN
  NEW.ref_code := 'AM-' || LPAD(nextval('appointment_ref_seq')::TEXT, 4, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_appointment_ref
  BEFORE INSERT ON appointments
  FOR EACH ROW EXECUTE FUNCTION generate_ref_code();
