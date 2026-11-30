import Link from 'next/link';
import { Check, Clock } from 'lucide-react';
import { K9_UI, QUERY_PARAM_KEYS } from '@/config/k9-funnel';
import { pixGateway } from '@/lib/k9/pix-server';

export default async function ObrigadoK9({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const qs = new URLSearchParams();
  for (const k of QUERY_PARAM_KEYS) {
    const v = sp[k];
    if (typeof v === 'string') qs.set(k, v);
  }

  const paymentId = typeof sp.paymentId === 'string' ? sp.paymentId : (typeof sp.payment_id === 'string' ? sp.payment_id : undefined);

  // Consulta o status no servidor: se não houver paymentId válido ou se não estiver aprovado, bloqueia
  let isApproved = false;

  if (paymentId) {
    const charge = await pixGateway.get(paymentId);
    if (charge && charge.status === 'approved') {
      isApproved = true;
    }
  }

  // Se não estiver aprovado, mostra tela informativa com retorno para o pagamento
  if (!isApproved) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
          <Clock className="h-9 w-9 text-amber-600" aria-hidden="true" />
        </span>
        <h1 className="font-[Inter,sans-serif] text-2xl font-extrabold text-[#1E201F]">
          {K9_UI.thanksPendingTitle}
        </h1>
        <p className="text-sm text-[#4A3532] leading-relaxed">
          {K9_UI.thanksPendingBody}
        </p>
        <Link
          href={`/subscriptions_k9?${qs.toString()}`}
          className="mt-2 inline-flex items-center justify-center rounded-xl bg-[#137230] px-6 py-3 font-bold text-white transition hover:bg-[#137230]/90"
        >
          {K9_UI.thanksReturnToPay}
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#137230]/10">
        <Check className="h-9 w-9 text-[#137230]" aria-hidden="true" />
      </span>
      <h1 className="font-[Inter,sans-serif] text-3xl font-extrabold text-[#1E201F]">{K9_UI.thanksTitle}</h1>
      <p className="text-[#4A3532] leading-relaxed">{K9_UI.thanksBody}</p>
      <div className="mt-2 rounded-2xl bg-[#F8FAF7] border border-emerald-100 p-4 text-left w-full space-y-2">
        <p className="text-xs font-bold text-emerald-800 uppercase tracking-wider">Próximos passos</p>
        <p className="text-xs text-gray-600">1. O acesso detalhado e os guias em PDF foram enviados para o seu e-mail cadastrado.</p>
        <p className="text-xs text-gray-600">2. Se precisar de suporte, nossa equipe de adestradores está disponível 24/7.</p>
      </div>
      <Link href={`/subscriptions_k9?${qs.toString()}`} className="mt-4 font-bold text-sm text-[#137230] underline">
        {K9_UI.thanksBack}
      </Link>
    </main>
  );
}
