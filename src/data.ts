import { Service, Booking, Transaction, PortfolioItem, Client } from './types';

export const INITIAL_SERVICES: Service[] = [
  {
    id: 'corte',
    name: 'Corte Premium',
    price: 60.00,
    duration: 40,
    description: 'Corte moderno ou clássico com acabamento perfeito na navalha, lavagem com shampoo premium e finalização com pomada importada.',
    icon: 'Scissors',
    category: 'cabelo'
  },
  {
    id: 'barba',
    name: 'Barba de Respeito',
    price: 45.00,
    duration: 30,
    description: 'Modelagem de barba com toalha quente, óleo hidratante, massagem facial e alinhamento preciso com navalhetes de alta precisão.',
    icon: 'Flame',
    category: 'barba'
  },
  {
    id: 'combo-corte-barba',
    name: 'Combo Vieira Premium',
    price: 95.00,
    duration: 70,
    description: 'A experiência completa Vieira. Corte personalizado + Barboterapia completa com toalha quente, seguido de massagem e mentolados.',
    icon: 'Crown',
    category: 'combo'
  },
  {
    id: 'pigmentacao',
    name: 'Pigmentação Escura',
    price: 40.00,
    duration: 25,
    description: 'Correção de imperfeições e realce de contorno de cabelo ou barba através de pigmentação técnica com aparência extremamente natural.',
    icon: 'Sparkles',
    category: 'outros'
  },
  {
    id: 'sobrancelha',
    name: 'Sobrancelha Design',
    price: 25.00,
    duration: 15,
    description: 'Limpeza e alinhamento de sobrancelha na pinça ou navalha, desenhando o olhar de acordo com o seu formato de rosto.',
    icon: 'Eye',
    category: 'outros'
  },
  {
    id: 'hidratacao',
    name: 'Hidratação Vaporizada',
    price: 35.00,
    duration: 20,
    description: 'Tratamento de reconstrução capilar profunda com ativos orgânicos e ativação térmica por vaporizador de ozônio.',
    icon: 'Droplets',
    category: 'outros'
  },
  {
    id: 'combo-completo',
    name: 'Lorde Vieira (O Rei)',
    price: 140.00,
    duration: 90,
    description: 'O serviço definitivo de luxo: Corte, Barba, Sobrancelha, Hidratação Facial e bebidas inclusas do nosso bar exclusivo.',
    icon: 'Gem',
    category: 'combo'
  }
];

export const INITIAL_PORTFOLIO: PortfolioItem[] = [
  {
    id: 'port-1',
    title: 'Fade Americano Moderno',
    description: 'Gradiente limpo com transição perfeita e acabamento ultra-definido nos cantos.',
    beforeImg: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=600',
    afterImg: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'port-2',
    title: 'Barboterapia Imperial',
    description: 'Barba volumosa totalmente hidratada e desenhada de forma a acentuar a mandíbula.',
    beforeImg: 'https://images.unsplash.com/photo-1517832606589-7a598b647192?auto=format&fit=crop&q=80&w=600',
    afterImg: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'port-3',
    title: 'Corte Social Texturizado',
    description: 'Ideal para o dia a dia executivo corporativo sem perder o refinamento moderno.',
    beforeImg: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80&w=600',
    afterImg: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'port-4',
    title: 'Design Classic Pompadour',
    description: 'penteado clássico topete com brilho molhado de pomada de fixação alta.',
    beforeImg: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=600',
    afterImg: 'https://images.unsplash.com/photo-1605497746444-ac9db1345400?auto=format&fit=crop&q=80&w=600'
  }
];

export const INITIAL_CLIENTS: Client[] = [
  {
    phone: '11999998888',
    name: 'Carlos Henrique Silva',
    visitsCount: 14,
    totalSpent: 920.00,
    preferences: 'Gosta de café expresso duplo, usa fade médio nas laterais, não tira o comprimento no topo.',
    notes: 'Cliente fiel e pontual. Prefere finalizador fosco (efeito mate).'
  },
  {
    phone: '11988887777',
    name: 'Guilherme Medeiros',
    visitsCount: 8,
    totalSpent: 590.00,
    preferences: 'Deixa a barba quadrada clássica, usa cerveja IPA de cortesia.',
    notes: 'Prefere toalha bem quente e massagem demorada na barba.'
  },
  {
    phone: '11977776666',
    name: 'Roberto Assumpção',
    visitsCount: 22,
    totalSpent: 1680.00,
    preferences: 'Combo completo Lorde sempre. Gosta de jogar conversa fora sobre futebol.',
    notes: 'Cortas de 15 em 15 dias sem falta.'
  },
  {
    phone: '11966665555',
    name: 'Lucas Brandão',
    visitsCount: 3,
    totalSpent: 180.00,
    preferences: 'Apenas corte social simples e rápido.',
    notes: 'Trabalha no prédio em frente, prefere horários no horário de almoço.'
  },
  {
    phone: '11955554444',
    name: 'Mateus Oliveira',
    visitsCount: 1,
    totalSpent: 60.00,
    preferences: 'Corte degrade zero com risco navalhado.',
    notes: 'Novo cliente interessado em combos futuros.'
  }
];

export const INITIAL_BOOKINGS: Booking[] = [
  // Ontem (Finalizados para estatísticas de faturamento)
  {
    id: 'bk-prev-1',
    customerName: 'Roberto Assumpção',
    customerPhone: '11977776666',
    serviceId: 'combo-completo',
    date: '2026-05-27',
    timeSlot: '10:00',
    status: 'confirmed',
    notes: 'Cortar sobrancelha bem limpa',
    rating: {
      stars: 5,
      comment: 'O atendimento da Vieira é de outro mundo. A toalha quente e o café expresso coroam a experiência!',
      date: '2026-05-27'
    }
  },
  {
    id: 'bk-prev-2',
    customerName: 'Guilherme Medeiros',
    customerPhone: '11988887777',
    serviceId: 'combo-corte-barba',
    date: '2026-05-27',
    timeSlot: '14:30',
    status: 'confirmed',
    rating: {
      stars: 5,
      comment: 'Barba redesenhada com precisão cirúrgica.',
      date: '2026-05-27'
    }
  },
  {
    id: 'bk-prev-3',
    customerName: 'Lucas Brandão',
    customerPhone: '11966665555',
    serviceId: 'corte',
    date: '2026-05-27',
    timeSlot: '17:00',
    status: 'confirmed',
    rating: {
      stars: 4,
      comment: 'Muito rápido e corte excelente.',
      date: '2026-05-27'
    }
  },
  // Hoje - Dia 2026-05-28
  {
    id: 'bk-today-1',
    customerName: 'Carlos Henrique Silva',
    customerPhone: '11999998888',
    serviceId: 'combo-corte-barba',
    date: '2026-05-28',
    timeSlot: '09:00',
    status: 'confirmed',
    notes: 'Exige pontualidade extrema por causa de reunião.'
  },
  {
    id: 'bk-today-2',
    customerName: 'Mateus Oliveira',
    customerPhone: '11955554444',
    serviceId: 'corte',
    date: '2026-05-28',
    timeSlot: '11:20',
    status: 'confirmed'
  },
  {
    id: 'bk-today-3',
    customerName: 'Felipe Vasconcelos',
    customerPhone: '11911112222',
    serviceId: 'barba',
    date: '2026-05-28',
    timeSlot: '14:00',
    status: 'pending' // Ainda pendente para ação rápida do barbeiro
  },
  {
    id: 'bk-today-4',
    customerName: 'Bruno Alencar',
    customerPhone: '11922223333',
    serviceId: 'combo-completo',
    date: '2026-05-28',
    timeSlot: '16:00',
    status: 'confirmed'
  },
  {
    id: 'bk-today-5',
    customerName: 'Gabriel Peixoto',
    customerPhone: '11933334444',
    serviceId: 'sobrancelha',
    date: '2026-05-28',
    timeSlot: '18:15',
    status: 'cancelled', // Cancelado para testar fluxo
    notes: 'Teve imprevisto no trânsito'
  },
  // Amanhã - Dia 2026-05-29
  {
    id: 'bk-tomorrow-1',
    customerName: 'Renato Mendes',
    customerPhone: '11944445555',
    serviceId: 'combo-corte-barba',
    date: '2026-05-29',
    timeSlot: '10:00',
    status: 'confirmed'
  },
  {
    id: 'bk-tomorrow-2',
    customerName: 'Thiago Nogueira',
    customerPhone: '11955556666',
    serviceId: 'pigmentacao',
    date: '2026-05-29',
    timeSlot: '15:30',
    status: 'pending'
  }
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  // Faturamento de ontem (2026-05-27)
  {
    id: 'tx-1',
    type: 'entrada',
    amount: 140.00,
    description: 'Serviço Lorde Vieira - Roberto Assumpção (bk-prev-1)',
    time: '11:30',
    date: '2026-05-27'
  },
  {
    id: 'tx-2',
    type: 'entrada',
    amount: 95.00,
    description: 'Serviço Combo Premium - Guilherme Medeiros (bk-prev-2)',
    time: '15:40',
    date: '2026-05-27'
  },
  {
    id: 'tx-3',
    type: 'entrada',
    amount: 60.00,
    description: 'Serviço Corte Premium - Lucas Brandão (bk-prev-3)',
    time: '17:40',
    date: '2026-05-27'
  },
  // Hoje (2026-05-28)
  {
    id: 'tx-4',
    type: 'entrada',
    amount: 95.00,
    description: 'Serviço Combo Vieira Premium - Carlos Henrique Silva (bk-today-1)',
    time: '10:15',
    date: '2026-05-28'
  },
  {
    id: 'tx-5',
    type: 'entrada',
    amount: 60.00,
    description: 'Serviço Corte Premium - Mateus Oliveira (bk-today-2)',
    time: '12:00',
    date: '2026-05-28'
  },
  {
    id: 'tx-expense-1',
    type: 'saida',
    amount: 85.00,
    description: 'Compra de Loção Pós-Barba & Gola Higiênica',
    time: '10:30',
    date: '2026-05-28'
  },
  {
    id: 'tx-expense-2',
    type: 'saida',
    amount: 45.00,
    description: 'Compra de Refrescos e Cafés (Cápsulas)',
    time: '12:30',
    date: '2026-05-28'
  }
];

export const TIME_SLOTS: string[] = [
  '08:00', '08:45', '09:30', '10:15', '11:00', '11:45',
  '12:30', '13:15', '14:00', '14:45', '15:30', '16:15',
  '17:00', '17:45', '18:30', '19:15', '20:00'
];
