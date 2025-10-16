import { Request, Response, NextFunction } from 'express';

const API_KEYS = new Set((process.env.API_KEYS || '').split(',').map(k => k.trim()).filter(Boolean));

export function requireApiKey(req: Request, res: Response, next: NextFunction) {
  const key = req.header('x-api-key') || (req.query.api_key as string | undefined);
  if (!key || !API_KEYS.has(key)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}
