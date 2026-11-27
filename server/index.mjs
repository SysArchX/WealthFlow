import { createServer } from 'node:http';
import {
  createSession,
  deleteSession,
  findSession,
  findUserByEmail,
  getSnapshot,
  createUser,
  parseSnapshot,
  saveSnapshot,
} from './db.mjs';
import {
  createSessionToken,
  hashPassword,
  hashToken,
  normalizeEmail,
  verifyPassword,
} from './auth.mjs';

const HOST = process.env.HOST ?? '127.0.0.1';
const PORT = Number(process.env.PORT ?? 3000);
const DB_PATH = process.env.DB_PATH ?? 'data/wealthflow.sqlite';
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_BODY_BYTES = 1024 * 1024;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN ?? '*';

class ApiError extends Error {
  constructor(message, status, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const dummyHash = await hashPassword('wealthflow-dummy-password');

function sendJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload),
    'Cache-Control': 'no-store',
  });
  res.end(payload);
}

function sendError(res, error) {
  const status = error instanceof ApiError ? error.status : 500;
  const body = {
    error: error instanceof ApiError ? error.message : 'Erro interno do servidor',
    code: error instanceof ApiError ? error.code : 'INTERNAL_ERROR',
  };
  if (status >= 500) console.error(error);
  sendJson(res, status, body);
}

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGIN);
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Max-Age', '86400');
}

async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new ApiError('Payload muito grande', 413, 'PAYLOAD_TOO_LARGE');
    chunks.push(chunk);
  }
  if (size === 0) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new ApiError('JSON inválido', 400, 'INVALID_JSON');
  }
}

function validateCredentials(body) {
  const email = normalizeEmail(body?.email);
  const password = typeof body?.password === 'string' ? body.password : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError('Informe um e-mail válido', 400, 'INVALID_EMAIL');
  }
  if (password.length < 6 || password.length > 128) {
    throw new ApiError('A senha deve ter entre 6 e 128 caracteres', 400, 'INVALID_PASSWORD');
  }
  return { email, password };
}

function requireObject(value, name) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new ApiError(`${name} inválido`, 400, 'INVALID_SNAPSHOT');
  }
  return value;
}

function requireNumber(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new ApiError(`${name} inválido`, 400, 'INVALID_SNAPSHOT');
  }
  return value;
}

function requireString(value, name, maxLength = 200) {
  if (typeof value !== 'string' || value.length > maxLength) {
    throw new ApiError(`${name} inválido`, 400, 'INVALID_SNAPSHOT');
  }
  return value;
}

function requireArray(value, name, maxItems = 20000) {
  if (!Array.isArray(value) || value.length > maxItems) {
    throw new ApiError(`${name} inválido`, 400, 'INVALID_SNAPSHOT');
  }
  return value;
}

function validateSnapshot(body) {
  const root = requireObject(body, 'Snapshot');
  const rawProfile = requireObject(root.profile, 'Perfil');
  const themeMode = ['system', 'light', 'dark'].includes(rawProfile.themeMode)
    ? rawProfile.themeMode
    : 'system';

  const profile = {
    name: requireString(rawProfile.name ?? '', 'Nome', 80),
    monthlyIncome: requireNumber(rawProfile.monthlyIncome ?? 0, 'Renda'),
    extras: requireNumber(rawProfile.extras ?? 0, 'Extras'),
    monthlyContribution: requireNumber(rawProfile.monthlyContribution ?? 0, 'Aporte'),
    annualRate: requireNumber(rawProfile.annualRate ?? 0.1, 'Taxa'),
    themeMode,
    onboarded: rawProfile.onboarded === true,
    savingsCommitmentAccepted: rawProfile.savingsCommitmentAccepted === true,
  };

  let goal = null;
  if (root.goal !== null && root.goal !== undefined) {
    const rawGoal = requireObject(root.goal, 'Meta');
    goal = {
      id: requireString(rawGoal.id, 'ID da meta', 80),
      title: requireString(rawGoal.title, 'Título da meta', 120),
      targetAmount: requireNumber(rawGoal.targetAmount, 'Valor alvo'),
      currentAmount: requireNumber(rawGoal.currentAmount, 'Valor atual'),
      deadlineMonths: requireNumber(rawGoal.deadlineMonths, 'Prazo'),
      createdAt: requireString(rawGoal.createdAt, 'Criação da meta', 40),
    };
  }

  const transactions = requireArray(root.transactions, 'Lançamentos').map((item) => {
    const raw = requireObject(item, 'Lançamento');
    return {
      id: requireString(raw.id, 'ID do lançamento', 80),
      type: raw.type === 'income' || raw.type === 'expense' ? raw.type : 'expense',
      amount: requireNumber(raw.amount, 'Valor do lançamento'),
      category: requireString(raw.category, 'Categoria', 80),
      description: requireString(raw.description, 'Descrição', 200),
      date: requireString(raw.date, 'Data', 20),
      createdAt: requireString(raw.createdAt, 'Criação do lançamento', 40),
    };
  });

  const recurring = requireArray(root.recurring, 'Contas recorrentes').map((item) => {
    const raw = requireObject(item, 'Conta recorrente');
    return {
      id: requireString(raw.id, 'ID da conta', 80),
      name: requireString(raw.name, 'Nome da conta', 120),
      iconKey: requireString(raw.iconKey, 'Ícone', 80),
      amount: requireNumber(raw.amount, 'Valor da conta'),
      category: requireString(raw.category, 'Categoria da conta', 80),
      dueDay: requireNumber(raw.dueDay, 'Dia de vencimento'),
      nextDueDate: requireString(raw.nextDueDate, 'Próximo vencimento', 20),
      lastPaidDate:
        raw.lastPaidDate === null || raw.lastPaidDate === undefined
          ? null
          : requireString(raw.lastPaidDate, 'Último pagamento', 20),
      createdAt: requireString(raw.createdAt, 'Criação da conta', 40),
    };
  });

  return { profile, goal, transactions, recurring };
}

function extractTokenHash(req) {
  const header = typeof req.headers.authorization === 'string' ? req.headers.authorization : '';
  const match = /^Bearer\s+(.+)$/.exec(header);
  if (!match) throw new ApiError('Não autenticado', 401, 'UNAUTHORIZED');
  return hashToken(match[1].trim());
}

function requireUser(req) {
  const tokenHash = extractTokenHash(req);
  const session = findSession(tokenHash);
  if (!session || session.expires_at <= Date.now()) {
    if (session) deleteSession(tokenHash);
    throw new ApiError('Sessão inválida ou expirada', 401, 'UNAUTHORIZED');
  }
  return { tokenHash, user: { id: session.id, email: session.email } };
}

async function issueSession(userId, email) {
  const { token, tokenHash } = createSessionToken();
  createSession(tokenHash, userId, Date.now() + SESSION_TTL_MS);
  return { token, user: { id: userId, email } };
}

const server = createServer(async (req, res) => {
  setCors(res);

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  try {
    const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);
    const path = url.pathname;

    if (req.method === 'GET' && path === '/api/health') {
      sendJson(res, 200, { ok: true, service: 'wealthflow-api' });
      return;
    }

    if (req.method === 'POST' && path === '/api/register') {
      const { email, password } = validateCredentials(await readJson(req));
      if (findUserByEmail(email)) {
        throw new ApiError('Este e-mail já possui conta', 409, 'EMAIL_IN_USE');
      }
      const { passwordHash, salt } = await hashPassword(password);
      const user = createUser(email, passwordHash, salt);
      sendJson(res, 201, await issueSession(user.id, user.email));
      return;
    }

    if (req.method === 'POST' && path === '/api/login') {
      const { email, password } = validateCredentials(await readJson(req));
      const user = findUserByEmail(email);
      const valid = user
        ? await verifyPassword(password, user.password_hash, user.salt)
        : await verifyPassword(password, dummyHash.passwordHash, dummyHash.salt);
      if (!user || !valid) {
        throw new ApiError('E-mail ou senha incorretos', 401, 'INVALID_CREDENTIALS');
      }
      sendJson(res, 200, await issueSession(user.id, user.email));
      return;
    }

    if (req.method === 'GET' && path === '/api/me') {
      const { user } = requireUser(req);
      sendJson(res, 200, { user });
      return;
    }

    if (req.method === 'POST' && path === '/api/logout') {
      const { tokenHash } = requireUser(req);
      deleteSession(tokenHash);
      sendJson(res, 200, { ok: true });
      return;
    }

    if (req.method === 'GET' && path === '/api/snapshot') {
      const { user } = requireUser(req);
      sendJson(res, 200, parseSnapshot(getSnapshot(user.id)));
      return;
    }

    if (req.method === 'PUT' && path === '/api/snapshot') {
      const { user } = requireUser(req);
      const snapshot = validateSnapshot(await readJson(req));
      const updatedAt = saveSnapshot(user.id, snapshot);
      sendJson(res, 200, { updatedAt });
      return;
    }

    throw new ApiError('Rota não encontrada', 404, 'NOT_FOUND');
  } catch (error) {
    sendError(res, error);
  }
});

server.listen(PORT, HOST, () => {
  console.log(`WealthFlow API em http://${HOST}:${PORT} (banco: ${DB_PATH})`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
  });
}
