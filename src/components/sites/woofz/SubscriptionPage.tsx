"use client";

import React, { useState, useEffect, useSyncExternalStore } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { PLANS, PlanOption, TRAINERS, TESTIMONIALS } from "./types";
import { CheckoutModal } from "./CheckoutModal";
import { Star, ShieldCheck, Lock, Mail, ArrowRight, Check, Sparkles, AlertTriangle, Target } from "lucide-react";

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
    lifeStage: "Jovem",
    size: "Médio",
    pains: ["Puxar a guia", "Latidos excessivos"],
    trainingTime: "15 min/dia",
    commands: "Comandos básicos",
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
    const stage = typeof ans["life-stage"] === "string" ? stageMap[ans["life-stage"]] || ans["life-stage"] : "Jovem";

    const sizeMap: Record<string, string> = {
      small: "Pequeno (até 10kg)",
      medium: "Médio (10 a 25kg)",
      large: "Grande (+25kg)",
    };
    const size = typeof ans["size"] === "string" ? sizeMap[ans["size"]] || ans["size"] : "Médio";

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
      : ["Latidos excessivos", "Puxar a guia"];

    const timeVal = ans["time"];
    const trainingTime = timeVal ? `${timeVal} min/dia` : "15 min/dia";

    return {
      dogName,
      lifeStage: stage,
      size,
      pains: pains.length > 0 ? pains : ["Puxar a guia", "Latidos excessivos"],
      trainingTime,
      commands: ans["commands"] ? "Iniciante a Intermediário" : "Iniciante",
    };
  } catch {
    return fallback;
  }
}

export const SubscriptionPage: React.FC = () => {
  const [selectedPlan, setSelectedPlan] = useState<PlanOption>(PLANS[1]);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [activeTrainerIndex, setActiveTrainerIndex] = useState(0);

  const searchParams = useSearchParams();
  const uuid = searchParams ? searchParams.get("uuid") ?? "default" : "default";

  // Hydration-safe initial state
  const isClient = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const dogInfo = isClient ? getStoredDogInfo(uuid) : {
    dogName: "seu cão",
    lifeStage: "Jovem",
    size: "Médio",
    pains: ["Puxar a guia", "Latidos excessivos"],
    trainingTime: "15 min/dia",
    commands: "Comandos básicos",
  };

  // Temporizador persistente no storage (não reinicia a cada F5)
  const [timeLeft, setTimeLeft] = useState(600);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const TIMER_KEY = `k9_offer_expires_${uuid}`;
    let expiry = Number(localStorage.getItem(TIMER_KEY));
    const now = Date.now();

    if (!expiry || expiry < now) {
      expiry = now + 10 * 60 * 1000; // 10 minutos a partir de agora
      localStorage.setItem(TIMER_KEY, String(expiry));
    }

    const updateTimer = () => {
      const remaining = Math.max(0, Math.floor((expiry - Date.now()) / 1000));
      setTimeLeft(remaining);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [uuid]);

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return { m, s, formatted: `${m}:${s}` };
  };

  const { formatted: timerString } = formatTimer(timeLeft);

  const scrollToPlans = () => {
    const el = document.getElementById("choose-my-plan");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#4A3532] font-sans antialiased pb-16">
      {/* 1. Top Sticky Countdown Bar */}
      <div className="sticky top-0 z-40 bg-[#137230] text-white px-4 py-2.5 shadow-md flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-mono font-black text-lg sm:text-xl tracking-wider bg-black/20 px-2 py-0.5 rounded-md">
            {timerString}
          </span>
          <span className="text-xs sm:text-sm font-medium">A oferta de boas-vindas expira em</span>
        </div>
        <button
          onClick={scrollToPlans}
          className="bg-white text-[#137230] font-extrabold text-xs sm:text-sm px-3.5 py-1.5 rounded-lg hover:bg-emerald-50 transition-colors uppercase tracking-wider shadow-xs cursor-pointer"
        >
          Obter agora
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
            <ShieldCheck className="w-4 h-4 text-[#137230]" /> Plano Oficial K9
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
                  alt="Nível atual do cão"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
              <h4 className="text-xs font-medium text-gray-500">A disciplina do seu cão</h4>
              <p className="text-sm font-bold text-amber-700 mb-1">Baixo</p>
              <h4 className="text-xs font-medium text-gray-500">Nível de treino</h4>
              <p className="text-sm font-bold text-gray-800">Iniciante</p>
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
                  alt="Objetivo de treino do cão"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
              <h4 className="text-xs font-medium text-gray-500">A disciplina do seu cão</h4>
              <p className="text-sm font-bold text-[#137230] mb-1">Alto</p>
              <h4 className="text-xs font-medium text-gray-500">Nível de treino</h4>
              <p className="text-sm font-bold text-gray-800">Controlo diário</p>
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
              <Sparkles className="w-3.5 h-3.5" /> Plano Individual K9
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-[#1E201F] text-center leading-tight">
            O plano personalizado para <span className="text-[#137230]">{dogInfo.dogName}</span> está pronto!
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
                  <Target className="w-3.5 h-3.5 text-[#137230]" /> Objetivo do Treinamento:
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
                Módulos direcionados para essas causas
              </span>
            </div>
          </div>
        </section>

        {/* 4. Plan Selection Section */}
        <section id="choose-my-plan" className="space-y-4 pt-2">
          <h3 className="text-2xl font-extrabold text-[#1E201F] text-center">
            Escolha seu plano
          </h3>

          {/* Promo code countdown box */}
          <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#137230] text-white flex items-center justify-center font-bold text-sm">
                %
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-[#1E201F]">
                  O seu código promocional foi aplicado
                </h4>
                <span className="inline-flex items-center gap-1 text-xs font-black text-[#137230]">
                  <Check className="w-3.5 h-3.5" /> special61_nov26
                </span>
              </div>
            </div>

            <div className="text-right">
              <span className="font-mono font-black text-lg text-emerald-800">{timerString}</span>
              <p className="text-[10px] text-gray-500">minutos : segundos</p>
            </div>
          </div>

          {/* 3 Interactive Plans */}
          <div className="space-y-3">
            {PLANS.map((plan) => {
              const isSelected = selectedPlan.id === plan.id;
              return (
                <div
                  key={plan.id}
                  onClick={() => setSelectedPlan(plan)}
                  className={`relative p-4 rounded-2xl border-2 transition-all cursor-pointer select-none ${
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
                          {plan.promoLabel}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-lg sm:text-xl font-black text-[#1E201F]">
                        {plan.promoPrice}
                      </div>
                      <div className="text-xs text-gray-400 line-through">
                        {plan.originalPrice}
                      </div>
                    </div>
                  </div>
                </div>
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
              <p className="text-xs text-gray-500 leading-relaxed">
                Ao assinalar esta caixa, concordo com os{" "}
                <a href="https://www.woofz.com/terms-of-use/" className="underline font-semibold text-gray-700" target="_blank" rel="noreferrer">
                  Termos de Utilização
                </a>
                , a{" "}
                <a href="https://www.woofz.com/privacy-policy/" className="underline font-semibold text-gray-700" target="_blank" rel="noreferrer">
                  Política de Privacidade
                </a>{" "}
                e os Termos de Subscrição. Compreendo que esta subscrição é renovada automaticamente. Hoje será cobrado o valor promocional de <strong>{selectedPlan.promoPrice}</strong>.
              </p>
            </label>

            {/* Primary Subscription CTA */}
            <button
              onClick={() => setIsCheckoutOpen(true)}
              disabled={!agreedToTerms}
              className="w-full mt-4 py-4 px-6 rounded-2xl bg-[#137230] text-white font-black text-lg hover:bg-emerald-800 active:scale-[0.99] transition-all shadow-xl shadow-emerald-900/15 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>Assinar</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </section>

        {/* 5. Social Proof Metrics */}
        <section className="bg-gray-50 rounded-3xl p-6 border border-gray-100 text-center space-y-4">
          <div>
            <p className="text-3xl font-black text-[#137230]">12+ milhões</p>
            <p className="text-sm font-semibold text-gray-600">donos de cães a transformar o comportamento dos seus cães</p>
          </div>

          <div className="flex items-center justify-center gap-6 pt-2 border-t border-gray-200/60">
            <div className="text-left">
              <div className="flex items-center gap-1 text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-base font-extrabold text-[#1E201F] mt-0.5">
                4.6 <span className="text-xs font-normal text-gray-500">de 5</span>
              </p>
            </div>

            <div className="text-xs text-gray-500 border-l border-gray-200 pl-4 text-left">
              <span className="font-bold text-gray-800">Google Play</span> &amp;{" "}
              <span className="font-bold text-gray-800">App Store</span>
              <p className="text-[11px] text-gray-400">+531,000 avaliações de 5 estrelas</p>
            </div>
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
              Transforme passeios estressantes em momentos calmos, de cumplicidade e total controle através de passos diários de 15 minutos.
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
                title: "Desafio personalizado de disciplina K9",
                desc: "Plano adaptado à idade, raça e aos gatilhos específicos do seu cão."
              },
              {
                img: "/sites/woofz/images/subscription_k9_item7.png",
                title: "Lições curtas (15 min/dia)",
                desc: "Treino prático que cabe facilmente na sua rotina diária."
              },
              {
                img: "/sites/woofz/images/subscription_k9_item3.png",
                title: "Guia passo a passo em vídeo e texto",
                desc: "Instruções claras para cada comando, sem ambiguidades."
              },
              {
                img: "/sites/woofz/images/subscription_k9_item4.png",
                title: "Reatividade e controlo de impulsos",
                desc: "Técnicas comprovadas para lidar com latidos e puxões de trela."
              },
              {
                img: "/sites/woofz/images/subscription_k9_item8.png",
                title: "500+ lições de comportamento e obediência",
                desc: "Acesso a uma biblioteca completa de cursos e truques divertidos."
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

        {/* 8. Trainers Section */}
        <section className="space-y-4 pt-4">
          <div className="text-center">
            <h2 className="text-2xl font-black text-[#1E201F]">
              Treine com especialistas profissionais em cães
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 mt-1">
              Aceda a métodos comprovados e passos diários simples para corrigir o comportamento e construir um cão calmo e bem comportado.
            </p>
          </div>

          {/* Trainer Card */}
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
            <div className="flex flex-col sm:flex-row items-center gap-5 mb-4 text-center sm:text-left">
              <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-emerald-500 shrink-0 shadow-md">
                <Image
                  src={TRAINERS[activeTrainerIndex].imgSrc}
                  alt={TRAINERS[activeTrainerIndex].name}
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <h3 className="text-lg font-black text-[#1E201F]">
                  {TRAINERS[activeTrainerIndex].name}
                </h3>
                <p className="text-xs font-bold text-[#137230]">
                  {TRAINERS[activeTrainerIndex].credentials}
                </p>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              {TRAINERS[activeTrainerIndex].bio}
            </p>

            {/* Trainer Carousel Dots */}
            <div className="flex items-center justify-center gap-2 mt-5">
              {TRAINERS.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveTrainerIndex(i)}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    activeTrainerIndex === i
                      ? "w-7 bg-[#137230]"
                      : "w-2.5 bg-gray-300 hover:bg-gray-400"
                  }`}
                  aria-label={`Ver treinador ${i + 1}`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* 9. Testimonials Carousel */}
        <section className="space-y-4 pt-4">
          <h3 className="text-2xl font-extrabold text-[#1E201F] text-center">
            Inspire-se em <strong className="text-[#137230]">nossos usuários</strong>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {TESTIMONIALS.slice(0, 4).map((review, idx) => (
              <div
                key={idx}
                className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-sm text-[#1E201F]">{review.title}</span>
                    <div className="flex text-amber-400">
                      {[...Array(review.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed italic">
                    &ldquo;{review.text}&rdquo;
                  </p>
                </div>
                <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-100 text-[11px] text-gray-400">
                  <span>{review.author}</span>
                  <span className="font-semibold">{review.source}</span>
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs text-center text-gray-400">
            Avaliações selecionadas de usuários da App Store e do Google Play
          </p>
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
              Garanta o desconto de 61% de boas-vindas antes que o tempo expire.
            </p>
          </div>

          <button
            onClick={() => setIsCheckoutOpen(true)}
            className="w-full max-w-sm mx-auto py-4 px-6 rounded-2xl bg-[#137230] text-white font-black text-lg hover:bg-emerald-800 transition-all shadow-lg shadow-emerald-900/10 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Assinar agora por {selectedPlan.promoPrice}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </section>

        {/* 11. Security and Trust Section */}
        <footer className="pt-6 border-t border-gray-200/60 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-gray-600">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-5 h-5 text-[#137230] shrink-0" />
              <div>
                <h4 className="font-bold text-gray-800 mb-0.5">Suas informações estão seguras</h4>
                <p className="text-[11px] text-gray-500">Usamos suas informações apenas de acordo com nossa política de privacidade.</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Lock className="w-5 h-5 text-[#137230] shrink-0" />
              <div>
                <h4 className="font-bold text-gray-800 mb-0.5">Checkout seguro</h4>
                <p className="text-[11px] text-gray-500">Informações criptografadas e transmitidas sob protocolo SSL de 256 bits.</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Mail className="w-5 h-5 text-[#137230] shrink-0" />
              <div>
                <h4 className="font-bold text-gray-800 mb-0.5">Ajuda e Suporte</h4>
                <p className="text-[11px] text-gray-500">Dúvidas? Entre em contato pelo e-mail suporte@smartdog.com a qualquer momento.</p>
              </div>
            </div>
          </div>

          <div className="text-center text-[11px] text-gray-400 pt-4 border-t border-gray-100">
            <p>
              Ao continuar, você concorda com os{" "}
              <span className="underline cursor-pointer">
                Termos de Uso
              </span>{" "}
              |{" "}
              <span className="underline cursor-pointer">
                Política de Privacidade
              </span>
            </p>
            <p className="mt-1">SmartDog 2026 © Todos os direitos reservados.</p>
          </div>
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
