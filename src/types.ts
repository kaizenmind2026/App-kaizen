export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface BudgetSummary {
  income: string;
  expenses: string;
  debts: string;
  household: string;
}

export interface Step {
  id: string;
  text: string;
  date: string;
  completed: boolean;
}

export interface Grifo {
  id: string;
  name: string;
  monthlyCost: number;
  description: string;
  daysSavedPerMonth: number;
  status: "goteando" | "reduciendo" | "cerrada"; // User specified: goteando / reduciendo / cerrada
}

export interface Gasto {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
}

export interface ClearMap {
  goal: string;
  deadline: string;
  steps: Step[];
  grifos: Grifo[]; // updated word
  message: string;
  budgetSummary?: BudgetSummary;
  savingsAccumulated: number; // Sum of money saved monthly due to closed taps
  daysSavedCount: number; // Days advanced closer to the goal
  metaPhotoUrl?: string; // Photo of the meta
}

export interface CheckInLog {
  id: string;
  date: string;
  text: string;
  type: "achievement" | "struggle" | "leak_closed" | "general" | "gasto_creado";
  valueText?: string;
}

export interface ClaraState {
  messages: Message[];
  currentQuestionIndex: number; // 0 = welcome, 1-10 = interview blocks, 11+ = coaching mode
  answers: { [key: number]: string };
  userName?: string;
  clearMap: ClearMap | null;
  checkInHistory: CheckInLog[];
  streak: number;
  lastCheckInDate?: string;
  gastos: Gasto[]; // loaded expenses
}
