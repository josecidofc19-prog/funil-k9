'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Check, Copy, Loader2, TriangleAlert } from 'lucide-react';
import type { LeadData } from '@/lib/k9/schemas';
import { formatBRL, formatClock } from '@/lib/k9/utils';

interface Charge {
  paymentId: string;
  amountCents: number;
  qrCodeBase64: string;
  qrCodeMime: string;
  copiaECola: string;
  expiresAt: string;
}

type Status = 'creating' | 'waiting' | 'expired' | 'approved' | 'error';

interface Props {
  planId: string;
  lead?: LeadData;
  params: Record<string, string>;
  queryString: string;
}

const POLL_MS = 3500;

export function PixPayment({ planId, lead, params, queryString }: Props) {
  const router = useRouter();
  const [status, setStatus] = useState<Status>('creating');
  const [charge, setCharge] = useState<Charge | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [attempt, setAttempt] = useState(0);

  // Cria a cobrança (o valor é calculado exclusivamente no servidor)
  useEffect(() => {
    let cancelled = false;
    
    // Recupera lead do sessionStorage se não veio via props
    let effectiveLead = lead;
    if (!effectiveLead && typeof window !== 'undefined') {
      try {
        const uuid = params.uuid ?? 'default';
        const savedLead = sessionStorage.getItem(`k9:lead:${uuid}`);
        if (savedLead) effectiveLead = JSON.parse(savedLead);
      } catch {
        // ignora
      }
    }
    if (!effectiveLead) {
      effectiveLead = {
        name: 'Cliente K9',
        email: 'contato@exemplo.com',
        phone: '11999999999',
      };
    }

    fetch('/api/checkout/pix', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        planId,
        cupom: 'special61_nov26',
        lead: effectiveLead,
        params,
      }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setErrorMsg(data.error ?? 'Erro ao gerar Pix');
          setStatus('error');
          return;
        }
        setCharge(data as Charge);
        setStatus('waiting');
      })
      .catch(() => {
        if (cancelled) return;
        setErrorMsg('Erro de conexão ao gerar código Pix.');
        setStatus('error');
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planId, attempt]);

  // Contador até expiresAt
  useEffect(() => {
    if (status !== 'waiting' || !charge) return;
    const t = setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (n >= new Date(charge.expiresAt).getTime()) setStatus('expired');
    }, 1000);
    return () => clearInterval(t);
  }, [status, charge]);

  // Polling de status a cada 3.5s
  useEffect(() => {
    if (status !== 'waiting' || !charge) return;
    const t = setInterval(async () => {
      try {
        const res = await fetch(`/api/checkout/pix/${charge.paymentId}`, { cache: 'no-store' });
        if (!res.ok) return;
        const data = (await res.json()) as { status: string };
        if (data.status === 'approved') setStatus('approved');
        else if (data.status === 'expired' || data.status === 'cancelled') setStatus('expired');
      } catch {
        /* tenta no próximo ciclo */
      }
    }, POLL_MS);
    return () => clearInterval(t);
  }, [status, charge]);

  // Aprovado → redireciona para /obrigado-k9 preservando query params
  useEffect(() => {
    if (status !== 'approved' || !charge) return;
    const qs = new URLSearchParams(queryString);
    qs.set('paymentId', charge.paymentId);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('k9_last_payment_id', charge.paymentId);
    }
    const t = setTimeout(() => router.push(`/obrigado-k9?${qs.toString()}`), 1200);
    return () => clearTimeout(t);
  }, [status, charge, queryString, router]);

  const regenerate = useCallback(() => {
    setCharge(null);
    setStatus('creating');
    setCopied(false);
    setAttempt((a) => a + 1);
  }, []);

  const copy = async () => {
    if (!charge) return;
    try {
      await navigator.clipboard.writeText(charge.copiaECola);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* clipboard não disponível */
    }
  };

  const remainingSeconds = charge ? Math.max(0, Math.floor((new Date(charge.expiresAt).getTime() - now) / 1000)) : 0;

  if (status === 'creating') {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#137230]" />
        <p className="mt-3 text-sm font-semibold text-[#4A3532]">Gerando código Pix seguro...</p>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <TriangleAlert className="h-10 w-10 text-amber-600" />
        <p className="mt-3 text-sm font-semibold text-[#1E201F]">{errorMsg || 'Não foi possível gerar a cobrança.'}</p>
        <button
          type="button"
          onClick={regenerate}
          className="mt-4 rounded-xl bg-[#137230] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#137230]/90"
        >
          Tentar novamente
        </button>
      </div>
    );
  }

  if (status === 'expired') {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <TriangleAlert className="h-10 w-10 text-red-500" />
        <p className="mt-2 font-bold text-[#1E201F]">Código Pix expirado</p>
        <p className="mt-1 text-xs text-[#4A3532]/70">Gere um novo código para concluir seu pagamento.</p>
        <button
          type="button"
          onClick={regenerate}
          className="mt-4 rounded-xl bg-[#137230] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#137230]/90"
        >
          Gerar novo código Pix
        </button>
      </div>
    );
  }

  if (status === 'approved') {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-center animate-in fade-in zoom-in-95">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#137230]/10">
          <Check className="h-8 w-8 text-[#137230]" />
        </span>
        <p className="mt-3 text-base font-extrabold text-[#1E201F]">Pagamento confirmado!</p>
        <p className="text-xs text-[#4A3532]/70">Redirecionando para seu plano...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#4A3532]/60">Total a pagar</p>
        <p className="text-2xl font-black text-[#137230]">{charge ? formatBRL(charge.amountCents) : '...'}</p>
      </div>

      {charge && (
        <div className="rounded-2xl border border-gray-100 bg-white p-3 shadow-xs">
          <Image
            src={`data:${charge.qrCodeMime};base64,${charge.qrCodeBase64}`}
            alt="QR Code Pix"
            width={180}
            height={180}
            unoptimized
            className="h-44 w-44"
          />
        </div>
      )}

      <p className="text-xs text-[#4A3532]">
        Abra o app do seu banco, escolha <strong>Pix &gt; Pagar com QR Code</strong> ou copie o código abaixo:
      </p>

      <button
        type="button"
        onClick={copy}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#137230] py-3 text-sm font-bold text-white transition hover:bg-[#137230]/90 active:scale-98"
      >
        {copied ? (
          <>
            <Check className="h-4 w-4" /> Código copiado!
          </>
        ) : (
          <>
            <Copy className="h-4 w-4" /> Copiar código Pix
          </>
        )}
      </button>

      <p className="text-xs text-[#4A3532]/70">
        Aguardando pagamento... · Expira em{' '}
        <span className="font-mono font-bold text-[#1E201F]">{formatClock(remainingSeconds)}</span>
      </p>
    </div>
  );
}
