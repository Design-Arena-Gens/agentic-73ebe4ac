import { store, type Lead } from '@/lib/store';

export async function GET() {
  return Response.json(store.listLeads());
}

export async function POST(req: Request) {
  const body = await req.json();
  const leads = (body?.leads || []) as Lead[];
  const sanitized = leads
    .filter(l => typeof l.phone === 'string' && l.phone.trim().length > 0)
    .map(l => ({
      id: l.id || crypto.randomUUID(),
      name: l.name?.toString().trim() || undefined,
      phone: l.phone.toString().trim(),
      notes: l.notes?.toString().trim() || undefined
    }));
  const updated = store.addLeads(sanitized);
  return Response.json(updated);
}
