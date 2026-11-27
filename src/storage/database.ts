import * as SQLite from 'expo-sqlite';

const DATABASE_NAME = 'wealthflow.sqlite';

const SCHEMA = `
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS profile (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    name TEXT NOT NULL DEFAULT '',
    monthly_income REAL NOT NULL DEFAULT 0,
    extras REAL NOT NULL DEFAULT 0,
    monthly_contribution REAL NOT NULL DEFAULT 0,
    annual_rate REAL NOT NULL DEFAULT 0.10,
    theme_mode TEXT NOT NULL DEFAULT 'system',
    onboarded INTEGER NOT NULL DEFAULT 0,
    savings_commitment_accepted INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS goals (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    target_amount REAL NOT NULL,
    current_amount REAL NOT NULL DEFAULT 0,
    deadline_months INTEGER NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
    amount REAL NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    date TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS recurring_items (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    icon_key TEXT NOT NULL,
    amount REAL NOT NULL,
    category TEXT NOT NULL,
    due_day INTEGER NOT NULL,
    next_due_date TEXT NOT NULL,
    last_paid_date TEXT,
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);
  CREATE INDEX IF NOT EXISTS idx_recurring_due ON recurring_items(next_due_date);
`;

let databasePromise: Promise<SQLite.SQLiteDatabase> | undefined;

/** Abre o banco uma única vez e garante que o esquema exista antes de qualquer query. */
export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = SQLite.openDatabaseAsync(DATABASE_NAME)
      .then(async (database) => {
        await database.execAsync(SCHEMA);
        await database.runAsync('INSERT OR IGNORE INTO profile (id) VALUES (1)');

        // Bancos criados antes da etapa de compromisso recebem a coluna aqui.
        const columns = await database.getAllAsync<{ name: string }>('PRAGMA table_info(profile)');
        if (!columns.some((column) => column.name === 'savings_commitment_accepted')) {
          await database.runAsync(
            'ALTER TABLE profile ADD COLUMN savings_commitment_accepted INTEGER NOT NULL DEFAULT 0',
          );
        }
        return database;
      })
      .catch((error: unknown) => {
        databasePromise = undefined;
        throw error;
      });
  }
  return databasePromise;
}
