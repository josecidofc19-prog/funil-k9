"use client";

import React, { useState, Suspense } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { ShieldCheck, Lock, Sparkles } from "lucide-react";
import { PixPayment } from "@/components/sites/woofz/PixPayment";
import { formatBRL } from "@/lib/k9/utils";

function getInitialLead(uuid: string) {
  if (typeof window === "undefined") return { name: "", email: "", phone: "" };
  try {
    const savedLead = sessionStorage.getItem(`k9:lead:${uuid}`);
    if (savedLead) {
      const parsed = JSON.parse(savedLead);
      return {
        name: parsed.name || "",
        email: parsed.email || "",
        phone: parsed.phone || "",
      };
    }
  } catch {
    // ignora
  }
  return { name: "", email: "", phone: "" };
}

function SmartDogCheckoutInner() {
  const searchParams = useSearchParams();
  const uuid = searchParams ? searchParams.get("uuid") ?? "default" : "default";
  const planId = searchParams ? searchParams.get("plan") ?? "plan_4w" : "plan_4w";

  const queryString = searchParams ? searchParams.toString() : "";
  const params: Record<string, string> = {};
  if (searchParams) {
    searchParams.forEach((v, k) => {
      params[k] = v;
    });
  }

  // Preço do plano selecionado
  const planPrices: Record<string, { title: string; priceCents: number; oldPriceCents: number }> = {
    plan_1w: { title: "Plano Inicial K9 (1 semana)", priceCents: 2990, oldPriceCents: 6790 },
    plan_4w: { title: "SmartDog K9 Completo (4 semanas)", priceCents: 1199, oldPriceCents: 6790 }, // R$ 11,99 de oferta especial conforme referência
    plan_12w: { title: "Transformação Total K9 (12 semanas)", priceCents: 14700, oldPriceCents: 29700 },
  };

  const selectedPlan = planPrices[planId] || planPrices["plan_4w"];

  // Formulário de Identificação inicializado com dados do lead
  const initialLead = getInitialLead(uuid);
  const [customerName, setCustomerName] = useState(initialLead.name);
  const [customerEmail, setCustomerEmail] = useState(initialLead.email);
  const [customerPhone, setCustomerPhone] = useState(initialLead.phone);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const formatPhone = (val: string) => {
    const raw = val.replace(/\D/g, "").slice(0, 11);
    if (raw.length > 6) return `(${raw.slice(0, 2)}) ${raw.slice(2, 7)}-${raw.slice(7)}`;
    if (raw.length > 2) return `(${raw.slice(0, 2)}) ${raw.slice(2)}`;
    return raw;
  };

  const handleStartPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!customerName.trim() || customerName.trim().length < 2) {
      errs.name = "Informe seu nome e sobrenome.";
    }
    if (!customerEmail.trim() || !customerEmail.includes("@")) {
      errs.email = "Informe um e-mail válido.";
    }
    if (!customerPhone.replace(/\D/g, "") || customerPhone.replace(/\D/g, "").length < 10) {
      errs.phone = "Informe um WhatsApp válido com DDD.";
    }

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setErrors({});
    // Salva lead para o pagamento
    if (typeof window !== "undefined") {
      sessionStorage.setItem(
        `k9:lead:${uuid}`,
        JSON.stringify({
          name: customerName,
          email: customerEmail,
          phone: customerPhone,
        })
      );
    }
    setFormSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#FBF1E6] text-[#1E201F] font-sans antialiased pb-16">
      {/* 1. Header estilo SmartDog */}
      <header className="bg-[#F29A52] text-white py-3 px-4 text-center font-bold text-sm tracking-wide shadow-xs flex items-center justify-center gap-2">
        <ShieldCheck className="w-4 h-4 text-white" />
        <span>Compra Segura e Rápida</span>
      </header>

      {/* 2. Container Central */}
      <main className="max-w-md mx-auto px-4 pt-4 space-y-4">
        {/* Banner com cão/treinador */}
        <div className="relative w-full rounded-2xl overflow-hidden shadow-xs border border-orange-100 bg-white">
          <Image
            src="/sites/woofz/images/smartdog-banner.png"
            alt="SmartDog - Adestramento Positivo K9"
            width={600}
            height={300}
            priority
            className="w-full object-cover"
          />
        </div>

        {/* Bloco 1: Identificação */}
        <section className="bg-white rounded-3xl p-6 shadow-sm border border-orange-50/50">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-6 h-6 rounded-full bg-black text-white text-xs font-black flex items-center justify-center">
              1
            </span>
            <h2 className="text-base font-extrabold text-[#1E201F]">Identificação</h2>
          </div>

          {!formSubmitted ? (
            <form onSubmit={handleStartPayment} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Nome e Sobrenome
                </label>
                <input
                  type="text"
                  required
                  placeholder="Nome e Sobrenome"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm transition focus:outline-none focus:ring-2 focus:ring-[#F29A52] ${
                    errors.name ? "border-red-400 bg-red-50/20" : "border-gray-200 bg-white"
                  }`}
                />
                {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">E-mail</label>
                <input
                  type="email"
                  required
                  placeholder="seuemail@exemplo.com"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm transition focus:outline-none focus:ring-2 focus:ring-[#F29A52] ${
                    errors.email ? "border-red-400 bg-red-50/20" : "border-gray-200 bg-white"
                  }`}
                />
                {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Telefone / WhatsApp
                </label>
                <input
                  type="tel"
                  required
                  placeholder="(11) 99999-9999"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(formatPhone(e.target.value))}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm transition focus:outline-none focus:ring-2 focus:ring-[#F29A52] ${
                    errors.phone ? "border-red-400 bg-red-50/20" : "border-gray-200 bg-white"
                  }`}
                />
                {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
              </div>

              <button
                type="submit"
                className="w-full mt-2 py-3.5 rounded-xl bg-black text-white font-extrabold text-sm uppercase tracking-wider hover:bg-neutral-800 transition shadow-sm cursor-pointer"
              >
                Continuar para o Pagamento
              </button>
            </form>
          ) : (
            <div className="bg-gray-50 rounded-2xl p-3 border border-gray-100 flex items-center justify-between text-xs">
              <div>
                <p className="font-bold text-gray-800">{customerName}</p>
                <p className="text-gray-500">{customerEmail} · {customerPhone}</p>
              </div>
              <button
                type="button"
                onClick={() => setFormSubmitted(false)}
                className="text-xs text-[#F29A52] font-bold underline cursor-pointer"
              >
                Editar
              </button>
            </div>
          )}
        </section>

        {/* Bloco 2: Pagamento */}
        <section className="bg-white rounded-3xl p-6 shadow-sm border border-orange-50/50 space-y-4">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-black text-white text-xs font-black flex items-center justify-center">
              2
            </span>
            <h2 className="text-base font-extrabold text-[#1E201F]">Pagamento</h2>
          </div>

          {/* Resumo do Pedido */}
          <div className="bg-[#FAF7F2] rounded-2xl p-4 border border-orange-100/60">
            <div className="flex items-center justify-between text-sm font-bold text-gray-800 mb-1">
              <span>{selectedPlan.title}</span>
              <span className="text-lg text-black font-black">
                {formatBRL(selectedPlan.priceCents)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-500 border-t border-gray-200/60 pt-2 mt-2">
              <span>Total hoje com desconto</span>
              <span className="font-bold text-[#137230]">
                {formatBRL(selectedPlan.priceCents)}
              </span>
            </div>
            <p className="text-[11px] text-gray-500 mt-2 flex items-center gap-1 font-medium">
              <Sparkles className="w-3.5 h-3.5 text-[#F29A52]" />
              Aprovação e liberação imediata via PIX
            </p>
          </div>

          {/* Área do Pix */}
          {formSubmitted ? (
            <div className="pt-2">
              <PixPayment
                planId={planId}
                lead={{
                  name: customerName,
                  email: customerEmail,
                  phone: customerPhone,
                }}
                params={params}
                queryString={queryString}
              />
            </div>
          ) : (
            <div className="text-center py-4 text-xs text-gray-400">
              Preencha sua identificação acima para gerar o código Pix com segurança.
            </div>
          )}
        </section>

        {/* Garantia e Segurança */}
        <div className="text-center space-y-2 pt-2">
          <p className="text-xs font-bold text-gray-700 flex items-center justify-center gap-1">
            <ShieldCheck className="w-4 h-4 text-[#137230]" />
            Compra 100% segura. Reembolso garantido em 7 dias.
          </p>
          <p className="text-[11px] text-gray-400 flex items-center justify-center gap-1">
            <Lock className="w-3 h-3 text-gray-400" />
            Você está em um ambiente seguro.
          </p>
          <p className="text-[10px] text-gray-400">
            © 2026. Todos os direitos reservados.
          </p>
        </div>
      </main>
    </div>
  );
}

export default function SmartDogCheckoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FBF1E6] flex items-center justify-center font-bold text-gray-700">Carregando ambiente seguro...</div>}>
      <SmartDogCheckoutInner />
    </Suspense>
  );
}
