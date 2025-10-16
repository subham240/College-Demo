import { Router } from 'express';
import { prisma } from '../utils/prisma.js';
import { z } from 'zod';
export const scriptsRouter = Router();
const upsertSchema = z.object({
    title: z.string().min(1),
    content: z.string().min(1),
    language: z.string().optional(),
    voice: z.string().optional(),
    ttsProvider: z.enum(['TWILIO', 'AWS_POLLY', 'GOOGLE', 'OPENAI']).optional(),
    emotion: z.string().optional(),
    active: z.boolean().optional(),
});
scriptsRouter.get('/', async (_req, res) => {
    const scripts = await prisma.callScript.findMany({ orderBy: { updatedAt: 'desc' } });
    res.json(scripts);
});
scriptsRouter.post('/', async (req, res) => {
    const parse = upsertSchema.safeParse(req.body);
    if (!parse.success)
        return res.status(400).json({ error: 'Invalid payload', details: parse.error.flatten() });
    const script = await prisma.callScript.create({ data: parse.data });
    res.status(201).json(script);
});
scriptsRouter.put('/:id', async (req, res) => {
    const { id } = req.params;
    const parse = upsertSchema.partial().safeParse(req.body);
    if (!parse.success)
        return res.status(400).json({ error: 'Invalid payload', details: parse.error.flatten() });
    const updated = await prisma.callScript.update({ where: { id }, data: parse.data });
    res.json(updated);
});
scriptsRouter.delete('/:id', async (req, res) => {
    const { id } = req.params;
    await prisma.callScript.delete({ where: { id } });
    res.sendStatus(204);
});
