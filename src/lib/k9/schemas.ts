import { z } from 'zod';
import { K9_UI } from '@/config/k9-funnel';

const digits = (v: string) => v.replace(/\D/g, '');

export const leadSchema = z
  .object({
    name: z.string().trim().min(2, K9_UI.errName),
    email: z.string().trim().optional().default(''),
    phone: z.string().trim().optional().default(''),
  })
  .superRefine((val, ctx) => {
    const hasEmail = val.email.length > 0;
    const hasPhone = val.phone.length > 0;
    if (!hasEmail && !hasPhone) {
      ctx.addIssue({ code: 'custom', path: ['email'], message: K9_UI.errContact });
      return;
    }
    if (hasEmail && !z.email().safeParse(val.email).success) {
      ctx.addIssue({ code: 'custom', path: ['email'], message: K9_UI.errEmail });
    }
    if (hasPhone) {
      const d = digits(val.phone);
      if (d.length < 10 || d.length > 13) {
        ctx.addIssue({ code: 'custom', path: ['phone'], message: K9_UI.errPhone });
      }
    }
  });

export type LeadData = z.infer<typeof leadSchema>;

// Para compra e entrega do produto, o e-mail é obrigatório.
export const checkoutLeadSchema = z.object({
  name: z.string().trim().min(2, K9_UI.errName).max(120),
  email: z.string().trim().max(254).refine((value) => z.email().safeParse(value).success, K9_UI.errEmail),
  phone: z.string().trim().optional().default('').refine((value) => {
    if (!value) return true;
    const length = digits(value).length;
    return length >= 10 && length <= 13;
  }, K9_UI.errPhone),
});

export type CheckoutLeadData = z.infer<typeof checkoutLeadSchema>;

export const checkoutAttributionSchema = z.object({
  uuid: z.string().max(128).optional(),
  cohort: z.string().max(100).optional(),
  lang: z.string().max(20).optional(),
  printable_pdf: z.string().max(20).optional(),
  utm_source: z.string().max(200).optional(),
  utm_medium: z.string().max(200).optional(),
  utm_campaign: z.string().max(200).optional(),
  utm_term: z.string().max(200).optional(),
  utm_content: z.string().max(200).optional(),
  gclid: z.string().max(500).optional(),
  fbclid: z.string().max(500).optional(),
});

export type CheckoutAttribution = z.infer<typeof checkoutAttributionSchema>;

export const createLeadSchema = z.object({
  // O quiz pode capturar e-mail ou WhatsApp; o checkout exige e-mail antes da cobrança.
  lead: leadSchema,
  params: checkoutAttributionSchema.default({}),
});

export const checkoutPixSchema = z.object({
  planId: z.string().min(1),
  leadId: z.string().uuid(),
  idempotencyKey: z.string().min(8).max(128),
  params: checkoutAttributionSchema.default({}),
});

export const webhookSchema = z.object({
  paymentId: z.string().min(1),
  status: z.enum(['approved', 'expired', 'cancelled']),
});
