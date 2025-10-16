import { Router } from 'express';
import { prisma } from '../utils/prisma.js';
import { createContactSchema } from '../utils/validation.js';
export const contactsRouter = Router();
contactsRouter.get('/', async (_req, res) => {
    const contacts = await prisma.contact.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(contacts);
});
contactsRouter.post('/', async (req, res) => {
    const parse = createContactSchema.safeParse(req.body);
    if (!parse.success) {
        return res.status(400).json({ error: 'Invalid payload', details: parse.error.flatten() });
    }
    const contact = await prisma.contact.create({ data: parse.data });
    res.status(201).json(contact);
});
