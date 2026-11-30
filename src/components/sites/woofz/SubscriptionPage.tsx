"use client";

import React, { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PLANS, PlanOption } from "./types";
import { CheckoutModal } from "./CheckoutModal";
import { ShieldCheck, ArrowRight, Sparkles, AlertTriangle, Target } from "lucide-react";

interface PersonalizedData {
  dogName: string;
  lifeStage: string;
  size: string;
  pains: string[];
  trainingTime: string;
  commands: string;
}

const noopSubscribe = () => () => {};

function getStoredDogInfo(uuid: string): PersonalizedData {
  const fallback: PersonalizedData = {
    dogName: "seu cão",
    lifeStage: "Não informado",
    size: "Não informado",
    pains: ["A definir após avaliação"],
    trainingTime: "Não informado",
    commands: "Não informado",
  };
  if (typeof window === "undefined") return fallback;
  try {
    const rawAnswers = sessionStorage.getItem(`k9_answers_${uuid}`) || sessionStorage.getItem(`k9:k9-lead-quiz:${uuid}`);
    if (!rawAnswers) return fallback;
    const parsed = JSON.parse(rawAnswers);
    const ans = parsed.answers || parsed;
    
    const dogName = typeof ans["dog-name"] === "string" && ans["dog-name"].trim() ? ans["dog-name"].trim() : "seu cão";
    
    const stageMap: Record<string, string> = {
      puppy: "Filhote (até 6m)",
      young: "Jovem (6m a 2 anos)",
      adult: "Adulto (2 a 7 anos)",
      senior: "Sênior (+7 anos)",
    };
    const stage = typeof ans["life-stage"] === "string" ? stageMap[ans["life-stage"]] || ans["life-stage"] : "Não informado";

    const sizeMap: Record<string, string> = {
      small: "Pequeno (até 10kg)",
      medium: "Médio (10 a 25kg)",
      large: "Grande (+25kg)",
    };
    const size = typeof ans["size"] === "string" ? sizeMap[ans["size"]] || ans["size"] : "Não informado";

    const painMap: Record<string, string> = {
      "leash-pulling": "Puxar a guia",
      "excessive-barking": "Latidos excessivos",
      "potty-issues": "Xixi e cocô fora do lugar",
      "biting-chewing": "Mordidas e destruição",
      "separation-anxiety": "Ansiedade de separação",
      "jumping-guests": "Pular nas visitas",
    };
    const rawPains = ans["pains"] || ans["behaviors"] || [];
    const pains = Array.isArray(rawPains)
      ? rawPains.map((p: string) => painMap[p] || p)
      : ["A definir após avaliação"];

    const timeVal = ans["time"];
    const trainingTime = ({
      '10': '10 min/dia',
      '15-20': '15–20 min/dia',
      '30': '30+ min/dia',
    } as Record<string, string>)[String(timeVal)] || "Não informado";

    return {
      dogName,
      lifeStage: stage,
      size,
      pains: pains.length > 0 ? pains : ["A definir após avaliação"],
      trainingTime,
      commands: ({
        none: "Ainda não executa comandos",
        "sit-stay": "Senta e fica",
        "basic-street-fail": "Comandos básicos; dificuldade na rua",
        "inside-only": "Obedece melhor dentro de casa",
      } as Record<string, string>)[String(ans["commands"])] || "Não informado",
    };
  } catch {
    return fallback;
  }
}

export const SubscriptionPage: React.FC = () => {
  const [selectedPlan, setSelectedPlan] = useState<PlanOption>(PLANS[1]);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const searchParams = useSearchParams();
  const uuid = searchParams ? searchParams.get("uuid") ?? "default" : "default";

  // Hydration-safe initial state
  const isClient = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const dogInfo = isClient ? getStoredDogInfo(uuid) : {
    dogName: "seu cão",
    lifeStage: "Não informado",
    size: "Não informado",
    pains: ["A definir após avaliação"],
    trainingTime: "Não informado",
    commands: "Não informado",
  };



  const scrollToPlans = () => {
    const el = document.getElementById("choose-my-plan");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#4A3532] font-sans antialiased pb-16">
      {/* Barra fixa sem cronômetro artificial. */}
      <div className="sticky top-0 z-40 flex items-center justify-between bg-[#137230] px-4 py-2.5 text-white shadow-md">
        <span className="text-xs font-semibold sm:text-sm">Seu resumo de treino está pronto</span>
        <button
          type="button"
          onClick={scrollToPlans}
          className="cursor-pointer rounded-lg bg-white px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider text-[#137230] shadow-xs transition-colors hover:bg-emerald-50 sm:text-sm"
        >
          Ver planos
        </button>
      </div>

      {/* Main Container */}
      <main className="max-w-xl mx-auto px-4 pt-6 space-y-8">
        {/* Header Logo SmartDog */}
        <header className="flex items-center justify-between py-2 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Image
              src="/brand/smartdog/logo-avatar.jpg"
              alt="SmartDog"
              width={34}
              height={34}
              className="rounded-full"
            />
            <span className="text-2xl font-black tracking-tight text-[#1E201F]">
              smart<span className="text-[#F29A52]">dog</span>
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
            <ShieldCheck className="w-4 h-4 text-[#137230]" /> Plano SmartDog
          </div>
        </header>

        {/* Banner SmartDog de Apoio Visual */}
        <div className="relative w-full rounded-2xl overflow-hidden shadow-xs border border-orange-100">
          <Image
            src="/brand/smartdog/hero-banner.jpg"
            alt="SmartDog - Um cão calmo e obediente começa aqui"
            width={600}
            height={200}
            priority
            className="w-full object-cover"
          />
        </div>

        {/* 2. Before & After Visual Comparison */}
        <section className="bg-gradient-to-b from-gray-50 to-white rounded-3xl p-5 border border-gray-100 shadow-xs">
          <div className="grid grid-cols-2 gap-3 items-center relative">
            {/* Agora Card */}
            <div className="bg-white p-3 sm:p-4 rounded-2xl border border-gray-200 shadow-xs flex flex-col items-center text-center">
              <span className="inline-block bg-gray-100 text-gray-700 text-[11px] font-bold px-2 py-0.5 rounded-full mb-2">
                Agora
              </span>
              <div className="relative w-28 h-28 sm:w-36 sm:h-36 mb-2">
                <Image
                  src="/sites/woofz/images/intermediate.png"
                  alt="Ilustração do ponto de partida do treino"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
              <h4 className="text-xs font-medium text-gray-500">Ponto de partida informado</h4>
              <p className="text-sm font-bold text-amber-700 mb-1">{dogInfo.commands}</p>
              <h4 className="text-xs font-medium text-gray-500">Principais desafios</h4>
              <p className="text-sm font-bold text-gray-800">{dogInfo.pains.join(", ")}</p>
            </div>

            {/* Central Arrow */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none">
              <div className="w-8 h-8 rounded-full bg-white shadow-md border border-gray-200 flex items-center justify-center text-emerald-600">
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>

            {/* O seu objetivo Card */}
            <div className="bg-emerald-50/50 p-3 sm:p-4 rounded-2xl border border-emerald-200 shadow-xs flex flex-col items-center text-center">
              <span className="inline-block bg-[#137230] text-white text-[11px] font-bold px-2 py-0.5 rounded-full mb-2">
                O seu objetivo
              </span>
              <div className="relative w-28 h-28 sm:w-36 sm:h-36 mb-2">
                <Image
                  src="/sites/woofz/images/advanced.png"
                  alt="Ilustração de um objetivo de treino"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
              <h4 className="text-xs font-medium text-gray-500">Rotina informada</h4>
              <p className="text-sm font-bold text-[#137230] mb-1">{dogInfo.trainingTime}</p>
              <h4 className="text-xs font-medium text-gray-500">Próximo objetivo</h4>
              <p className="text-sm font-bold text-gray-800">Treino gradual e consistente</p>
            </div>
          </div>

          <p className="text-[11px] text-gray-400 text-center mt-4 leading-snug">
            *Representação visual dos objetivos de treino. Os resultados variam de acordo com o temperamento do seu cão e a consistência diária.
          </p>
        </section>

        {/* 3. Personalized K9 Challenge Ready Card com dados reais do cão */}
        <section className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
          <div className="flex items-center justify-center gap-2 mb-1">
            <span className="bg-emerald-100 text-[#137230] text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Resumo do perfil do cão
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-[#1E201F] text-center leading-tight">
            As respostas sobre <span className="text-[#137230]">{dogInfo.dogName}</span> ajudam a orientar o treino
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-center">
            <div className="bg-gray-50 border border-gray-100 rounded-xl p-2.5">
              <span className="text-[11px] font-bold text-gray-500 uppercase">Porte</span>
              <p className="text-xs font-black text-[#1E201F] mt-0.5">{dogInfo.size}</p>
            </div>
            <div className="bg-gray-50 border border-gray-100 rounded-xl p-2.5">
              <span className="text-[11px] font-bold text-gray-500 uppercase">Fase</span>
              <p className="text-xs font-black text-[#1E201F] mt-0.5">{dogInfo.lifeStage}</p>
            </div>
            <div className="bg-gray-50 border border-gray-100 rounded-xl p-2.5">
              <span className="text-[11px] font-bold text-gray-500 uppercase">Rotina</span>
              <p className="text-xs font-black text-[#137230] mt-0.5">{dogInfo.trainingTime}</p>
            </div>
            <div className="bg-gray-50 border border-gray-100 rounded-xl p-2.5">
              <span className="text-[11px] font-bold text-gray-500 uppercase">Nível</span>
              <p className="text-xs font-black text-[#1E201F] mt-0.5">{dogInfo.commands}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="bg-emerald-50/60 border border-emerald-100 rounded-2xl p-4 flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                  <Target className="w-3.5 h-3.5 text-[#137230]" /> Objetivo geral de treino:
                </h4>
                <p className="text-sm font-bold text-[#1E201F]">
                  Cão focado, obediente e calmo na guia e em casa
                </p>
              </div>
              <span className="text-xs text-emerald-800 font-semibold mt-2">
                Metodologia K9 com reforço positivo
              </span>
            </div>

            <div className="bg-amber-50/60 border border-amber-100 rounded-2xl p-4 flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> Dificuldades Prioritárias:
                </h4>
                <p className="text-sm font-bold text-[#1E201F]">
                  {dogInfo.pains.join(", ")}
                </p>
              </div>
              <span className="text-xs text-amber-800 font-semibold mt-2">
                Temas selecionados a partir das suas respostas
              </span>
            </div>
          </div>
        </section>

        {/* 4. Plan Selection Section */}
        <section id="choose-my-plan" className="space-y-4 pt-2">
          <h3 className="text-2xl font-extrabold text-[#1E201F] text-center">
            Escolha seu plano
          </h3>

          {/* Condições de compra */}
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#137230] text-sm font-bold text-white">✓</div>
            <div>
              <h4 className="text-sm font-bold text-[#1E201F]">Pagamento único</h4>
              <p className="text-xs text-gray-600">Sem renovação automática ou cobranças futuras.</p>
            </div>
          </div>

          {/* 3 Interactive Plans */}
          <div className="space-y-3">
            {PLANS.map((plan) => {
              const isSelected = selectedPlan.id === plan.id;
              return (
                <button
                  type="button"
                  key={plan.id}
                  onClick={() => setSelectedPlan(plan)}
                  aria-pressed={isSelected}
                  className={`relative w-full p-4 text-left rounded-2xl border-2 transition-all cursor-pointer select-none ${
                    isSelected
                      ? "border-[#137230] bg-emerald-50/30 shadow-md ring-2 ring-emerald-500/10"
                      : "border-gray-200 bg-white hover:border-gray-300"
                  }`}
                >
                  {plan.isPopular && (
                    <span className="absolute -top-3 left-6 bg-[#137230] text-white text-[11px] font-black uppercase tracking-wider px-3 py-0.5 rounded-full shadow-xs">
                      Mais Popular
                    </span>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                          isSelected
                            ? "border-[#137230] bg-[#137230]"
                            : "border-gray-300 bg-white"
                        }`}
                      >
                        {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>

                      <div>
                        <h4 className="text-base font-bold text-[#1E201F]">{plan.title}</h4>
                        {plan.subtitle && (
                          <p className="text-xs text-gray-500">{plan.subtitle}</p>
                        )}
                        <p className="text-xs font-semibold text-emerald-700 mt-0.5">
                          {plan.accessLabel}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-lg sm:text-xl font-black text-[#1E201F]">
                        {plan.priceLabel}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Compliance Checkbox */}
          <div className="pt-2">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-gray-300 text-[#137230] focus:ring-emerald-500 cursor-pointer"
              />
              <p className="text-xs leading-relaxed text-gray-600">
                Confirmo que estou comprando o acesso por <strong>{selectedPlan.periodText}</strong> pelo valor total de <strong>{selectedPlan.priceLabel}</strong>. Esta é uma compra única, sem renovação automática. Concordo com os <Link href="/termos-de-uso" target="_blank" className="underline text-emerald-800 hover:text-emerald-950 font-semibold">Termos de Uso</Link> e a <Link href="/politica-de-privacidade" target="_blank" className="underline text-emerald-800 hover:text-emerald-950 font-semibold">Política de Privacidade</Link>.
              </p>
            </label>

            {/* Primary Subscription CTA */}
            <button
              onClick={() => setIsCheckoutOpen(true)}
              disabled={!agreedToTerms}
              className="w-full mt-4 py-4 px-6 rounded-2xl bg-[#137230] text-white font-black text-lg hover:bg-emerald-800 active:scale-[0.99] transition-all shadow-xl shadow-emerald-900/15 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>Comprar agora</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </section>

        {/* 6. Hero Banner */}
        <section className="rounded-3xl overflow-hidden border border-gray-100 shadow-sm bg-white">
          <div className="relative w-full h-56 sm:h-72">
            <Image
              src="/sites/woofz/images/dog_owners.png"
              alt="Donos de cães felizes com treino K9"
              fill
              className="object-cover"
            />
          </div>
          <div className="p-5 text-center">
            <h2 className="text-xl font-black text-[#1E201F]">
              🐕🌳 Construa disciplina real e obediência confiável
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              Trabalhe a convivência e os passeios com atividades graduais, respeitando o ritmo do seu cão.
            </p>
          </div>
        </section>

        {/* 7. What You Get */}
        <section className="space-y-4">
          <h2 className="text-2xl font-black text-[#1E201F] text-center">
            O que você recebe
          </h2>

          <div className="space-y-3">
            {[
              {
                img: "/sites/woofz/images/subscription_k9_item1.png",
                title: "Resumo de treino organizado por etapas",
                desc: "Organização baseada nas respostas e nos desafios informados no questionário."
              },
              {
                img: "/sites/woofz/images/subscription_k9_item7.png",
                title: "Sessões ajustadas à sua rotina",
                desc: "Sugestões de atividades conforme o tempo diário informado no questionário."
              },
              {
                img: "/sites/woofz/images/subscription_k9_item3.png",
                title: "Orientações passo a passo",
                desc: "Instruções organizadas para facilitar a prática dos exercícios."
              },
              {
                img: "/sites/woofz/images/subscription_k9_item4.png",
                title: "Reatividade e controlo de impulsos",
                desc: "Orientações para trabalhar latidos, passeios e outros comportamentos do dia a dia."
              },
              {
                img: "/sites/woofz/images/subscription_k9_item8.png",
                title: "Orientações de comportamento e obediência",
                desc: "Conteúdo prático para apoiar a rotina de treino do seu cão."
              }
            ].map((item, idx) => (
              <div
                key={idx}
                className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-gray-100 shadow-xs"
              >
                <div className="relative w-16 h-16 sm:w-20 sm:h-20 shrink-0">
                  <Image
                    src={item.img}
                    alt={item.title}
                    fill
                    className="object-contain"
                  />
                </div>
                <div>
                  <h4 className="text-sm sm:text-base font-bold text-[#1E201F]">
                    {item.title}
                  </h4>
                  <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 10. Secondary CTA Section with dog image */}
        <section className="bg-emerald-50/50 rounded-3xl p-6 border border-emerald-100 text-center space-y-4">
          <div className="relative w-32 h-32 mx-auto">
            <Image
              src="/sites/woofz/images/dog.png"
              alt="Cão alegre"
              fill
              className="object-contain"
            />
          </div>

          <div>
            <h3 className="text-xl font-extrabold text-[#1E201F]">
              Comece a transformar o comportamento do seu cão hoje mesmo
            </h3>
            <p className="text-xs text-gray-600 mt-1 max-w-sm mx-auto">
              Escolha o período de acesso e confira o valor total antes de continuar.
            </p>
          </div>

          <button
            onClick={() => setIsCheckoutOpen(true)}
            className="w-full max-w-sm mx-auto py-4 px-6 rounded-2xl bg-[#137230] text-white font-black text-lg hover:bg-emerald-800 transition-all shadow-lg shadow-emerald-900/10 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Comprar agora por {selectedPlan.priceLabel}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </section>

        {/* Informações comerciais */}
        <footer className="border-t border-gray-200/60 pt-6 text-center text-[11px] text-gray-500 space-y-2">
          <p>Compra única, sem renovação automática. O valor total é exibido antes de continuar.</p>
          <div className="flex items-center justify-center gap-4 text-xs font-medium">
            <Link href="/termos-de-uso" className="text-gray-600 hover:text-emerald-800 underline">
              Termos de Uso
            </Link>
            <span>•</span>
            <Link href="/politica-de-privacidade" className="text-gray-600 hover:text-emerald-800 underline">
              Política de Privacidade (LGPD)
            </Link>
          </div>
          <p className="mt-2 text-gray-400">SmartDog 2026 © Todos os direitos reservados.</p>
        </footer>
      </main>

      {/* Interactive Checkout Modal */}
      <CheckoutModal
        plan={selectedPlan}
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
      />
    </div>
  );
};
