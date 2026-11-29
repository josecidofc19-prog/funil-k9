"use client";

import React, { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { QuizFlow } from "@/components/sites/woofz/QuizFlow";
import { SubscriptionPage } from "@/components/sites/woofz/SubscriptionPage";

function WoofzCloneHome() {
  const searchParams = useSearchParams();
  const initialView = searchParams.get("view");
  const [currentView, setCurrentView] = useState<"quiz" | "subscription">(
    initialView === "subscription" ? "subscription" : "quiz"
  );

  const handleQuizFinish = () => {
    setCurrentView("subscription");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-white">
      {/* View Switcher bar for testing / development */}
      <div className="bg-gray-900 text-white text-xs py-1 px-4 flex items-center justify-between">
        <span className="font-mono text-gray-400">
          Modo: {currentView === "quiz" ? "Funil de Quiz K9" : "Paywall / Assinatura"}
        </span>
        <div className="flex gap-2">
          <button
            onClick={() => setCurrentView("quiz")}
            className={`px-2 py-0.5 rounded cursor-pointer ${
              currentView === "quiz" ? "bg-emerald-600 font-bold" : "hover:bg-gray-800 text-gray-300"
            }`}
          >
            Quiz Completo
          </button>
          <button
            onClick={() => setCurrentView("subscription")}
            className={`px-2 py-0.5 rounded cursor-pointer ${
              currentView === "subscription" ? "bg-[#137230] font-bold" : "hover:bg-gray-800 text-gray-300"
            }`}
          >
            Tela de Assinatura
          </button>
        </div>
      </div>

      {currentView === "quiz" ? (
        <QuizFlow
          onFinish={handleQuizFinish}
          onSkipToPaywall={() => setCurrentView("subscription")}
        />
      ) : (
        <SubscriptionPage />
      )}
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center font-bold text-emerald-800">Carregando Woofz...</div>}>
      <WoofzCloneHome />
    </Suspense>
  );
}
