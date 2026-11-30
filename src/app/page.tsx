import { Suspense } from 'react';
import type { Metadata } from 'next';
import { QuizFlow } from '@/components/sites/woofz/k9/QuizFlow';

export const metadata: Metadata = {
  title: 'Woofz - Plano Personalizado de Treinamento K9',
  description: 'Descubra o perfil comportamental do seu cão e monte um plano de treino positivo em 12 etapas.',
};

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white flex items-center justify-center font-bold text-[#137230]">Carregando o plano K9...</div>}>
      <QuizFlow />
    </Suspense>
  );
}
