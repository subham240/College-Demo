import { Router } from 'express';
import { prisma } from '../utils/prisma.js';
import { openai } from '../services/openai.js';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
export const aiRouter = Router();
aiRouter.post('/calls/:id/summarize', async (req, res) => {
    const { id } = req.params;
    const call = await prisma.call.findUnique({ where: { id } });
    if (!call)
        return res.status(404).json({ error: 'Call not found' });
    const transcript = call.transcript || `Call with duration ${call.durationSec ?? 0}s`;
    try {
        const prompt = `Summarize this call for CRM notes and extract action items. Transcript: ${transcript}`;
        const result = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.3,
        });
        const summary = result.choices[0]?.message?.content || '';
        await prisma.call.update({ where: { id }, data: { summary } });
        res.json({ summary });
    }
    catch (e) {
        res.status(500).json({ error: 'AI summarization failed', details: e.message });
    }
});
aiRouter.post('/calls/:id/sentiment', async (req, res) => {
    const { id } = req.params;
    const call = await prisma.call.findUnique({ where: { id } });
    if (!call)
        return res.status(404).json({ error: 'Call not found' });
    const transcript = call.transcript || '';
    try {
        const prompt = `Return one of VERY_NEGATIVE, NEGATIVE, NEUTRAL, POSITIVE, VERY_POSITIVE for this transcript: ${transcript}`;
        const result = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [{ role: 'user', content: prompt }],
            temperature: 0,
        });
        const label = (result.choices[0]?.message?.content || 'NEUTRAL').trim().toUpperCase();
        const allowed = ['VERY_NEGATIVE', 'NEGATIVE', 'NEUTRAL', 'POSITIVE', 'VERY_POSITIVE'];
        const sentiment = (allowed.includes(label) ? label : 'NEUTRAL');
        await prisma.call.update({ where: { id }, data: { sentiment } });
        res.json({ sentiment });
    }
    catch (e) {
        res.status(500).json({ error: 'AI sentiment failed', details: e.message });
    }
});
aiRouter.post('/calls/:id/transcribe', async (req, res) => {
    const { id } = req.params;
    const call = await prisma.call.findUnique({ where: { id } });
    if (!call)
        return res.status(404).json({ error: 'Call not found' });
    if (!call.recordingUrl)
        return res.status(400).json({ error: 'No recording URL available' });
    try {
        const url = call.recordingUrl.endsWith('.mp3') || call.recordingUrl.endsWith('.wav')
            ? call.recordingUrl
            : `${call.recordingUrl}.mp3`;
        const resp = await fetch(url, {
            headers: {
                Authorization: 'Basic ' + Buffer.from(`${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`).toString('base64'),
            },
        });
        if (!resp.ok)
            return res.status(502).json({ error: 'Failed to download recording' });
        const arrayBuf = await resp.arrayBuffer();
        const buf = Buffer.from(arrayBuf);
        const tmpPath = path.join(os.tmpdir(), `recording-${id}.mp3`);
        fs.writeFileSync(tmpPath, buf);
        const fileStream = fs.createReadStream(tmpPath);
        const tr = await openai.audio.transcriptions.create({
            file: fileStream,
            model: 'gpt-4o-transcribe',
        });
        const transcript = tr.text || tr.transcript || '';
        await prisma.call.update({ where: { id }, data: { transcript } });
        try {
            fs.unlinkSync(tmpPath);
        }
        catch { }
        res.json({ transcript });
    }
    catch (e) {
        res.status(500).json({ error: 'Transcription failed', details: e.message });
    }
});
