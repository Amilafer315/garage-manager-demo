-- =====================================================
-- Demo Motors — Seed Data (Demo/Placeholder Data Only)
-- =====================================================

-- ─── SERVICE CATEGORIES (IVR Menu) ──────────────────

INSERT INTO service_categories (name_en, name_si, name_ta, ivr_key) VALUES
  ('Engine Repairs',    'ඉන්ජිම් වැඩ',       'என்ஜின் பழுது',      1),
  ('Brake Service',     'බ්‍රේක් සේවා',       'பிரேக் சேவை',        2),
  ('Tyre Service',      'ටයර් සේවා',          'டயர் சேவை',          3),
  ('Electrical',        'විදුලි ගැටලු',       'மின்சார பிரச்னை',    4),
  ('Full Service',      'සම්පූර්ණ සේවාව',     'முழு சேவை',          5),
  ('Body Work',         'Body වැඩ',            'உடல் பணிகள்',        6),
  ('Suspension',        'Suspension',           'சஸ்பென்ஷன்',         7),
  ('AC Service',        'AC සේවාව',            'AC சேவை',            8),
  ('Unknown / Other',   'ලෙඩේ හොයා ගන්නේ?',   'தெரியவில்லை',        9);

-- ─── SERVICES ────────────────────────────────────────

INSERT INTO services (category_id, name_en, name_si, name_ta, duration_min_min, duration_max_min, base_price, requires_mechanic_review) VALUES
  -- Engine
  (1, 'Engine Tune-Up',           'ඉන්ජිම් Tune-Up',        'என்ஜின் டியூன்-அப்',    60,  120,  2500.00, false),
  (1, 'Engine Overhaul',          'ඉන්ජිම් Overhaul',       'என்ஜின் ஓவர்ஹால்',     300,  480, 15000.00, true),
  (1, 'Oil & Filter Change',      'Oil & Filter Change',     'எண்ணெய் மாற்றம்',        30,   45,   800.00, false),
  (1, 'Timing Chain/Belt',        'Timing Chain/Belt',       'டைமிங் செயின்',         120,  180,  5000.00, true),
  (1, 'Valve Adjustment',         'Valve Adjustment',        'வால்வ் சரிசெய்தல்',      60,   90,  1500.00, false),
  -- Brakes
  (2, 'Brake Pad Replacement',    'Brake Pad Change',        'பிரேக் பேட் மாற்றம்',    60,   90,  2000.00, false),
  (2, 'Brake Drum Service',       'Brake Drum Service',      'பிரேக் டிரம் சேவை',      90,  120,  3000.00, false),
  (2, 'Full Brake Overhaul',      'Brake සම්පූර්ණ',         'முழு பிரேக் சேவை',      180,  240,  6000.00, true),
  -- Tyres
  (3, 'Tyre Replacement (1)',     'Tyre Change (1)',         'டயர் மாற்றம் (1)',        30,   45,  1200.00, false),
  (3, 'Tyre Replacement (4)',     'Tyre Change (4)',         'டயர் மாற்றம் (4)',        90,  120,  4500.00, false),
  (3, 'Wheel Alignment',          'Wheel Alignment',         'வீல் அலைன்மென்ட்',        45,   60,  1500.00, false),
  (3, 'Puncture Repair',          'Puncture Repair',         'பஞ்சர் பழுது',            20,   30,   300.00, false),
  -- Electrical
  (4, 'Battery Check/Replace',    'Battery Check/Replace',   'பேட்டரி சரிபார்',         30,   60,  2000.00, false),
  (4, 'Wiring Repair',            'Wiring Repair',           'வயரிங் பழுது',           120,  300,  3500.00, true),
  (4, 'Lighting Service',         'Lighting Service',        'விளக்கு சேவை',            30,   90,  1000.00, false),
  -- Full Service
  (5, 'Full Service (3-wheel)',   'සම්පූර්ණ සේවාව (3W)',   'முழு சேவை (3W)',         180,  240,  4500.00, false),
  (5, 'Full Service (Motorcycle)','සම්පූර්ණ සේවාව (Bike)',  'முழு சேவை (பைக்)',       120,  180,  3000.00, false),
  -- Body Work
  (6, 'Dent Removal',             'Dent Removal',            'டென்ட் அகற்றல்',         120,  360,  5000.00, true),
  (6, 'Panel Repair',             'Panel Repair',            'பேனல் பழுது',            180,  480,  8000.00, true),
  -- Suspension
  (7, 'Shock Absorber Replace',   'Shock Absorber Replace',  'ஷாக் அப்சார்பர்',        90,  120,  3500.00, false),
  (7, 'Suspension Overhaul',      'Suspension Overhaul',     'சஸ்பென்ஷன் ஓவர்ஹால்',  240,  360,  9000.00, true),
  -- AC
  (8, 'AC Gas Refill',            'AC Gas Refill',           'AC கேஸ் நிரப்பல்',        60,   90,  2500.00, false),
  (8, 'AC Service Full',          'AC Service Full',         'AC முழு சேவை',           120,  180,  5000.00, false);

-- ─── MECHANICS (Demo Data) ───────────────────────────

INSERT INTO mechanics (name, name_si, phone, specializations) VALUES
  ('Demo Mechanic A', 'ඩෙමෝ ටෙකිනිෂියන් A', '+94700000001', ARRAY['engine','full_service']),
  ('Demo Mechanic B', 'ඩෙමෝ ටෙකිනිෂියන් B', '+94700000002', ARRAY['electrical','brake']),
  ('Demo Mechanic C', 'ඩෙමෝ ටෙකිනිෂියන් C', '+94700000003', ARRAY['body','suspension']),
  ('Demo Mechanic D', 'ඩෙමෝ ටෙකිනිෂියන් D', '+94700000004', ARRAY['tyre','ac','engine']);

-- ─── GENERATE TIME SLOTS (next 30 days, 8AM-6PM, 1hr slots) ─────────

DO $$
DECLARE
  d DATE;
  t TIME;
  mech RECORD;
  h INTEGER;
BEGIN
  FOR d IN SELECT generate_series(CURRENT_DATE, CURRENT_DATE + 29, '1 day'::interval)::DATE LOOP
    IF EXTRACT(DOW FROM d) = 0 THEN CONTINUE; END IF;
    FOR mech IN SELECT id FROM mechanics WHERE is_active = true LOOP
      FOR h IN 8..17 LOOP
        t := (h || ':00')::TIME;
        INSERT INTO time_slots (slot_date, start_time, end_time, mechanic_id, is_available)
        VALUES (d, t, t + interval '1 hour', mech.id, true)
        ON CONFLICT DO NOTHING;
      END LOOP;
    END LOOP;
  END LOOP;
END $$;

-- ─── SAMPLE CUSTOMERS (Demo Data) ────────────────────

INSERT INTO customers (name, phone, language_pref, is_vip) VALUES
  ('John Demo',       '+94700000010', 'si', false),
  ('Jane Demo',       '+94700000011', 'si', true),
  ('Demo Customer',   '+94700000012', 'si', false);

-- ─── SAMPLE VEHICLES (Demo Data) ─────────────────────

INSERT INTO vehicles (customer_id, plate, make, model, year, type)
SELECT c.id, 'DEMO-0010', 'Bajaj', 'RE', 2020, 'three_wheel'
FROM customers c WHERE c.phone = '+94700000010';

INSERT INTO vehicles (customer_id, plate, make, model, year, type)
SELECT c.id, 'DEMO-0011', 'TVS', 'King', 2019, 'three_wheel'
FROM customers c WHERE c.phone = '+94700000011';
