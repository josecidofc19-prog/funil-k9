"use client";

import React, { useRef, useEffect, useState } from "react";

interface ScratchCardProps {
  onComplete: () => void;
}

export const ScratchCard: React.FC<ScratchCardProps> = ({ onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [scratchedPercent, setScratchedPercent] = useState(0);
  const isDrawing = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = 300;
    canvas.height = 140;

    // Fill with metallic silver / scratch layer
    ctx.fillStyle = "#A3A3A3";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Add pattern / text on top
    ctx.fillStyle = "#525252";
    ctx.font = "bold 16px Nunito, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Raspe aqui para revelar 🐾", canvas.width / 2, canvas.height / 2 + 5);
  }, []);

  const scratch = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2, false);
    ctx.fill();

    // Calculate scratched area
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let transparent = 0;
    for (let i = 3; i < imgData.data.length; i += 4) {
      if (imgData.data[i] === 0) transparent++;
    }
    const percent = Math.round((transparent / (imgData.data.length / 4)) * 100);
    setScratchedPercent(percent);

    if (percent > 45) {
      setTimeout(() => {
        onComplete();
      }, 500);
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    isDrawing.current = true;
    scratch(e.clientX, e.clientY);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDrawing.current) return;
    scratch(e.clientX, e.clientY);
  };

  const handleMouseUp = () => {
    isDrawing.current = false;
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    isDrawing.current = true;
    if (e.touches[0]) {
      scratch(e.touches[0].clientX, e.touches[0].clientY);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDrawing.current || !e.touches[0]) return;
    scratch(e.touches[0].clientX, e.touches[0].clientY);
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto">
      <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1E201F] mb-6">
        Raspe para revelar o seu desconto de boas-vindas!
      </h2>

      <div className="relative w-[300px] h-[140px] rounded-2xl overflow-hidden shadow-lg border-2 border-emerald-400 bg-gradient-to-br from-emerald-50 to-green-100 flex flex-col items-center justify-center select-none">
        {/* Hidden reward underneath */}
        <div className="flex flex-col items-center justify-center text-center p-4">
          <span className="text-xs uppercase font-bold tracking-wider text-emerald-800">
            DESCONTO EXCLUSIVO
          </span>
          <span className="text-4xl font-black text-emerald-600 my-1">61% OFF</span>
          <span className="text-xs font-semibold text-[#4A3532]">
            no seu desafio personalizado K9
          </span>
        </div>

        {/* Scratch Canvas Overlay */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 cursor-pointer touch-none"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleMouseUp}
        />
      </div>

      <div className="mt-8 w-full flex flex-col items-center">
        <button
          onClick={onComplete}
          className="w-full max-w-xs py-3.5 px-6 rounded-xl bg-[#137230] text-white font-bold text-lg hover:bg-emerald-800 transition-colors shadow-md"
        >
          {scratchedPercent > 40 ? "Resgatar meu desconto" : "Saltar"}
        </button>

        <p className="text-xs text-gray-500 mt-4 leading-relaxed max-w-xs">
          Promoção de marketing interativa. Desconto garantido para todos os novos utilizadores se o resgatarem dentro de 10 minutos.
        </p>
      </div>
    </div>
  );
};
