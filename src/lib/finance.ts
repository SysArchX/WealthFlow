import { categoryColor, categoryLabel } from '../constants/categories';
import { formatMonthKey, todayISO } from './dates';
import { recurringStatus } from './recurring';
import type { Profile, RecurringItem, Transaction } from '../types/finance';

export function monthlySummary(transactions: Transaction[], month = formatMonthKey(todayISO())) {
  return transactions.reduce(
    (acc, tx) => {
      if (formatMonthKey(tx.date) !== month) return acc;
      if (tx.type === 'income') acc.income += tx.amount;
      else acc.expense += tx.amount;
      return acc;
    },
    { income: 0, expense: 0 },
  );
}

/**
 * Saldo livre do mês: renda declarada + receitas lançadas - despesas lançadas
 * - contas ainda não pagas. Contas já baixadas não são contadas duas vezes
 * porque a baixa gera uma transação de despesa.
 */
export function availableBalance(
  profile: Profile,
  recurring: RecurringItem[],
  transactions: Transaction[],
  reference = todayISO(),
): number {
  const summary = monthlySummary(transactions, formatMonthKey(reference));
  const openBills = recurring
    .filter((item) => recurringStatus(item, reference) !== 'paid')
    .reduce((total, item) => total + item.amount, 0);
  const declaredIncome = profile.monthlyIncome + profile.extras;
  return declaredIncome + summary.income - summary.expense - openBills;
}

export interface CategorySlice {
  category: string;
  label: string;
  value: number;
  color: string;
  percent: number;
}

export function spendingByCategory(
  transactions: Transaction[],
  month = formatMonthKey(todayISO()),
): CategorySlice[] {
  const totals = new Map<string, number>();
  for (const tx of transactions) {
    if (tx.type !== 'expense' || formatMonthKey(tx.date) !== month) continue;
    totals.set(tx.category, (totals.get(tx.category) ?? 0) + tx.amount);
  }
  const grandTotal = [...totals.values()].reduce((sum, value) => sum + value, 0);
  return [...totals.entries()]
    .map(([category, value]) => ({
      category,
      label: categoryLabel(category),
      value,
      color: categoryColor(category),
      percent: grandTotal > 0 ? value / grandTotal : 0,
    }))
    .sort((a, b) => b.value - a.value);
}
