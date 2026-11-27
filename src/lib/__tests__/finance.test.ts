import { availableBalance, monthlySummary, spendingByCategory } from '../finance';
import { addMonthsISO, daysUntil, nextDueFromDay } from '../dates';
import { advanceAfterPayment, recurringStatus, sortRecurring } from '../recurring';
import { DEFAULT_PROFILE } from '../../types/finance';
import type { RecurringItem, Transaction } from '../../types/finance';

const month = '2026-11';
const tx = (overrides: Partial<Transaction>): Transaction => ({
  id: 'x',
  type: 'expense',
  amount: 10,
  category: 'outros',
  description: 'teste',
  date: `${month}-10`,
  createdAt: '2026-11-10T00:00:00.000Z',
  ...overrides,
});

const bill = (overrides: Partial<RecurringItem> = {}): RecurringItem => ({
  id: 'b',
  name: 'Conta',
  iconKey: 'luz',
  amount: 100,
  category: 'moradia',
  dueDay: 10,
  nextDueDate: '2026-11-10',
  lastPaidDate: null,
  createdAt: '2026-11-01T00:00:00.000Z',
  ...overrides,
});

describe('resumo do mês', () => {
  it('separa receitas e despesas do mês corrente', () => {
    const result = monthlySummary(
      [
        tx({ type: 'income', amount: 5000 }),
        tx({ amount: 200 }),
        tx({ amount: 999, date: '2026-10-31' }),
      ],
      month,
    );
    expect(result).toEqual({ income: 5000, expense: 200 });
  });

  it('não conta duas vezes uma conta já baixada', () => {
    const profile = { ...DEFAULT_PROFILE, monthlyIncome: 5000 };
    const transactions = [
      tx({ type: 'income', amount: 5000, category: 'salario' }),
      tx({ amount: 100, category: 'moradia' }),
    ];
    const recurring = [bill({ lastPaidDate: '2026-11-09' })];
    expect(availableBalance(profile, recurring, transactions, '2026-11-15')).toBe(9900);
  });

  it('agrupa gastos por categoria com percentuais', () => {
    const slices = spendingByCategory(
      [tx({ amount: 300, category: 'moradia' }), tx({ amount: 100, category: 'lazer' })],
      month,
    );
    expect(slices[0].category).toBe('moradia');
    expect(slices[0].percent).toBeCloseTo(0.75, 5);
  });
});

describe('contas recorrentes', () => {
  it('distingue pago, atrasado e pendente', () => {
    expect(recurringStatus(bill({ lastPaidDate: '2026-11-01' }), '2026-11-15')).toBe('paid');
    expect(recurringStatus(bill(), '2026-11-15')).toBe('overdue');
    expect(recurringStatus(bill({ nextDueDate: '2026-11-20' }), '2026-11-15')).toBe('pending');
  });

  it('ordena atrasados antes de pendentes e pagos', () => {
    const ordered = sortRecurring(
      [
        bill({ id: 'pago', lastPaidDate: '2026-11-01' }),
        bill({ id: 'pendente', nextDueDate: '2026-11-20' }),
        bill({ id: 'atrasado', nextDueDate: '2026-11-02' }),
      ],
      '2026-11-15',
    );
    expect(ordered.map((item) => item.id)).toEqual(['atrasado', 'pendente', 'pago']);
  });

  it('avança o vencimento após a baixa sem perder ciclos', () => {
    const paid = advanceAfterPayment(bill({ nextDueDate: '2026-09-10' }), '2026-11-15');
    expect(paid.lastPaidDate).toBe('2026-11-15');
    expect(daysUntil(paid.nextDueDate, '2026-11-15')).toBeGreaterThanOrEqual(0);
    expect(paid.nextDueDate.startsWith('2026-12')).toBe(true);
  });

  it('calcula o próximo vencimento a partir do dia útil escolhido', () => {
    expect(nextDueFromDay(10, '2026-11-15')).toBe('2026-12-10');
    expect(addMonthsISO('2026-01-31', 1)).toBe('2026-02-28');
  });
});
