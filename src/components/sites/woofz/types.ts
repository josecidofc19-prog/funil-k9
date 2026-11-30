export interface QuizAnswers {
  age?: string;
  sex?: string;
  breed?: string;
  challenges?: string[];
  leashPulling?: string;
  walkBehavior?: string;
  aggression?: string;
  triggers?: string;
  focusIssues?: string[];
  homeDifference?: string;
  homeTriggers?: string;
  rewards?: string;
  ignoreCommands?: string;
  basicCommands?: string[];
  intermediateCommands?: string[];
  advancedCommands?: string[];
  email?: string;
}

export interface PlanOption {
  id: string;
  title: string;
  subtitle?: string;
  originalPrice: string;
  promoPrice: string;
  promoLabel: string;
  isPopular?: boolean;
  periodText: string;
  amountCents: number;
}

export const PLANS: PlanOption[] = [
  {
    id: "plan_1w",
    title: "Plano inicial de 1 semana",
    subtitle: "depois, plano de 4 semanas",
    originalPrice: "R$ 67,90",
    promoPrice: "R$ 29,90",
    promoLabel: "Primeira semana por R$ 29,90",
    periodText: "1 semana",
    amountCents: 2990
  },
  {
    id: "plan_4w",
    title: "Plano de 4 semanas",
    originalPrice: "R$ 147,90",
    promoPrice: "R$ 67,90",
    promoLabel: "Primeiras 4 semanas por R$ 67,90",
    isPopular: true,
    periodText: "4 semanas",
    amountCents: 6790
  },
  {
    id: "plan_12w",
    title: "Plano de 12 semanas",
    originalPrice: "R$ 297,00",
    promoPrice: "R$ 147,00",
    promoLabel: "Primeiras 12 semanas por R$ 147,00",
    periodText: "12 semanas",
    amountCents: 14700
  }
];

export interface Trainer {
  name: string;
  imgSrc: string;
  bio: string;
  credentials: string;
}

export const TRAINERS: Trainer[] = [
  {
    name: "Karen Piwinski",
    imgSrc: "/sites/woofz/images/cynologist_1.png",
    bio: "Karen é uma adestradora certificada com mais de uma década de experiência. Formada em Ciências Animais pela Universidade Estadual da Pensilvânia, ela gerenciou um programa profissional de adestramento.",
    credentials: "Ciências Animais · 10+ anos de experiência"
  },
  {
    name: "Ela Brumm",
    imgSrc: "/sites/woofz/images/cynologist_2.png",
    bio: "Ela Brumm é uma treinadora certificada pelo CPDT-KA em Ciência do Comportamento e Psicologia Canina e defende métodos de adestramento sem o uso de força. Com diversas certificações, promove técnicas baseadas na compaixão.",
    credentials: "CPDT-KA · Comportamento e Psicologia Canina"
  },
  {
    name: "Shannon Kenny",
    imgSrc: "/sites/woofz/images/cynologist_3.png",
    bio: "Shannon é uma treinadora certificada pelo CPDT-KA com mais de 4 anos de experiência, trabalhando com centenas de tutores de cães. Ela é apaixonada pela defesa de métodos de adestramento sem medo e força.",
    credentials: "CPDT-KA · Fear Free Animal Trainer"
  },
  {
    name: "Frederica Caneiro",
    imgSrc: "/sites/woofz/images/cynologist_4.png",
    bio: "Frederica, uma adestradora de cães certificada com anos de experiência profissional, se baseia no reforço positivo e é especializada em problemas de agressividade e modificação de comportamento.",
    credentials: "Especialista em Reforço Positivo"
  },
  {
    name: "Lauren Sharkey",
    imgSrc: "/sites/woofz/images/cynologist_5.png",
    bio: "Lauren é uma adestradora credenciada e Comportamentalista Animal Clínica provisória, com formação universitária em comportamento canino. Ela utiliza métodos baseados em ciência e recompensas.",
    credentials: "Comportamentalista Animal Clínica"
  }
];

export interface Testimonial {
  title: string;
  text: string;
  rating: number;
  author: string;
  source: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    title: "Excepcional",
    text: "Esse app me trouxe mais tranquilidade e esperança de que meu cachorro resgatado irá se adaptar conosco. Obter informação é o primeiro passo para um adestramento consciente e responsável!",
    rating: 5,
    author: "Mariana S.",
    source: "App Store"
  },
  {
    title: "Amei",
    text: "Minha cachorra aprendeu tudo em poucos dias. As lições são diretas, divertidas e fáceis de aplicar no dia a dia.",
    rating: 5,
    author: "Carlos E.",
    source: "Google Play"
  },
  {
    title: "Avaliação",
    text: "Muito satisfatório esse app, pois tem a disposição de ensinar como adestrar um Pet, que é um pouco complicado, mas com o app tudo ficou mais fácil, e divertido.",
    rating: 5,
    author: "Fernanda L.",
    source: "App Store"
  },
  {
    title: "Adoro",
    text: "Guia muito prático e com bastante informação, estou a adorar a evolução diária do meu pastor-alemão nos passeios.",
    rating: 5,
    author: "Pedro R.",
    source: "Google Play"
  },
  {
    title: "Muito bommm",
    text: "Amando esse app, está nos ensinando muito a lidar com latidos e ansiedade quando ele fica sozinho em casa.",
    rating: 5,
    author: "Juliana T.",
    source: "App Store"
  }
];
