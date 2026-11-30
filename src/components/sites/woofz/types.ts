import { K9_PLANS } from '@/config/k9-pricing';

export interface PlanOption {
  id: string;
  title: string;
  subtitle?: string;
  priceLabel: string;
  accessLabel: string;
  isPopular?: boolean;
  periodText: string;
  amountCents: number;
}

export const PLANS: PlanOption[] = Object.values(K9_PLANS).map((plan) => ({
  id: plan.id,
  title: plan.title,
  priceLabel: (plan.priceCents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
  accessLabel: plan.accessLabel,
  isPopular: 'isPopular' in plan ? plan.isPopular : false,
  periodText: plan.periodText,
  amountCents: plan.priceCents,
}));
