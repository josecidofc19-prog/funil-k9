import { NextResponse } from 'next/server';
import { CheckoutError, computeAmountCents, getPixGateway, logPix } from '@/lib/k9/pix-server';
import { normalizeK9PlanId } from '@/config/k9-pricing';
import { checkoutPixSchema } from '@/lib/k9/schemas';
import { getCheckoutLead, savePaymentRecord } from '@/lib/supabase/rest';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const parsed = checkoutPixSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Dados inválidos.', issues: parsed.error.issues.map((issue) => issue.message) },
      { status: 400 },
    );
  }

  const gateway = getPixGateway();
  if (!gateway) {
    return NextResponse.json(
      { error: 'O checkout ainda não está recebendo pagamentos. Nenhuma cobrança foi criada.' },
      { status: 503 },
    );
  }

  try {
    const planId = normalizeK9PlanId(parsed.data.planId);
    if (!planId) return NextResponse.json({ error: 'Plano inválido.' }, { status: 400 });
    const amountCents = computeAmountCents(planId);
    const lead = await getCheckoutLead(parsed.data.leadId);
    if (!lead) return NextResponse.json({ error: 'Cadastro não encontrado. Informe seus dados novamente.' }, { status: 404 });
    if (!lead.email) {
      return NextResponse.json({ error: 'Informe um e-mail válido para identificar o pagador antes de gerar o Pix.' }, { status: 422 });
    }

    const charge = await gateway.create({
      planId,
      amountCents,
      payer: { name: lead.name, email: lead.email, phone: lead.phone },
      externalReference: parsed.data.leadId,
      idempotencyKey: parsed.data.idempotencyKey,
    });

    if (
      charge.amountCents !== amountCents ||
      !charge.paymentId ||
      !charge.copiaECola ||
      !charge.qrCodeBase64 ||
      !Number.isFinite(charge.expiresAt) ||
      charge.expiresAt <= Date.now()
    ) {
      throw new CheckoutError('O provedor retornou dados de cobrança inconsistentes. Nenhum Pix foi exibido.', 502);
    }

    await savePaymentRecord({
      leadId: parsed.data.leadId,
      planId,
      amountCents: charge.amountCents,
      provider: process.env.PIX_PROVIDER || 'not-configured',
      providerPaymentId: charge.paymentId,
      status: charge.status,
      idempotencyKey: parsed.data.idempotencyKey,
      pixCopyPaste: charge.copiaECola,
      pixQrCodeBase64: charge.qrCodeBase64,
      expiresAt: new Date(charge.expiresAt).toISOString(),
    });

    logPix('created', { paymentId: charge.paymentId, uuid: parsed.data.params.uuid, amountCents });
    return NextResponse.json({
      paymentId: charge.paymentId,
      amountCents: charge.amountCents,
      qrCodeBase64: charge.qrCodeBase64,
      qrCodeMime: charge.qrCodeMime,
      copiaECola: charge.copiaECola,
      expiresAt: new Date(charge.expiresAt).toISOString(),
    });
  } catch (error) {
    if (error instanceof CheckoutError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error('pix:create:error', error instanceof Error ? error.message : 'unknown');
    return NextResponse.json({ error: 'Não foi possível criar a cobrança Pix.' }, { status: 500 });
  }
}
