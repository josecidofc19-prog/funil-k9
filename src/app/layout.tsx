import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Woofz - Desafio Personalizado de Disciplina K9",
  description: "Construa disciplina real e obediência confiável para o seu cão em 15 minutos por dia.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans bg-white text-[#4A3532] selection:bg-emerald-200">
        {children}
      </body>
    </html>
  );
}
