"use client";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { Transaction } from "@/types/transaction";

const COLORS = [
  "#0088FE",
  "#00C49F",
  "#FFBB28",
  "#FF8042",
  "#8884d8",
  "#82ca9d",
  "#ffc658",
  "#ff7300",
  "#a4de6c",
  "#d0ed57",
];

interface ChartsProps {
  transactions: Transaction[];
}

export function CategoryPieChart({ transactions }: ChartsProps) {
  const expenses = transactions.filter((t) => t.type === "expense");
  const byCategory: Record<string, number> = {};

  expenses.forEach((t) => {
    byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
  });

  const data = Object.entries(byCategory).map(([name, value]) => ({
    name,
    value: Math.round(value * 100) / 100,
  }));

  if (data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-gray-500">
        Brak wydatków do wyświetlenia
      </div>
    );
  }

  return (
    <div className="h-80">
      <h3 className="text-lg font-semibold mb-2">Wydatki według kategorii</h3>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) =>
              `${name} ${(percent * 100).toFixed(0)}%`
            }
            outerRadius={100}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((_, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </Pie>
          <Tooltip formatter={(value: number) => `${value.toFixed(2)} zł`} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MonthlyBarChart({ transactions }: ChartsProps) {
  const byMonth: Record<string, { income: number; expense: number }> = {};

  transactions.forEach((t) => {
    const month = t.date.slice(0, 7); // YYYY-MM
    if (!byMonth[month]) byMonth[month] = { income: 0, expense: 0 };
    if (t.type === "income") byMonth[month].income += t.amount;
    else byMonth[month].expense += t.amount;
  });

  const data = Object.entries(byMonth)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, values]) => ({
      month,
      Przychody: Math.round(values.income * 100) / 100,
      Wydatki: Math.round(values.expense * 100) / 100,
    }));

  if (data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-gray-500">
        Brak danych do wyświetlenia
      </div>
    );
  }

  return (
    <div className="h-80">
      <h3 className="text-lg font-semibold mb-2">Przychody i wydatki miesięcznie</h3>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" />
          <YAxis />
          <Tooltip formatter={(value: number) => `${value.toFixed(2)} zł`} />
          <Legend />
          <Bar dataKey="Przychody" fill="#00C49F" />
          <Bar dataKey="Wydatki" fill="#FF8042" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
