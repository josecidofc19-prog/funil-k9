import { NextResponse } from 'next/server';
import { webhookSchema } from '@/lib/k9/schemas';
import { pixGateway, verifyWebhookSignature, logPix } from '@/lib/k9/pix-server';

export async function POST(req: Request) {
  const rawBody = await req.text();
  const sig = req.headers.get('x-signature') ?? req.headers.get('x-hub-signature-256');
  if (!verifyWebhookSignature(rawBody, sig)) {
    return NextResponse.json({ error: 'Assinatura inválida.' }, { status: 401 });
  }

  let json: unknown;
  try {
    json = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'JSON malformado.' }, { status: 400 });
  }

  const parsed = webhookSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Payload inválido.' }, { status: 400 });
  }

  const { paymentId, status } = parsed.data;
  await pixGateway.setStatus(paymentId, status);
  logPix('webhook_update', { paymentId, status });
  return NextResponse.json({ ok: true });
}
