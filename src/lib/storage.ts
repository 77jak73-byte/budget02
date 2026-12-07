import { Transaction, Category, Budget, Goal, UserSettings, DEFAULT_CATEGORIES } from "@/types";

const KEYS = {
  tx: "bd-transactions",
  cats: "bd-categories",
  budgets: "bd-budgets",
  goals: "bd-goals",
  settings: "bd-settings",
  user: "bd-user",
};

function load<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, data: T) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(data));
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function loadTransactions(): Transaction[] {
  return load(KEYS.tx, getSampleTransactions());
}
export function saveTransactions(data: Transaction[]) { save(KEYS.tx, data); }

export function loadCategories(): Category[] {
  const stored = load<Category[]>(KEYS.cats, []);
  return stored.length ? stored : DEFAULT_CATEGORIES;
}
export function saveCategories(data: Category[]) { save(KEYS.cats, data); }

export function loadBudgets(): Budget[] { return load(KEYS.budgets, []); }
export function saveBudgets(data: Budget[]) { save(KEYS.budgets, data); }

export function loadGoals(): Goal[] { return load(KEYS.goals, getSampleGoals()); }
export function saveGoals(data: Goal[]) { save(KEYS.goals, data); }

export function loadSettings(): UserSettings {
  return load(KEYS.settings, {
    name: "Użytkownik",
    currency: "PLN",
    monthStartDay: 1,
    notifications: true,
  });
}
export function saveSettings(data: UserSettings) { save(KEYS.settings, data); }

export function getCurrentUser() {
  return load<{ email: string; name: string } | null>(KEYS.user, null);
}
export function setCurrentUser(user: { email: string; name: string } | null) {
  if (user) save(KEYS.user, user);
  else localStorage.removeItem(KEYS.user);
}

function getSampleTransactions(): Transaction[] {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  return [
    { id: "s1", date: `${y}-${m}-01`, type: "income", categoryId: "wynagrodzenie", amount: 6500, description: "Wypłata", paymentMethod: "przelew", tags: ["praca"], recurring: "monthly", createdAt: new Date().toISOString() },
    { id: "s2", date: `${y}-${m}-03`, type: "expense", categoryId: "mieszkanie", amount: 1800, description: "Czynsz", paymentMethod: "przelew", tags: [], recurring: "monthly", createdAt: new Date().toISOString() },
    { id: "s3", date: `${y}-${m}-05`, type: "expense", categoryId: "jedzenie", amount: 320, description: "Zakupy spożywcze", paymentMethod: "karta", tags: ["biedronka"], recurring: "none", createdAt: new Date().toISOString() },
    { id: "s4", date: `${y}-${m}-08`, type: "expense", categoryId: "transport", amount: 150, description: "Paliwo", paymentMethod: "karta", tags: [], recurring: "none", createdAt: new Date().toISOString() },
    { id: "s5", date: `${y}-${m}-10`, type: "expense", categoryId: "rachunki", amount: 180, description: "Prąd i internet", paymentMethod: "przelew", tags: [], recurring: "monthly", createdAt: new Date().toISOString() },
    { id: "s6", date: `${y}-${m}-12`, type: "expense", categoryId: "rozrywka", amount: 65, description: "Kino", paymentMethod: "blik", tags: [], recurring: "none", createdAt: new Date().toISOString() },
  ];
}

function getSampleGoals(): Goal[] {
  return [
    { id: "g1", name: "Wakacje", target: 4000, current: 1200, deadline: "2026-07-01", color: "#0ea5e9" },
    { id: "g2", name: "Poduszka finansowa", target: 10000, current: 3500, color: "#10b981" },
  ];
}
