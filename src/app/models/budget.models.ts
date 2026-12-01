export interface Transaction {
  transactionId?: string;
  clientRequestId?: string;
  date: string;
  monthYear?: string;
  type: 'INCOME' | 'EXPENSE' | 'CASH_ALLOCATION' | 'CASH_RETURN';
  category: string;
  amount: number;
  description: string;
  paymentMode: 'Cash' | 'Online' | 'Bank Transfer' | 'Credit Card';
}

export interface Category {
  categoryId?: string;
  name: string;
  group: string;
  status?: string;
}

export interface DashboardSummary {
  monthYear: string;
  salary1: number;
  salary2: number;
  otherReceived: number;
  totalReceived: number;
  cashAllocation: number;
  cashExpenses: number;
  bankExpenses: number;
  totalExpenses: number;
  cashBalance: number;
  bankBalance: number;
  remainingBalance: number;
  isClosed: boolean;
  previousMonth: string;
  previousMonthNeedsClosing: boolean;
  categoryTotals: { [key: string]: number };
  transactions: Transaction[];
}


