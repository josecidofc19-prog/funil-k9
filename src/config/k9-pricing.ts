/** Fonte única dos preços do SmartDog. Valores em centavos de BRL. */
export const K9_PLANS = {
  plan_1w: {
    id: 'plan_1w',
    title: 'Plano inicial de 1 semana',
    periodText: '1 semana',
    priceCents: 2990,
    accessLabel: 'Acesso por 1 semana',
  },
  plan_4w: {
    id: 'plan_4w',
    title: 'Plano de 4 semanas',
    periodText: '4 semanas',
    priceCents: 6790,
    accessLabel: 'Acesso por 4 semanas',
    isPopular: true,
  },
  plan_12w: {
    id: 'plan_12w',
    title: 'Plano de 12 semanas',
    periodText: '12 semanas',
    priceCents: 14700,
    accessLabel: 'Acesso por 12 semanas',
  },
} as const;

export type K9PlanId = keyof typeof K9_PLANS;

const PLAN_ALIASES: Record<string, K9PlanId> = {
  'plan-1w': 'plan_1w',
  'plan-4w': 'plan_4w',
  'plan-12w': 'plan_12w',
};

export function normalizeK9PlanId(planId: string): K9PlanId | null {
  if (Object.hasOwn(K9_PLANS, planId)) return planId as K9PlanId;
  return PLAN_ALIASES[planId] ?? null;
}

export function getK9Plan(planId: string) {
  const normalizedId = normalizeK9PlanId(planId);
  return normalizedId ? K9_PLANS[normalizedId] : null;
}
