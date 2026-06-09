import { query, queryOne } from '../config/db';

export interface AvailableSlot {
  id: string;
  slot_date: string;
  start_time: string;
  end_time: string;
  mechanic_name: string;
  mechanic_id: string;
}

export async function getAvailableSlots(
  serviceId: string,
  fromDate?: string,
  limit = 5
): Promise<AvailableSlot[]> {
  const from = fromDate ?? new Date().toISOString().split('T')[0];

  return query<AvailableSlot>(`
    SELECT
      ts.id,
      ts.slot_date::TEXT,
      ts.start_time::TEXT,
      ts.end_time::TEXT,
      m.name AS mechanic_name,
      m.id   AS mechanic_id
    FROM time_slots ts
    JOIN mechanics m ON m.id = ts.mechanic_id
    WHERE ts.is_available = true
      AND ts.slot_date >= $1
      AND EXTRACT(DOW FROM ts.slot_date) != 0   -- no Sundays
    ORDER BY ts.slot_date, ts.start_time
    LIMIT $2
  `, [from, limit]);
}

export async function getEstimatedReady(
  slotId: string,
  serviceId: string
): Promise<string | null> {
  const row = await queryOne<{ start_time: string; duration_max_min: number; slot_date: string }>(`
    SELECT
      ts.slot_date::TEXT,
      ts.start_time::TEXT,
      s.duration_max_min
    FROM time_slots ts
    CROSS JOIN services s
    WHERE ts.id = $1 AND s.id = $2
  `, [slotId, serviceId]);

  if (!row) return null;

  const start = new Date(`${row.slot_date}T${row.start_time}`);
  start.setMinutes(start.getMinutes() + row.duration_max_min);
  return start.toLocaleTimeString('en-LK', { hour: '2-digit', minute: '2-digit', hour12: true });
}

export async function lockSlot(slotId: string): Promise<boolean> {
  const result = await query(`
    UPDATE time_slots SET is_available = false
    WHERE id = $1 AND is_available = true
    RETURNING id
  `, [slotId]);
  return result.length > 0;
}

export async function releaseSlot(slotId: string): Promise<void> {
  await query(`UPDATE time_slots SET is_available = true WHERE id = $1`, [slotId]);
}
