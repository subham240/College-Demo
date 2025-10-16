import { Router } from 'express';
import { prisma } from '../utils/prisma.js';
import { CallStatus as PrismaCallStatus } from '@prisma/client';
import twilio from 'twilio';

export const twilioRouter = Router();

// TwiML generator
// Twilio will send a POST by default; allow GET for easier testing
// Ensure your PUBLIC_URL points to a reachable URL for Twilio (e.g., via ngrok)
twilioRouter.all('/voice/twiml', async (req, res) => {
  const callId = (req.query.callId as string) || (req.body.CallSid as string);
  const call = await prisma.call.findUnique({ where: { id: callId }, include: { contact: true, script: true } });
  if (!call || !call.contact?.name) return res.type('text/xml').send('<Response></Response>');

  const voice = call.script?.voice || 'Polly.Joanna';
  const language = call.script?.language || 'en-US';
  const twiml = new (twilio as any).twiml.VoiceResponse();

  const content = (call.script?.content || `Hello {{name}}, this is Vitam College.`)
    .replace(/{{name}}/g, call.contact.name);

  twiml.say({ voice, language }, content);
  twiml.pause({ length: 1 });
  twiml.hangup();
  res.type('text/xml').send(twiml.toString());
});

// Status callback
twilioRouter.post('/voice/status', async (req, res) => {
  const callId = req.query.callId as string;
  const { CallStatus: twStatus, CallSid, RecordingUrl, CallDuration } = req.body as any;
  const map: Record<string, PrismaCallStatus> = {
    initiated: PrismaCallStatus.QUEUED,
    ringing: PrismaCallStatus.IN_PROGRESS,
    answered: PrismaCallStatus.IN_PROGRESS,
    completed: PrismaCallStatus.COMPLETED,
    busy: PrismaCallStatus.BUSY,
    failed: PrismaCallStatus.FAILED,
    no_answer: PrismaCallStatus.NO_ANSWER,
    canceled: PrismaCallStatus.CANCELED,
  };
  const status: PrismaCallStatus = map[twStatus] ?? PrismaCallStatus.IN_PROGRESS;
  const ended = (status === PrismaCallStatus.COMPLETED ||
                 status === PrismaCallStatus.FAILED ||
                 status === PrismaCallStatus.BUSY ||
                 status === PrismaCallStatus.NO_ANSWER ||
                 status === PrismaCallStatus.CANCELED) ? new Date() : undefined;
  await prisma.call.update({ where: { id: callId }, data: { providerCallSid: CallSid, status, recordingUrl: RecordingUrl || undefined, durationSec: CallDuration ? Number(CallDuration) : undefined, endedAt: ended } });
  res.sendStatus(200);
});
