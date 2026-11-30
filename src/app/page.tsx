import { Suspense } from 'react';
import type { Metadata } from 'next';
import { QuizFlow } from '@/components/sites/woofz/k9/QuizFlow';

export const metadata: Metadata = {
  title: 'SmartDog - Plano Personalizado de Adestramento K9',
  description: 'Um cão calmo e obediente começa aqui. Descubra o perfil do seu cão e monte um plano positivo.',
};

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white flex items-center justify-center font-bold text-[#137230]">Carregando o plano K9...</div>}>
      <QuizFlow />
    </Suspense>
  );
}
