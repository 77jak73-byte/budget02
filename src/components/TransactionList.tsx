"use client";

import { Transaction } from "@/types/transaction";

interface TransactionListProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
  onEdit: (transaction: Transaction) => void;
}

const categoryColors: Record<string, string> = {
  Jedzenie: "bg-amber-100 text-amber-700",
  Transport: "bg-blue-100 text-blue-700",
  Mieszkanie: "bg-indigo-100 text-indigo-700",
  Rozrywka: "bg-pink-100 text-pink-700",
  Zdrowie: "bg-rose-100 text-rose-700",
  Ubrania: "bg-purple-100 text-purple-700",
  Wynagrodzenie: "bg-emerald-100 text-emerald-700",
  Inne: "bg-slate-100 text-slate-700",
};

export function TransactionList({ transactions, onDelete, onEdit }: TransactionListProps) {
  if (transactions.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-10 text-center text-slate-400 shadow-sm">
        Brak transakcji
      </div>
    );
  }

  const sorted = [...transactions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className="space-y-2">
      <h2 className="text-lg font-semibold px-1">Transakcje</h2>
      {sorted.map((t) => (
        <div
          key={t.id}
          className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-4 flex items-center gap-4 hover:shadow transition-shadow"
        >
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-medium ${categoryColors[t.category] || "bg-slate-100 text-slate-600"}`}>
            {t.category.slice(0, 2)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-medium truncate">{t.description || t.category}</div>
            <div className="text-xs text-slate-500 flex gap-2 mt-0.5">
              <span>{t.date}</span>
              <span>·</span>
              <span>{t.category}</span>
              {t.tags.length > 0 && (
                <>
                  <span>·</span>
                  <span className="truncate">{t.tags.join(", ")}</span>
                </>
              )}
            </div>
          </div>
          <div className="text-right">
            <div className={`font-semibold ${t.type === "income" ? "text-emerald-600" : "text-rose-500"}`}>
              {t.type === "income" ? "+" : "−"}{t.amount.toFixed(2)} zł
            </div>
            <div className="flex gap-2 justify-end mt-1 text-xs">
              <button onClick={() => onEdit(t)} className="text-slate-400 hover:text-emerald-600">Edytuj</button>
              <button onClick={() => onDelete(t.id)} className="text-slate-400 hover:text-rose-500">Usuń</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
