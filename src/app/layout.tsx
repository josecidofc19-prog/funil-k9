import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SmartDog - Adestramento de Cães | Método Cão Calmo e Obediente",
  description: "Um cão calmo e obediente começa aqui. Adestramento de cães com o método certo e reforço positivo estruturado.",
  icons: {
    icon: "/brand/smartdog/logo-avatar.jpg",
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
