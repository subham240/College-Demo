import { Router } from 'express';
import { prisma } from '../utils/prisma.js';
import { client, TWILIO_FROM } from '../services/twilio.js';
import nodemailer from 'nodemailer';
export const commsRouter = Router();
// SMS
commsRouter.post('/sms', async (req, res) => {
    const { contactId, body } = req.body;
    const contact = await prisma.contact.findUnique({ where: { id: contactId } });
    if (!contact || !contact.phone)
        return res.status(404).json({ error: 'Contact not found or no phone' });
    if (!contact.consentSms)
        return res.status(403).json({ error: 'No SMS consent' });
    try {
        const msg = await client.messages.create({ to: contact.phone, from: TWILIO_FROM, body });
        const saved = await prisma.message.create({ data: { contactId: contact.id, channel: 'SMS', direction: 'OUTBOUND', status: 'SENT', body, providerMessageId: msg.sid, sentAt: new Date() } });
        res.json(saved);
    }
    catch (e) {
        res.status(500).json({ error: 'SMS failed', details: e.message });
    }
});
// WhatsApp
commsRouter.post('/whatsapp', async (req, res) => {
    const { contactId, body } = req.body;
    const contact = await prisma.contact.findUnique({ where: { id: contactId } });
    if (!contact || !contact.phone)
        return res.status(404).json({ error: 'Contact not found or no phone' });
    if (!contact.consentSms)
        return res.status(403).json({ error: 'No WhatsApp consent' });
    try {
        const to = contact.phone.startsWith('whatsapp:') ? contact.phone : `whatsapp:${contact.phone}`;
        const msg = await client.messages.create({ to, from: `whatsapp:${TWILIO_FROM}`, body });
        const saved = await prisma.message.create({ data: { contactId: contact.id, channel: 'WHATSAPP', direction: 'OUTBOUND', status: 'SENT', body, providerMessageId: msg.sid, sentAt: new Date() } });
        res.json(saved);
    }
    catch (e) {
        res.status(500).json({ error: 'WhatsApp failed', details: e.message });
    }
});
// Email
commsRouter.post('/email', async (req, res) => {
    const { contactId, subject, html } = req.body;
    const contact = await prisma.contact.findUnique({ where: { id: contactId } });
    if (!contact || !contact.email)
        return res.status(404).json({ error: 'Contact not found or no email' });
    if (!contact.consentEmail)
        return res.status(403).json({ error: 'No email consent' });
    try {
        const transport = nodemailer.createTransport({
            host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), secure: false,
            auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        });
        await transport.sendMail({ from: process.env.EMAIL_FROM, to: contact.email, subject, html });
        const saved = await prisma.message.create({ data: { contactId: contact.id, channel: 'EMAIL', direction: 'OUTBOUND', status: 'SENT', body: html, sentAt: new Date() } });
        res.json(saved);
    }
    catch (e) {
        res.status(500).json({ error: 'Email failed', details: e.message });
    }
});
