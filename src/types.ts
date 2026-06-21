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

export interface Canilla {
  name: string;
  monthlyCost: number;
  description: string;
  daysSavedPerMonth: number;
  active: boolean; // true = active expenditure (open tap), false = saved (closed tap)
}

export interface ClearMap {
  goal: string;
  deadline: string;
  steps: string[];
  stepsCompleted: boolean[];
  canillas: Canilla[];
  message: string;
  budgetSummary?: BudgetSummary;
  savingsAccumulated: number; // Sum of money saved monthly due to closed taps
  daysSavedCount: number; // Days advanced closer to the goal
}

export interface CheckInLog {
  id: string;
  date: string;
  text: string;
  type: "achievement" | "struggle" | "leak_closed" | "general";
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
}
