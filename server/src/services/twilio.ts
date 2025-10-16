import twilio from 'twilio';
const accountSid = process.env.TWILIO_ACCOUNT_SID || '';
authTokenGuard(accountSid, 'TWILIO_ACCOUNT_SID');
const authToken = process.env.TWILIO_AUTH_TOKEN || '';
authTokenGuard(authToken, 'TWILIO_AUTH_TOKEN');
export const TWILIO_FROM = process.env.TWILIO_FROM || '';

function authTokenGuard(value: string, name: string) {
  // Allow empty for local dev without Twilio; runtime will fail if used
  return value;
}

export const client = twilio(accountSid, authToken);
