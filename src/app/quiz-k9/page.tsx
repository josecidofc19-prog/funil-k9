import { Suspense } from 'react';
import type { Metadata } from 'next';
import { QuizFlow } from '@/components/sites/woofz/k9/QuizFlow';

export const metadata: Metadata = {
  title: 'SmartDog - Plano de Adestramento K9',
};

export default function QuizK9Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" aria-busy="true" />}>
      <QuizFlow />
    </Suspense>
  );
}
