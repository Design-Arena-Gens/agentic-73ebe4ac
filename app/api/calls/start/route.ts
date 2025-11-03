import { NextRequest } from 'next/server';
import { store, toE164 } from '@/lib/store';
import { getTwilio, isSimulation } from '@/lib/twilio';

export async function POST(req: NextRequest) {
  const { leadId, phone, script, fromNumber } = await req.json();
  const target = phone || store.leads.get(leadId)?.phone;
  if (!target) return new Response('Missing target phone', { status: 400 });

  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  store.upsertCall({ id, leadId: leadId || 'ad-hoc', phone: target, status: 'queued', startedAt: now });

  const simulate = isSimulation();
  if (simulate) {
    // Simulated call lifecycle
    await new Promise(r => setTimeout(r, 500));
    store.upsertCall({ id, leadId: leadId || 'ad-hoc', phone: target, status: 'in-progress', startedAt: now });
    await new Promise(r => setTimeout(r, 1200));
    store.upsertCall({ id, leadId: leadId || 'ad-hoc', phone: target, status: 'completed', startedAt: now, endedAt: new Date().toISOString(), result: 'Demo: lead expressed interest.' });
    return Response.json({ id, simulated: true });
  }

  const tw = getTwilio();
  if (!tw) return new Response('Twilio not configured', { status: 500 });

  const baseUrl = process.env.PUBLIC_BASE_URL || `${req.nextUrl.protocol}//${req.headers.get('host')}`;
  const voiceUrl = `${baseUrl}/api/webhooks/voice?script=${encodeURIComponent(script || '')}`;
  const statusCallback = `${baseUrl}/api/webhooks/status`;

  const e164To = toE164(target);

  const result = await tw.client.calls.create({
    to: e164To,
    from: (fromNumber || tw.fromNumber)!,
    url: voiceUrl,
    statusCallback,
    statusCallbackEvent: ['initiated', 'ringing', 'answered', 'completed']
  });

  store.upsertCall({ id, leadId: leadId || 'ad-hoc', phone: e164To, status: 'in-progress', startedAt: now, providerCallSid: result.sid });

  return Response.json({ id, sid: result.sid });
}
