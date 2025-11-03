import { NextRequest } from 'next/server';

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const digits = form.get('Digits')?.toString();
  const speech = form.get('SpeechResult')?.toString().toLowerCase();
  const yes = digits === '1' || /\b(yes|yeah|interested|sure|ok)\b/.test(speech || '');
  const no = digits === '2' || /\b(no|not interested|stop|remove)\b/.test(speech || '');

  const response = yes
    ? `<Response><Say voice="Polly.Aditi">Great! Our Noida Hub advisor will reach out shortly. Thank you!</Say><Hangup/></Response>`
    : no
    ? `<Response><Say voice="Polly.Aditi">No problem. We will not call again. Thank you!</Say><Hangup/></Response>`
    : `<Response><Say voice=\"Polly.Aditi\">Sorry, I did not catch that. Goodbye.</Say><Hangup/></Response>`;

  return new Response(response, { headers: { 'Content-Type': 'text/xml' } });
}
