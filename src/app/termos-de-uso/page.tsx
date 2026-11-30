import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

export default function TermosDeUsoPage() {
  return (
    <div className="min-h-screen bg-[#FAFAF7] text-[#1E201F] py-12 px-6">
      <div className="max-w-2xl mx-auto space-y-8 bg-white p-8 md:p-12 rounded-3xl border border-[#EFEAE6] shadow-sm">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-6">
          <Link href="/subscriptions_k9" className="inline-flex items-center gap-2 text-sm font-semibold text-[#137230] hover:underline">
            <ArrowLeft className="w-4 h-4" /> Voltar
          </Link>
          <div className="flex items-center gap-2">
            <div className="relative h-8 w-8 overflow-hidden rounded-full border border-[#E87A38]/20 bg-[#FDF9F4]">
              <Image
                src="/brand/smartdog/logo-avatar.jpg"
                alt="SmartDog"
                width={32}
                height={32}
                className="h-full w-full object-cover"
              />
            </div>
            <span className="font-extrabold text-lg tracking-tight text-[#1E201F]">
              smart<span className="text-[#E87A38]">dog</span>
            </span>
          </div>
        </div>

        <div className="space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" /> Transparência e Segurança
          </div>
          <h1 className="text-3xl font-black text-[#1E201F] tracking-tight">Termos de Uso</h1>
          <p className="text-xs text-gray-500">Última atualização: Novembro de 2026</p>
        </div>

        <div className="space-y-6 text-sm text-[#4A4543] leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E201F]">1. Objeto e Definição do Serviço</h2>
            <p>
              A <strong>SmartDog</strong> disponibiliza material educativo digital sobre educação e adestramento canino baseado na metodologia de reforço positivo. O produto principal consiste no <strong>Manual Completo de Adestramento Canino (34 páginas em PDF)</strong>, acompanhado de cronograma estruturado de 28 dias e fichas práticas de acompanhamento.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E201F]">2. Modelo de Pagamento e Compra Única</h2>
            <p>
              Todos os planos disponibilizados na SmartDog são de <strong>compra única com acesso determinado pelo período contratado</strong>. Não realizamos cobrança recorrente, renovação automática não autorizada nem assinaturas ocultas. O valor total anunciado é exatamente o valor cobrado via Pix.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E201F]">3. Entrega do Produto Digital</h2>
            <p>
              A entrega do material é 100% digital e imediata após a confirmação do pagamento pelo sistema bancário. O usuário obtém acesso direto para download na tela de confirmação e recebe adicionalmente uma cópia no e-mail cadastrado no checkout através do serviço transacional Brevo.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E201F]">4. Garantia Incondicional de 7 Dias (CDC)</h2>
            <p>
              Em total conformidade com o Artigo 49 do Código de Defesa do Consumidor brasileiro, você possui <strong>7 (sete) dias corridos</strong> a partir da aprovação da compra para solicitar o cancelamento e reembolso integral do valor pago, sem qualquer taxa ou burocracia, mediante simples solicitação enviada para o canal de suporte.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E201F]">5. Propriedade Intelectual e Uso Pessoal</h2>
            <p>
              Todo o conteúdo, diagramação, ilustrações, marcas e textos presentes no portal e no material em PDF são de titularidade da SmartDog ou utilizados sob devida licença. É concedida ao comprador uma licença não exclusiva, intransferível e de uso estritamente pessoal. É expressamente proibida a reprodução, revenda, distribuição não autorizada ou rateio do material.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E201F]">6. Compromisso com o Bem-Estar Animal</h2>
            <p>
              A metodologia da SmartDog é estritamente pautada em reforço positivo, respeito aos sinais de calma caninos e vínculo afetivo saudável entre tutor e cão. Não compactuamos e repudiamos veementemente métodos aversivos, violência física ou punições que causem dor ou sofrimento aos animais.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E201F]">7. Canal Oficial de Atendimento</h2>
            <p>
              Para dúvidas, solicitações de reembolso ou suporte técnico sobre o download do seu manual, entre em contato diretamente com nossa equipe de suporte através do e-mail:
            </p>
            <div className="p-3 bg-[#FDF9F4] rounded-xl border border-[#F5EAE0] font-semibold text-[#E87A38]">
              suporte@smartdog.com
            </div>
          </section>
        </div>

        <div className="border-t border-gray-100 pt-6 text-center">
          <Link href="/subscriptions_k9" className="inline-flex items-center justify-center rounded-xl bg-[#137230] px-6 py-3 font-bold text-white text-sm hover:bg-[#137230]/90 transition">
            Entendido, prosseguir para o SmartDog
          </Link>
        </div>
      </div>
    </div>
  );
}
