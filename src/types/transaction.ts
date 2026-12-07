export type TransactionType = "income" | "expense";

export interface Transaction {
  id: string;
  date: string;
  type: TransactionType;
  category: string;
  amount: number;
  description: string;
  tags: string[];
  createdAt?: string;
}

export interface Budget {
  category: string;
  limit: number;
}

export interface Goal {
  id: string;
  name: string;
  target: number;
  current: number;
}

export const DEFAULT_CATEGORIES = [
  "Jedzenie",
  "Transport",
  "Mieszkanie",
  "Rozrywka",
  "Zdrowie",
  "Ubrania",
  "Rachunki",
  "Wynagrodzenie",
  "Inne",
];
