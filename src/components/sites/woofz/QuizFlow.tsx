"use client";

import React, { useState, useEffect } from "react";
import { QuizAnswers } from "./types";
import { ScratchCard } from "./ScratchCard";
import { ChevronLeft, Check } from "lucide-react";

interface QuizFlowProps {
  onFinish: (answers: QuizAnswers) => void;
  onSkipToPaywall: () => void;
}

export const QuizFlow: React.FC<QuizFlowProps> = ({ onFinish, onSkipToPaywall }) => {
  const [step, setStep] = useState(1);
  const totalSteps = 27;

  // User state
  const [answers, setAnswers] = useState<QuizAnswers>({
    age: "1 a 2 anos",
    sex: "Macho",
    breed: "Pastor-alemão",
    challenges: ["Melhorar a disciplina"],
    leashPulling: "Sim, com frequência",
    walkBehavior: "Ignora os comandos",
    aggression: "Às vezes em situações específicas",
    triggers: "Outros cães",
    focusIssues: ["Latidos"],
    homeDifference: "Sim",
    homeTriggers: "Campainha",
    rewards: "Sim, com frequência",
    ignoreCommands: "Às vezes",
    basicCommands: ["Senta", "Nome"],
    intermediateCommands: [],
    advancedCommands: [],
    email: ""
  });

  // Search breed state
  const [breedSearch, setBreedSearch] = useState("");

  // Animated progress in prepare_flow
  const [analysisProgress, setAnalysisProgress] = useState(10);
  const [miniQuestionAnswered, setMiniQuestionAnswered] = useState(false);

  useEffect(() => {
    if (step === 25) {
      const interval = setInterval(() => {
        setAnalysisProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            setTimeout(() => setStep(26), 800);
            return 100;
          }
          return prev + 15;
        });
      }, 500);
      return () => clearInterval(interval);
    }
  }, [step]);

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      onFinish(answers);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const toggleMultiSelect = (
    key: "challenges" | "focusIssues" | "basicCommands" | "intermediateCommands" | "advancedCommands",
    val: string
  ) => {
    const list = answers[key] || [];
    if (list.includes(val)) {
      setAnswers({ ...answers, [key]: list.filter((item) => item !== val) });
    } else {
      setAnswers({ ...answers, [key]: [...list, val] });
    }
  };

  const progressPercent = Math.min(100, Math.round((step / totalSteps) * 100));

  const breeds = [
    "Pastor-alemão",
    "Pastor-belga Malinois",
    "Dobermann",
    "Rottweiler",
    "Pit Bull Terrier Americano",
    "Pastor-belga Tervueren",
    "Beagle",
    "Schnauzer gigante",
    "Border Collie",
    "Labrador Retriever",
    "Golden Retriever",
    "Bulldog Francês",
    "Poodle",
    "Yorkshire Terrier",
    "Sem raça definida (SRD)"
  ];

  const filteredBreeds = breedSearch
    ? breeds.filter((b) => b.toLowerCase().includes(breedSearch.toLowerCase()))
    : breeds;

  return (
    <div className="min-h-screen bg-white text-[#4A3532] flex flex-col font-sans">
      {/* Quiz Top Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-gray-100 px-4 py-3">
        <div className="max-w-md mx-auto flex items-center justify-between">
          {step > 1 ? (
            <button
              onClick={handleBack}
              className="p-1 rounded-full text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors cursor-pointer"
              aria-label="Voltar"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          ) : (
            <div className="w-6" />
          )}

          <h1 className="text-xl font-black text-[#1E201F] tracking-tight">Woofz</h1>

          <button
            onClick={onSkipToPaywall}
            className="text-xs font-semibold text-emerald-800 hover:underline cursor-pointer"
          >
            Ver Planos
          </button>
        </div>

        {/* Dynamic Progress Bar */}
        <div className="w-full max-w-md mx-auto mt-2 h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#137230] transition-all duration-300 ease-out rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      {/* Main Step Content */}
      <main className="flex-1 max-w-md w-full mx-auto p-4 sm:p-6 flex flex-col justify-between">
        {/* Step 1: dog_age_k9 */}
        {step === 1 && (
          <div className="space-y-6 animate-in fade-in">
            <div className="text-center">
              <span className="text-xs font-bold text-[#137230] uppercase tracking-wider">
                Desafio personalizado de disciplina K9
              </span>
              <h2 className="text-2xl font-black text-[#1E201F] mt-1">Seu cão é:</h2>
              <p className="text-xs text-gray-500 mt-1">
                Faça o teste e adquira um plano que funcione para o seu cão
              </p>
            </div>

            <div className="space-y-3">
              {[
                { label: "0 a 6 meses", sub: "Filhote" },
                { label: "6 a 12 meses", sub: "Jovem" },
                { label: "1 a 2 anos", sub: "Jovem adulto" },
                { label: "2 a 7 anos", sub: "Adulto" },
                { label: "Mais de 7 anos", sub: "Sênior" }
              ].map((opt) => (
                <button
                  key={opt.label}
                  onClick={() => {
                    setAnswers({ ...answers, age: opt.label });
                    handleNext();
                  }}
                  className={`w-full p-4 rounded-2xl border-2 text-left flex items-center justify-between transition-all cursor-pointer ${
                    answers.age === opt.label
                      ? "border-[#137230] bg-emerald-50/40 shadow-xs"
                      : "border-gray-100 bg-white hover:border-gray-200"
                  }`}
                >
                  <div>
                    <span className="text-base font-bold text-[#1E201F]">{opt.label}</span>
                    <span className="block text-xs text-gray-400">{opt.sub}</span>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      answers.age === opt.label
                        ? "border-[#137230] bg-[#137230]"
                        : "border-gray-300"
                    }`}
                  >
                    {answers.age === opt.label && <Check className="w-3 h-3 text-white" />}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: dog_sex_k9 */}
        {step === 2 && (
          <div className="space-y-6 animate-in fade-in">
            <h2 className="text-2xl font-black text-[#1E201F] text-center">
              Qual é o sexo do seu cão?
            </h2>

            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Fêmea", icon: "🌸" },
                { label: "Macho", icon: "🐾" }
              ].map((opt) => (
                <button
                  key={opt.label}
                  onClick={() => {
                    setAnswers({ ...answers, sex: opt.label });
                    handleNext();
                  }}
                  className={`p-6 rounded-2xl border-2 flex flex-col items-center gap-3 transition-all cursor-pointer ${
                    answers.sex === opt.label
                      ? "border-[#137230] bg-emerald-50/40 shadow-sm"
                      : "border-gray-100 bg-white hover:border-gray-200"
                  }`}
                >
                  <span className="text-4xl">{opt.icon}</span>
                  <span className="text-lg font-bold text-[#1E201F]">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: dog_breed_k9 */}
        {step === 3 && (
          <div className="space-y-4 animate-in fade-in">
            <h2 className="text-2xl font-black text-[#1E201F] text-center">
              Qual é a raça do seu cão?
            </h2>

            <div>
              <input
                type="text"
                placeholder="Selecione ou digite a raça..."
                value={breedSearch}
                onChange={(e) => setBreedSearch(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-gray-200 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
              {filteredBreeds.map((breed) => (
                <button
                  key={breed}
                  onClick={() => setAnswers({ ...answers, breed })}
                  className={`w-full px-4 py-3 rounded-xl border text-left text-sm font-semibold transition-all cursor-pointer ${
                    answers.breed === breed
                      ? "border-[#137230] bg-emerald-50 text-[#137230]"
                      : "border-gray-100 bg-white hover:bg-gray-50 text-gray-800"
                  }`}
                >
                  {breed}
                </button>
              ))}
            </div>

            <div className="pt-2">
              <button
                onClick={handleNext}
                disabled={!answers.breed}
                className="w-full py-4 rounded-xl bg-[#137230] text-white font-bold text-base hover:bg-emerald-800 transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
              >
                Continuar com {answers.breed || "selecionada"}
              </button>
              <button
                onClick={() => {
                  setAnswers({ ...answers, breed: "Sem raça definida (SRD)" });
                  handleNext();
                }}
                className="w-full mt-2 py-2 text-xs text-gray-500 hover:text-gray-800 font-semibold text-center cursor-pointer"
              >
                Eu não sei a raça do meu cão
              </button>
            </div>
          </div>
        )}

        {/* Step 4: urge_k9 */}
        {step === 4 && (
          <div className="space-y-6 text-center animate-in fade-in py-4">
            <h2 className="text-2xl font-black text-[#1E201F]">
              Junte-se a <span className="text-[#137230]">mais de 12M</span> donos de cães
            </h2>
            <p className="text-sm text-gray-600">Que corrigiram o comportamento sem força</p>

            <div className="bg-emerald-50/70 p-6 rounded-3xl border border-emerald-100 my-4">
              <span className="text-4xl mb-2 inline-block">🐕</span>
              <p className="text-base font-extrabold text-emerald-900 leading-snug">
                Não existem <strong className="underline">cães maus</strong>, apenas{" "}
                <strong className="underline">treinamento inadequado</strong>.
              </p>
            </div>

            <button
              onClick={handleNext}
              className="w-full py-4 rounded-xl bg-[#137230] text-white font-bold text-base hover:bg-emerald-800 transition-colors shadow-md cursor-pointer"
            >
              Continuar
            </button>
          </div>
        )}

        {/* Step 5: challenges_k9 */}
        {step === 5 && (
          <div className="space-y-4 animate-in fade-in">
            <div className="text-center">
              <h2 className="text-2xl font-black text-[#1E201F]">
                Qual é o seu principal objetivo para o seu cão?
              </h2>
              <p className="text-xs text-gray-500 mt-1">Selecione todas as opções aplicáveis</p>
            </div>

            <div className="space-y-3">
              {[
                { label: "Melhorar a disciplina", icon: "🎓" },
                { label: "Corrigir maus hábitos e melhorar a obediência", icon: "🐶" },
                { label: "Ter um cão mais calmo", icon: "😌" },
                { label: "Outro", icon: "🧩" }
              ].map((opt) => {
                const isChecked = (answers.challenges || []).includes(opt.label);
                return (
                  <button
                    key={opt.label}
                    onClick={() => toggleMultiSelect("challenges", opt.label)}
                    className={`w-full p-4 rounded-2xl border-2 text-left flex items-center justify-between transition-all cursor-pointer ${
                      isChecked
                        ? "border-[#137230] bg-emerald-50/40"
                        : "border-gray-100 bg-white hover:border-gray-200"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{opt.icon}</span>
                      <span className="text-sm font-bold text-gray-800">{opt.label}</span>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-md border flex items-center justify-center ${
                        isChecked ? "border-[#137230] bg-[#137230]" : "border-gray-300"
                      }`}
                    >
                      {isChecked && <Check className="w-3.5 h-3.5 text-white" />}
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              onClick={handleNext}
              disabled={(answers.challenges || []).length === 0}
              className="w-full mt-4 py-4 rounded-xl bg-[#137230] text-white font-bold text-base hover:bg-emerald-800 transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
            >
              Continuar
            </button>
          </div>
        )}

        {/* Step 6: urge_1_k9 */}
        {step === 6 && (
          <div className="space-y-6 text-center animate-in fade-in py-6">
            <span className="text-4xl">🌟</span>
            <h2 className="text-2xl font-black text-[#1E201F]">
              Esse é um ótimo ponto de partida!
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed max-w-xs mx-auto">
              O <strong>Desafio de Disciplina K9</strong> ajuda você a{" "}
              <strong className="text-[#137230]">corrigir maus hábitos</strong> para ganhar mais controle passo a passo.
            </p>

            <button
              onClick={handleNext}
              className="w-full py-4 rounded-xl bg-[#137230] text-white font-bold text-base hover:bg-emerald-800 transition-colors shadow-md cursor-pointer"
            >
              Continuar
            </button>
          </div>
        )}

        {/* Step 7: leash_pulling_k9 */}
        {step === 7 && (
          <div className="space-y-6 animate-in fade-in">
            <h2 className="text-2xl font-black text-[#1E201F] text-center">
              O seu cão puxa a trela?
            </h2>

            <div className="space-y-3">
              {[
                { label: "Sim, com frequência", icon: "✅" },
                { label: "Às vezes", icon: "🤷‍♂️" },
                { label: "Não", icon: "❌" }
              ].map((opt) => (
                <button
                  key={opt.label}
                  onClick={() => {
                    setAnswers({ ...answers, leashPulling: opt.label });
                    handleNext();
                  }}
                  className={`w-full p-4 rounded-2xl border-2 flex items-center justify-between transition-all cursor-pointer ${
                    answers.leashPulling === opt.label
                      ? "border-[#137230] bg-emerald-50/40"
                      : "border-gray-100 bg-white hover:border-gray-200"
                  }`}
                >
                  <span className="text-base font-bold text-gray-800">{opt.label}</span>
                  <span className="text-2xl">{opt.icon}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 8: urge_leash_k9 */}
        {step === 8 && (
          <div className="space-y-6 text-center animate-in fade-in py-6">
            <span className="text-4xl">💡</span>
            <h2 className="text-2xl font-black text-[#1E201F]">Você sabia?</h2>
            <p className="text-sm text-gray-600 leading-relaxed max-w-xs mx-auto">
              Puxar a trela geralmente não é apenas sobre a trela — é um sinal de excitação ou falta de estrutura. Sem orientação clara, os cães tendem a assumir o controle durante os passeios.
            </p>

            <button
              onClick={handleNext}
              className="w-full py-4 rounded-xl bg-[#137230] text-white font-bold text-base hover:bg-emerald-800 transition-colors shadow-md cursor-pointer"
            >
              Continuar
            </button>
          </div>
        )}

        {/* Step 9: during_walk_k9 */}
        {step === 9 && (
          <div className="space-y-4 animate-in fade-in">
            <h2 className="text-2xl font-black text-[#1E201F] text-center">
              O que normalmente acontece durante os passeios?
            </h2>

            <div className="space-y-3">
              {[
                { label: "Ignora os comandos", icon: "👀" },
                { label: "Fica demasiado excitado", icon: "🤪" },
                { label: "Reage a pessoas ou outros cães", icon: "🐶" },
                { label: "Os passeios são normalmente calmos", icon: "😌" }
              ].map((opt) => (
                <button
                  key={opt.label}
                  onClick={() => {
                    setAnswers({ ...answers, walkBehavior: opt.label });
                    handleNext();
                  }}
                  className={`w-full p-4 rounded-2xl border-2 flex items-center justify-between transition-all cursor-pointer ${
                    answers.walkBehavior === opt.label
                      ? "border-[#137230] bg-emerald-50/40"
                      : "border-gray-100 bg-white hover:border-gray-200"
                  }`}
                >
                  <span className="text-sm font-bold text-gray-800">{opt.label}</span>
                  <span className="text-2xl">{opt.icon}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 10: urge_not_alone_k9 */}
        {step === 10 && (
          <div className="space-y-6 text-center animate-in fade-in py-6">
            <span className="text-4xl">🤝</span>
            <h2 className="text-2xl font-black text-[#1E201F]">Você não está sozinho!</h2>
            <p className="text-sm text-gray-600 leading-relaxed max-w-xs mx-auto">
              Milhares de donos de cães enfrentam o mesmo problema — mesmo com cães inteligentes e carinhosos.
            </p>

            <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100 text-xs font-semibold text-emerald-900">
              📚 Programas baseados em métodos de treinamento comprovados usados por treinadores profissionais
            </div>

            <button
              onClick={handleNext}
              className="w-full py-4 rounded-xl bg-[#137230] text-white font-bold text-base hover:bg-emerald-800 transition-colors shadow-md cursor-pointer"
            >
              Continuar
            </button>
          </div>
        )}

        {/* Step 11: agressive_behavior_k9 */}
        {step === 11 && (
          <div className="space-y-6 animate-in fade-in">
            <h2 className="text-2xl font-black text-[#1E201F] text-center">
              Você notou comportamento agressivo?
            </h2>

            <div className="space-y-3">
              {[
                { label: "Não", icon: "🤩" },
                { label: "Às vezes em situações específicas", icon: "🤷‍♂️" },
                { label: "Sim, com bastante frequência", icon: "😣" }
              ].map((opt) => (
                <button
                  key={opt.label}
                  onClick={() => {
                    setAnswers({ ...answers, aggression: opt.label });
                    handleNext();
                  }}
                  className={`w-full p-4 rounded-2xl border-2 flex items-center justify-between transition-all cursor-pointer ${
                    answers.aggression === opt.label
                      ? "border-[#137230] bg-emerald-50/40"
                      : "border-gray-100 bg-white hover:border-gray-200"
                  }`}
                >
                  <span className="text-sm font-bold text-gray-800">{opt.label}</span>
                  <span className="text-2xl">{opt.icon}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 12: triggers_k9 */}
        {step === 12 && (
          <div className="space-y-4 animate-in fade-in">
            <h2 className="text-2xl font-black text-[#1E201F] text-center">
              O que mais desencadeia este comportamento?
            </h2>

            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Outros cães", icon: "🐶" },
                { label: "Estranhos", icon: "🚶‍♂️" },
                { label: "Ambientes barulhentos", icon: "🔊" },
                { label: "Ao ser tocado", icon: "🤝" },
                { label: "Ao proteger algo", icon: "🚨" },
                { label: "Outro", icon: "⚡️" }
              ].map((opt) => (
                <button
                  key={opt.label}
                  onClick={() => {
                    setAnswers({ ...answers, triggers: opt.label });
                    handleNext();
                  }}
                  className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 text-center transition-all cursor-pointer ${
                    answers.triggers === opt.label
                      ? "border-[#137230] bg-emerald-50/40"
                      : "border-gray-100 bg-white hover:border-gray-200"
                  }`}
                >
                  <span className="text-3xl">{opt.icon}</span>
                  <span className="text-xs font-bold text-gray-800">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 13: urge_2_k9 */}
        {step === 13 && (
          <div className="space-y-6 text-center animate-in fade-in py-6">
            <span className="text-4xl">❤️</span>
            <h2 className="text-2xl font-black text-[#1E201F]">
              A agressão é muitas vezes uma resposta ao stress
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed max-w-xs mx-auto">
              O seu cão reage a <strong>{answers.triggers || "gatilhos externos"}</strong> devido à tensão e sinais pouco claros. Com a estrutura certa, pode aprender a{" "}
              <strong className="text-[#137230]">manter a calma e o controlo</strong>.
            </p>

            <button
              onClick={handleNext}
              className="w-full py-4 rounded-xl bg-[#137230] text-white font-bold text-base hover:bg-emerald-800 transition-colors shadow-md cursor-pointer"
            >
              Continuar
            </button>
          </div>
        )}

        {/* Step 14: behavior_issues_k9 */}
        {step === 14 && (
          <div className="space-y-4 animate-in fade-in">
            <div className="text-center">
              <h2 className="text-xl font-black text-[#1E201F]">
                Em que você gostaria de se concentrar além de K9?
              </h2>
              <p className="text-xs text-gray-500">Selecione todas as opções aplicáveis</p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
              {[
                { label: "Latidos", icon: "🐕" },
                { label: "Vir quando eu chamo", icon: "📞" },
                { label: "Tem comportamento reativo", icon: "⚡" },
                { label: "Pular nas pessoas", icon: "🐾" },
                { label: "Inquietação e ansiedade", icon: "🥺" },
                { label: "Ansiedade quando sozinho", icon: "🏠" },
                { label: "Roer destrutivo", icon: "🦴" },
                { label: "Necessidades no lugar certo", icon: "🚽" }
              ].map((opt) => {
                const isChecked = (answers.focusIssues || []).includes(opt.label);
                return (
                  <button
                    key={opt.label}
                    onClick={() => toggleMultiSelect("focusIssues", opt.label)}
                    className={`p-3 rounded-xl border text-left flex items-center justify-between text-xs font-bold transition-all cursor-pointer ${
                      isChecked
                        ? "border-[#137230] bg-emerald-50/50 text-[#137230]"
                        : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span>{opt.icon}</span>
                  </button>
                );
              })}
            </div>

            <button
              onClick={handleNext}
              className="w-full mt-2 py-4 rounded-xl bg-[#137230] text-white font-bold text-base hover:bg-emerald-800 transition-colors shadow-sm cursor-pointer"
            >
              Continuar
            </button>
          </div>
        )}

        {/* Step 15: dog_act_k9 */}
        {step === 15 && (
          <div className="space-y-6 animate-in fade-in">
            <h2 className="text-2xl font-black text-[#1E201F] text-center">
              O seu cão comporta-se de forma diferente em casa do que no exterior?
            </h2>

            <div className="space-y-3">
              {[
                { label: "Sim", icon: "✅" },
                { label: "Não tenho certeza", icon: "🤔" },
                { label: "Não", icon: "❌" }
              ].map((opt) => (
                <button
                  key={opt.label}
                  onClick={() => {
                    setAnswers({ ...answers, homeDifference: opt.label });
                    handleNext();
                  }}
                  className={`w-full p-4 rounded-2xl border-2 flex items-center justify-between transition-all cursor-pointer ${
                    answers.homeDifference === opt.label
                      ? "border-[#137230] bg-emerald-50/40"
                      : "border-gray-100 bg-white hover:border-gray-200"
                  }`}
                >
                  <span className="text-base font-bold text-gray-800">{opt.label}</span>
                  <span className="text-2xl">{opt.icon}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 16: dog_off_at_home_k9 */}
        {step === 16 && (
          <div className="space-y-4 animate-in fade-in">
            <h2 className="text-2xl font-black text-[#1E201F] text-center">
              O que deixa o seu cão agitado em casa?
            </h2>

            <div className="space-y-2.5">
              {[
                { label: "Campainha", icon: "🔔" },
                { label: "Estranhos ou convidados", icon: "🧑‍🤝‍🧑" },
                { label: "Barulhos aleatórios", icon: "🔊" },
                { label: "Pássaros ou movimento no exterior", icon: "🐦‍⬛" },
                { label: "Ficar sozinho", icon: "🏠" }
              ].map((opt) => (
                <button
                  key={opt.label}
                  onClick={() => {
                    setAnswers({ ...answers, homeTriggers: opt.label });
                    handleNext();
                  }}
                  className={`w-full p-3.5 rounded-xl border flex items-center justify-between text-sm font-bold transition-all cursor-pointer ${
                    answers.homeTriggers === opt.label
                      ? "border-[#137230] bg-emerald-50 text-[#137230]"
                      : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <span>{opt.label}</span>
                  <span className="text-xl">{opt.icon}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 17: rewards_k9 */}
        {step === 17 && (
          <div className="space-y-6 animate-in fade-in">
            <h2 className="text-2xl font-black text-[#1E201F] text-center">
              Você recompensa o seu cão com petiscos por bom comportamento?
            </h2>

            <div className="space-y-3">
              {[
                { label: "Sim, com frequência", icon: "✅" },
                { label: "Às vezes", icon: "🦴" },
                { label: "Nunca", icon: "❌" }
              ].map((opt) => (
                <button
                  key={opt.label}
                  onClick={() => {
                    setAnswers({ ...answers, rewards: opt.label });
                    handleNext();
                  }}
                  className={`w-full p-4 rounded-2xl border-2 flex items-center justify-between transition-all cursor-pointer ${
                    answers.rewards === opt.label
                      ? "border-[#137230] bg-emerald-50/40"
                      : "border-gray-100 bg-white hover:border-gray-200"
                  }`}
                >
                  <span className="text-base font-bold text-gray-800">{opt.label}</span>
                  <span className="text-2xl">{opt.icon}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 18: ignore_commands_k9 */}
        {step === 18 && (
          <div className="space-y-6 animate-in fade-in">
            <h2 className="text-2xl font-black text-[#1E201F] text-center">
              O seu cão ignora os seus comandos?
            </h2>

            <div className="space-y-3">
              {[
                { label: "Não, obedece bem", icon: "😇" },
                { label: "Às vezes", icon: "🤷‍♂️" },
                { label: "Sim, com muita frequência", icon: "😣" }
              ].map((opt) => (
                <button
                  key={opt.label}
                  onClick={() => {
                    setAnswers({ ...answers, ignoreCommands: opt.label });
                    handleNext();
                  }}
                  className={`w-full p-4 rounded-2xl border-2 flex items-center justify-between transition-all cursor-pointer ${
                    answers.ignoreCommands === opt.label
                      ? "border-[#137230] bg-emerald-50/40"
                      : "border-gray-100 bg-white hover:border-gray-200"
                  }`}
                >
                  <span className="text-base font-bold text-gray-800">{opt.label}</span>
                  <span className="text-2xl">{opt.icon}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 19: commands_61_k9 */}
        {step === 19 && (
          <div className="space-y-4 animate-in fade-in">
            <div className="text-center">
              <h2 className="text-xl font-black text-[#1E201F]">
                Que comandos básicos o seu cão já aprendeu?
              </h2>
              <p className="text-xs text-gray-500">Marque todos que o seu cão domina</p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {["Nome", "Senta", "Vem", "Fica", "Deita", "Levanta", "Deixa", "Junto", "Solta", "Não / Para"].map((cmd) => {
                const isChecked = (answers.basicCommands || []).includes(cmd);
                return (
                  <button
                    key={cmd}
                    onClick={() => toggleMultiSelect("basicCommands", cmd)}
                    className={`p-3 rounded-xl border text-sm font-bold text-center transition-all cursor-pointer ${
                      isChecked
                        ? "border-[#137230] bg-emerald-50 text-[#137230]"
                        : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {cmd}
                  </button>
                );
              })}
            </div>

            <button
              onClick={handleNext}
              className="w-full mt-4 py-4 rounded-xl bg-[#137230] text-white font-bold text-base hover:bg-emerald-800 transition-colors shadow-sm cursor-pointer"
            >
              Continuar
            </button>
          </div>
        )}

        {/* Step 20: commands_62_k9 */}
        {step === 20 && (
          <div className="space-y-4 animate-in fade-in">
            <div className="text-center">
              <h2 className="text-xl font-black text-[#1E201F]">
                Comandos intermediários que ele já conhece?
              </h2>
              <p className="text-xs text-gray-500">Marque se aplicar, ou continue</p>
            </div>

            <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
              {["Cantinho", "Encontra", "Toca", "Pega", "Sai", "Toma", "Cheira", "Gira", "Reverência", "Rolar"].map((cmd) => {
                const isChecked = (answers.intermediateCommands || []).includes(cmd);
                return (
                  <button
                    key={cmd}
                    onClick={() => toggleMultiSelect("intermediateCommands", cmd)}
                    className={`p-3 rounded-xl border text-sm font-bold text-center transition-all cursor-pointer ${
                      isChecked
                        ? "border-[#137230] bg-emerald-50 text-[#137230]"
                        : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {cmd}
                  </button>
                );
              })}
            </div>

            <div className="pt-2">
              <button
                onClick={handleNext}
                className="w-full py-4 rounded-xl bg-[#137230] text-white font-bold text-base hover:bg-emerald-800 transition-colors shadow-sm cursor-pointer"
              >
                Continuar
              </button>
            </div>
          </div>
        )}

        {/* Step 21: commands_63_k9 */}
        {step === 21 && (
          <div className="space-y-4 animate-in fade-in">
            <div className="text-center">
              <h2 className="text-xl font-black text-[#1E201F]">
                Truques e comandos avançados?
              </h2>
              <p className="text-xs text-gray-500">Marque se o seu cão souber algum</p>
            </div>

            <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
              {["Fingir de morto", "Toca aqui", "Contar segredo", "Esconde", "Frisbee", "Saltar costas", "Limpar patas", "Beijo"].map((cmd) => {
                const isChecked = (answers.advancedCommands || []).includes(cmd);
                return (
                  <button
                    key={cmd}
                    onClick={() => toggleMultiSelect("advancedCommands", cmd)}
                    className={`p-3 rounded-xl border text-sm font-bold text-center transition-all cursor-pointer ${
                      isChecked
                        ? "border-[#137230] bg-emerald-50 text-[#137230]"
                        : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {cmd}
                  </button>
                );
              })}
            </div>

            <div className="pt-2">
              <button
                onClick={handleNext}
                className="w-full py-4 rounded-xl bg-[#137230] text-white font-bold text-base hover:bg-emerald-800 transition-colors shadow-sm cursor-pointer"
              >
                Continuar
              </button>
            </div>
          </div>
        )}

        {/* Step 22: urge_3_k9 */}
        {step === 22 && (
          <div className="space-y-6 text-center animate-in fade-in py-6">
            <span className="text-4xl">🐕</span>
            <h2 className="text-2xl font-black text-[#1E201F]">
              O seu cão conhece {(answers.basicCommands || []).length * 4 + 2}% de todos os comandos
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed max-w-xs mx-auto">
              Agora sabemos exatamente qual plano se adapta melhor à personalidade e ao comportamento do seu cão!
            </p>

            <button
              onClick={handleNext}
              className="w-full py-4 rounded-xl bg-[#137230] text-white font-bold text-base hover:bg-emerald-800 transition-colors shadow-md cursor-pointer"
            >
              Continuar
            </button>
          </div>
        )}

        {/* Step 23: dog_profile_k9 */}
        {step === 23 && (
          <div className="space-y-4 animate-in fade-in">
            <h2 className="text-2xl font-black text-[#1E201F] text-center">Perfil do seu cão</h2>

            <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
              <h4 className="font-bold text-sm text-emerald-900 mb-1">📊 Nível Básico</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                Neste momento, os comandos não são consistentes e o comportamento muda dependendo da situação. Isso é comum quando ainda não há uma estrutura clara.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-xs">
                <span className="text-lg">🧩</span>
                <p className="text-gray-400 font-medium">Principais desafios</p>
                <p className="font-bold text-gray-800">{(answers.focusIssues || ["Latidos"]).join(", ")}</p>
              </div>

              <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-xs">
                <span className="text-lg">🐶</span>
                <p className="text-gray-400 font-medium">Raça</p>
                <p className="font-bold text-gray-800">{answers.breed || "Pastor-alemão"}</p>
              </div>

              <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-xs">
                <span className="text-lg">⚡</span>
                <p className="text-gray-400 font-medium">Gatilhos</p>
                <p className="font-bold text-gray-800">{answers.triggers || "Outros cães"}</p>
              </div>

              <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-xs">
                <span className="text-lg">🐕️</span>
                <p className="text-gray-400 font-medium">Comportamento</p>
                <p className="font-bold text-gray-800">Cão reativo</p>
              </div>
            </div>

            <button
              onClick={handleNext}
              className="w-full mt-4 py-4 rounded-xl bg-[#137230] text-white font-bold text-base hover:bg-emerald-800 transition-colors shadow-md cursor-pointer"
            >
              Continuar
            </button>
          </div>
        )}

        {/* Step 24: urge_reviewed_k9 */}
        {step === 24 && (
          <div className="space-y-6 text-center animate-in fade-in py-6">
            <span className="text-4xl">🎓</span>
            <h2 className="text-2xl font-black text-[#1E201F]">
              Revisado por treinadores profissionais de cães
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed max-w-xs mx-auto">
              O seu programa é baseado em métodos de treinamento comprovados e revisado por treinadores de cães experientes para garantir uma estrutura clara e resultados confiáveis.
            </p>

            <button
              onClick={handleNext}
              className="w-full py-4 rounded-xl bg-[#137230] text-white font-bold text-base hover:bg-emerald-800 transition-colors shadow-md cursor-pointer"
            >
              Continuar
            </button>
          </div>
        )}

        {/* Step 25: prepare_flow_k9 (Animated Calculation) */}
        {step === 25 && (
          <div className="space-y-6 animate-in fade-in py-4">
            <div className="text-center">
              <h2 className="text-xl sm:text-2xl font-black text-[#1E201F]">
                Criando o programa de treino <strong className="text-[#137230]">personalizado</strong> do seu cão...
              </h2>
            </div>

            {/* Progress indicators */}
            <div className="space-y-4 bg-gray-50 p-4 rounded-2xl border border-gray-100">
              <div>
                <div className="flex justify-between text-xs font-bold text-gray-700 mb-1">
                  <span>Analisando padrões de {answers.breed || "Pastor-alemão"}</span>
                  <span>{Math.min(100, analysisProgress + 20)}%</span>
                </div>
                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 transition-all duration-300 rounded-full"
                    style={{ width: `${Math.min(100, analysisProgress + 20)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-gray-700 mb-1">
                  <span>Identificando gatilhos e reatividade</span>
                  <span>{Math.min(100, analysisProgress)}%</span>
                </div>
                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#137230] transition-all duration-300 rounded-full"
                    style={{ width: `${Math.min(100, analysisProgress)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-gray-700 mb-1">
                  <span>Gerando desafio de disciplina K9</span>
                  <span>{Math.max(0, analysisProgress - 15)}%</span>
                </div>
                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-700 transition-all duration-300 rounded-full"
                    style={{ width: `${Math.max(0, analysisProgress - 15)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Interactive mini-question during loading */}
            <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-xs text-center space-y-3">
              <h3 className="text-sm font-bold text-gray-800">
                Como o seu cão se sente em lugares novos?
              </h3>
              <div className="grid grid-cols-3 gap-2">
                {["Calmo", "Não tenho certeza", "Estressado"].map((item) => (
                  <button
                    key={item}
                    onClick={() => setMiniQuestionAnswered(true)}
                    className={`py-2 px-1 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                      miniQuestionAnswered
                        ? "border-[#137230] bg-emerald-50 text-[#137230]"
                        : "border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 26: email_k9 */}
        {step === 26 && (
          <div className="space-y-6 animate-in fade-in py-4 text-center">
            <h2 className="text-2xl font-black text-[#1E201F]">
              Insira o seu email para receber o desafio personalizado de{" "}
              <strong className="text-[#137230]">disciplina K9</strong>
            </h2>

            <div className="space-y-3">
              <input
                type="email"
                placeholder="goodpuppy@dogmail.com"
                value={answers.email}
                onChange={(e) => setAnswers({ ...answers, email: e.target.value })}
                className="w-full px-4 py-3.5 rounded-2xl border border-gray-200 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />

              <p className="text-[11px] text-gray-400 leading-tight text-left">
                🔒 Utilizamos o seu e-mail para criar a sua conta e enviar-lhe o seu plano personalizado. Podes cancelar a subscrição a qualquer momento.
              </p>
            </div>

            <button
              onClick={handleNext}
              disabled={!answers.email || !answers.email.includes("@")}
              className="w-full py-4 rounded-xl bg-[#137230] text-white font-bold text-base hover:bg-emerald-800 transition-colors shadow-md disabled:opacity-50 cursor-pointer"
            >
              Obter meu plano
            </button>
          </div>
        )}

        {/* Step 27: scratch_screen_k9 (Scratch Card) */}
        {step === 27 && (
          <ScratchCard onComplete={() => onFinish(answers)} />
        )}
      </main>
    </div>
  );
};
