import { NextResponse } from 'next/server';
import { checkoutPixSchema } from '@/lib/k9/schemas';
import { CheckoutError, computeAmountCents, pixGateway, logPix } from '@/lib/k9/pix-server';

export async function POST(req: Request) {
  try {
    const parsed = checkoutPixSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: 'Dados inválidos.', issues: parsed.error.issues.map((i) => i.message) }, { status: 400 });
    }
    const { planId, cupom, params } = parsed.data;
    const amountCents = computeAmountCents(planId, cupom);
    const charge = await pixGateway.create({ planId, amountCents, uuid: params.uuid });
    logPix('created', { paymentId: charge.paymentId, uuid: params.uuid, amountCents });
    return NextResponse.json({
      paymentId: charge.paymentId,
      amountCents: charge.amountCents,
      qrCodeBase64: charge.qrCodeBase64,
      qrCodeMime: charge.qrCodeMime,
      copiaECola: charge.copiaECola,
      expiresAt: new Date(charge.expiresAt).toISOString(),
    });
  } catch (e) {
    if (e instanceof CheckoutError) return NextResponse.json({ error: e.message }, { status: e.status });
    console.error('pix:create:error', e);
    return NextResponse.json({ error: 'Erro interno.' }, { status: 500 });
  }
}
