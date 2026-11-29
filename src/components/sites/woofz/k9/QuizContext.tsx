'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { K9_FUNNEL } from '@/config/k9-funnel';
import type { LeadData } from '@/lib/k9/schemas';
import type { Answers, AnswerValue } from '@/lib/k9/utils';

interface PersistedState {
  stepIndex: number;
  answers: Answers;
  lead?: LeadData;
}

interface QuizContextValue extends PersistedState {
  setAnswer: (stepId: string, value: AnswerValue) => void;
  setLead: (lead: LeadData) => void;
  goTo: (index: number) => void;
}

const KEY_PREFIX = `k9:${K9_FUNNEL.funnelId}`;

function getStorageKey(uuid?: string) {
  return uuid ? `${KEY_PREFIX}:${uuid}` : KEY_PREFIX;
}

function load(uuid?: string): PersistedState {
  const fallback: PersistedState = { stepIndex: 0, answers: {} };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = sessionStorage.getItem(getStorageKey(uuid));
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as PersistedState;
    const max = K9_FUNNEL.steps.length - 1;
    return { ...fallback, ...parsed, stepIndex: Math.min(Math.max(parsed.stepIndex ?? 0, 0), max) };
  } catch {
    return fallback;
  }
}

const QuizContext = createContext<QuizContextValue | null>(null);

export function QuizProvider({ children, uuid }: { children: ReactNode; uuid?: string }) {
  const [state, setState] = useState<PersistedState>(() => load(uuid));

  useEffect(() => {
    sessionStorage.setItem(getStorageKey(uuid), JSON.stringify(state));
    // Salva lead para uso rápido em subscriptions_k9
    if (state.lead) {
      sessionStorage.setItem(`k9:lead:${uuid ?? 'default'}`, JSON.stringify(state.lead));
    }
  }, [state, uuid]);

  const setAnswer = useCallback(
    (stepId: string, value: AnswerValue) => setState((s) => ({ ...s, answers: { ...s.answers, [stepId]: value } })),
    []
  );

  const setLead = useCallback((lead: LeadData) => setState((s) => ({ ...s, lead })), []);

  const goTo = useCallback((index: number) => {
    const clamped = Math.min(Math.max(index, 0), K9_FUNNEL.steps.length - 1);
    setState((s) => ({ ...s, stepIndex: clamped }));
  }, []);

  return <QuizContext.Provider value={{ ...state, setAnswer, setLead, goTo }}>{children}</QuizContext.Provider>;
}

export function useQuiz(): QuizContextValue {
  const ctx = useContext(QuizContext);
  if (!ctx) throw new Error('useQuiz deve ser usado dentro de <QuizProvider>');
  return ctx;
}
