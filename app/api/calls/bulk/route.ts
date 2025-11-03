import { NextRequest } from 'next/server';
import { store } from '@/lib/store';

export async function POST(req: NextRequest) {
  const { script, fromNumber } = await req.json();
  const campaign = store.createCampaign(script || 'Hello from Noida Hub!', fromNumber);
  const leads = store.listLeads();

  // Trigger calls sequentially in the background (fire-and-forget)
  const base = `${req.nextUrl.protocol}//${req.headers.get('host')}`;
  // we purposely do not await all
  leads.forEach(async (lead) => {
    try {
      await fetch(`${base}/api/calls/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId: lead.id, script: campaign.script, fromNumber: campaign.fromNumber })
      });
    } catch {}
  });

  return Response.json({ ok: true, campaignId: campaign.id, logs: store.listCalls() });
}
