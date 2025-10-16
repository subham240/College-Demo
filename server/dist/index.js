import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { requireApiKey } from './middleware/auth.js';
import { contactsRouter } from './routes/contacts.js';
import { callsRouter } from './routes/calls.js';
import { twilioRouter } from './routes/twilio.js';
import { aiRouter } from './routes/ai.js';
import { commsRouter } from './routes/comms.js';
import { analyticsRouter } from './routes/analytics.js';
import { scriptsRouter } from './routes/scripts.js';
const app = express();
app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'ai-crm' });
});
// Protect API routes with API key, then mount routers
app.use('/api', requireApiKey);
app.use('/api/contacts', contactsRouter);
app.use('/api/scripts', scriptsRouter);
app.use('/api/calls', callsRouter);
app.use('/api/ai', aiRouter);
app.use('/api/comms', commsRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/twilio', twilioRouter);
const port = Number(process.env.PORT || 4000);
app.listen(port, () => {
    console.log(`API listening on :${port}`);
});
