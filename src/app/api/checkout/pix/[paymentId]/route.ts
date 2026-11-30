import { NextResponse } from 'next/server';
import { getPixGateway, logPix } from '@/lib/k9/pix-server';
import { updatePaymentStatusByProviderId } from '@/lib/supabase/rest';

export const runtime = 'nodejs';

export async function GET(_req: Request, { params }: { params: Promise<{ paymentId: string }> }) {
  const gateway = getPixGateway();
  if (!gateway) {
    return NextResponse.json({ error: 'Provedor Pix ainda não configurado.' }, { status: 503 });
  }

  const { paymentId } = await params;
  const charge = await gateway.get(paymentId);
  if (!charge) return NextResponse.json({ error: 'Cobrança não encontrada.' }, { status: 404 });
  logPix('polled', { paymentId, status: charge.status });
  return NextResponse.json({
    paymentId: charge.paymentId,
    status: charge.status,
    amountCents: charge.amountCents,
    expiresAt: new Date(charge.expiresAt).toISOString(),
  });
}

/**
 * Endpoint para testes locais / sandbox: permite aprovar a cobrança e verificar o fluxo completo de entrega
 */
export async function POST(_req: Request, { params }: { params: Promise<{ paymentId: string }> }) {
  if (
    process.env.NODE_ENV === 'production' &&
    process.env.PIX_PROVIDER !== 'mock' &&
    process.env.PIX_PROVIDER !== 'sandbox'
  ) {
    return NextResponse.json(
      { error: 'Aprovação manual desativada em produção.' },
      { status: 403 },
    );
  }

  const gateway = getPixGateway();
  if (!gateway) {
    return NextResponse.json({ error: 'Provedor Pix ainda não configurado.' }, { status: 503 });
  }

  const { paymentId } = await params;
  await gateway.setStatus(paymentId, 'approved');
  await updatePaymentStatusByProviderId(paymentId, 'approved').catch(() => {});
  logPix('mock_test_approval', { paymentId, status: 'approved' });

  return NextResponse.json({ ok: true, status: 'approved' });
}
