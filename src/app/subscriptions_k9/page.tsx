import React, { Suspense } from "react";
import { Metadata } from "next";
import { SubscriptionPage } from "@/components/sites/woofz/SubscriptionPage";

export const metadata: Metadata = {
  title: "Woofz - Desafio Personalizado de Disciplina K9",
  description: "Construa disciplina real e obediência confiável em 15 minutos por dia com treinadores certificados."
};

export default function SubscriptionsK9Route() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center font-bold text-emerald-800">Carregando plano...</div>}>
      <SubscriptionPage />
    </Suspense>
  );
}
