'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Check } from 'lucide-react';
import { K9_UI, type QuizStep } from '@/config/k9-funnel';
import { leadSchema, type LeadData } from '@/lib/k9/schemas';
import { interpolate, type AnswerValue } from '@/lib/k9/utils';
import { OptionIcon } from './OptionIcon';

interface Props {
  step: QuizStep;
  value: AnswerValue | undefined;
  lead: LeadData | undefined;
  vars: Record<string, string>;
  onSelect: (value: AnswerValue) => void; // grava resposta
  onAutoAdvance: (value: AnswerValue) => void; // grava + avança (single-choice)
  onNext: () => void;
  onLead: (lead: LeadData) => void;
}

const btnPrimary =
  'w-full rounded-xl bg-[#137230] px-6 py-4 font-[Nunito,sans-serif] text-base font-extrabold text-white shadow-md transition hover:bg-[#0f5c27] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#137230] disabled:cursor-not-allowed disabled:opacity-40';

function onRadioKeys(e: KeyboardEvent<HTMLDivElement>) {
  const keys = ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'];
  if (!keys.includes(e.key)) return;
  const items = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('button[role]'));
  const i = items.indexOf(document.activeElement as HTMLButtonElement);
  if (i < 0) return;
  e.preventDefault();
  const dir = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
  items[(i + dir + items.length) % items.length]?.focus();
}

export function QuizStepRenderer(props: Props) {
  const { step, vars } = props;
  const titleId = useId();
  const title = interpolate(step.title, vars);
  const subtitle = step.subtitle ? interpolate(step.subtitle, vars) : undefined;

  return (
    <section aria-labelledby={titleId} className="flex flex-1 flex-col gap-6">
      <header className="space-y-2 text-center">
        {step.badge && (
          <span className="inline-block rounded-full bg-[#137230]/10 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-[#137230]">
            {step.badge}
          </span>
        )}
        <h2 id={titleId} className="font-[Inter,sans-serif] text-2xl font-extrabold leading-tight text-[#1E201F] sm:text-3xl">
          {title}
        </h2>
        {subtitle && <p className="text-sm text-[#4A3532]">{subtitle}</p>}
      </header>

      {step.type === 'single-choice' && <SingleChoice {...props} titleId={titleId} />}
      {step.type === 'multi-choice' && <MultiChoice {...props} titleId={titleId} />}
      {step.type === 'interstitial' &&
        ((step.highlightStats?.length ?? 0) >= 4 ? <ChartInterstitial {...props} /> : <Interstitial {...props} />)}
      {step.type === 'text-input' && <TextStep {...props} />}
      {step.type === 'loading-checklist' && <LoadingChecklist {...props} />}
      {step.type === 'lead-capture' && <LeadCapture {...props} />}
    </section>
  );
}

function optionClasses(selected: boolean) {
  return `flex w-full items-center gap-4 rounded-2xl border-2 p-4 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#137230] ${
    selected ? 'border-[#137230] bg-[#137230]/5 shadow-sm' : 'border-gray-200 bg-white hover:border-[#137230]/50'
  }`;
}

function SingleChoice({ step, value, onAutoAdvance, titleId }: Props & { titleId: string }) {
  return (
    <div role="radiogroup" aria-labelledby={titleId} onKeyDown={onRadioKeys} className="space-y-3">
      {step.options?.map((o) => {
        const selected = value === o.id;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onAutoAdvance(o.id)}
            className={optionClasses(selected)}
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F8FAF7] text-[#137230]">
              <OptionIcon name={o.icon} className="h-6 w-6" />
            </span>
            <span className="flex-1">
              <span className="block font-[Nunito,sans-serif] text-base font-extrabold text-[#1E201F]">{o.label}</span>
              {o.sublabel && <span className="block text-xs text-[#4A3532]/70">{o.sublabel}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function MultiChoice({ step, value, onSelect, onNext, titleId }: Props & { titleId: string }) {
  const selected = Array.isArray(value) ? value : [];
  const toggle = (id: string) =>
    onSelect(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
  return (
    <>
      <div role="group" aria-labelledby={titleId} onKeyDown={onRadioKeys} className="space-y-3">
        {step.options?.map((o) => {
          const on = selected.includes(o.id);
          return (
            <button key={o.id} type="button" role="checkbox" aria-checked={on} onClick={() => toggle(o.id)} className={optionClasses(on)}>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F8FAF7] text-[#137230]">
                <OptionIcon name={o.icon} className="h-6 w-6" />
              </span>
              <span className="flex-1 font-[Nunito,sans-serif] text-base font-extrabold text-[#1E201F]">{o.label}</span>
              <span className={`flex h-6 w-6 items-center justify-center rounded-md border-2 ${on ? 'border-[#137230] bg-[#137230]' : 'border-gray-300'}`}>
                {on && <Check className="h-4 w-4 text-white" aria-hidden="true" />}
              </span>
            </button>
          );
        })}
      </div>
      <button type="button" className={btnPrimary} disabled={selected.length === 0} onClick={onNext}>
        {step.ctaLabel ?? K9_UI.continue}
      </button>
    </>
  );
}

function Interstitial({ step, onNext }: Props) {
  const stat = step.highlightStats?.[0];
  return (
    <>
      {stat && (
        <div className="rounded-3xl bg-[#F8FAF7] p-8 text-center">
          <p className="font-[Inter,sans-serif] text-6xl font-black text-[#137230]">{stat.value}</p>
          <p className="mt-1 text-sm font-bold uppercase tracking-wide text-[#4A3532]">{stat.label}</p>
        </div>
      )}
      <button type="button" className={btnPrimary} onClick={onNext}>
        {step.ctaLabel ?? K9_UI.continue}
      </button>
    </>
  );
}

function ChartInterstitial({ step, onNext }: Props) {
  const stats = step.highlightStats ?? [];
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setDrawn(true), 80);
    return () => clearTimeout(t);
  }, []);
  const xs = [40, 125, 210, 295];
  const ys = [140, 105, 65, 28];
  const d = xs.map((x, i) => `${i === 0 ? 'M' : 'L'}${x} ${ys[i]}`).join(' ');
  return (
    <>
      <figure className="rounded-3xl bg-[#F8FAF7] p-4">
        <svg viewBox="0 0 340 200" role="img" aria-label={stats.map((s) => `${s.label}: ${s.value}`).join(', ')} className="w-full">
          <line x1="20" y1="165" x2="325" y2="165" stroke="#d6d6d6" strokeWidth="1" />
          <path
            d={d}
            fill="none"
            stroke="#137230"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={drawn ? 0 : 1}
            style={{ transition: 'stroke-dashoffset 1.4s ease-out' }}
          />
          {xs.map((x, i) => (
            <g key={stats[i]?.label ?? i} style={{ opacity: drawn ? 1 : 0, transition: `opacity .4s ease ${0.3 + i * 0.35}s` }}>
              <circle cx={x} cy={ys[i]} r="6" fill="#fff" stroke="#137230" strokeWidth="3" />
              <text x={x} y={ys[i] - 14} textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E201F">
                {stats[i]?.value}
              </text>
              <text x={x} y="185" textAnchor="middle" fontSize="11" fill="#4A3532">
                {stats[i]?.label}
              </text>
            </g>
          ))}
        </svg>
      </figure>
      <button type="button" className={btnPrimary} onClick={onNext}>
        {step.ctaLabel ?? K9_UI.continue}
      </button>
    </>
  );
}

function TextStep({ step, value, onSelect, onNext }: Props) {
  const text = typeof value === 'string' ? value : '';
  const valid = text.trim().length > 0;
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onNext();
      }}
    >
      <input
        type="text"
        aria-label={step.placeholder ?? step.title}
        placeholder={step.placeholder}
        maxLength={30}
        autoFocus
        value={text}
        onChange={(e) => onSelect(e.target.value)}
        className="w-full rounded-2xl border-2 border-gray-200 px-4 py-4 text-center font-[Nunito,sans-serif] text-lg font-bold text-[#1E201F] outline-none transition focus:border-[#137230] focus:ring-4 focus:ring-[#137230]/15"
      />
      <button type="submit" className={btnPrimary} disabled={!valid}>
        {step.ctaLabel ?? K9_UI.continue}
      </button>
    </form>
  );
}

const LOADING_TOTAL_MS = 3500;

function LoadingChecklist({ step, onNext }: Props) {
  const items = step.checklistItems ?? [];
  const [done, setDone] = useState(0);
  const nextRef = useRef(onNext);
  useEffect(() => {
    nextRef.current = onNext;
  });
  useEffect(() => {
    const t =
      done >= items.length
        ? setTimeout(() => nextRef.current(), 350)
        : setTimeout(() => setDone((d) => d + 1), LOADING_TOTAL_MS / Math.max(items.length, 1));
    return () => clearTimeout(t);
  }, [done, items.length]);

  return (
    <ul className="space-y-3 rounded-3xl bg-[#F8FAF7] p-5" aria-live="polite">
      {items.map((label, i) => {
        const complete = i < done;
        const active = i === done;
        return (
          <li key={label} className="flex items-center gap-3">
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full border-2 transition ${
                complete ? 'border-[#137230] bg-[#137230]' : active ? 'border-[#137230]' : 'border-gray-300'
              }`}
            >
              {complete ? (
                <Check className="h-4 w-4 text-white" aria-hidden="true" />
              ) : active ? (
                <span className="h-3 w-3 animate-spin rounded-full border-2 border-[#137230]/30 border-t-[#137230]" />
              ) : null}
            </span>
            <span className={`font-[Nunito,sans-serif] font-bold ${complete ? 'text-[#1E201F]' : 'text-[#4A3532]/60'}`}>
              {label}
              {complete && <span className="sr-only"> — {K9_UI.loadingDone}</span>}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function LeadCapture({ step, lead, onLead, onNext }: Props) {
  const [form, setForm] = useState({ name: lead?.name ?? '', email: lead?.email ?? '', phone: lead?.phone ?? '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fields = step.options ?? [];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = leadSchema.safeParse(form);
    if (!r.success) {
      const errs: Record<string, string> = {};
      for (const issue of r.error.issues) errs[String(issue.path[0])] ??= issue.message;
      setErrors(errs);
      return;
    }
    setErrors({});
    onLead(r.data);
    onNext();
  };

  return (
    <form className="space-y-4" onSubmit={submit} noValidate>
      {fields.map((f) => {
        const key = f.id as 'name' | 'email' | 'phone';
        const err = errors[key];
        return (
          <div key={f.id}>
            <div className="relative">
              <OptionIcon name={f.icon} className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#137230]" />
              <input
                aria-label={f.label}
                placeholder={f.label}
                type={key === 'email' ? 'email' : key === 'phone' ? 'tel' : 'text'}
                inputMode={key === 'phone' ? 'tel' : undefined}
                autoComplete={key === 'phone' ? 'tel' : key}
                aria-invalid={!!err}
                aria-describedby={err ? `err-${key}` : undefined}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className={`w-full rounded-2xl border-2 py-4 pl-12 pr-4 font-[Nunito,sans-serif] font-semibold text-[#1E201F] outline-none transition focus:ring-4 focus:ring-[#137230]/15 ${
                  err ? 'border-red-500' : 'border-gray-200 focus:border-[#137230]'
                }`}
              />
            </div>
            {err && (
              <p id={`err-${key}`} role="alert" className="mt-1 text-xs font-bold text-red-600">
                {err}
              </p>
            )}
          </div>
        );
      })}
      <button type="submit" className={btnPrimary}>
        {step.ctaLabel}
      </button>
      <p className="text-center text-xs text-[#4A3532]/70">{K9_UI.leadPrivacy}</p>
    </form>
  );
}
