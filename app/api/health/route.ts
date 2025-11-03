import { isSimulation } from '@/lib/twilio';

export async function GET() {
  return Response.json({ ok: true, simulate: isSimulation() });
}
