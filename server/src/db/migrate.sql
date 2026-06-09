-- Migration: make vehicle_id nullable in appointments (IVR bookings may not have vehicle)
ALTER TABLE appointments ALTER COLUMN vehicle_id DROP NOT NULL;

-- Migration: make customer_id nullable in appointments (anonymous IVR calls)
ALTER TABLE appointments ALTER COLUMN customer_id DROP NOT NULL;
