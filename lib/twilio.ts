import twilio from 'twilio';

export type TwilioClient = ReturnType<typeof twilio>;

export function getTwilio() {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const fromNumber = process.env.TWILIO_PHONE_NUMBER;
  if (!accountSid || !authToken || !fromNumber) return null;
  const client = twilio(accountSid, authToken);
  return { client, fromNumber };
}

export function isSimulation() {
  const sim = process.env.TWILIO_SIMULATE === '1' || process.env.TWILIO_SIMULATE === 'true';
  const hasCreds = Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER);
  return sim || !hasCreds;
}
