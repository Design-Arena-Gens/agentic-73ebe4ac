import { store } from '@/lib/store';

export async function POST(req: Request) {
  const form = await req.formData();
  const callSid = form.get('CallSid')?.toString();
  const callStatus = (form.get('CallStatus')?.toString() || '').toLowerCase();
  const to = form.get('To')?.toString();

  // naive: find by provider SID
  const entry = store.listCalls().find(c => c.providerCallSid === callSid);
  if (entry) {
    const now = new Date().toISOString();
    const status = callStatus.includes('completed') ? 'completed'
      : callStatus.includes('failed') ? 'failed'
      : callStatus.includes('busy') ? 'failed'
      : callStatus.includes('no-answer') ? 'no-answer'
      : 'in-progress';

    store.upsertCall({ ...entry, status, endedAt: status === 'completed' || status === 'failed' ? now : entry.endedAt, result: status });
  }

  return new Response('OK');
}
