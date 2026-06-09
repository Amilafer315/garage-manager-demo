import twilio from 'twilio';
import { query, queryOne } from '../config/db';
import { getAvailableSlots, getEstimatedReady, lockSlot } from './slots';
import { sendAppointmentConfirmation } from './notify';
import { logger } from '../config/logger';

const VoiceResponse = twilio.twiml.VoiceResponse;

export type IvrState =
  | 'LANGUAGE_SELECT'
  | 'REGISTRATION_CHECK'
  | 'CUSTOMER_VERIFY'
  | 'NEW_CUSTOMER'
  | 'SERVICE_SELECT'
  | 'SYMPTOM_CHECK'
  | 'SLOT_CHECKING'
  | 'SLOT_OFFER'
  | 'SLOT_ALTERNATIVES'
  | 'CONFIRM'
  | 'MECHANIC_CALLBACK'
  | 'END';

type Lang = 'si' | 'en' | 'ta';

// ─── Text-to-Speech language codes ───────────────────
const TTS_LANG: Record<Lang, string> = {
  si: 'si-LK',
  en: 'en-IN',
  ta: 'ta-IN',
};

// ─── Prompt scripts ───────────────────────────────────
const PROMPTS: Record<string, Record<Lang, string>> = {
  greeting: {
    si: 'ආයුබෝවන්! අසංක මෝටර්ස් ට ඔබ ඇමතීම ගැන ස්තූතියි.',
    en: 'Welcome to Asanka Motors! Thank you for calling.',
    ta: 'வணக்கம்! அசங்க மோட்டார்ஸை அழைத்தமைக்கு நன்றி.',
  },
  selectLang: {
    si: 'සිංහල සේවාව සඳහා 1 ත්ත. English service press 2. தமிழ் சேவைக்கு 3 அழுத்தவும்.',
    en: 'For Sinhala press 1. For English press 2. For Tamil press 3.',
    ta: 'சிங்களத்திற்கு 1 அழுத்தவும். English-க்கு 2 அழுத்தவும். தமிழுக்கு 3 அழுத்தவும்.',
  },
  isRegistered: {
    si: 'ඔබ අසංක මෝටර්ස් හි ලියාපදිංචි ගනුදෙනුකරුවෙක්ද? ඔව් නම් 1, නැහැ නම් 2.',
    en: 'Are you a registered customer? Press 1 for Yes, press 2 for No.',
    ta: 'நீங்கள் பதிவு செய்த வாடிக்கையாளரா? ஆம் எனில் 1, இல்லை எனில் 2.',
  },
  customerFound: {
    si: 'ඔබව හඳුනා ගත්තා. ඔබේ appointment book කිරීමට ඉදිරියට යමු.',
    en: 'Welcome back! Let\'s book your appointment.',
    ta: 'மீண்டும் வரவேற்கிறோம்! உங்கள் appointment பதிவு செய்வோம்.',
  },
  customerNotFound: {
    si: 'ඔබේ නම්බරය සොයා ගත නොහැකි විය. නව ගනුදෙනුකරුවෙකු ලෙස ඉදිරියට යමු.',
    en: 'Your number was not found. Continuing as a new customer.',
    ta: 'உங்கள் எண் கிடைக்கவில்லை. புதிய வாடிக்கையாளராக தொடருவோம்.',
  },
  selectService: {
    si: 'ඔබට අවශ්‍ය සේවාව තෝරන්න. ඉන්ජිම් සේවා නම් 1. බ්‍රේක් නම් 2. ටයර් නම් 3. විදුලි නම් 4. සම්පූර්ණ සේවාව නම් 5. Body වැඩ නම් 6. Suspension නම් 7. AC සේවා නම් 8. ලෙඩේ හොයා ගන්නේ කෙසේදැයි නොදැනේ නම් 9.',
    en: 'Select the service you need. Engine repairs press 1. Brake service press 2. Tyre service press 3. Electrical press 4. Full service press 5. Body work press 6. Suspension press 7. AC service press 8. Not sure press 9.',
    ta: 'உங்களுக்கு தேவையான சேவையை தேர்ந்தெடுங்கள். என்ஜின் பழுதுக்கு 1. பிரேக்கிற்கு 2. டயருக்கு 3. மின்சாரத்திற்கு 4. முழு சேவைக்கு 5. உடல் பணிகளுக்கு 6. சஸ்பென்ஷனுக்கு 7. AC சேவைக்கு 8. தெரியாவிட்டால் 9.',
  },
  symptomQ1: {
    si: 'சரி. ஒரு சில கேள்விகள் கேட்கிறேன். உங்கள் வாகனத்தில் அசாதாரண ஒலி கேட்கிறதா? ஆம் எனில் 1, இல்லை எனில் 2. ✋ Wait — Sinhala: ඔබේ vehicle-ය සාමාන්‍ය නොවන ශබ්දයක් කරනවාද? ඔව් නම් 1, නැහැ නම් 2.',
    en: 'I will ask a few questions. Is your vehicle making unusual sounds? Press 1 for yes, press 2 for no.',
    ta: 'சில கேள்விகள் கேட்கிறேன். உங்கள் வாகனம் அசாதாரண ஒலி எழுப்புகிறதா? ஆம் எனில் 1, இல்லை எனில் 2.',
  },
  symptomQ1_si: {
    si: 'ඔබේ vehicle-ය අසාමාන්‍ය ශබ්දයක් කරනවාද? ඔව් නම් 1, නැහැ නම් 2.',
    en: 'Is your vehicle making unusual sounds? Press 1 for yes, press 2 for no.',
    ta: 'உங்கள் வாகனம் அசாதாரண ஒலி எழுப்புகிறதா? ஆம் - 1, இல்லை - 2.',
  },
  symptomQ2: {
    si: 'Vehicle start කිරීමේ ගැටලුවක් තිබෙනවාද? ඔව් නම් 1, නැහැ නම් 2.',
    en: 'Is there a problem starting your vehicle? Press 1 for yes, press 2 for no.',
    ta: 'வாகனம் ஸ்டார்ட் ஆவதில் பிரச்னை உள்ளதா? ஆம் - 1, இல்லை - 2.',
  },
  symptomQ3: {
    si: 'Vehicle power loss හෝ ද්‍රවමාන ශ්‍රේණිය කාන්දු වෙනවාද? ඔව් නම් 1, නැහැ නම් 2.',
    en: 'Is your vehicle losing power or leaking fluids? Press 1 for yes, press 2 for no.',
    ta: 'வாகனம் சக்தி இழக்கிறதா அல்லது திரவம் கசிகிறதா? ஆம் - 1, இல்லை - 2.',
  },
  symptomQ4: {
    si: 'Vehicle OverHeat වෙනවාද හෝ Vibration ඇතිවෙනවාද? ඔව් නම් 1, නැහැ නම් 2.',
    en: 'Is your vehicle overheating or vibrating? Press 1 for yes, press 2 for no.',
    ta: 'வாகனம் அதிகமாக சூடாகிறதா அல்லது அதிர்கிறதா? ஆம் - 1, இல்லை - 2.',
  },
  symptomUnknown: {
    si: 'හොඳයි. ඔබේ vehicle-යේ ගැටලුව හොඳින් හඳුනා ගැනීමට mechanic කෙනෙකු ඉක්මනින් call back කරනු ඇත. ස්තූතියි!',
    en: 'No problem. A mechanic will call you back shortly to assess your vehicle. Thank you!',
    ta: 'பரவாயில்லை. ஒரு மெக்கானிக் விரைவில் உங்களை திரும்ப அழைப்பார். நன்றி!',
  },
  checkingSlots: {
    si: 'ස්තූතියි. ළඟම ඇති appointment slot ටික සොයා ගැනීමට ටිකක් රැඳී සිටින්න...',
    en: 'Thank you. Please hold for a moment while we find the nearest available slots...',
    ta: 'நன்றி. கிடைக்கக்கூடிய slot-களை தேடுகிறோம். கொஞ்சம் காத்திருங்கள்...',
  },
  noSlots: {
    si: 'කණගාටුයි. ළඟදීම available slot නැත. කාර්යාලයට කෙලින්ම ඇමතීමෙන් appointment book කරන්නමෙ. ස්තූතියි!',
    en: 'Sorry, no slots available soon. Please call us directly to book. Thank you!',
    ta: 'மன்னிப்பு. தற்போது slot கிடைக்கவில்லை. நேரடியாக அழைக்கவும். நன்றி!',
  },
  confirmed: {
    si: 'ඔබේ appointment confirm කෙරිණි! WhatsApp සහ SMS ඔස්සේ details ලැබෙනු ඇත. ස්තූතියි! Asanka Motors.',
    en: 'Your appointment is confirmed! You will receive details via WhatsApp and SMS. Thank you! Asanka Motors.',
    ta: 'உங்கள் appointment உறுதிப்படுத்தப்பட்டது! WhatsApp மற்றும் SMS மூலம் விவரங்கள் வரும். நன்றி!',
  },
  goodbye: {
    si: 'ස්තූතියි! Asanka Motors ට ඔබව සේවා කිරීමට සතුටු වෙමු.',
    en: 'Thank you! Asanka Motors looks forward to serving you.',
    ta: 'நன்றி! அசங்க மோட்டார்ஸ் உங்களுக்கு சேவை செய்ய மகிழ்ச்சியடைகிறோம்.',
  },
};

function say(twiml: InstanceType<typeof VoiceResponse>, text: string, lang: Lang) {
  twiml.say({ language: TTS_LANG[lang] as any, voice: 'Polly.Aditi' }, text);
}

function gather(
  twiml: InstanceType<typeof VoiceResponse>,
  action: string,
  numDigits: number,
  timeout = 8
) {
  return twiml.gather({ action, numDigits, timeout, finishOnKey: '' });
}

// ─── Session helpers ─────────────────────────────────

async function getSession(callSid: string) {
  return queryOne<any>(`SELECT * FROM ivr_sessions WHERE call_sid = $1`, [callSid]);
}

async function createSession(callSid: string, callerPhone: string) {
  return queryOne<any>(`
    INSERT INTO ivr_sessions (call_sid, caller_phone, state)
    VALUES ($1, $2, 'LANGUAGE_SELECT')
    RETURNING *
  `, [callSid, callerPhone]);
}

async function updateSession(callSid: string, state: IvrState, data: Record<string, any> = {}) {
  await query(`
    UPDATE ivr_sessions
    SET state = $1,
        session_data = session_data || $2::jsonb,
        customer_id = COALESCE($3::uuid, customer_id)
    WHERE call_sid = $4
  `, [state, JSON.stringify(data), data.customer_id ?? null, callSid]);
}

// ─── Symptom → Service mapping ────────────────────────

function mapSymptomsToService(answers: Record<string, string>): number {
  // Returns service category ivr_key (1-8)
  if (answers.q2 === '1') return 1; // starting problem → engine
  if (answers.q1 === '1') {
    if (answers.q3 === '1') return 1; // sound + fluid leak → engine
    if (answers.q4 === '1') return 7; // sound + vibration → suspension
    return 1; // sound → engine
  }
  if (answers.q3 === '1') return 4; // fluid leak → check electrical too
  if (answers.q4 === '1') return 7; // overheating/vibration → suspension/engine
  return 0; // unknown — mechanic callback
}

// ─── Slot offer text ─────────────────────────────────

function buildSlotOfferText(slots: any[], lang: Lang): string {
  const lines: string[] = [];
  slots.slice(0, 3).forEach((s, i) => {
    const d = new Date(`${s.slot_date}T${s.start_time}`);
    const dayStr = d.toLocaleDateString(lang === 'si' ? 'si-LK' : lang === 'ta' ? 'ta-IN' : 'en-LK', {
      weekday: 'long', month: 'long', day: 'numeric'
    });
    const timeStr = d.toLocaleTimeString('en-LK', { hour: '2-digit', minute: '2-digit', hour12: true });
    lines.push(`${i + 1}: ${dayStr} ${timeStr}`);
  });

  if (lang === 'si') return `ළඟම available slots: ${lines.join('. ')}. ත්ත් 1, 2, 3 ත්ත ඔබේ slot select කරන්න. වෙනත් options නම් 0 ත්ත.`;
  if (lang === 'ta') return `கிடைக்கக்கூடிய slots: ${lines.join('. ')}. 1, 2 அல்லது 3 அழுத்தி தேர்ந்தெடுங்கள்.`;
  return `Available slots: ${lines.join('. ')}. Press 1, 2 or 3 to select. Press 0 for more options.`;
}

// ─── MAIN IVR HANDLER ────────────────────────────────

export async function handleIvr(
  callSid: string,
  callerPhone: string,
  digit: string | undefined,
  publicUrl: string
): Promise<string> {
  const twiml = new VoiceResponse();

  let session = await getSession(callSid);
  if (!session) {
    session = await createSession(callSid, callerPhone);
  }

  const lang: Lang = session.language ?? 'si';
  const state: IvrState = session.state ?? 'LANGUAGE_SELECT';
  const data: Record<string, any> = session.session_data ?? {};

  logger.debug('IVR', { callSid, state, digit, lang });

  const action = (next: string) => `${publicUrl}/ivr/handle?next=${next}`;

  // ── LANGUAGE_SELECT ───────────────────────────────
  if (state === 'LANGUAGE_SELECT') {
    if (!digit) {
      say(twiml, PROMPTS.greeting.en, 'en');
      const g = gather(twiml, action('LANGUAGE_SELECT'), 1);
      g.say({ language: 'en-IN' }, PROMPTS.selectLang.en);
    } else {
      const langMap: Record<string, Lang> = { '1': 'si', '2': 'en', '3': 'ta' };
      const chosen: Lang = langMap[digit] ?? 'si';
      await query(`UPDATE ivr_sessions SET language = $1 WHERE call_sid = $2`, [chosen, callSid]);
      await updateSession(callSid, 'REGISTRATION_CHECK', {});
      const g = gather(twiml, action('REGISTRATION_CHECK'), 1);
      say(g as any, PROMPTS.isRegistered[chosen], chosen);
    }
    return twiml.toString();
  }

  // ── REGISTRATION_CHECK ────────────────────────────
  if (state === 'REGISTRATION_CHECK') {
    if (!digit) {
      const g = gather(twiml, action('REGISTRATION_CHECK'), 1);
      say(g as any, PROMPTS.isRegistered[lang], lang);
      return twiml.toString();
    }

    if (digit === '1') {
      // Try to find customer by phone
      const customer = await queryOne<any>(
        `SELECT * FROM customers WHERE phone = $1`, [callerPhone]
      );
      if (customer) {
        await updateSession(callSid, 'SERVICE_SELECT', { customer_id: customer.id });
        say(twiml, PROMPTS.customerFound[lang], lang);
        const g = gather(twiml, action('SERVICE_SELECT'), 1, 12);
        say(g as any, PROMPTS.selectService[lang], lang);
      } else {
        await updateSession(callSid, 'SERVICE_SELECT', {});
        say(twiml, PROMPTS.customerNotFound[lang], lang);
        const g = gather(twiml, action('SERVICE_SELECT'), 1, 12);
        say(g as any, PROMPTS.selectService[lang], lang);
      }
    } else {
      // New customer
      await updateSession(callSid, 'SERVICE_SELECT', {});
      const g = gather(twiml, action('SERVICE_SELECT'), 1, 12);
      say(g as any, PROMPTS.selectService[lang], lang);
    }
    return twiml.toString();
  }

  // ── SERVICE_SELECT ────────────────────────────────
  if (state === 'SERVICE_SELECT') {
    if (!digit) {
      const g = gather(twiml, action('SERVICE_SELECT'), 1, 12);
      say(g as any, PROMPTS.selectService[lang], lang);
      return twiml.toString();
    }

    if (digit === '9') {
      // Symptom checker
      await updateSession(callSid, 'SYMPTOM_CHECK', { symptom_step: 1 });
      const g = gather(twiml, action('SYMPTOM_CHECK'), 1);
      say(g as any, PROMPTS.symptomQ1_si[lang], lang);
      return twiml.toString();
    }

    // Map digit to category
    const category = await queryOne<any>(
      `SELECT id, CASE WHEN $2='si' THEN name_si WHEN $2='en' THEN name_en ELSE name_ta END AS name FROM service_categories WHERE ivr_key = $1`, [parseInt(digit), lang]
    );
    if (!category) {
      say(twiml, lang === 'si' ? 'වලංගු නොවේ. නැවත try කරන්න.' : 'Invalid. Please try again.', lang);
      const g = gather(twiml, action('SERVICE_SELECT'), 1, 12);
      say(g as any, PROMPTS.selectService[lang], lang);
      return twiml.toString();
    }

    // Get first service in category
    const service = await queryOne<any>(
      `SELECT id, CASE WHEN $2='si' THEN name_si WHEN $2='en' THEN name_en ELSE name_ta END AS name, requires_mechanic_review FROM services WHERE category_id = $1 AND is_active = true LIMIT 1`,
      [category.id, lang]
    );

    await updateSession(callSid, 'SLOT_CHECKING', { service_id: service?.id, category_key: digit });

    // Check slots
    const slots = await getAvailableSlots(service?.id ?? '', undefined, 5);
    if (!slots.length) {
      say(twiml, PROMPTS.noSlots[lang], lang);
      twiml.hangup();
      return twiml.toString();
    }

    await updateSession(callSid, 'SLOT_OFFER', { available_slots: JSON.stringify(slots) });
    say(twiml, PROMPTS.checkingSlots[lang], lang);
    const slotText = buildSlotOfferText(slots, lang);
    const g = gather(twiml, action('SLOT_OFFER'), 1);
    say(g as any, slotText, lang);
    return twiml.toString();
  }

  // ── SYMPTOM_CHECK ─────────────────────────────────
  if (state === 'SYMPTOM_CHECK') {
    const step: number = data.symptom_step ?? 1;
    const answers: Record<string, string> = data.symptom_answers ?? {};

    if (digit) answers[`q${step}`] = digit;

    if (digit === '#' || step > 4) {
      // Escalate to mechanic
      await updateSession(callSid, 'MECHANIC_CALLBACK', { symptom_answers: answers });
      say(twiml, PROMPTS.symptomUnknown[lang], lang);
      twiml.hangup();
      return twiml.toString();
    }

    const nextStep = step + (digit ? 1 : 0);
    const questionKey = `symptomQ${nextStep}` as keyof typeof PROMPTS;

    if (nextStep > 4 || !PROMPTS[questionKey]) {
      // All answered — map to service
      const categoryKey = mapSymptomsToService(answers);
      if (!categoryKey) {
        await updateSession(callSid, 'MECHANIC_CALLBACK', {});
        say(twiml, PROMPTS.symptomUnknown[lang], lang);
        twiml.hangup();
        return twiml.toString();
      }
      await updateSession(callSid, 'SERVICE_SELECT', { symptom_answers: answers });
      // Proceed to slots with suggested category
      const service = await queryOne<any>(
        `SELECT id FROM services s JOIN service_categories sc ON sc.id = s.category_id WHERE sc.ivr_key = $1 LIMIT 1`,
        [categoryKey]
      );
      const slots = await getAvailableSlots(service?.id ?? '', undefined, 5);
      await updateSession(callSid, 'SLOT_OFFER', { service_id: service?.id, available_slots: JSON.stringify(slots) });
      say(twiml, PROMPTS.checkingSlots[lang], lang);
      const slotText = buildSlotOfferText(slots, lang);
      const g = gather(twiml, action('SLOT_OFFER'), 1);
      say(g as any, slotText, lang);
      return twiml.toString();
    }

    await updateSession(callSid, 'SYMPTOM_CHECK', { symptom_step: nextStep, symptom_answers: answers });
    const g = gather(twiml, action('SYMPTOM_CHECK'), 1);
    say(g as any, PROMPTS[questionKey]?.[lang] ?? PROMPTS.symptomQ1_si[lang], lang);
    return twiml.toString();
  }

  // ── SLOT_OFFER ────────────────────────────────────
  if (state === 'SLOT_OFFER') {
    const slots: any[] = JSON.parse(data.available_slots ?? '[]');
    if (!digit || !['1', '2', '3'].includes(digit)) {
      const slotText = buildSlotOfferText(slots, lang);
      const g = gather(twiml, action('SLOT_OFFER'), 1);
      say(g as any, slotText, lang);
      return twiml.toString();
    }

    const chosen = slots[parseInt(digit) - 1];
    if (!chosen) {
      const g = gather(twiml, action('SLOT_OFFER'), 1);
      say(g as any, buildSlotOfferText(slots, lang), lang);
      return twiml.toString();
    }

    // Lock the slot
    const locked = await lockSlot(chosen.id);
    if (!locked) {
      say(twiml, lang === 'si' ? 'ඒ slot දැනටමත් book කළා. වෙනත් slot select කරන්න.' : 'That slot was just taken. Please select another.', lang);
      const freshSlots = await getAvailableSlots(data.service_id, undefined, 5);
      await updateSession(callSid, 'SLOT_OFFER', { available_slots: JSON.stringify(freshSlots) });
      const g = gather(twiml, action('SLOT_OFFER'), 1);
      say(g as any, buildSlotOfferText(freshSlots, lang), lang);
      return twiml.toString();
    }

    // Create appointment
    const scheduledAt = new Date(`${chosen.slot_date}T${chosen.start_time}`);
    const estimatedReady = await getEstimatedReady(chosen.id, data.service_id) ?? 'later today';

    // vehicle_id is nullable for IVR bookings — customer links vehicle on arrival
    const appt = await queryOne<any>(`
      INSERT INTO appointments
        (customer_id, service_id, slot_id, mechanic_id, status, scheduled_at, estimated_ready, booked_via, requires_review)
      VALUES
        ($1, $2, $3, $4, 'confirmed', $5, $6, 'ivr', false)
      RETURNING *
    `, [
      session.customer_id ?? null,
      data.service_id,
      chosen.id,
      chosen.mechanic_id,
      scheduledAt,
      new Date(scheduledAt.getTime() + 120 * 60000),
    ]);

    // Update session
    await query(`
      UPDATE ivr_sessions SET appointment_id = $1, completed = true, ended_at = NOW()
      WHERE call_sid = $2
    `, [appt?.id, callSid]);

    // Get service name
    const svc = await queryOne<any>(`SELECT CASE WHEN $2='si' THEN name_si WHEN $2='en' THEN name_en ELSE name_ta END AS name FROM services WHERE id = $1`, [data.service_id, lang]);

    // Voice confirmation
    const d = new Date(`${chosen.slot_date}T${chosen.start_time}`);
    const dayStr = d.toLocaleDateString(lang === 'si' ? 'si-LK' : 'en-LK', {
      weekday: 'long', month: 'long', day: 'numeric'
    });
    const timeStr = d.toLocaleTimeString('en-LK', { hour: '2-digit', minute: '2-digit', hour12: true });

    const confirmText = lang === 'si'
      ? `ඔබේ appointment confirm! ${svc?.name ?? 'Service'} සේවාව, ${dayStr}, ${timeStr}. Ready by ${estimatedReady}. Ref: ${appt?.ref_code}. ${PROMPTS.confirmed.si}`
      : `Appointment confirmed! ${svc?.name ?? 'Service'}, ${dayStr} at ${timeStr}. Ready by ${estimatedReady}. Reference: ${appt?.ref_code}. ${PROMPTS.confirmed.en}`;

    say(twiml, confirmText, lang);
    twiml.hangup();

    // Send WhatsApp + SMS asynchronously
    if (session.customer_id && appt) {
      const customer = await queryOne<any>(`SELECT * FROM customers WHERE id = $1`, [session.customer_id]);
      if (customer) {
        setImmediate(() => sendAppointmentConfirmation({
          refCode: appt.ref_code,
          customerName: customer.name,
          customerPhone: customer.phone,
          language: lang,
          serviceName: svc?.name ?? 'Service',
          scheduledAt,
          estimatedReady,
          plate: '',
        }, appt.id, customer.id));
      }
    }

    return twiml.toString();
  }

  // ── Fallback ──────────────────────────────────────
  say(twiml, PROMPTS.goodbye[lang], lang);
  twiml.hangup();
  return twiml.toString();
}
