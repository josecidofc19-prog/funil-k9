import { K9_FUNNEL, K9_UI, QUERY_PARAM_KEYS } from '@/config/k9-funnel';

export type AnswerValue = string | string[];
export type Answers = Record<string, AnswerValue>;

export function interpolate(text: string, vars: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (_, key: string) => vars[key] ?? `{${key}}`);
}

export function buildVars(answers: Answers): Record<string, string> {
  const dogName = typeof answers['dog-name'] === 'string' ? answers['dog-name'].trim() : '';
  const painStep = K9_FUNNEL.steps.find((s) => s.id === 'pains');
  const painIds = Array.isArray(answers['pains']) ? answers['pains'] : [];
  const primaryId = painIds[0]; // primeira dor selecionada (ordem de clique)
  const primaryPain = painStep?.options?.find((o) => o.id === primaryId)?.label.toLowerCase() ?? '';
  return {
    dogName: dogName || K9_UI.fallbackDog,
    primaryPain: primaryPain || K9_UI.fallbackPain,
    step: '',
    total: String(K9_FUNNEL.totalSteps),
  };
}

export function pickParams(sp: { get(name: string): string | null }) {
  const out: Record<string, string> = {};
  for (const k of QUERY_PARAM_KEYS) {
    const v = sp.get(k);
    if (v) out[k] = v;
  }
  return out;
}

export function toQueryString(params: Record<string, string>): string {
  return new URLSearchParams(params).toString();
}

export function formatBRL(cents: number): string {
  return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

/** Conversão usada na UI (apenas exibição). O valor cobrado é recalculado no servidor. */
export function usdToBrlCents(usd: number): number {
  return Math.round(usd * K9_FUNNEL.usdToBrlRate * 100);
}

export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, totalSeconds);
  const m = Math.floor(s / 60).toString().padStart(2, '0');
  const r = (s % 60).toString().padStart(2, '0');
  return `${m}:${r}`;
}
