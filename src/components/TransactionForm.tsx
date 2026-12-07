"use client";

import { useState, useEffect } from "react";
import { Transaction, TransactionType, DEFAULT_CATEGORIES } from "@/types/transaction";
import { generateId } from "@/lib/storage";

interface TransactionFormProps {
  onAdd: (transaction: Transaction) => void;
  onUpdate?: (transaction: Transaction) => void;
  editing?: Transaction | null;
  onCancelEdit?: () => void;
}

export function TransactionForm({
  onAdd,
  onUpdate,
  editing,
  onCancelEdit,
}: TransactionFormProps) {
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<TransactionType>("expense");
  const [category, setCategory] = useState(DEFAULT_CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [tags, setTags] = useState("");

  useEffect(() => {
    if (editing) {
      setAmount(editing.amount.toString());
      setType(editing.type);
      setCategory(editing.category);
      setDescription(editing.description);
      setDate(editing.date);
      setTags(editing.tags.join(", "));
    } else {
      resetForm();
    }
  }, [editing]);

  const resetForm = () => {
    setAmount("");
    setType("expense");
    setCategory(DEFAULT_CATEGORIES[0]);
    setDescription("");
    setDate(new Date().toISOString().slice(0, 10));
    setTags("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) return;

    const transaction: Transaction = {
      id: editing ? editing.id : generateId(),
      amount: numAmount,
      type,
      category,
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      description,
      date,
      createdAt: editing ? editing.createdAt : new Date().toISOString(),
    };

    if (editing && onUpdate) {
      onUpdate(transaction);
    } else {
      onAdd(transaction);
    }
    resetForm();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-5 space-y-4"
    >
      <h2 className="text-xl font-semibold">
        {editing ? "Edytuj transakcję" : "Dodaj transakcję"}
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Kwota (zł)</label>
          <input
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full border rounded px-3 py-2 dark:bg-gray-700"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Typ</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as TransactionType)}
            className="w-full border rounded px-3 py-2 dark:bg-gray-700"
          >
            <option value="expense">Wydatek</option>
            <option value="income">Przychód</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Kategoria</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border rounded px-3 py-2 dark:bg-gray-700"
          >
            {DEFAULT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Data</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full border rounded px-3 py-2 dark:bg-gray-700"
            required
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-1">Opis</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border rounded px-3 py-2 dark:bg-gray-700"
            placeholder="Opcjonalnie"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-1">
            Tagi (oddzielone przecinkami)
          </label>
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            className="w-full border rounded px-3 py-2 dark:bg-gray-700"
            placeholder="np. paliwo, praca"
          />
        </div>
      </div>
      <div className="flex gap-3">
        <button
          type="submit"
          className="bg-blue-600 text-white px-5 py-1.5 rounded text-sm hover:bg-blue-700"
        >
          {editing ? "Zapisz zmiany" : "Dodaj"}
        </button>
        {editing && onCancelEdit && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="bg-gray-500 text-white px-6 py-2 rounded hover:bg-gray-600 transition"
          >
            Anuluj
          </button>
        )}
      </div>
    </form>
  );
}
