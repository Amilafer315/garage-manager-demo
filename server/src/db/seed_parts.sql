-- =====================================================
-- Asanka Motors — Parts / Inventory Seed Data
-- Run AFTER schema_additions.sql
-- =====================================================

INSERT INTO parts (name, sku, category, stock, min_stock, unit_price, cost_price, supplier, last_restocked) VALUES
  -- Lubricants
  ('Engine Oil 20W-50 (1L)',       'EO-20W50-1L',   'Lubricants',    85, 20, 680.00,  480.00,  'Lanka Lubricants',  NOW() - INTERVAL '9 days'),
  ('Gear Oil SAE 90 (1L)',         'GO-SAE90-1L',   'Lubricants',    22, 10, 520.00,  350.00,  'Lanka Lubricants',  NOW() - INTERVAL '14 days'),
  ('Grease (500g)',                'GR-500G-01',    'Lubricants',    14,  6, 380.00,  240.00,  'Lanka Lubricants',  NOW() - INTERVAL '21 days'),
  -- Filters
  ('Oil Filter - Bike Universal',  'OF-BIKE-UNI',   'Filters',       32, 12, 450.00,  280.00,  'Denso Lanka',       NOW() - INTERVAL '11 days'),
  ('Air Filter - Foam Type',       'AF-FOAM-001',   'Filters',        8, 15, 580.00,  380.00,  'Denso Lanka',       NOW() - INTERVAL '19 days'),
  ('Air Filter - Paper Type',      'AF-PAPER-001',  'Filters',       11, 10, 620.00,  410.00,  'Denso Lanka',       NOW() - INTERVAL '19 days'),
  -- Ignition
  ('NGK Spark Plug CR8E',          'SP-NGK-CR8E',   'Ignition',      28, 10, 320.00,  210.00,  'NGK Lanka',         NOW() - INTERVAL '17 days'),
  ('NGK Spark Plug C7HSA',         'SP-NGK-C7HSA',  'Ignition',      15,  8, 290.00,  185.00,  'NGK Lanka',         NOW() - INTERVAL '17 days'),
  -- Brakes
  ('Brake Shoe Set (Drum)',        'BS-DRUM-01',    'Brakes',        14, 10, 1200.00,  820.00, 'TVS Parts Lanka',   NOW() - INTERVAL '7 days'),
  ('Brake Disc Pad Set',           'DP-DISC-01',    'Brakes',        11,  8, 1650.00, 1100.00, 'Brembo Lanka',      NOW() - INTERVAL '9 days'),
  ('Brake Cable Front',            'BC-FRT-001',    'Brakes',         7,  6,  280.00,  175.00, 'TVS Parts Lanka',   NOW() - INTERVAL '25 days'),
  -- Chain & Drive
  ('Chain & Sprocket Kit',         'CS-KIT-125',    'Chain & Drive',  9,  8, 3800.00, 2800.00, 'DID Lanka',         NOW() - INTERVAL '7 days'),
  ('Drive Chain 415H x 104L',      'DC-415H-104',   'Chain & Drive',  5,  6, 1400.00,  950.00, 'DID Lanka',         NOW() - INTERVAL '32 days'),
  -- Engine
  ('Clutch Plate Set',             'CP-SET-001',    'Engine',         4,  5, 4200.00, 2900.00, 'Bajaj Parts Lanka', NOW() - INTERVAL '31 days'),
  ('Piston Ring Set',              'PR-STD-001',    'Engine',         3,  5, 2800.00, 1900.00, 'Bajaj Parts Lanka', NOW() - INTERVAL '28 days'),
  ('Carburetor Jet Kit',           'CJ-KIT-001',    'Engine',         6,  5,  950.00,  620.00, 'Bajaj Parts Lanka', NOW() - INTERVAL '15 days'),
  -- Electrical
  ('Headlight Bulb 12V 35W',       'HB-12V-35W',    'Electrical',    18,  8,  280.00,  180.00, 'Osram Lanka',       NOW() - INTERVAL '24 days'),
  ('Battery 12V 5Ah (Bike)',       'BAT-12V-5AH',   'Electrical',     6,  4, 3800.00, 2600.00, 'Exide Lanka',       NOW() - INTERVAL '11 days'),
  ('Rectifier-Regulator',          'RR-12V-001',    'Electrical',     4,  4, 1200.00,  780.00, 'Exide Lanka',       NOW() - INTERVAL '20 days'),
  -- Tyres
  ('Front Tyre Tube 2.75-17',      'TT-FRT-275',    'Tyres',          3,  8,  850.00,  580.00, 'MRF Lanka',         NOW() - INTERVAL '44 days'),
  ('Rear Tyre Tube 3.00-17',       'TT-RR-300',     'Tyres',          4,  6,  920.00,  630.00, 'MRF Lanka',         NOW() - INTERVAL '44 days'),
  ('Tyre Puncture Kit',            'TPK-001',       'Tyres',         12,  8,  180.00,  110.00, 'MRF Lanka',         NOW() - INTERVAL '10 days'),
  -- Suspension
  ('Front Fork Oil (500ml)',       'FFO-500ML',     'Suspension',     8,  6,  640.00,  420.00, 'Lanka Lubricants',  NOW() - INTERVAL '16 days'),
  ('Shock Absorber Rear (Pair)',   'SA-REAR-PR',    'Suspension',     2,  4, 5600.00, 3800.00, 'Gabriel Lanka',     NOW() - INTERVAL '35 days')
ON CONFLICT (sku) DO NOTHING;
