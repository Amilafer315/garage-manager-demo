import twilio from 'twilio';
import { query } from '../config/db';
import { logger } from '../config/logger';

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

const WHATSAPP_FROM = process.env.TWILIO_WHATSAPP_NUMBER || '';
const SMS_FROM      = process.env.TWILIO_PHONE_NUMBER    || '';

export interface AppointmentDetails {
  refCode:      string;
  customerName: string;
  customerPhone: string;
  language:     'si' | 'en' | 'ta';
  serviceName:  string;
  scheduledAt:  Date;
  estimatedReady: string;
  plate:        string;
}

function buildConfirmationMessage(d: AppointmentDetails): string {
  const dateStr = d.scheduledAt.toLocaleDateString('si-LK', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });
  const timeStr = d.scheduledAt.toLocaleTimeString('en-LK', {
    hour: '2-digit', minute: '2-digit', hour12: true
  });

  if (d.language === 'si') {
    return (
      `✅ *අසංක මෝටර්ස් — Appointment Confirm* 🔧\n\n` +
      `👤 ${d.customerName}\n` +
      `🚗 ${d.plate}\n` +
      `🔧 ${d.serviceName}\n` +
      `📅 ${dateStr}\n` +
      `🕐 ${timeStr}\n` +
      `⏱ Ready by: ${d.estimatedReady}\n` +
      `🔖 Ref: #${d.refCode}\n\n` +
      `_ස්තූතියි! Asanka Motors_`
    );
  }

  return (
    `✅ *Asanka Motors — Appointment Confirmed* 🔧\n\n` +
    `👤 ${d.customerName}\n` +
    `🚗 ${d.plate}\n` +
    `🔧 ${d.serviceName}\n` +
    `📅 ${dateStr}\n` +
    `🕐 ${timeStr}\n` +
    `⏱ Ready by: ${d.estimatedReady}\n` +
    `🔖 Ref: #${d.refCode}\n\n` +
    `_Thank you! Asanka Motors_`
  );
}

function buildReminderMessage(d: AppointmentDetails, hoursAhead: number): string {
  const timeStr = d.scheduledAt.toLocaleTimeString('en-LK', {
    hour: '2-digit', minute: '2-digit', hour12: true
  });
  if (d.language === 'si') {
    return hoursAhead === 24
      ? `⏰ *Reminder:* හෙට ${timeStr} Asanka Motors! 🔧 Ref: #${d.refCode}`
      : `⏰ *1 Hour Reminder:* ඔබේ appointment ${timeStr}! 🔧 ${d.plate}`;
  }
  return hoursAhead === 24
    ? `⏰ *Reminder:* Tomorrow ${timeStr} at Asanka Motors! 🔧 Ref: #${d.refCode}`
    : `⏰ *1 Hour Reminder:* Your appointment is at ${timeStr}! 🔧 ${d.plate}`;
}

async function logNotification(
  appointmentId: string,
  customerId: string,
  channel: 'whatsapp' | 'sms',
  body: string,
  twilioSid: string | null,
  error: string | null
) {
  await query(`
    INSERT INTO notifications (appointment_id, customer_id, channel, status, message_body, twilio_sid, sent_at, error_message)
    VALUES ($1, $2, $3, $4, $5, $6, NOW(), $7)
  `, [
    appointmentId, customerId, channel,
    error ? 'failed' : 'sent',
    body, twilioSid, error
  ]);
}

export async function sendWhatsApp(
  to: string,
  body: string,
  appointmentId: string,
  customerId: string
): Promise<void> {
  try {
    const msg = await client.messages.create({
      from: WHATSAPP_FROM,
      to:   `whatsapp:${to}`,
      body,
    });
    logger.info('WhatsApp sent', { to, sid: msg.sid });
    await logNotification(appointmentId, customerId, 'whatsapp', body, msg.sid, null);
  } catch (err: any) {
    logger.error('WhatsApp failed', { to, error: err.message });
    await logNotification(appointmentId, customerId, 'whatsapp', body, null, err.message);
  }
}

export async function sendSMS(
  to: string,
  body: string,
  appointmentId: string,
  customerId: string
): Promise<void> {
  if (!SMS_FROM) { logger.warn('SMS_FROM not configured'); return; }
  try {
    const msg = await client.messages.create({ from: SMS_FROM, to, body });
    logger.info('SMS sent', { to, sid: msg.sid });
    await logNotification(appointmentId, customerId, 'sms', body, msg.sid, null);
  } catch (err: any) {
    logger.error('SMS failed', { to, error: err.message });
    await logNotification(appointmentId, customerId, 'sms', body, null, err.message);
  }
}

export async function sendAppointmentConfirmation(
  d: AppointmentDetails,
  appointmentId: string,
  customerId: string
): Promise<void> {
  const body = buildConfirmationMessage(d);
  await Promise.all([
    sendWhatsApp(d.customerPhone, body, appointmentId, customerId),
    sendSMS(d.customerPhone, body.replace(/\*/g, '').replace(/_/g, ''), appointmentId, customerId),
  ]);
}

export async function sendReminder(
  d: AppointmentDetails,
  hoursAhead: number,
  appointmentId: string,
  customerId: string
): Promise<void> {
  const body = buildReminderMessage(d, hoursAhead);
  await Promise.all([
    sendWhatsApp(d.customerPhone, body, appointmentId, customerId),
    sendSMS(d.customerPhone, body.replace(/\*/g, ''), appointmentId, customerId),
  ]);
}
