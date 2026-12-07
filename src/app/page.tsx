"use client";

import { useEffect, useState, useMemo } from "react";
import {
  Transaction, Category, Budget, Goal, UserSettings,
  DEFAULT_CATEGORIES, PAYMENT_METHODS, PaymentMethod, Recurrence
} from "@/types";
import {
  loadTransactions, saveTransactions,
  loadCategories, saveCategories,
  loadBudgets, saveBudgets,
  loadGoals, saveGoals,
  loadSettings, saveSettings,
  getCurrentUser, setCurrentUser,
  generateId
} from "@/lib/storage";

type View = "dashboard" | "transactions" | "budgets" | "goals" | "reports" | "settings";

export default function Home() {
  const [user, setUser] = useState<{ email: string; name: string } | null>(null);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [settings, setSettings] = useState<UserSettings>({ name: "Użytkownik", currency: "PLN", monthStartDay: 1, notifications: true });
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState<View>("dashboard");
  const [darkMode, setDarkMode] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Form state
  const [form, setForm] = useState({
    type: "expense" as "income" | "expense",
    amount: "",
    date: new Date().toISOString().slice(0, 10),
    categoryId: "",
    description: "",
    paymentMethod: "karta" as PaymentMethod,
    recurring: "none" as Recurrence,
  });

  useEffect(() => {
    const u = getCurrentUser();
    setUser(u);
    setTransactions(loadTransactions());
    setCategories(loadCategories());
    setBudgets(loadBudgets());
    setGoals(loadGoals());
    setSettings(loadSettings());
    setLoaded(true);

    const savedDark = localStorage.getItem("darkMode") === "true";
    setDarkMode(savedDark);
    document.documentElement.classList.toggle("dark", savedDark);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    saveTransactions(transactions);
    saveCategories(categories);
    saveBudgets(budgets);
    saveGoals(goals);
    saveSettings(settings);
  }, [transactions, categories, budgets, goals, settings, loaded]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    const u = { email, name: name || email.split("@")[0] };
    setCurrentUser(u);
    setUser(u);
    showToast("Zalogowano pomyślnie");
  };

  const logout = () => {
    setCurrentUser(null);
    setUser(null);
    showToast("Wylogowano");
  };

  const toggleDark = () => {
    const next = !darkMode;
    setDarkMode(next);
    localStorage.setItem("darkMode", String(next));
    document.documentElement.classList.toggle("dark", next);
  };

  const openAdd = () => {
    setEditing(null);
    setForm({
      type: "expense",
      amount: "",
      date: new Date().toISOString().slice(0, 10),
      categoryId: categories.find(c => c.type !== "income")?.id || categories[0]?.id || "",
      description: "",
      paymentMethod: "karta",
      recurring: "none",
    });
    setShowForm(true);
  };

  const openEdit = (t: Transaction) => {
    setEditing(t);
    setForm({
      type: t.type,
      amount: t.amount.toString(),
      date: t.date,
      categoryId: t.categoryId,
      description: t.description,
      paymentMethod: t.paymentMethod,
      recurring: t.recurring,
    });
    setShowForm(true);
  };

  const saveTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(form.amount);
    if (!amount || amount <= 0 || !form.categoryId) {
      showToast("Podaj poprawną kwotę i kategorię");
      return;
    }
    if (editing) {
      setTransactions(prev => prev.map(t => t.id === editing.id ? { ...t, ...form, amount } : t));
      showToast("Transakcja zaktualizowana");
    } else {
      const tx: Transaction = {
        id: generateId(),
        ...form,
        amount,
        tags: [],
        createdAt: new Date().toISOString(),
      };
      setTransactions(prev => [tx, ...prev]);
      showToast("Transakcja dodana");
    }
    setShowForm(false);
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
    showToast("Transakcja usunięta");
  };

  const currentMonth = new Date().toISOString().slice(0, 7);
  const monthTx = useMemo(() => transactions.filter(t => t.date.startsWith(currentMonth)), [transactions, currentMonth]);

  const income = monthTx.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expenses = monthTx.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const balance = income - expenses;
  const savings = goals.reduce((s, g) => s + g.current, 0);

  const catMap = useMemo(() => Object.fromEntries(categories.map(c => [c.id, c])), [categories]);

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-8 border border-slate-200 dark:border-slate-800">
          <div className="text-center mb-6">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-600 flex items-center justify-center text-white text-xl font-bold mb-3">B</div>
            <h1 className="text-2xl font-bold">Budżet Domowy</h1>
            <p className="text-slate-500 text-sm mt-1">Kontroluj finanse w jednym miejscu</p>
          </div>
          <form onSubmit={handleAuth} className="space-y-4">
            {authMode === "register" && (
              <input placeholder="Imię" value={name} onChange={e => setName(e.target.value)} className="w-full border rounded-xl px-4 py-2.5 bg-transparent" />
            )}
            <input type="email" required placeholder="E-mail" value={email} onChange={e => setEmail(e.target.value)} className="w-full border rounded-xl px-4 py-2.5 bg-transparent" />
            <input type="password" required placeholder="Hasło" value={password} onChange={e => setPassword(e.target.value)} className="w-full border rounded-xl px-4 py-2.5 bg-transparent" />
            <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl font-medium">
              {authMode === "login" ? "Zaloguj się" : "Zarejestruj się"}
            </button>
          </form>
          <button onClick={() => setAuthMode(authMode === "login" ? "register" : "login")} className="w-full mt-4 text-sm text-emerald-600">
            {authMode === "login" ? "Nie masz konta? Zarejestruj się" : "Masz już konto? Zaloguj się"}
          </button>
        </div>
      </div>
    );
  }

  const navItems: { id: View; label: string; icon: string }[] = [
    { id: "dashboard", label: "Panel", icon: "🏠" },
    { id: "transactions", label: "Transakcje", icon: "📋" },
    { id: "budgets", label: "Budżety", icon: "📊" },
    { id: "goals", label: "Cele", icon: "🎯" },
    { id: "reports", label: "Raporty", icon: "📈" },
    { id: "settings", label: "Ustawienia", icon: "⚙️" },
  ];

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 ${darkMode ? "dark" : ""}`}>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex fixed left-0 top-0 bottom-0 w-56 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex-col">
        <div className="p-5 flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-bold">B</div>
          <span className="font-semibold">Budżet Domowy</span>
        </div>
        <nav className="flex-1 px-3 space-y-1">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-3 text-sm ${
                view === item.id ? "bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-medium" : "hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <span>{item.icon}</span> {item.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500">
          {settings.name}
        </div>
      </aside>

      {/* Main */}
      <div className="md:pl-56 pb-20 md:pb-6">
        <header className="sticky top-0 z-20 bg-white/90 dark:bg-slate-900/90 backdrop-blur border-b border-slate-200 dark:border-slate-800">
          <div className="px-4 py-3 flex items-center justify-between">
            <h1 className="font-semibold text-lg capitalize">{navItems.find(n => n.id === view)?.label}</h1>
            <div className="flex items-center gap-2">
              <button onClick={toggleDark} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">{darkMode ? "☀️" : "🌙"}</button>
              <button onClick={openAdd} className="bg-emerald-600 text-white px-3 py-1.5 rounded-xl text-sm font-medium">+ Dodaj</button>
            </div>
          </div>
        </header>

        <main className="p-4 max-w-6xl mx-auto space-y-6">
          {view === "dashboard" && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <StatCard label="Saldo" value={`${balance.toFixed(2)} zł`} color={balance >= 0 ? "text-emerald-600" : "text-rose-500"} />
                <StatCard label="Przychody" value={`${income.toFixed(2)} zł`} color="text-emerald-600" />
                <StatCard label="Wydatki" value={`${expenses.toFixed(2)} zł`} color="text-rose-500" />
                <StatCard label="Oszczędności" value={`${savings.toFixed(2)} zł`} color="text-blue-600" />
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
                <h2 className="font-medium mb-3">Ostatnie transakcje</h2>
                <div className="space-y-2">
                  {monthTx.slice(0, 5).map(t => (
                    <TxRow key={t.id} t={t} cat={catMap[t.categoryId]} onEdit={() => openEdit(t)} onDelete={() => deleteTransaction(t.id)} />
                  ))}
                  {monthTx.length === 0 && <p className="text-slate-500 text-sm">Brak transakcji w tym miesiącu</p>}
                </div>
              </div>
            </>
          )}

          {view === "transactions" && (
            <div className="space-y-3">
              {transactions.length === 0 && <p className="text-slate-500">Brak transakcji</p>}
              {transactions.sort((a,b) => b.date.localeCompare(a.date)).map(t => (
                <TxRow key={t.id} t={t} cat={catMap[t.categoryId]} onEdit={() => openEdit(t)} onDelete={() => deleteTransaction(t.id)} />
              ))}
            </div>
          )}

          {view === "budgets" && (
            <div className="space-y-4">
              <p className="text-sm text-slate-500">Ustaw limity wydatków na bieżący miesiąc.</p>
              {categories.filter(c => c.type !== "income").map(cat => {
                const limit = budgets.find(b => b.month === currentMonth && b.categoryId === cat.id)?.limit || 0;
                const spent = monthTx.filter(t => t.type === "expense" && t.categoryId === cat.id).reduce((s,t) => s + t.amount, 0);
                const pct = limit ? Math.min(100, (spent / limit) * 100) : 0;
                return (
                  <div key={cat.id} className="bg-white dark:bg-slate-900 rounded-2xl p-4 border">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <span style={{ color: cat.color }}>{cat.icon}</span>
                        <span className="font-medium">{cat.name}</span>
                      </div>
                      <input
                        type="number"
                        placeholder="Limit"
                        defaultValue={limit || ""}
                        onBlur={e => {
                          const val = parseFloat(e.target.value) || 0;
                          setBudgets(prev => {
                            const filtered = prev.filter(b => !(b.month === currentMonth && b.categoryId === cat.id));
                            return val > 0 ? [...filtered, { id: generateId(), month: currentMonth, categoryId: cat.id, limit: val }] : filtered;
                          });
                        }}
                        className="w-24 border rounded-lg px-2 py-1 text-sm bg-transparent"
                      />
                    </div>
                    {limit > 0 && (
                      <>
                        <div className="mt-2 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div className={`h-full ${spent > limit ? "bg-rose-500" : "bg-emerald-500"}`} style={{ width: `${pct}%` }} />
                        </div>
                        <div className="text-xs mt-1 text-slate-500">{spent.toFixed(0)} / {limit.toFixed(0)} zł {spent > limit && "· przekroczono"}</div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {view === "goals" && (
            <div className="space-y-4">
              {goals.map(g => {
                const pct = Math.min(100, (g.current / g.target) * 100);
                return (
                  <div key={g.id} className="bg-white dark:bg-slate-900 rounded-2xl p-5 border">
                    <div className="flex justify-between">
                      <div className="font-medium">{g.name}</div>
                      <div className="text-sm text-slate-500">{g.current.toFixed(0)} / {g.target.toFixed(0)} zł</div>
                    </div>
                    <div className="mt-3 h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500" style={{ width: `${pct}%` }} />
                    </div>
                    {g.deadline && <div className="text-xs text-slate-500 mt-2">Termin: {g.deadline}</div>}
                    <div className="flex gap-2 mt-3">
                      <button onClick={() => setGoals(prev => prev.map(x => x.id === g.id ? { ...x, current: x.current + 200 } : x))} className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-lg">+200 zł</button>
                      <button onClick={() => setGoals(prev => prev.filter(x => x.id !== g.id))} className="text-xs text-rose-500">Usuń</button>
                    </div>
                  </div>
                );
              })}
              <button
                onClick={() => {
                  const name = prompt("Nazwa celu:");
                  const target = parseFloat(prompt("Kwota docelowa:") || "0");
                  if (name && target > 0) setGoals(prev => [...prev, { id: generateId(), name, target, current: 0, color: "#0ea5e9" }]);
                }}
                className="w-full border-2 border-dashed border-slate-300 rounded-2xl py-4 text-slate-500"
              >
                + Nowy cel
              </button>
            </div>
          )}

          {view === "reports" && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border">
              <h2 className="font-medium mb-4">Podsumowanie {currentMonth}</h2>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>Przychody: <strong className="text-emerald-600">{income.toFixed(2)} zł</strong></div>
                <div>Wydatki: <strong className="text-rose-500">{expenses.toFixed(2)} zł</strong></div>
                <div>Saldo: <strong>{balance.toFixed(2)} zł</strong></div>
                <div>Liczba transakcji: <strong>{monthTx.length}</strong></div>
              </div>
              <button
                onClick={() => {
                  const csv = ["Data;Typ;Kategoria;Kwota;Opis", ...transactions.map(t => `${t.date};${t.type};${catMap[t.categoryId]?.name || ""};${t.amount};"${t.description}"`)].join("\n");
                  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv" });
                  const a = document.createElement("a");
                  a.href = URL.createObjectURL(blob);
                  a.download = "budzet.csv";
                  a.click();
                }}
                className="mt-6 bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm"
              >
                Eksportuj CSV
              </button>
            </div>
          )}

          {view === "settings" && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border space-y-4 max-w-md">
              <div>
                <label className="text-sm text-slate-500">Nazwa</label>
                <input value={settings.name} onChange={e => setSettings({ ...settings, name: e.target.value })} className="w-full border rounded-xl px-3 py-2 mt-1 bg-transparent" />
              </div>
              <div>
                <label className="text-sm text-slate-500">Waluta</label>
                <input value={settings.currency} onChange={e => setSettings({ ...settings, currency: e.target.value })} className="w-full border rounded-xl px-3 py-2 mt-1 bg-transparent" />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" checked={settings.notifications} onChange={e => setSettings({ ...settings, notifications: e.target.checked })} />
                <span className="text-sm">Powiadomienia</span>
              </div>
              <button onClick={logout} className="text-rose-500 text-sm">Wyloguj się</button>
            </div>
          )}
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex justify-around py-2 z-30">
        {navItems.slice(0, 5).map(item => (
          <button key={item.id} onClick={() => setView(item.id)} className={`flex flex-col items-center text-[10px] ${view === item.id ? "text-emerald-600" : "text-slate-500"}`}>
            <span className="text-lg">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      {/* Transaction form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-40 flex items-end md:items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <form onClick={e => e.stopPropagation()} onSubmit={saveTransaction} className="bg-white dark:bg-slate-900 rounded-2xl p-5 w-full max-w-md space-y-3 max-h-[90vh] overflow-auto">
            <h2 className="font-semibold">{editing ? "Edytuj transakcję" : "Nowa transakcja"}</h2>
            <div className="flex gap-2">
              <button type="button" onClick={() => setForm({ ...form, type: "expense" })} className={`flex-1 py-2 rounded-xl text-sm ${form.type === "expense" ? "bg-rose-100 text-rose-700" : "bg-slate-100"}`}>Wydatek</button>
              <button type="button" onClick={() => setForm({ ...form, type: "income" })} className={`flex-1 py-2 rounded-xl text-sm ${form.type === "income" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100"}`}>Przychód</button>
            </div>
            <input type="number" step="0.01" required placeholder="Kwota (zł)" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} className="w-full border rounded-xl px-3 py-2 bg-transparent" />
            <input type="date" required value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="w-full border rounded-xl px-3 py-2 bg-transparent" />
            <select value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })} className="w-full border rounded-xl px-3 py-2 bg-transparent">
              {categories.filter(c => form.type === "income" ? c.type !== "expense" : c.type !== "income").map(c => (
                <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
              ))}
            </select>
            <input placeholder="Opis" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="w-full border rounded-xl px-3 py-2 bg-transparent" />
            <select value={form.paymentMethod} onChange={e => setForm({ ...form, paymentMethod: e.target.value as PaymentMethod })} className="w-full border rounded-xl px-3 py-2 bg-transparent">
              {PAYMENT_METHODS.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
            <select value={form.recurring} onChange={e => setForm({ ...form, recurring: e.target.value as Recurrence })} className="w-full border rounded-xl px-3 py-2 bg-transparent">
              <option value="none">Jednorazowa</option>
              <option value="daily">Codziennie</option>
              <option value="weekly">Tygodniowo</option>
              <option value="monthly">Miesięcznie</option>
              <option value="yearly">Rocznie</option>
            </select>
            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-2 rounded-xl border">Anuluj</button>
              <button type="submit" className="flex-1 py-2 rounded-xl bg-emerald-600 text-white">Zapisz</button>
            </div>
          </form>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 bg-slate-800 text-white px-4 py-2 rounded-xl text-sm z-50">
          {toast}
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
      <div className="text-xs text-slate-500">{label}</div>
      <div className={`text-xl font-bold mt-1 ${color}`}>{value}</div>
    </div>
  );
}

function TxRow({ t, cat, onEdit, onDelete }: { t: Transaction; cat?: Category; onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-3.5 border border-slate-200 dark:border-slate-800 flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg" style={{ background: cat?.color + "22", color: cat?.color }}>
        {cat?.icon || "📦"}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-medium truncate">{t.description || cat?.name}</div>
        <div className="text-xs text-slate-500">{t.date} · {cat?.name} · {t.paymentMethod}</div>
      </div>
      <div className="text-right">
        <div className={`font-semibold ${t.type === "income" ? "text-emerald-600" : "text-rose-500"}`}>
          {t.type === "income" ? "+" : "−"}{t.amount.toFixed(2)} zł
        </div>
        <div className="text-xs space-x-2 mt-0.5">
          <button onClick={onEdit} className="text-slate-400 hover:text-emerald-600">Edytuj</button>
          <button onClick={onDelete} className="text-slate-400 hover:text-rose-500">Usuń</button>
        </div>
      </div>
    </div>
  );
}
