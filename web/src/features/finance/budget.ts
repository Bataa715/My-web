/** Budget, comparison and CSV helpers for the finance tool. Pure. */

export interface Tx {
  amount: number;
  type: 'income' | 'expense';
  category: string;
  description: string;
  /** YYYY-MM-DD */
  date: string;
}

export interface BudgetRow {
  category: string;
  budget: number;
  spent: number;
  /** spent / budget (can exceed 1) */
  ratio: number;
  over: boolean;
}

/** Spending against each category budget for a month (YYYY-MM). Only categories with a budget are listed. */
export function budgetStatus(txs: Tx[], budgets: Record<string, number>, month: string): BudgetRow[] {
  const spent = new Map<string, number>();
  for (const t of txs) if (t.type === 'expense' && t.date.startsWith(month)) spent.set(t.category, (spent.get(t.category) ?? 0) + t.amount);
  return Object.entries(budgets)
    .filter(([, b]) => b > 0)
    .map(([category, budget]) => {
      const s = spent.get(category) ?? 0;
      return { category, budget, spent: s, ratio: s / budget, over: s > budget };
    })
    .sort((a, b) => b.ratio - a.ratio);
}

export function previousMonth(month: string) {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(y, m - 2, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function monthTotals(txs: Tx[], month: string) {
  let income = 0;
  let expense = 0;
  for (const t of txs) {
    if (!t.date.startsWith(month)) continue;
    if (t.type === 'income') income += t.amount;
    else expense += t.amount;
  }
  return { income, expense };
}

const cell = (v: string | number) => {
  const s = String(v);
  // Quote when needed; neutralise spreadsheet formulas (CSV injection).
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

/** CSV with a UTF-8 BOM so Excel shows Mongolian text correctly. */
export function toCsv(txs: Tx[]): string {
  const rows = [['Огноо', 'Төрөл', 'Ангилал', 'Дүн (₮)', 'Тайлбар']];
  for (const t of [...txs].sort((a, b) => a.date.localeCompare(b.date))) {
    rows.push([t.date, t.type === 'income' ? 'Орлого' : 'Зарлага', t.category, String(t.amount), t.description]);
  }
  return '﻿' + rows.map(r => r.map(cell).join(',')).join('\r\n');
}
