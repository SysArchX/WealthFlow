import { createId } from '../lib/ids';
import { todayISO } from '../lib/dates';
import { advanceAfterPayment } from '../lib/recurring';
import {
  DEFAULT_PROFILE,
  type AppData,
  type Goal,
  type Profile,
  type RecurringItem,
  type ThemePreference,
  type Transaction,
} from '../types/finance';
import { getDatabase } from './database';

interface ProfileRow {
  name: string;
  monthly_income: number;
  extras: number;
  monthly_contribution: number;
  annual_rate: number;
  theme_mode: string;
  onboarded: number;
  savings_commitment_accepted: number;
}

interface GoalRow {
  id: string;
  title: string;
  target_amount: number;
  current_amount: number;
  deadline_months: number;
  created_at: string;
}

interface TransactionRow {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  date: string;
  created_at: string;
}

interface RecurringRow {
  id: string;
  name: string;
  icon_key: string;
  amount: number;
  category: string;
  due_day: number;
  next_due_date: string;
  last_paid_date: string | null;
  created_at: string;
}

const toProfile = (row: ProfileRow | null): Profile =>
  row
    ? {
        name: row.name,
        monthlyIncome: row.monthly_income,
        extras: row.extras,
        monthlyContribution: row.monthly_contribution,
        annualRate: row.annual_rate,
        themeMode: (['system', 'light', 'dark'] as const).includes(row.theme_mode as ThemePreference)
          ? (row.theme_mode as ThemePreference)
          : 'system',
        onboarded: row.onboarded === 1,
        savingsCommitmentAccepted: row.savings_commitment_accepted === 1,
      }
    : { ...DEFAULT_PROFILE };

const toGoal = (row: GoalRow): Goal => ({
  id: row.id,
  title: row.title,
  targetAmount: row.target_amount,
  currentAmount: row.current_amount,
  deadlineMonths: row.deadline_months,
  createdAt: row.created_at,
});

const toTransaction = (row: TransactionRow): Transaction => ({
  id: row.id,
  type: row.type,
  amount: row.amount,
  category: row.category,
  description: row.description,
  date: row.date,
  createdAt: row.created_at,
});

const toRecurring = (row: RecurringRow): RecurringItem => ({
  id: row.id,
  name: row.name,
  iconKey: row.icon_key,
  amount: row.amount,
  category: row.category,
  dueDay: row.due_day,
  nextDueDate: row.next_due_date,
  lastPaidDate: row.last_paid_date,
  createdAt: row.created_at,
});

export async function loadAppData(): Promise<AppData> {
  const database = await getDatabase();
  const [profileRow, goalRow, transactionRows, recurringRows] = await Promise.all([
    database.getFirstAsync<ProfileRow>('SELECT * FROM profile WHERE id = 1'),
    database.getFirstAsync<GoalRow>('SELECT * FROM goals ORDER BY created_at DESC LIMIT 1'),
    database.getAllAsync<TransactionRow>('SELECT * FROM transactions ORDER BY date DESC, created_at DESC'),
    database.getAllAsync<RecurringRow>('SELECT * FROM recurring_items ORDER BY next_due_date ASC'),
  ]);

  return {
    profile: toProfile(profileRow),
    goal: goalRow ? toGoal(goalRow) : null,
    transactions: transactionRows.map(toTransaction),
    recurring: recurringRows.map(toRecurring),
  };
}

export async function saveProfile(profile: Profile): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    `UPDATE profile SET
      name = ?, monthly_income = ?, extras = ?, monthly_contribution = ?,
      annual_rate = ?, theme_mode = ?, onboarded = ?, savings_commitment_accepted = ?
     WHERE id = 1`,
    profile.name,
    profile.monthlyIncome,
    profile.extras,
    profile.monthlyContribution,
    profile.annualRate,
    profile.themeMode,
    profile.onboarded ? 1 : 0,
    profile.savingsCommitmentAccepted ? 1 : 0,
  );
}

export async function setThemeMode(mode: ThemePreference): Promise<void> {
  const database = await getDatabase();
  await database.runAsync('UPDATE profile SET theme_mode = ? WHERE id = 1', mode);
}

export async function saveGoal(goal: Goal): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    `INSERT INTO goals (id, title, target_amount, current_amount, deadline_months, created_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       title = excluded.title,
       target_amount = excluded.target_amount,
       current_amount = excluded.current_amount,
       deadline_months = excluded.deadline_months`,
    goal.id,
    goal.title,
    goal.targetAmount,
    goal.currentAmount,
    goal.deadlineMonths,
    goal.createdAt,
  );
}

export async function deleteGoal(): Promise<void> {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM goals');
}

export async function upsertTransaction(transaction: Transaction): Promise<void> {
  const database = await getDatabase();
  const record = { ...transaction, id: transaction.id || createId() };
  await database.runAsync(
    `INSERT INTO transactions (id, type, amount, category, description, date, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       type = excluded.type, amount = excluded.amount, category = excluded.category,
       description = excluded.description, date = excluded.date`,
    record.id,
    record.type,
    record.amount,
    record.category,
    record.description,
    record.date,
    record.createdAt,
  );
}

export async function deleteTransaction(id: string): Promise<void> {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM transactions WHERE id = ?', id);
}

export async function upsertRecurring(item: RecurringItem): Promise<void> {
  const database = await getDatabase();
  const record = { ...item, id: item.id || createId() };
  await database.runAsync(
    `INSERT INTO recurring_items
      (id, name, icon_key, amount, category, due_day, next_due_date, last_paid_date, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       name = excluded.name, icon_key = excluded.icon_key, amount = excluded.amount,
       category = excluded.category, due_day = excluded.due_day,
       next_due_date = excluded.next_due_date, last_paid_date = excluded.last_paid_date`,
    record.id,
    record.name,
    record.iconKey,
    record.amount,
    record.category,
    record.dueDay,
    record.nextDueDate,
    record.lastPaidDate,
    record.createdAt,
  );
}

export async function deleteRecurring(id: string): Promise<void> {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM recurring_items WHERE id = ?', id);
}

/** Baixa atômica: registra a despesa e avança o vencimento na mesma transação. */
export async function payRecurring(item: RecurringItem, paymentDate = todayISO()): Promise<void> {
  const database = await getDatabase();
  await database.withTransactionAsync(async () => {
    await database.runAsync(
      `INSERT INTO transactions (id, type, amount, category, description, date, created_at)
       VALUES (?, 'expense', ?, ?, ?, ?, ?)`,
      createId(),
      item.amount,
      item.category,
      `Pagamento: ${item.name}`,
      paymentDate,
      new Date().toISOString(),
    );
    await database.runAsync(
      'UPDATE recurring_items SET last_paid_date = ?, next_due_date = ? WHERE id = ?',
      paymentDate,
      advanceAfterPayment(item, paymentDate).nextDueDate,
      item.id,
    );
  });
}

/** Substitui todo o conteúdo local pelo snapshot recebido da API. */
export async function replaceAll(data: AppData): Promise<void> {
  const database = await getDatabase();
  await database.withTransactionAsync(async () => {
    await database.runAsync('DELETE FROM transactions');
    await database.runAsync('DELETE FROM recurring_items');
    await database.runAsync('DELETE FROM goals');
    await database.runAsync(
      `UPDATE profile SET
        name = ?, monthly_income = ?, extras = ?, monthly_contribution = ?,
        annual_rate = ?, theme_mode = ?, onboarded = ?, savings_commitment_accepted = ?
       WHERE id = 1`,
      data.profile.name,
      data.profile.monthlyIncome,
      data.profile.extras,
      data.profile.monthlyContribution,
      data.profile.annualRate,
      data.profile.themeMode,
      data.profile.onboarded ? 1 : 0,
      data.profile.savingsCommitmentAccepted ? 1 : 0,
    );
    if (data.goal) {
      await database.runAsync(
        `INSERT INTO goals (id, title, target_amount, current_amount, deadline_months, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        data.goal.id,
        data.goal.title,
        data.goal.targetAmount,
        data.goal.currentAmount,
        data.goal.deadlineMonths,
        data.goal.createdAt,
      );
    }
    for (const item of data.transactions) {
      await database.runAsync(
        `INSERT INTO transactions (id, type, amount, category, description, date, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        item.id,
        item.type,
        item.amount,
        item.category,
        item.description,
        item.date,
        item.createdAt,
      );
    }
    for (const item of data.recurring) {
      await database.runAsync(
        `INSERT INTO recurring_items
          (id, name, icon_key, amount, category, due_day, next_due_date, last_paid_date, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        item.id,
        item.name,
        item.iconKey,
        item.amount,
        item.category,
        item.dueDay,
        item.nextDueDate,
        item.lastPaidDate,
        item.createdAt,
      );
    }
  });
}

export async function resetAll(): Promise<void> {
  const database = await getDatabase();
  await database.withTransactionAsync(async () => {
    await database.runAsync('DELETE FROM transactions');
    await database.runAsync('DELETE FROM recurring_items');
    await database.runAsync('DELETE FROM goals');
    await database.runAsync(
      `UPDATE profile SET name = '', monthly_income = 0, extras = 0,
        monthly_contribution = 0, annual_rate = 0.10, theme_mode = 'system', onboarded = 0,
        savings_commitment_accepted = 0
       WHERE id = 1`,
    );
  });
}
