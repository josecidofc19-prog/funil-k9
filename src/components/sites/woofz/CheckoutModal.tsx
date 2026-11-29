"use client";

import React, { useState } from "react";
import { useSearchParams } from "next/navigation";
import { PlanOption } from "./types";
import { PixPayment } from "./PixPayment";
import { X, ShieldCheck, Lock, CreditCard, QrCode } from "lucide-react";

interface CheckoutModalProps {
  plan: PlanOption;
  isOpen: boolean;
  onClose: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ plan, isOpen, onClose }) => {
  // Pix é a aba principal/padrão conforme solicitado
  const [method, setMethod] = useState<"pix" | "card" | "paypal">("pix");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [name, setName] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const searchParams = useSearchParams();
  const queryString = searchParams ? searchParams.toString() : "";
  const params: Record<string, string> = {};
  if (searchParams) {
    searchParams.forEach((value, key) => {
      params[key] = value;
    });
  }

  if (!isOpen) return null;

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);
    }, 1800);
  };

  const formatCardNumber = (val: string) => {
    const raw = val.replace(/\D/g, "").slice(0, 16);
    return raw.replace(/(\d{4})(?=\d)/g, "$1 ");
  };

  const formatExpiry = (val: string) => {
    const raw = val.replace(/\D/g, "").slice(0, 4);
    if (raw.length >= 3) {
      return `${raw.slice(0, 2)}/${raw.slice(2)}`;
    }
    return raw;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-200" role="dialog" aria-modal="true" aria-labelledby="checkout-modal-title">
      <div className="relative w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 id="checkout-modal-title" className="text-xl font-bold text-[#1E201F]">Método de pagamento</h3>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="overflow-y-auto p-6 space-y-6">
          {isSuccess ? (
            <div className="py-12 flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
                <ShieldCheck className="w-10 h-10" />
              </div>
              <h4 className="text-2xl font-bold text-gray-900 mb-2">Assinatura Ativada!</h4>
              <p className="text-sm text-gray-600 max-w-xs mb-6">
                O seu plano personalizado foi ativado com sucesso. Enviamos as credenciais e o guia K9 para o seu e-mail.
              </p>
              <button
                onClick={onClose}
                className="w-full py-3.5 px-6 rounded-xl bg-[#137230] text-white font-bold text-base hover:bg-emerald-800 transition-colors cursor-pointer"
              >
                Concluir
              </button>
            </div>
          ) : (
            <>
              {/* Order Summary Box */}
              <div className="bg-[#F8FAF7] border border-emerald-100 rounded-2xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-gray-600">Total de hoje</span>
                  <span className="text-2xl font-black text-[#137230]">{plan.promoPrice}</span>
                </div>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Ao continuar, concordas que o teu plano será renovado automaticamente por {plan.originalPrice} a cada {plan.periodText} até cancelares. Podes cancelar a qualquer momento nas definições da conta ou contactando o suporte.
                </p>
              </div>

              {/* Payment Methods Tabs */}
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                  <span>Informações de pagamento</span>
                  <span className="flex items-center gap-1 text-emerald-700">
                    <Lock className="w-3.5 h-3.5" /> Protegido
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-4" role="tablist" aria-label="Métodos de pagamento">
                  {/* Aba Pix (Padrão) */}
                  <button
                    type="button"
                    role="tab"
                    aria-selected={method === "pix"}
                    onClick={() => setMethod("pix")}
                    className={`flex items-center justify-center gap-1.5 py-3 px-2 rounded-xl border text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      method === "pix"
                        ? "border-[#137230] bg-emerald-50/70 text-[#137230] ring-2 ring-emerald-500/20 shadow-xs"
                        : "border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <QrCode className="w-4 h-4 text-[#137230]" /> Pix
                  </button>

                  {/* Aba Cartão */}
                  <button
                    type="button"
                    role="tab"
                    aria-selected={method === "card"}
                    onClick={() => setMethod("card")}
                    className={`flex items-center justify-center gap-1.5 py-3 px-2 rounded-xl border text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      method === "card"
                        ? "border-[#137230] bg-emerald-50/70 text-[#137230] ring-2 ring-emerald-500/20 shadow-xs"
                        : "border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <CreditCard className="w-4 h-4" /> Cartão
                  </button>

                  {/* Aba PayPal */}
                  <button
                    type="button"
                    role="tab"
                    aria-selected={method === "paypal"}
                    onClick={() => setMethod("paypal")}
                    className={`flex items-center justify-center gap-1.5 py-3 px-2 rounded-xl border text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      method === "paypal"
                        ? "border-[#0070BA] bg-blue-50/50 text-[#0070BA] ring-2 ring-blue-500/20 shadow-xs"
                        : "border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <span className="font-extrabold italic text-sm">P</span> PayPal
                  </button>
                </div>

                {/* Conteúdo da Aba Pix */}
                {method === "pix" && (
                  <div className="pt-2">
                    <PixPayment
                      planId={plan.id}
                      params={params}
                      queryString={queryString}
                    />
                  </div>
                )}

                {/* Conteúdo da Aba Cartão */}
                {method === "card" && (
                  <form onSubmit={handlePay} className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Número do cartão
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="1234 5678 9012 3456"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Validade (MM/AA)
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="MM/AA"
                          value={expiry}
                          onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          CVV
                        </label>
                        <input
                          type="password"
                          required
                          maxLength={4}
                          placeholder="123"
                          value={cvv}
                          onChange={(e) => setCvv(e.target.value.replace(/\D/g, ""))}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Nome impresso no cartão
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Nome como consta no cartão"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isProcessing}
                      className="w-full py-4 px-6 rounded-xl bg-[#137230] text-white font-extrabold text-base hover:bg-emerald-800 transition-colors shadow-lg shadow-emerald-900/10 flex items-center justify-center gap-2 mt-4 cursor-pointer disabled:opacity-75"
                    >
                      {isProcessing ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Processando pagamento seguro...
                        </>
                      ) : (
                        `Pagar ${plan.promoPrice}`
                      )}
                    </button>
                  </form>
                )}

                {/* Conteúdo da Aba PayPal */}
                {method === "paypal" && (
                  <div className="py-6 flex flex-col items-center">
                    <p className="text-sm text-gray-600 mb-4 text-center">
                      Você será redirecionado para o PayPal com segurança para concluir o pagamento de <strong>{plan.promoPrice}</strong>.
                    </p>
                    <button
                      onClick={handlePay}
                      disabled={isProcessing}
                      className="w-full py-3.5 px-6 rounded-xl bg-[#FFC439] text-[#003087] font-bold text-base hover:bg-[#F4B930] transition-colors flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                    >
                      {isProcessing ? "Conectando ao PayPal..." : "Continuar com PayPal"}
                    </button>
                  </div>
                )}
              </div>

              {/* Legal and Security Note */}
              <p className="text-[11px] text-gray-400 leading-normal text-justify">
                Ao continuar, você se inscreve em uma assinatura que é renovada automaticamente no final do período selecionado, a menos que a cancele pelo menos 24 horas antes do fim do período atual. Para evitar cobranças, cancele sua assinatura entrando em contato com nosso suporte pelo menos 24 horas antes do fim do período atual. Se não tiver certeza de como cancelar, visite nossos Termos de uso.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
