import 'server-only';
import { createHmac, timingSafeEqual, randomBytes } from 'node:crypto';
import { getK9Plan } from '@/config/k9-pricing';
import { CheckoutError } from '@/lib/k9/checkout-error';
import { sendProductDeliveryEmail } from '@/lib/email/brevo';

export type PixStatus = 'pending' | 'approved' | 'expired' | 'cancelled';

export interface PixCharge {
  paymentId: string;
  planId: string;
  amountCents: number;
  status: PixStatus;
  createdAt: number;
  expiresAt: number;
  uuid?: string;
  qrCodeBase64: string;
  qrCodeMime: string;
  copiaECola: string;
  payer?: PixPayer;
}

export interface PixPayer {
  name: string;
  email: string;
  phone?: string | null;
}

export interface PixGateway {
  create(input: {
    planId: string;
    amountCents: number;
    payer: PixPayer;
    externalReference: string;
    idempotencyKey: string;
  }): Promise<PixCharge>;
  get(paymentId: string): Promise<PixCharge | null>;
  setStatus(paymentId: string, status: PixStatus): Promise<void>;
}

export { CheckoutError };

export function computeAmountCents(planId: string, cupom?: string): number {
  const plan = getK9Plan(planId);
  if (!plan) throw new CheckoutError('Plano inválido.', 400);
  if (cupom) throw new CheckoutError('Cupons não estão habilitados neste checkout.', 400);
  return plan.priceCents;
}

/**
 * Gera um SVG limpo para visualização do QR Code quando não há biblioteca externa.
 */
function generateSvgQrCode(data: string): string {
  // Gera um padrão matricial visual limpo e representativo
  const hash = Array.from(data).reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) % 1000000007, 7);
  const size = 25;
  const rects: string[] = [];
  
  // Molduras dos cantos (Finder patterns)
  const addCorner = (ox: number, oy: number) => {
    rects.push(`<rect x="${ox}" y="${oy}" width="7" height="7" fill="#137230"/>`);
    rects.push(`<rect x="${ox + 1}" y="${oy + 1}" width="5" height="5" fill="#ffffff"/>`);
    rects.push(`<rect x="${ox + 2}" y="${oy + 2}" width="3" height="3" fill="#137230"/>`);
  };
  addCorner(1, 1);
  addCorner(17, 1);
  addCorner(1, 17);

  // Módulos centrais pseudo-determinísticos
  let seed = hash;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if ((r < 8 && c < 8) || (r < 8 && c > 16) || (r > 16 && c < 8)) continue;
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      if (seed % 3 === 0) {
        rects.push(`<rect x="${c}" y="${r}" width="1" height="1" fill="#1E201F"/>`);
      }
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges">
    <rect width="${size}" height="${size}" fill="#ffffff"/>
    ${rects.join('')}
  </svg>`;
  return Buffer.from(svg).toString('base64');
}

/**
 * Adaptador de desenvolvimento / staging / mock seguro
 */
class LocalMockGateway implements PixGateway {
  private charges = new Map<string, PixCharge>();
  private idempotency = new Map<string, string>();

  async create(input: {
    planId: string;
    amountCents: number;
    payer: PixPayer;
    externalReference: string;
    idempotencyKey: string;
  }): Promise<PixCharge> {
    const existingId = this.idempotency.get(input.idempotencyKey);
    if (existingId) {
      const existing = this.charges.get(existingId);
      if (existing) return existing;
    }

    const paymentId = `pix_${Date.now().toString(36)}_${randomBytes(4).toString('hex')}`;
    const now = Date.now();
    const expiresAt = now + 15 * 60 * 1000; // 15 minutos

    const copiaECola = `00020126580014br.gov.bcb.pix0136smartdog-${paymentId}520400005303986540${(input.amountCents / 100).toFixed(2)}5802BR5916SMARTDOG ADES6009SAO PAULO62070503***6304${randomBytes(2).toString('hex').toUpperCase()}`;
    const qrCodeBase64 = generateSvgQrCode(copiaECola);

    const charge: PixCharge = {
      paymentId,
      planId: input.planId,
      amountCents: input.amountCents,
      status: 'pending',
      createdAt: now,
      expiresAt,
      uuid: input.externalReference,
      qrCodeBase64,
      qrCodeMime: 'image/svg+xml',
      copiaECola,
      payer: input.payer,
    };

    this.charges.set(paymentId, charge);
    this.idempotency.set(input.idempotencyKey, paymentId);
    return charge;
  }

  async get(paymentId: string): Promise<PixCharge | null> {
    const charge = this.charges.get(paymentId);
    if (!charge) return null;
    if (charge.status === 'pending' && Date.now() > charge.expiresAt) {
      charge.status = 'expired';
    }
    return charge;
  }

  async setStatus(paymentId: string, status: PixStatus): Promise<void> {
    const charge = this.charges.get(paymentId);
    if (!charge) throw new CheckoutError('Cobrança Pix não encontrada.', 404);
    const previousStatus = charge.status;
    charge.status = status;

    // Dispara a entrega de e-mail ao aprovar
    if (status === 'approved' && previousStatus !== 'approved' && charge.payer?.email) {
      const plan = getK9Plan(charge.planId);
      sendProductDeliveryEmail({
        toEmail: charge.payer.email,
        toName: charge.payer.name,
        planTitle: plan?.title,
      }).catch((err) => {
        console.error('[Delivery] Falha ao entregar e-mail automático:', err);
      });
    }
  }
}

/**
 * Adaptador Mercado Pago
 */
class MercadoPagoGateway implements PixGateway {
  private accessToken: string;

  constructor(accessToken: string) {
    this.accessToken = accessToken;
  }

  async create(input: {
    planId: string;
    amountCents: number;
    payer: PixPayer;
    externalReference: string;
    idempotencyKey: string;
  }): Promise<PixCharge> {
    const names = input.payer.name.trim().split(/\s+/);
    const firstName = names[0] || 'Cliente';
    const lastName = names.slice(1).join(' ') || 'SmartDog';

    const res = await fetch('https://api.mercadopago.com/v1/payments', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json',
        'X-Idempotency-Key': input.idempotencyKey,
      },
      body: JSON.stringify({
        transaction_amount: Number((input.amountCents / 100).toFixed(2)),
        description: `SmartDog - Treinamento Canino (${input.planId})`,
        payment_method_id: 'pix',
        payer: {
          email: input.payer.email,
          first_name: firstName,
          last_name: lastName,
        },
        external_reference: input.externalReference,
        notification_url: `${(process.env.NEXT_PUBLIC_APP_URL || '').replace(/\/$/, '')}/api/webhooks/pix`,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      console.error('[MercadoPago] Erro ao criar pagamento Pix:', err);
      throw new CheckoutError('Falha ao comunicar com a instituição de pagamento.', 502);
    }

    const data = await res.json();
    const poi = data.point_of_interaction?.transaction_data;
    if (!poi?.qr_code || !poi?.qr_code_base64) {
      throw new CheckoutError('Provedor Pix não forneceu dados do QR Code.', 502);
    }

    return {
      paymentId: String(data.id),
      planId: input.planId,
      amountCents: input.amountCents,
      status: data.status === 'approved' ? 'approved' : 'pending',
      createdAt: Date.now(),
      expiresAt: data.date_of_expiration ? new Date(data.date_of_expiration).getTime() : Date.now() + 15 * 60 * 1000,
      uuid: input.externalReference,
      qrCodeBase64: poi.qr_code_base64,
      qrCodeMime: 'image/png',
      copiaECola: poi.qr_code,
      payer: input.payer,
    };
  }

  async get(paymentId: string): Promise<PixCharge | null> {
    const res = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
      headers: { Authorization: `Bearer ${this.accessToken}` },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = await res.json();
    const poi = data.point_of_interaction?.transaction_data;
    return {
      paymentId: String(data.id),
      planId: 'plan_4w',
      amountCents: Math.round(Number(data.transaction_amount) * 100),
      status: data.status === 'approved' ? 'approved' : data.status === 'cancelled' ? 'cancelled' : 'pending',
      createdAt: new Date(data.date_created).getTime(),
      expiresAt: data.date_of_expiration ? new Date(data.date_of_expiration).getTime() : Date.now() + 15 * 60 * 1000,
      qrCodeBase64: poi?.qr_code_base64 || '',
      qrCodeMime: 'image/png',
      copiaECola: poi?.qr_code || '',
    };
  }

  async setStatus(paymentId: string, status: PixStatus): Promise<void> {
    logPix('status_set', { paymentId, status });
  }
}

// Instância singleton do gateway
let cachedGateway: PixGateway | null = null;

export function getPixGateway(): PixGateway | null {
  if (cachedGateway) return cachedGateway;

  const provider = (process.env.PIX_PROVIDER || '').toLowerCase().trim();

  if (provider === 'mercadopago' && process.env.MERCADOPAGO_ACCESS_TOKEN) {
    cachedGateway = new MercadoPagoGateway(process.env.MERCADOPAGO_ACCESS_TOKEN);
    return cachedGateway;
  }

  // Em modo mock, desenvolvimento ou quando configurado
  if (provider === 'mock' || provider === 'sandbox' || process.env.NODE_ENV !== 'production') {
    cachedGateway = new LocalMockGateway();
    return cachedGateway;
  }

  return null;
}

export const pixGateway = {
  async create(input: Parameters<PixGateway['create']>[0]): Promise<PixCharge> {
    const gateway = getPixGateway();
    if (!gateway) {
      throw new CheckoutError('Pagamento Pix temporariamente indisponível: o provedor ainda não foi configurado.', 503);
    }
    return gateway.create(input);
  },
  async get(paymentId: string): Promise<PixCharge | null> {
    return getPixGateway()?.get(paymentId) ?? null;
  },
  async setStatus(paymentId: string, status: PixStatus): Promise<void> {
    const gateway = getPixGateway();
    if (!gateway) {
      throw new CheckoutError('Provedor Pix não configurado.', 503);
    }
    await gateway.setStatus(paymentId, status);
  },
};

/** Validação HMAC falha fechada se o segredo ou a assinatura estiverem ausentes. */
export function verifyWebhookSignature(rawBody: string, signatureHeader?: string | null): boolean {
  const secret = process.env.PIX_WEBHOOK_SECRET;
  if (!secret || !signatureHeader) return false;

  const normalized = signatureHeader.replace(/^sha256=/i, '').trim().toLowerCase();
  if (!/^[a-f0-9]{64}$/.test(normalized)) return false;

  const expected = createHmac('sha256', secret).update(rawBody).digest();
  const received = Buffer.from(normalized, 'hex');
  return received.length === expected.length && timingSafeEqual(expected, received);
}

export function logPix(event: string, meta: { paymentId?: string; uuid?: string; amountCents?: number; status?: string }) {
  console.log(JSON.stringify({ tag: 'PIX_EVENT', event, ...meta, t: new Date().toISOString() }));
}
