import { store } from '@/lib/store';

export async function GET() {
  const leads = store.listLeads();
  const logs = store.listCalls();
  const calledSet = new Set(logs.map(l => l.leadId));
  const remaining = leads.filter(l => !calledSet.has(l.id)).slice(0, 10);

  const script = 'Hi, this is Noida Hub. We have premium units near Sector 62 available with flexible payment plans. Are you interested in a short overview?';

  const vercelUrl = process.env.VERCEL_URL; // e.g. project.vercel.app
  const base = process.env.PUBLIC_BASE_URL || (vercelUrl ? `https://${vercelUrl}` : 'http://localhost:3000');

  await Promise.all(remaining.map(l => fetch(`${base}/api/calls/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ leadId: l.id, script })
  }).catch(() => {})));

  return Response.json({ ok: true, queued: remaining.length });
}
