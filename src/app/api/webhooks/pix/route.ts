import { NextResponse } from 'next/server';
import { webhookSchema } from '@/lib/k9/schemas';
import { getPixGateway, verifyWebhookSignature, logPix } from '@/lib/k9/pix-server';
import { updatePaymentStatusByProviderId } from '@/lib/supabase/rest';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const gateway = getPixGateway();
  if (!gateway) {
    return NextResponse.json({ error: 'Webhook desativado até a integração do provedor Pix.' }, { status: 503 });
  }

  const rawBody = await req.text();
  const sig = req.headers.get('x-signature') ?? req.headers.get('x-hub-signature-256');
  if (!verifyWebhookSignature(rawBody, sig)) {
    return NextResponse.json({ error: 'Assinatura inválida ou segredo não configurado.' }, { status: 401 });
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

  try {
    const { paymentId, status } = parsed.data;
    await gateway.setStatus(paymentId, status);
    await updatePaymentStatusByProviderId(paymentId, status);
    logPix('webhook_update', { paymentId, status });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('pix:webhook:error', error instanceof Error ? error.message : 'unknown');
    return NextResponse.json({ error: 'Não foi possível processar a notificação.' }, { status: 500 });
  }
}
