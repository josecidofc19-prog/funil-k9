import { createHmac, timingSafeEqual } from 'node:crypto';
import { K9_FUNNEL } from '@/config/k9-funnel';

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
}

export class CheckoutError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

/** Preço dos planos do paywall (em USD no clone) convertidos para BRL */
export const PLANS_PRICING: Record<string, { originalUSD: number; promoUSD: number }> = {
  // IDs do paywall estático clonado (SubscriptionPage / types.ts)
  plan_1w: { originalUSD: 17.77, promoUSD: 6.93 },
  plan_4w: { originalUSD: 38.95, promoUSD: 15.19 },
  plan_12w: { originalUSD: 94.85, promoUSD: 36.99 },
  // IDs alternativos com hífen
  'plan-1w': { originalUSD: 17.77, promoUSD: 6.93 },
  'plan-4w': { originalUSD: 38.95, promoUSD: 15.19 },
  'plan-12w': { originalUSD: 94.85, promoUSD: 36.99 },
};

export const COUPON_CONFIG = {
  code: 'special61_nov26',
  expiresAt: '2026-12-31T23:59:59Z',
};

/** Preço SEMPRE calculado no servidor a partir do planId + cupom. */
export function computeAmountCents(planId: string, cupom?: string): number {
  const pricing = PLANS_PRICING[planId];
  if (!pricing) throw new CheckoutError('Plano inválido.', 400);

  let usd = pricing.originalUSD;
  // Se houver cupom válido (ou se for o fluxo promocional padrão com cupom 'special61_nov26')
  if (cupom) {
    if (cupom !== COUPON_CONFIG.code) throw new CheckoutError('Cupom inválido.', 400);
    if (Date.now() > new Date(COUPON_CONFIG.expiresAt).getTime()) throw new CheckoutError('Cupom expirado.', 400);
    usd = pricing.promoUSD;
  } else {
    // Por padrão nos botões de paywall do clone, o preço promocional já é o padrão
    usd = pricing.promoUSD;
  }

  return Math.round(usd * K9_FUNNEL.usdToBrlRate * 100);
}

/* ---------- Gateway (adaptador) ---------- */

interface Gateway {
  create(input: { planId: string; amountCents: number; uuid?: string }): Promise<PixCharge>;
  get(paymentId: string): Promise<PixCharge | null>;
  setStatus(paymentId: string, status: PixStatus): Promise<void>;
}

const g = globalThis as unknown as { __pixStore?: Map<string, PixCharge> };
const store = (g.__pixStore ??= new Map<string, PixCharge>());

function fakeQrSvgBase64(seed: string): string {
  const n = 25;
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  let cells = '';
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      h = (h * 1664525 + 1013904223) >>> 0;
      const finder = (x < 7 && y < 7) || (x > n - 8 && y < 7) || (x < 7 && y > n - 8);
      if (finder ? (x % 6 === 0 || y % 6 === 0 || (x % 6 > 1 && x % 6 < 5 && y % 6 > 1 && y % 6 < 5)) : h % 3 === 0) {
        cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
      }
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ${n + 4} ${n + 4}"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><g fill="#1E201F">${cells}</g></svg>`;
  return Buffer.from(svg).toString('base64');
}

const mockGateway: Gateway = {
  async create({ planId, amountCents, uuid }) {
    const paymentId = `mock_${crypto.randomUUID()}`;
    const now = Date.now();
    const charge: PixCharge = {
      paymentId,
      planId,
      amountCents,
      status: 'pending',
      createdAt: now,
      expiresAt: now + 10 * 60 * 1000,
      uuid,
      qrCodeBase64: fakeQrSvgBase64(paymentId),
      qrCodeMime: 'image/svg+xml',
      copiaECola: `00020126MOCKTESTE5204000053039865406${(amountCents / 100).toFixed(2)}5802BR5910WOOFZTESTE6009SAOPAULO62070503***6304${paymentId.slice(-4).toUpperCase()}`,
    };
    store.set(paymentId, charge);
    return charge;
  },
  async get(paymentId) {
    const c = store.get(paymentId);
    if (!c) return null;
    if (c.status === 'pending') {
      const after = Number(process.env.PIX_MOCK_APPROVE_AFTER_SECONDS ?? 20) * 1000;
      if (Date.now() >= c.expiresAt) c.status = 'expired';
      else if (after > 0 && Date.now() - c.createdAt >= after) c.status = 'approved';
    }
    return c;
  },
  async setStatus(paymentId, status) {
    const c = store.get(paymentId);
    if (c) c.status = status;
  },
};

export const pixGateway = mockGateway;

/* ---------- Webhook Signature ---------- */

export function verifyWebhookSignature(rawBody: string, signatureHeader?: string | null): boolean {
  const secret = process.env.PIX_WEBHOOK_SECRET;
  if (!secret) return true;
  if (!signatureHeader) return false;
  const expected = createHmac('sha256', secret).update(rawBody).digest('hex');
  const normalized = signatureHeader.replace(/^sha256=/, '');
  try {
    return timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(normalized, 'hex'));
  } catch {
    return false;
  }
}

/* ---------- Log sanitizado ---------- */

export function logPix(event: string, meta: { paymentId?: string; uuid?: string; amountCents?: number; status?: string }) {
  console.log(JSON.stringify({ tag: 'PIX_EVENT', event, ...meta, t: new Date().toISOString() }));
}
