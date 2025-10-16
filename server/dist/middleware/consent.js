export function requireConsent(kind) {
    return function (req, res, next) {
        const contact = req.contact;
        if (!contact)
            return res.status(500).json({ error: 'Contact not loaded' });
        if (kind === 'call' && !contact.consentCall)
            return res.status(403).json({ error: 'No call consent' });
        if (kind === 'sms' && !contact.consentSms)
            return res.status(403).json({ error: 'No SMS consent' });
        if (kind === 'email' && !contact.consentEmail)
            return res.status(403).json({ error: 'No email consent' });
        next();
    };
}
