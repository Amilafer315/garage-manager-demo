import { Router, Request, Response } from 'express';
import { handleIvr } from '../services/ivr';
import { logger } from '../config/logger';

const router = Router();

const publicUrl = () => process.env.PUBLIC_URL || 'http://localhost:3001';

// Twilio calls this when someone calls our number (inbound)
router.post('/incoming', async (req: Request, res: Response) => {
  try {
    const callSid    = req.body.CallSid    as string;
    const callerPhone = req.body.From      as string;
    const digit      = req.body.Digits     as string | undefined;

    logger.info('IVR incoming', { callSid, callerPhone });

    const twiml = await handleIvr(callSid, callerPhone, undefined, publicUrl());
    res.type('text/xml').send(twiml);
  } catch (err) {
    logger.error('IVR incoming error', err);
    res.type('text/xml').send('<Response><Say>Sorry, technical issue. Please call again.</Say></Response>');
  }
});

// Twilio calls this after each keypress (gather callback)
router.post('/handle', async (req: Request, res: Response) => {
  try {
    const callSid    = req.body.CallSid as string;
    const callerPhone = req.body.From   as string;
    const digit      = req.body.Digits  as string | undefined;

    logger.info('IVR digit', { callSid, digit });

    const twiml = await handleIvr(callSid, callerPhone, digit, publicUrl());
    res.type('text/xml').send(twiml);
  } catch (err) {
    logger.error('IVR handle error', err);
    res.type('text/xml').send('<Response><Say>Sorry, technical issue.</Say></Response>');
  }
});

// Twilio status callback
router.post('/status', (req: Request, res: Response) => {
  logger.info('Call status', { sid: req.body.CallSid, status: req.body.CallStatus });
  res.sendStatus(204);
});

export default router;
