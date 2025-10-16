import { Router } from 'express';
import { prisma } from '../utils/prisma.js';
export const analyticsRouter = Router();
analyticsRouter.get('/kpis', async (_req, res) => {
    const [totalContacts, totalCalls, completedCalls, messages] = await Promise.all([
        prisma.contact.count(),
        prisma.call.count(),
        prisma.call.count({ where: { status: 'COMPLETED' } }),
        prisma.message.groupBy({ by: ['channel'], _count: { _all: true } }).catch(() => []),
    ]);
    res.json({ totalContacts, totalCalls, completedCalls, messages });
});
analyticsRouter.get('/calls/by-day', async (_req, res) => {
    const rows = await prisma.$queryRawUnsafe(`SELECT date(createdAt) as day, count(*) as count FROM Call GROUP BY date(createdAt) ORDER BY day DESC LIMIT 30`);
    res.json(rows);
});
