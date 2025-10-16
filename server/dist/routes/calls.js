import { Router } from 'express';
import { prisma } from '../utils/prisma.js';
import { client, TWILIO_FROM } from '../services/twilio.js';
export const callsRouter = Router();
// Start outbound call for a contact with a script
callsRouter.post('/start', async (req, res) => {
    const { contactId, scriptId } = req.body;
    const contact = await prisma.contact.findUnique({ where: { id: contactId } });
    if (!contact || !contact.phone)
        return res.status(404).json({ error: 'Contact not found or no phone' });
    if (!contact.consentCall)
        return res.status(403).json({ error: 'No call consent' });
    const call = await prisma.call.create({ data: { contactId: contact.id, scriptId, direction: 'OUTBOUND', status: 'QUEUED' } });
    const webhookBase = process.env.PUBLIC_URL || `https://example.com`;
    const twimlUrl = `${webhookBase}/twilio/voice/twiml?callId=${call.id}`;
    const statusCallback = `${webhookBase}/twilio/voice/status?callId=${call.id}`;
    try {
        const twCall = await client.calls.create({
            to: contact.phone,
            from: TWILIO_FROM,
            url: twimlUrl,
            statusCallback,
            statusCallbackEvent: ['initiated', 'ringing', 'answered', 'completed'],
            record: true,
        });
        await prisma.call.update({ where: { id: call.id }, data: { providerCallSid: twCall.sid, status: 'IN_PROGRESS', startedAt: new Date() } });
        res.json({ callId: call.id, sid: twCall.sid });
    }
    catch (e) {
        await prisma.call.update({ where: { id: call.id }, data: { status: 'FAILED' } });
        res.status(500).json({ error: 'Twilio call failed', details: e.message });
    }
});
