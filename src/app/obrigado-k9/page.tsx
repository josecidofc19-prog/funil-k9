import Link from 'next/link';
import Image from 'next/image';
import { Check, Clock, Download, FileText, Mail, ShieldCheck } from 'lucide-react';
import { QUERY_PARAM_KEYS } from '@/config/k9-funnel';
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
    try {
      const charge = await pixGateway.get(paymentId);
      if (charge && charge.status === 'approved') {
        isApproved = true;
      }
    } catch {
      // Falha de consulta mantém status como pendente
    }
  }

  // Se não estiver aprovado, mostra tela informativa com retorno para o pagamento
  if (!isApproved) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-5 px-6 py-12 text-center bg-[#FAFAF7]">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 ring-8 ring-amber-50">
          <Clock className="h-8 w-8 text-amber-600" aria-hidden="true" />
        </div>
        
        <div className="space-y-2">
          <h1 className="font-[Inter,sans-serif] text-2xl font-extrabold text-[#1E201F]">
            Aguardando Confirmação do Pix
          </h1>
          <p className="text-sm text-[#4A3532] leading-relaxed">
            Assim que seu pagamento for confirmado pelo banco, esta página será liberada e você receberá o material no seu e-mail.
          </p>
        </div>

        <div className="w-full rounded-2xl bg-white border border-[#EFEAE6] p-5 text-left shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#E87A38] uppercase tracking-wider">
            <Clock className="w-4 h-4" /> Pagamento em processamento
          </div>
          <p className="text-xs text-gray-600 leading-relaxed">
            Caso já tenha realizado a transferência via Pix no seu aplicativo bancário, aguarde alguns instantes e atualize esta tela.
          </p>
        </div>

        <Link
          href={`/subscriptions_k9?${qs.toString()}`}
          className="inline-flex w-full items-center justify-center rounded-xl bg-[#137230] px-6 py-3.5 font-bold text-white shadow-sm transition hover:bg-[#137230]/90 active:scale-[0.98]"
        >
          Voltar para a tela de pagamento
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center gap-6 px-6 py-12 text-center bg-[#FAFAF7]">
      {/* Header com logo */}
      <div className="flex items-center justify-center gap-2.5">
        <div className="relative h-9 w-9 overflow-hidden rounded-full border border-[#E87A38]/20 bg-[#FDF9F4]">
          <Image
            src="/brand/smartdog/logo-avatar.jpg"
            alt="SmartDog"
            width={36}
            height={36}
            className="h-full w-full object-cover"
          />
        </div>
        <span className="font-extrabold text-xl tracking-tight text-[#1E201F]">
          smart<span className="text-[#E87A38]">dog</span>
        </span>
      </div>

      {/* Ícone de sucesso */}
      <div className="flex h-18 w-18 items-center justify-center rounded-full bg-emerald-100 ring-8 ring-emerald-50">
        <Check className="h-9 w-9 text-[#137230]" strokeWidth={2.5} aria-hidden="true" />
      </div>

      <div className="space-y-2">
        <h1 className="font-[Inter,sans-serif] text-3xl font-extrabold tracking-tight text-[#1E201F]">
          Pagamento Aprovado!
        </h1>
        <p className="text-sm text-[#4A3532] leading-relaxed max-w-sm mx-auto">
          Parabéns pela decisão! O seu plano de treinamento e o material completo já estão liberados.
        </p>
      </div>

      {/* Card do Entregável Real */}
      <div className="w-full rounded-2xl bg-white border border-emerald-100 p-6 text-left shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#137230] uppercase tracking-wider">
            <FileText className="w-4 h-4" /> Material Disponível
          </div>
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
            PDF Completo • 34 páginas
          </span>
        </div>

        <div className="space-y-1.5">
          <h2 className="text-base font-bold text-[#1E201F]">
            Manual Completo de Adestramento Canino
          </h2>
          <p className="text-xs text-gray-500 leading-relaxed">
            Educação, comportamento, sinais de calma, os 8 comandos fundamentais e o cronograma estruturado de 28 dias.
          </p>
        </div>

        {/* Botão de Download Imediato */}
        <a
          href="/downloads/Manual-Completo-Adestramento-Canino.pdf"
          download="Manual-Completo-Adestramento-Canino.pdf"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#137230] px-6 py-4 font-bold text-white shadow-md shadow-emerald-700/20 transition hover:bg-[#137230]/90 active:scale-[0.98]"
        >
          <Download className="w-5 h-5" />
          Baixar Manual em PDF Agora
        </a>

        {/* Notificação de e-mail */}
        <div className="flex items-start gap-2.5 pt-2 text-xs text-gray-600 bg-[#F8FAF7] rounded-xl p-3 border border-emerald-50">
          <Mail className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
          <span>
            Também enviamos uma cópia do manual diretamente para o seu e-mail cadastrado através do nosso sistema seguro.
          </span>
        </div>
      </div>

      {/* Selo de Garantia e Suporte */}
      <div className="w-full rounded-xl bg-[#FFF9F5] border border-[#FBE7D9] p-4 text-left flex items-start gap-3 text-xs text-[#736E6A]">
        <ShieldCheck className="w-5 h-5 text-[#E87A38] shrink-0 mt-0.5" />
        <div>
          <strong className="text-[#1E201F]">Garantia Incondicional de 7 Dias:</strong> se aplicar o método e não notar evolução no seu cão, você tem direito a reembolso integral. Dúvidas? Contate <a href="mailto:suporte@smartdog.com" className="text-[#E87A38] underline">suporte@smartdog.com</a>.
        </div>
      </div>

      <Link
        href={`/subscriptions_k9?${qs.toString()}`}
        className="text-xs font-semibold text-gray-500 hover:text-[#137230] underline"
      >
        Voltar à página inicial do SmartDog
      </Link>
    </main>
  );
}
