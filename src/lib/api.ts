import * as SecureStore from 'expo-secure-store';
import type { AppData } from '../types/finance';

const RAW_API_URL = process.env.EXPO_PUBLIC_API_URL ?? '';
const API_URL = RAW_API_URL.trim().replace(/\/+$/, '');
const TOKEN_KEY = 'wealthflow_session_token';
const REQUEST_TIMEOUT_MS = 15000;

export const isApiConfigured = API_URL.length > 0;

export interface AuthUser {
  id: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export type RemoteSnapshot = AppData & { updatedAt?: string };

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export async function getToken(): Promise<string | null> {
  if (!isApiConfigured) return null;
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function setToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function removeToken(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  } catch {
    // A remoção falha apenas quando o armazenamento seguro não está disponível.
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  authenticated = true,
): Promise<T> {
  if (!isApiConfigured) {
    throw new ApiError('Serviço de conta não configurado', 0, 'API_NOT_CONFIGURED');
  }

  const token = authenticated ? await getToken() : null;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });

    const payload = (await response.json().catch(() => null)) as Record<string, unknown> | null;

    if (!response.ok) {
      const message =
        typeof payload?.error === 'string' ? payload.error : 'Não foi possível concluir a solicitação';
      const code = typeof payload?.code === 'string' ? payload.code : 'REQUEST_FAILED';
      throw new ApiError(message, response.status, code);
    }

    return payload as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError('Tempo limite ao contatar o servidor', 0, 'TIMEOUT');
    }
    throw new ApiError('Sem conexão com o servidor', 0, 'NETWORK_ERROR');
  } finally {
    clearTimeout(timeout);
  }
}

export const api = {
  register: (email: string, password: string) =>
    request<AuthResponse>('/api/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }, false),

  login: (email: string, password: string) =>
    request<AuthResponse>('/api/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }, false),

  me: () => request<{ user: AuthUser }>('/api/me'),

  logout: () => request<{ ok: boolean }>('/api/logout', { method: 'POST' }),

  getSnapshot: () => request<RemoteSnapshot | null>('/api/snapshot'),

  saveSnapshot: (data: AppData) =>
    request<{ updatedAt: string }>('/api/snapshot', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};
