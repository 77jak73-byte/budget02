export type TransactionType = "income" | "expense";
export type PaymentMethod = "gotówka" | "karta" | "przelew" | "blik" | "inne";
export type Recurrence = "none" | "daily" | "weekly" | "monthly" | "yearly";

export interface Category {
  id: string;
  name: string;
  type: "expense" | "income" | "both";
  color: string;
  icon: string;
  isDefault?: boolean;
}

export interface Transaction {
  id: string;
  date: string;
  type: TransactionType;
  categoryId: string;
  amount: number;
  description: string;
  paymentMethod: PaymentMethod;
  tags: string[];
  recurring: Recurrence;
  createdAt: string;
}

export interface Budget {
  id: string;
  month: string; // YYYY-MM
  categoryId?: string; // undefined = overall
  limit: number;
}

export interface Goal {
  id: string;
  name: string;
  target: number;
  current: number;
  deadline?: string;
  color: string;
}

export interface UserSettings {
  name: string;
  currency: string;
  monthStartDay: number;
  notifications: boolean;
}

export const DEFAULT_CATEGORIES: Category[] = [
  { id: "jedzenie", name: "Jedzenie", type: "expense", color: "#f59e0b", icon: "🍽️", isDefault: true },
  { id: "mieszkanie", name: "Mieszkanie", type: "expense", color: "#6366f1", icon: "🏠", isDefault: true },
  { id: "transport", name: "Transport", type: "expense", color: "#3b82f6", icon: "🚗", isDefault: true },
  { id: "rachunki", name: "Rachunki", type: "expense", color: "#8b5cf6", icon: "💡", isDefault: true },
  { id: "zdrowie", name: "Zdrowie", type: "expense", color: "#ec4899", icon: "❤️", isDefault: true },
  { id: "rozrywka", name: "Rozrywka", type: "expense", color: "#f97316", icon: "🎬", isDefault: true },
  { id: "zakupy", name: "Zakupy", type: "expense", color: "#14b8a6", icon: "🛍️", isDefault: true },
  { id: "edukacja", name: "Edukacja", type: "expense", color: "#0ea5e9", icon: "📚", isDefault: true },
  { id: "wynagrodzenie", name: "Wynagrodzenie", type: "income", color: "#10b981", icon: "💰", isDefault: true },
  { id: "inne", name: "Inne", type: "both", color: "#64748b", icon: "📦", isDefault: true },
];

export const PAYMENT_METHODS: PaymentMethod[] = ["gotówka", "karta", "przelew", "blik", "inne"];
