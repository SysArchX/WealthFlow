import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { api, getToken, isApiConfigured, removeToken, setToken, type AuthUser } from '../lib/api';

interface AuthContextValue {
  ready: boolean;
  apiConfigured: boolean;
  authenticated: boolean;
  user: AuthUser | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    let active = true;

    const hydrate = async () => {
      if (!isApiConfigured) return;
      const token = await getToken();
      if (!token) return;
      try {
        const result = await api.me();
        if (active) setUser(result.user);
      } catch {
        await removeToken();
      }
    };

    hydrate()
      .catch(() => undefined)
      .finally(() => {
        if (active) setReady(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const authenticate = useCallback(async (email: string, password: string, register: boolean) => {
    const result = register ? await api.register(email, password) : await api.login(email, password);
    await setToken(result.token);
    setUser(result.user);
  }, []);

  const signIn = useCallback(
    (email: string, password: string) => authenticate(email, password, false),
    [authenticate],
  );

  const signUp = useCallback(
    (email: string, password: string) => authenticate(email, password, true),
    [authenticate],
  );

  const signOut = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      // A sessão local é encerrada mesmo sem conexão com a API.
    }
    await removeToken();
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      ready,
      apiConfigured: isApiConfigured,
      authenticated: user !== null,
      user,
      signIn,
      signUp,
      signOut,
    }),
    [ready, user, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return context;
}
