import 'server-only';
import { randomUUID } from 'node:crypto';
import type { LeadData, CheckoutAttribution } from '@/lib/k9/schemas';

interface SupabaseConfig {
  url: string;
  serviceRoleKey: string;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

function getSupabaseConfig(): SupabaseConfig {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, '');
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error('Supabase não configurado. Defina SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY.');
  }

  return { url, serviceRoleKey };
}

async function supabaseFetch(path: string, init: RequestInit = {}) {
  const { url, serviceRoleKey } = getSupabaseConfig();
  const response = await fetch(`${url}/rest/v1/${path}`, {
    ...init,
    cache: 'no-store',
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      'Content-Type': 'application/json',
      ...init.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`Falha ao persistir dados no Supabase (HTTP ${response.status}).`);
  }

  return response;
}

// Armazenamento em memória para desenvolvimento / fallback quando Supabase não estiver configurado
interface StoredLead {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  attribution: CheckoutAttribution;
}

const memoryLeads = new Map<string, StoredLead>();
const memoryPayments = new Map<string, {
  leadId: string;
  planId: string;
  amountCents: number;
  status: 'pending' | 'approved' | 'expired' | 'cancelled';
  providerPaymentId: string;
  idempotencyKey: string;
  expiresAt: string;
}>();

export async function saveCheckoutLead(input: {
  lead: LeadData;
  attribution: CheckoutAttribution;
}): Promise<string> {
  const emailNormalized = input.lead.email.trim().toLowerCase() || null;
  const phoneNormalized = (input.lead.phone || '').replace(/\D/g, '') || null;

  if (!isSupabaseConfigured()) {
    console.warn('[Supabase] Credenciais não detectadas no ambiente. Utilizando armazenamento local temporário.');
    const existing = Array.from(memoryLeads.values()).find(
      (l) => (emailNormalized && l.email?.toLowerCase() === emailNormalized) ||
             (phoneNormalized && l.phone?.replace(/\D/g, '') === phoneNormalized)
    );
    if (existing) {
      existing.name = input.lead.name.trim();
      if (emailNormalized) existing.email = emailNormalized;
      if (input.lead.phone) existing.phone = input.lead.phone;
      return existing.id;
    }
    const newId = randomUUID();
    memoryLeads.set(newId, {
      id: newId,
      name: input.lead.name.trim(),
      email: emailNormalized,
      phone: input.lead.phone?.trim() || null,
      attribution: input.attribution,
    });
    return newId;
  }

  const row = {
    name: input.lead.name.trim(),
    email: emailNormalized,
    email_normalized: emailNormalized,
    phone: input.lead.phone?.trim() || null,
    phone_normalized: phoneNormalized,
    funnel_uuid: input.attribution.uuid || null,
    attribution: input.attribution,
  };

  if (phoneNormalized) {
    const matchResponse = await supabaseFetch(
      `leads?phone_normalized=eq.${encodeURIComponent(phoneNormalized)}&select=id,email_normalized&limit=1`,
      { method: 'GET' },
    );
    const matches = (await matchResponse.json()) as Array<{ id: string; email_normalized: string | null }>;
    const match = matches[0];
    if (match && (!emailNormalized || !match.email_normalized || match.email_normalized === emailNormalized)) {
      await supabaseFetch(`leads?id=eq.${encodeURIComponent(match.id)}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({
          ...row,
          email: emailNormalized ?? match.email_normalized,
          email_normalized: emailNormalized ?? match.email_normalized,
        }),
      });
      return match.id;
    }
  }

  const response = emailNormalized
    ? await supabaseFetch('leads?on_conflict=email_normalized', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
        body: JSON.stringify(row),
      })
    : await supabaseFetch('leads', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify(row),
      });
  const rows = (await response.json()) as Array<{ id?: string }>;
  const leadId = rows[0]?.id;
  if (!leadId) throw new Error('Supabase não retornou o identificador do lead.');
  return leadId;
}

export async function getCheckoutLead(leadId: string) {
  if (!isSupabaseConfigured()) {
    const memory = memoryLeads.get(leadId);
    if (memory) {
      return { id: memory.id, name: memory.name, email: memory.email, phone: memory.phone };
    }
    // Permite criar lead sob demanda se passado com uuid válido em testes
    return { id: leadId, name: 'Cliente SmartDog', email: 'cliente@smartdog.com', phone: null };
  }

  const response = await supabaseFetch(
    `leads?id=eq.${encodeURIComponent(leadId)}&select=id,name,email,phone&limit=1`,
    { method: 'GET' },
  );
  const rows = (await response.json()) as Array<{
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
  }>;
  return rows[0] ?? null;
}

export async function savePaymentRecord(input: {
  leadId: string;
  planId: 'plan_1w' | 'plan_4w' | 'plan_12w';
  amountCents: number;
  provider: string;
  providerPaymentId: string;
  status: 'pending' | 'approved' | 'expired' | 'cancelled';
  idempotencyKey: string;
  pixCopyPaste: string;
  pixQrCodeBase64: string;
  expiresAt: string;
}) {
  if (!isSupabaseConfigured()) {
    memoryPayments.set(input.providerPaymentId, {
      leadId: input.leadId,
      planId: input.planId,
      amountCents: input.amountCents,
      status: input.status,
      providerPaymentId: input.providerPaymentId,
      idempotencyKey: input.idempotencyKey,
      expiresAt: input.expiresAt,
    });
    return;
  }

  await supabaseFetch('payments?on_conflict=idempotency_key', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({
      lead_id: input.leadId,
      plan_id: input.planId,
      amount_cents: input.amountCents,
      provider: input.provider,
      provider_payment_id: input.providerPaymentId,
      status: input.status,
      idempotency_key: input.idempotencyKey,
      pix_copy_paste: input.pixCopyPaste,
      pix_qr_code_base64: input.pixQrCodeBase64,
      expires_at: input.expiresAt,
    }),
  });
}

export async function updatePaymentStatusByProviderId(
  providerPaymentId: string,
  status: 'pending' | 'approved' | 'expired' | 'cancelled',
) {
  if (!isSupabaseConfigured()) {
    const p = memoryPayments.get(providerPaymentId);
    if (p) p.status = status;
    return;
  }

  const query = `payments?provider_payment_id=eq.${encodeURIComponent(providerPaymentId)}&status=eq.pending`;
  await supabaseFetch(query, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({
      status,
      ...(status === 'approved' ? { approved_at: new Date().toISOString() } : {}),
    }),
  });
}
