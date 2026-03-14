export interface Record {
  id: number;
  date: string;
  amount: number;
  type: "expense" | "income";
  shop: string;
  category: string;
  item: string;
  notes?: string;
  reportedAmount: number;
}

export interface ExpenseApiResponse {
  id: number;
  date: string;
  amount: number;
  shop: string;
  item: string;
  category: string;
  notes?: string;
  reportedAmount?: number;
}

export interface IncomeApiResponse {
  id: number;
  date: string;
  amount: number;
  source: string;
  notes?: string;
  reportedAmount?: number;
}
