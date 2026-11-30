import React, { Suspense } from "react";
import { Metadata } from "next";
import { SubscriptionPage } from "@/components/sites/woofz/SubscriptionPage";

export const metadata: Metadata = {
  title: "SmartDog - Plano Personalizado de Adestramento",
  description: "Um cão calmo e obediente começa aqui. Adestramento de cães com o método certo."
};

export default function SubscriptionsK9Route() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center font-bold text-emerald-800">Carregando plano...</div>}>
      <SubscriptionPage />
    </Suspense>
  );
}
