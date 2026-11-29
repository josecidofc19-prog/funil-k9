import { NextResponse } from 'next/server';
import { pixGateway, logPix } from '@/lib/k9/pix-server';

export async function GET(_req: Request, { params }: { params: Promise<{ paymentId: string }> }) {
  const { paymentId } = await params;
  const charge = await pixGateway.get(paymentId);
  if (!charge) return NextResponse.json({ error: 'Cobrança não encontrada.' }, { status: 404 });
  logPix('polled', { paymentId, status: charge.status });
  return NextResponse.json({
    paymentId: charge.paymentId,
    status: charge.status,
    amountCents: charge.amountCents,
    expiresAt: new Date(charge.expiresAt).toISOString(),
  });
}
