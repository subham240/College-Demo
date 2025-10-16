const API_KEYS = new Set((process.env.API_KEYS || '').split(',').map(k => k.trim()).filter(Boolean));
export function requireApiKey(req, res, next) {
    const key = req.header('x-api-key') || req.query.api_key;
    if (!key || !API_KEYS.has(key)) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    next();
}
