
export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  userId?: string; // Foreign Key
  date: string; // ISO date string
  amount: number;
  category: string;
  description: string;
  type: TransactionType;
}

export interface Budget {
  category: string;
  limit: number;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string;
  color: string;
  icon?: string;
}

// --- NOUVELLES STRUCTURES DE DONNÉES (Relationnelles) ---

export interface AppUser {
  id: string;
  email: string;
  passwordHash: string; // Simulation de hash
  role: 'User' | 'Admin';
  createdAt: string;
  lastLogin: string;
  isActive: boolean;
}

export interface UserProfile {
  userId: string; // Clé étrangère vers AppUser
  fullName: string;
  phoneNumber?: string;
  avatarUrl?: string;
  jobTitle?: string;
  address?: string;
}

export interface AppSettings {
  userId: string; // Clé étrangère vers AppUser
  currency: string;
  theme: 'light' | 'dark' | 'system';
  notificationsEnabled: boolean;
  biometricEnabled: boolean;
  dataSaver: boolean;
  language: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  action: string; // 'LOGIN', 'ADD_TRANSACTION', 'UPDATE_PROFILE', 'EXPORT_DATA'
  details: string;
  timestamp: string;
  ipAddress?: string; // Simulation
  device?: string;
}

// Conteneur pour les données "lourdes" de l'utilisateur (Transactions, etc.)
export interface UserData {
  transactions: Transaction[];
  budgets: Budget[];
  goals: SavingsGoal[];
}

export const CATEGORIES = {
  income: ['Salaire', 'Business', 'Freelance', 'Investissement', 'Cadeau', 'Autre'],
  expense: ['Alimentation', 'Logement', 'Transport', 'Loisir', 'Santé', 'Shopping', 'Factures', 'Autre']
};

export interface DailyBalance {
  date: string;
  balance: number;
}

export interface CategoryTotal {
  name: string;
  value: number;
  color: string;
}
