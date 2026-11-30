import type { CheckoutAttribution, LeadData } from '@/lib/k9/schemas';

export async function registerCheckoutLead(
  lead: LeadData,
  params: CheckoutAttribution,
): Promise<string> {
  const response = await fetch('/api/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lead, params }),
  });
  const payload = (await response.json().catch(() => ({}))) as {
    leadId?: string;
    error?: string;
  };

  if (!response.ok || !payload.leadId) {
    throw new Error(payload.error || 'Não foi possível salvar seus dados. Tente novamente.');
  }

  return payload.leadId;
}
