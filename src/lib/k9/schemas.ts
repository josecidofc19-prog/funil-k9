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

export const checkoutPixSchema = z.object({
  planId: z.string().min(1),
  cupom: z.string().trim().optional(),
  lead: leadSchema,
  params: z
    .object({
      cohort: z.string().optional(),
      lang: z.string().optional(),
      printable_pdf: z.string().optional(),
      uuid: z.string().optional(),
    })
    .default({}),
});

export const webhookSchema = z.object({
  paymentId: z.string().min(1),
  status: z.enum(['approved', 'expired', 'cancelled']),
});
