export interface Service {
  id: string;
  name: string;
  price: number;
  duration: number; // in minutes
  description: string;
  icon: string;
  category: 'cabelo' | 'barba' | 'combo' | 'outros';
}

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled';

export interface Booking {
  id: string;
  customerName: string;
  customerPhone: string;
  serviceId: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // HH:MM
  status: BookingStatus;
  notes?: string;
  rating?: {
    stars: number;
    comment: string;
    date: string;
  };
}

export interface Transaction {
  id: string;
  type: 'entrada' | 'saida';
  amount: number;
  description: string;
  time: string; // HH:MM
  date: string; // YYYY-MM-DD
}

export interface DailyCash {
  isOpen: boolean;
  openedAt?: string;
  closedAt?: string;
  openingBalance: number;
  closingBalance?: number;
}

export interface PortfolioItem {
  id: string;
  title: string;
  description: string;
  beforeImg: string;
  afterImg: string;
}

export interface Client {
  phone: string;
  name: string;
  visitsCount: number;
  totalSpent: number;
  preferences: string;
  notes: string;
}

export interface AppState {
  services: Service[];
  bookings: Booking[];
  transactions: Transaction[];
  dailyCash: DailyCash;
  portfolio: PortfolioItem[];
  clients: Client[];
}
