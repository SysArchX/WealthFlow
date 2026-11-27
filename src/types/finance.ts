export type TransactionType = 'income' | 'expense';
export type ThemePreference = 'system' | 'light' | 'dark';
export type RecurringStatus = 'paid' | 'pending' | 'overdue';

export interface Profile {
  name: string;
  monthlyIncome: number;
  extras: number;
  monthlyContribution: number;
  /** Taxa anual equivalente usada nas projeções (0,10 = 100% do CDI aproximado). */
  annualRate: number;
  themeMode: ThemePreference;
  onboarded: boolean;
  /** Confirmação da etapa de compromisso de poupança. */
  savingsCommitmentAccepted: boolean;
}

export interface Goal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadlineMonths: number;
  createdAt: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  description: string;
  /** Data contábil no formato YYYY-MM-DD (timezone local). */
  date: string;
  createdAt: string;
}

export interface RecurringItem {
  id: string;
  name: string;
  iconKey: string;
  amount: number;
  category: string;
  dueDay: number;
  /** Próximo vencimento ainda não pago (YYYY-MM-DD). */
  nextDueDate: string;
  lastPaidDate: string | null;
  createdAt: string;
}

export interface AppData {
  profile: Profile;
  goal: Goal | null;
  transactions: Transaction[];
  recurring: RecurringItem[];
}

export const DEFAULT_PROFILE: Profile = {
  name: '',
  monthlyIncome: 0,
  extras: 0,
  monthlyContribution: 0,
  annualRate: 0.1,
  themeMode: 'system',
  onboarded: false,
  savingsCommitmentAccepted: false,
};
