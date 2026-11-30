import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Lock } from 'lucide-react';

export default function PoliticaPrivacidadePage() {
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
            <Lock className="w-3.5 h-3.5" /> Conformidade LGPD (Lei nº 13.709/2018)
          </div>
          <h1 className="text-3xl font-black text-[#1E201F] tracking-tight">Política de Privacidade</h1>
          <p className="text-xs text-gray-500">Última atualização: Novembro de 2026</p>
        </div>

        <div className="space-y-6 text-sm text-[#4A4543] leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E201F]">1. Compromisso com a sua Privacidade</h2>
            <p>
              A <strong>SmartDog</strong> respeita a privacidade de seus usuários e atua em estrita conformidade com a Lei Geral de Proteção de Dados Pessoais (LGPD — Lei nº 13.709/2018). Este documento descreve de forma clara e transparente como tratamos, armazenamos e protegemos seus dados.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E201F]">2. Quais Dados Coletamos e Por Quê</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Nome e E-mail:</strong> necessários para emitir a cobrança Pix, identificar o comprador e enviar o e-mail transacional com o link para download do Manual em PDF.</li>
              <li><strong>Telefone / WhatsApp (opcional):</strong> utilizado exclusivamente para comunicações pertinentes ao pedido e suporte ao cliente.</li>
              <li><strong>Respostas do Quiz de Treinamento:</strong> (fase de vida, porte e desafios do cão) utilizadas única e exclusivamente para personalizar as recomendações e cronograma exibidos em tela.</li>
              <li><strong>Parâmetros de Acesso e Navegação:</strong> informações técnicas mínimas e UTMs para mensuração de desempenho de campanhas publicitárias.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E201F]">3. Bases Legais para o Tratamento</h2>
            <p>
              O tratamento de dados é realizado fundamentado no <strong>Artigo 7º da LGPD</strong>:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Execução de Contrato:</strong> para entrega dos materiais e liberação do acesso contratado;</li>
              <li><strong>Cumprimento de Obrigação Legal e Fiscal:</strong> para registro de transações comerciais;</li>
              <li><strong>Legítimo Interesse:</strong> para prevenção a fraudes e garantia da segurança das transações.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E201F]">4. Compartilhamento Estritamente Necessário</h2>
            <p>
              <strong>Jamais comercializamos ou cedemos seus dados a terceiros para fins publicitários.</strong> O compartilhamento ocorre apenas com prestadores essenciais para a operação:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Brevo (Sendinblue):</strong> provedor de e-mail transacional para envio seguro do link do manual;</li>
              <li><strong>Instituição de Pagamento Credenciada:</strong> para geração e liquidação do QR Code Pix;</li>
              <li><strong>Supabase Inc.:</strong> infraestrutura de banco de dados em nuvem com criptografia de ponta a ponta.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E201F]">5. Seus Direitos como Titular (Art. 18 LGPD)</h2>
            <p>
              A qualquer momento, você pode requisitar de forma facilitada e gratuita: confirmação da existência de tratamento, acesso aos dados, correção de dados incompletos ou inexatos, anonimização, bloqueio ou eliminação de dados desnecessários, além da revogação de qualquer consentimento previamente fornecido.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E201F]">6. Canal do Encarregado de Dados (DPO)</h2>
            <p>
              Para exercer seus direitos de privacidade ou esclarecer qualquer dúvida sobre o tratamento dos seus dados, entre em contato com nosso responsável:
            </p>
            <div className="p-3 bg-[#FDF9F4] rounded-xl border border-[#F5EAE0] font-semibold text-[#E87A38]">
              privacidade@smartdog.com ou suporte@smartdog.com
            </div>
          </section>
        </div>

        <div className="border-t border-gray-100 pt-6 text-center">
          <Link href="/subscriptions_k9" className="inline-flex items-center justify-center rounded-xl bg-[#137230] px-6 py-3 font-bold text-white text-sm hover:bg-[#137230]/90 transition">
            Voltar para o SmartDog
          </Link>
        </div>
      </div>
    </div>
  );
}
