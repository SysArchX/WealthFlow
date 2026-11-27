import { addMonthsISO, daysUntil, nextDueFromDay, todayISO } from './dates';
import type { RecurringItem, RecurringStatus } from '../types/finance';

/** Status derivado: pago no ciclo atual, atrasado ou pendente. */
export function recurringStatus(item: RecurringItem, reference = todayISO()): RecurringStatus {
  const paidThisMonth = item.lastPaidDate?.slice(0, 7) === reference.slice(0, 7);
  if (paidThisMonth) return 'paid';
  return daysUntil(item.nextDueDate, reference) < 0 ? 'overdue' : 'pending';
}

const STATUS_ORDER: Record<RecurringStatus, number> = {
  overdue: 0,
  pending: 1,
  paid: 2,
};

/** Ordenação por urgência: atrasados primeiro, depois vencimento. */
export function sortRecurring(items: RecurringItem[], reference = todayISO()): RecurringItem[] {
  return [...items].sort((a, b) => {
    const delta = STATUS_ORDER[recurringStatus(a, reference)] - STATUS_ORDER[recurringStatus(b, reference)];
    if (delta !== 0) return delta;
    return a.nextDueDate.localeCompare(b.nextDueDate);
  });
}

/** Após a baixa, o próximo vencimento avança para o mês seguinte ao vencimento pago. */
export function advanceAfterPayment(item: RecurringItem, paymentDate = todayISO()): RecurringItem {
  let next = addMonthsISO(item.nextDueDate, 1);
  while (daysUntil(next, paymentDate) < 0) next = addMonthsISO(next, 1);
  return { ...item, nextDueDate: next, lastPaidDate: paymentDate };
}

export function buildRecurringItem(input: {
  name: string;
  iconKey: string;
  amount: number;
  category: string;
  dueDay: number;
}): RecurringItem {
  return {
    id: '',
    name: input.name,
    iconKey: input.iconKey,
    amount: input.amount,
    category: input.category,
    dueDay: input.dueDay,
    nextDueDate: nextDueFromDay(input.dueDay),
    lastPaidDate: null,
    createdAt: new Date().toISOString(),
  };
}
