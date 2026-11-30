export type StepType =
  | 'single-choice'
  | 'multi-choice'
  | 'interstitial'
  | 'text-input'
  | 'loading-checklist'
  | 'lead-capture'
  | 'redirect';

export interface QuizOption {
  id: string;
  label: string;
  sublabel?: string;
  icon: string;
  scoreWeight?: number;
}

export interface QuizStep {
  id: string;
  stepNumber: number;
  type: StepType;
  progress: number;
  title: string;
  subtitle?: string;
  options?: QuizOption[];
  placeholder?: string;
  ctaLabel?: string;
  badge?: string;
  highlightStats?: { label: string; value: string }[];
  checklistItems?: string[];
  redirectTo?: string; // usado quando type === 'redirect'
}

export interface QuizFunnelConfig {
  funnelId: string;
  currency: string;
  steps: QuizStep[];
}

/**
 * Extensão de configuração e constantes do funil K9
 */
export interface K9FunnelConfig extends QuizFunnelConfig {
  totalSteps: number;
}

/**
 * Dicionário completo de UI (K9_UI) para desacoplar a UI da copy.
 */
export const K9_UI = {
  back: 'Voltar',
  continue: 'Continuar',
  analyzing: 'Analisando...',
  requiredField: 'Campo obrigatório',
  invalidEmail: 'E-mail inválido',
  invalidPhone: 'Telefone inválido',
  orWhatsapp: 'Prefiro receber pelo WhatsApp',
  orEmail: 'Prefiro receber por e-mail',
  leadConsent: 'Seus dados serão usados para identificar o cadastro e a compra.',
  progressLabel: 'Etapa {step} de {total}',
  thanksTitle: 'Obrigado!',
  thanksBody: 'Seu pagamento foi confirmado. As instruções de acesso serão disponibilizadas quando a entrega do conteúdo estiver ativada.',
  thanksBack: 'Voltar ao início',
  thanksPendingTitle: 'Aguardando confirmação do pagamento',
  thanksPendingBody: 'Ainda não recebemos uma confirmação válida do provedor de pagamento. Confira o status da cobrança antes de tentar pagar novamente.',
  thanksReturnToPay: 'Voltar para a página de pagamento',
  fallbackDog: 'seu cão',
  fallbackPain: 'comportamento',
  errName: 'Informe seu nome.',
  errContact: 'Preencha ao menos e-mail ou WhatsApp.',
  errEmail: 'E-mail inválido.',
  errPhone: 'Informe um WhatsApp válido com DDD.',
  loadingDone: 'Etapa concluída.',
  leadPrivacy: 'Os dados informados serão usados para identificar seu cadastro durante a compra.',
  checkoutTitle: 'Pagamento',
  close: 'Fechar',
  totalToday: 'Total de hoje',
  tabPix: 'Pix',
  tabCard: 'Cartão',
  generatePix: 'Gerar Pix',
  testEnvNote: 'Ambiente de teste: nenhum pagamento real é processado.',
  cardDone: 'Concluir',
  cardNumber: 'Número do cartão',
  cardExpiry: 'Validade (MM/AA)',
  cardCvv: 'CVV',
  cardName: 'Nome impresso no cartão',
  payCardBtn: 'Pagar com cartão',
  pixWaiting: 'Aguardando pagamento... · Expira em',
  pixExpiresIn: 'Expira em',
  copied: 'Código copiado!',
  copyPix: 'Copiar código Pix',
} as const;

const p = (step: number) => Math.round((step / 12) * 100);

export const K9_FUNNEL: K9FunnelConfig = {
  funnelId: 'k9-lead-quiz',
  currency: 'BRL',
  totalSteps: 12,
  steps: [
    {
      id: 'life-stage',
      stepNumber: 1,
      type: 'single-choice',
      progress: p(1),
      title: 'Qual é a fase de vida do seu cão?',
      subtitle: 'Selecione uma opção para personalizar o treinamento.',
      options: [
        { id: 'puppy', label: 'Filhote', sublabel: 'Até 6 meses', icon: 'Baby' },
        { id: 'young', label: 'Jovem', sublabel: '6 meses a 2 anos', icon: 'Sparkles' },
        { id: 'adult', label: 'Adulto', sublabel: '2 a 7 anos', icon: 'Dog' },
        { id: 'senior', label: 'Sênior', sublabel: '+7 anos', icon: 'Heart' },
      ],
    },
    {
      id: 'size',
      stepNumber: 2,
      type: 'single-choice',
      progress: p(2),
      title: 'Qual é o porte do seu cachorro?',
      subtitle: 'O porte influencia o nível de energia e os exercícios recomendados.',
      options: [
        { id: 'small', label: 'Pequeno', sublabel: 'Até 10 kg', icon: 'Footprints' },
        { id: 'medium', label: 'Médio', sublabel: '10 a 25 kg', icon: 'Shield' },
        { id: 'large', label: 'Grande', sublabel: '+25 kg', icon: 'Award' },
      ],
    },
    {
      id: 'pains',
      stepNumber: 3,
      type: 'multi-choice',
      progress: p(3),
      title: 'Quais comportamentos você quer resolver primeiro?',
      subtitle: 'Selecione um ou mais comportamentos.',
      ctaLabel: 'Continuar',
      options: [
        { id: 'leash-pulling', label: 'Puxar a guia', icon: 'Compass' },
        { id: 'excessive-barking', label: 'Latidos excessivos', icon: 'Volume2' },
        { id: 'potty-issues', label: 'Xixi e cocô fora do lugar', icon: 'Home' },
        { id: 'biting-chewing', label: 'Mordidas e destruição', icon: 'AlertTriangle' },
        { id: 'separation-anxiety', label: 'Ansiedade ao ficar sozinho', icon: 'HeartPulse' },
        { id: 'jumping-guests', label: 'Pular nas visitas', icon: 'Users' },
      ],
    },
    {
      id: 'methodology',
      stepNumber: 4,
      type: 'interstitial',
      progress: p(4),
      badge: 'Metodologia K9',
      title: 'O reforço positivo ajuda a orientar o aprendizado do cão',
      subtitle: 'Use recompensas, sinais claros e repetição consistente para ensinar comportamentos desejados, respeitando o ritmo de cada cão.',
      ctaLabel: 'Continuar',
    },
    {
      id: 'commands',
      stepNumber: 5,
      type: 'single-choice',
      progress: p(5),
      title: 'Quais comandos ele já obedece com consistência?',
      options: [
        { id: 'none', label: 'Nenhum ainda', icon: 'HelpCircle' },
        { id: 'sit-stay', label: 'Apenas Senta e Fica', icon: 'CheckCircle2' },
        { id: 'basic-street-fail', label: 'Comandos básicos, mas falha na rua', icon: 'Shuffle' },
        { id: 'inside-only', label: 'Obedece bem dentro de casa', icon: 'CheckSquare' },
      ],
    },
    {
      id: 'reactivity',
      stepNumber: 6,
      type: 'single-choice',
      progress: p(6),
      title: 'Como ele reage a outros cães ou pessoas na rua?',
      options: [
        { id: 'excited', label: 'Fica eufórico e puxa', icon: 'Zap' },
        { id: 'aggressive', label: 'Late ou rosna', icon: 'Volume2' },
        { id: 'fearful', label: 'Fica com medo e trava', icon: 'Frown' },
        { id: 'calm', label: 'Ignora e segue tranquilo', icon: 'Smile' },
      ],
    },
    {
      id: 'time',
      stepNumber: 7,
      type: 'single-choice',
      progress: p(7),
      title: 'Quanto tempo por dia você consegue dedicar aos treinos?',
      subtitle: 'Sem pressão: o plano se adapta à sua rotina.',
      options: [
        { id: '10', label: '10 min', icon: 'Timer' },
        { id: '15-20', label: '15–20 min', icon: 'Clock' },
        { id: '30', label: '30+ min', icon: 'Hourglass' },
      ],
    },
    {
      id: 'curve',
      stepNumber: 8,
      type: 'interstitial',
      progress: p(8),
      badge: 'Projeção',
      title: 'Uma sugestão de progressão para as próximas semanas',
      subtitle: 'A sequência é apenas uma referência de organização. Ajuste o ritmo conforme a resposta e o bem-estar do seu cão.',
      highlightStats: [
        { label: 'Semana 1', value: 'Foco' },
        { label: 'Semana 2', value: 'Comandos' },
        { label: 'Semana 3', value: 'Distrações' },
        { label: 'Semana 4', value: 'Obediência na rua' },
      ],
      ctaLabel: 'Continuar',
    },
    {
      id: 'dog-name',
      stepNumber: 9,
      type: 'text-input',
      progress: p(9),
      title: 'Qual é o nome do seu cachorro?',
      placeholder: 'Ex.: Thor',
      ctaLabel: 'Continuar',
    },
    {
      id: 'loading',
      stepNumber: 10,
      type: 'loading-checklist',
      progress: p(10),
      title: 'Reunindo as respostas do perfil de {dogName}...',
      checklistItems: ['Reunindo as respostas', 'Identificando os desafios selecionados', 'Conferindo o tempo diário informado', 'Preparando a próxima etapa'],
    },
    {
      id: 'lead',
      stepNumber: 11,
      type: 'lead-capture',
      progress: p(11),
      title: 'Identifique o perfil de {dogName} para continuar',
      subtitle: 'Informe seu nome e ao menos um canal de contato para seguir ao checkout.',
      ctaLabel: 'Continuar para as opções',
      options: [
        { id: 'name', label: 'Seu nome', icon: 'User' },
        { id: 'email', label: 'Seu melhor e-mail', icon: 'Mail' },
        { id: 'phone', label: 'WhatsApp com DDD', icon: 'MessageCircle' },
      ],
    },
    {
      id: 'redirect',
      stepNumber: 12,
      type: 'redirect',
      progress: p(12),
      title: 'Redirecionando...',
      redirectTo: '/subscriptions_k9',
    },
  ],
};

export const QUERY_PARAM_KEYS = ['cohort', 'lang', 'printable_pdf', 'uuid', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'] as const;
