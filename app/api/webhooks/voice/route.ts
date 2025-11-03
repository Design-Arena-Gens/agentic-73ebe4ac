import { NextRequest } from 'next/server';

export async function POST(req: NextRequest) {
  const search = req.nextUrl.searchParams;
  const script = search.get('script') || 'Hello from Noida Hub. Thank you for your time.';
  const say = script.replace(/[<>]/g, '');

  const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Aditi" language="en-IN">${say}</Say>
  <Pause length="1"/>
  <Gather input="speech dtmf" timeout="3" numDigits="1" action="/api/webhooks/voice/handle">
    <Say voice="Polly.Aditi">If you are interested, press 1 or say yes. To be removed, press 2 or say no.</Say>
  </Gather>
  <Say>We did not receive any input. Goodbye.</Say>
  <Hangup/>
</Response>`;

  return new Response(twiml, { headers: { 'Content-Type': 'text/xml' } });
}

export async function GET(req: NextRequest) { return POST(req); }
