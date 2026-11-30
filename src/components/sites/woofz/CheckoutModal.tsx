'use client';

import React, { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { QrCode, ShieldCheck, X } from 'lucide-react';
import { PixPayment } from './PixPayment';
import type { PlanOption } from './types';
import { registerCheckoutLead } from '@/lib/k9/lead-client';
import type { CheckoutAttribution, CheckoutLeadData } from '@/lib/k9/schemas';

interface CheckoutModalProps {
  plan: PlanOption;
  isOpen: boolean;
  onClose: () => void;
}

const ATTRIBUTION_KEYS = [
  'uuid', 'cohort', 'lang', 'printable_pdf', 'utm_source', 'utm_medium',
  'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid',
] as const;

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ plan, isOpen, onClose }) => {
  const searchParams = useSearchParams();
  const uuid = searchParams.get('uuid') ?? 'default';
  const queryString = searchParams.toString();
  const params = {} as CheckoutAttribution;
  const attribution = params as Record<string, string>;
  for (const key of ATTRIBUTION_KEYS) {
    const value = searchParams.get(key);
    if (value) attribution[key] = value;
  }

  const [lead, setLead] = useState<CheckoutLeadData>(() => {
    if (typeof window === 'undefined') return { name: '', email: '', phone: '' };
    try {
      const saved = sessionStorage.getItem(`k9:lead:${uuid}`);
      if (saved) {
        const value = JSON.parse(saved) as Partial<CheckoutLeadData>;
        return {
          name: typeof value.name === 'string' ? value.name : '',
          email: typeof value.email === 'string' ? value.email : '',
          phone: typeof value.phone === 'string' ? value.phone : '',
        };
      }
    } catch {
      // Ignora erro de storage
    }
    return { name: '', email: '', phone: '' };
  });
  const [leadId, setLeadId] = useState<string | null>(null);
  const [savingLead, setSavingLead] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const handleLeadSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavingLead(true);
    setErrorMessage('');

    try {
      const normalizedLead = {
        name: lead.name.trim(),
        email: lead.email.trim().toLowerCase(),
        phone: lead.phone.trim(),
      };
      const savedLeadId = await registerCheckoutLead(normalizedLead, params);
      setLead(normalizedLead);
      setLeadId(savedLeadId);
      sessionStorage.setItem(`k9:lead:${uuid}`, JSON.stringify(normalizedLead));
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Não foi possível salvar seus dados.');
    } finally {
      setSavingLead(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-xs animate-in fade-in duration-200 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
    >
      <div className="relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <h3 id="checkout-modal-title" className="text-xl font-bold text-[#1E201F]">
            Finalizar compra
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
            aria-label="Fechar checkout"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 overflow-y-auto p-6">
          <div className="rounded-2xl border border-emerald-100 bg-[#F8FAF7] p-4">
            <div className="mb-2 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-gray-700">{plan.title}</p>
                <p className="text-xs text-gray-500">Acesso por {plan.periodText}</p>
              </div>
              <span className="text-2xl font-black text-[#137230]">{plan.priceLabel}</span>
            </div>
            <p className="border-t border-emerald-100 pt-2 text-xs leading-relaxed text-gray-600">
              Compra única. Não há renovação automática nem cobranças futuras.
            </p>
          </div>

          {!leadId ? (
            <form onSubmit={handleLeadSubmit} className="space-y-4">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-gray-500">
                <span>Dados para identificar sua compra</span>
                <span className="text-emerald-700">Cadastro do comprador</span>
              </div>

              <div>
                <label htmlFor="checkout-name" className="mb-1 block text-sm font-medium text-gray-700">Nome</label>
                <input
                  id="checkout-name"
                  type="text"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={120}
                  value={lead.name}
                  onChange={(event) => setLead((current) => ({ ...current, name: event.target.value }))}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
                  placeholder="Seu nome"
                />
              </div>

              <div>
                <label htmlFor="checkout-email" className="mb-1 block text-sm font-medium text-gray-700">E-mail de contato</label>
                <input
                  id="checkout-email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  value={lead.email}
                  onChange={(event) => setLead((current) => ({ ...current, email: event.target.value }))}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
                  placeholder="voce@exemplo.com"
                />
              </div>

              <div>
                <label htmlFor="checkout-phone" className="mb-1 block text-sm font-medium text-gray-700">WhatsApp (opcional)</label>
                <input
                  id="checkout-phone"
                  type="tel"
                  autoComplete="tel"
                  value={lead.phone}
                  onChange={(event) => setLead((current) => ({ ...current, phone: event.target.value }))}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
                  placeholder="(11) 99999-9999"
                />
              </div>

              {errorMessage && <p role="alert" className="text-sm text-red-600">{errorMessage}</p>}

              <button
                type="submit"
                disabled={savingLead}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#137230] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#0f6028] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <QrCode className="h-4 w-4" />
                {savingLead ? 'Salvando seus dados...' : 'Continuar para o Pix'}
              </button>
              <p className="flex items-center justify-center gap-1 text-center text-[11px] text-gray-500">
                <ShieldCheck className="h-3.5 w-3.5 text-[#137230]" /> Seus dados ficam vinculados ao pedido para identificação e contato.
              </p>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start justify-between rounded-xl border border-gray-100 bg-gray-50 p-3">
                <div className="min-w-0 text-sm">
                  <p className="font-semibold text-gray-800">{lead.name}</p>
                  <p className="break-all text-gray-600">{lead.email}</p>
                  {lead.phone && <p className="text-gray-600">{lead.phone}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => setLeadId(null)}
                  className="shrink-0 text-xs font-semibold text-[#137230] underline"
                >
                  Editar
                </button>
              </div>
              <PixPayment planId={plan.id} leadId={leadId} params={params} queryString={queryString} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
