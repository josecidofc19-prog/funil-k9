'use client';

import { useCallback, useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import { K9_FUNNEL, K9_UI } from '@/config/k9-funnel';
import { buildVars, interpolate, pickParams, toQueryString, type AnswerValue } from '@/lib/k9/utils';
import { QuizProvider, useQuiz } from './QuizContext';
import { registerCheckoutLead } from '@/lib/k9/lead-client';
import type { CheckoutAttribution } from '@/lib/k9/schemas';
import { QuizStepRenderer } from './QuizStepRenderer';

const noopSubscribe = () => () => {};
const ADVANCE_MS = 300;

export function QuizFlow() {
  const searchParams = useSearchParams();
  const uuid = searchParams ? searchParams.get('uuid') ?? undefined : undefined;
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);

  if (!mounted) return <div className="min-h-screen bg-white" aria-busy="true" />;

  return (
    <QuizProvider uuid={uuid}>
      <QuizFlowInner />
    </QuizProvider>
  );
}

function QuizFlowInner() {
  const router = useRouter();
  const { stepIndex, answers, lead, setAnswer, setLead, goTo } = useQuiz();
  const searchParams = useSearchParams();
  const queryString = searchParams ? searchParams.toString() : '';
  const params = useMemo(() => pickParams(new URLSearchParams(queryString)), [queryString]);
  const fullQuery = useMemo(() => toQueryString(params), [params]);

  const advancing = useRef(false);
  const redirected = useRef(false);

  const steps = K9_FUNNEL.steps;
  const step = steps[stepIndex] ?? steps[0];
  const vars = useMemo(() => buildVars(answers), [answers]);

  const next = useCallback(() => {
    goTo(Math.min(stepIndex + 1, steps.length - 1));
  }, [goTo, stepIndex, steps.length]);

  const back = () => {
    let target = stepIndex - 1;
    if (steps[target]?.type === 'loading-checklist') target -= 1;
    if (target >= 0) goTo(target);
  };

  // single-choice: auto-advance
  const autoAdvance = (value: AnswerValue) => {
    if (advancing.current) return;
    advancing.current = true;
    setAnswer(step.id, value);
    setTimeout(() => {
      advancing.current = false;
      next();
    }, ADVANCE_MS);
  };

  // Etapa 12 (redirect): grava answers e primaryPain no sessionStorage e redireciona para /subscriptions_k9
  useEffect(() => {
    if (step.type === 'redirect' && !redirected.current) {
      redirected.current = true;
      if (typeof window !== 'undefined') {
        const uuidKey = params.uuid ?? 'default';
        const primaryPain = vars.primaryPain;
        sessionStorage.setItem(`k9_answers_${uuidKey}`, JSON.stringify(answers));
        sessionStorage.setItem(`k9_primary_pain_${uuidKey}`, primaryPain);
        if (lead) {
          sessionStorage.setItem(`k9:lead:${uuidKey}`, JSON.stringify(lead));
        }
      }
      const targetUrl = `${step.redirectTo ?? '/subscriptions_k9'}?${fullQuery}`;
      const persistLeadThenContinue = async () => {
        if (lead) {
          try {
            await registerCheckoutLead(lead, params as CheckoutAttribution);
          } catch {
            // O formulário continua disponível no checkout para nova tentativa;
            // a navegação não inventa uma confirmação de persistência.
          }
        }
        router.replace(targetUrl);
      };
      void persistLeadThenContinue();
    }
  }, [step, params, params.uuid, vars.primaryPain, answers, lead, fullQuery, router]);

  const progressText = interpolate(K9_UI.progressLabel, {
    step: String(step.stepNumber),
    total: String(K9_FUNNEL.totalSteps),
  });

  if (step.type === 'redirect') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-white p-4 text-center">
        <div className="h-10 w-10 animate-spin rounded-full border-3 border-[#137230]/20 border-t-[#137230]" />
        <p className="mt-4 font-bold text-[#1E201F]">Acessando seu plano K9...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-white font-[Nunito,sans-serif] text-[#4A3532]">
      <header className="sticky top-0 z-20 border-b border-gray-100 bg-white/95 px-4 pb-3 pt-3 backdrop-blur">
        <div className="mx-auto flex max-w-lg items-center justify-between">
          <button
            type="button"
            onClick={back}
            disabled={stepIndex === 0}
            aria-label={K9_UI.back}
            className="rounded-full p-1.5 text-[#1E201F] transition hover:bg-gray-100 disabled:invisible cursor-pointer"
          >
            <ChevronLeft className="h-6 w-6" aria-hidden="true" />
          </button>
          <div className="flex items-center gap-2">
            <Image
              src="/brand/smartdog/logo-avatar.jpg"
              alt="SmartDog"
              width={28}
              height={28}
              className="rounded-full"
            />
            <span className="font-[Inter,sans-serif] text-xl font-black tracking-tight text-[#1E201F]">
              smart<span className="text-[#F29A52]">dog</span>
            </span>
          </div>
          <span className="w-9 text-right text-xs font-bold text-[#4A3532]/60" aria-hidden="true">
            {step.stepNumber}/{K9_FUNNEL.totalSteps}
          </span>
        </div>
        <div
          className="mx-auto mt-2 h-2 max-w-lg overflow-hidden rounded-full bg-gray-100"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={step.progress}
          aria-label={progressText}
        >
          <div
            className="h-full rounded-full bg-[#137230] transition-all duration-500 ease-out"
            style={{ width: `${step.progress}%` }}
          />
        </div>
        <p className="sr-only" aria-live="polite">
          {progressText}
        </p>
      </header>

      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col px-4 py-6 sm:py-10">
        <div key={step.id} className="flex flex-1 flex-col animate-in fade-in slide-in-from-right-4 duration-300">
          <QuizStepRenderer
            step={step}
            value={answers[step.id]}
            lead={lead}
            vars={vars}
            onSelect={(v) => setAnswer(step.id, v)}
            onAutoAdvance={autoAdvance}
            onNext={next}
            onLead={setLead}
          />
        </div>
      </main>
    </div>
  );
}
