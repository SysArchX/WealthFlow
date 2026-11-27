import { randomUUID } from 'node:crypto';

import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const databasePath = process.env.DB_PATH ?? resolve(process.cwd(), 'data', 'wealthflow.sqlite');
mkdirSync(dirname(databasePath), { recursive: true });

export const db = new DatabaseSync(databasePath);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS snapshots (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    profile TEXT NOT NULL,
    goal TEXT,
    transactions TEXT NOT NULL,
    recurring TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`);

export function createUser(email, passwordHash, salt) {
  const id = randomUUID();
  db.prepare(
    'INSERT INTO users (id, email, password_hash, salt, created_at) VALUES (?, ?, ?, ?, ?)',
  ).run(id, email, passwordHash, salt, new Date().toISOString());
  return { id, email };
}

export function findUserByEmail(email) {
  return db.prepare('SELECT * FROM users WHERE email = ?').get(email) ?? null;
}

export function createSession(tokenHash, userId, expiresAt) {
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').run(
    tokenHash,
    userId,
    expiresAt,
  );
}

export function findSession(tokenHash) {
  return (
    db
      .prepare(
        `SELECT users.id, users.email, sessions.expires_at
         FROM sessions JOIN users ON users.id = sessions.user_id
         WHERE sessions.token_hash = ?`,
      )
      .get(tokenHash) ?? null
  );
}

export function deleteSession(tokenHash) {
  db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
}

export function getSnapshot(userId) {
  return db.prepare('SELECT * FROM snapshots WHERE user_id = ?').get(userId) ?? null;
}

export function saveSnapshot(userId, payload) {
  const updatedAt = new Date().toISOString();
  db.prepare(
    `INSERT INTO snapshots (user_id, profile, goal, transactions, recurring, updated_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET
       profile = excluded.profile,
       goal = excluded.goal,
       transactions = excluded.transactions,
       recurring = excluded.recurring,
       updated_at = excluded.updated_at`,
  ).run(
    userId,
    JSON.stringify(payload.profile),
    payload.goal ? JSON.stringify(payload.goal) : null,
    JSON.stringify(payload.transactions),
    JSON.stringify(payload.recurring),
    updatedAt,
  );
  return updatedAt;
}

export function parseSnapshot(row) {
  if (!row) return null;
  return {
    profile: JSON.parse(row.profile),
    goal: row.goal ? JSON.parse(row.goal) : null,
    transactions: JSON.parse(row.transactions),
    recurring: JSON.parse(row.recurring),
    updatedAt: row.updated_at,
  };
}
