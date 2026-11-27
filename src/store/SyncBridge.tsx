import { useEffect, useRef, useState, type ReactNode } from 'react';
import { api } from '../lib/api';
import * as repository from '../storage/repository';
import type { AppData } from '../types/finance';
import { useAuth } from './AuthProvider';
import { useFinance } from './FinanceProvider';

const PUSH_DELAY_MS = 800;

interface SyncState {
  user: boolean;
  synced: boolean;
}

/** Mantém o SQLite local alinhado ao snapshot da conta na API. */
export function SyncBridge({ children }: { children: ReactNode }) {
  const { authenticated, apiConfigured, ready: authReady } = useAuth();
  const { data, ready: financeReady, refresh } = useFinance();
  const [syncState, setSyncState] = useState<SyncState>({ user: authenticated, synced: false });
  const synced = syncState.user === authenticated && syncState.synced;
  const dataRef = useRef<AppData>(data);
  const skipPushRef = useRef<SyncState>({ user: authenticated, synced: false });

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  useEffect(() => {
    if (!authReady || !financeReady || !apiConfigured || !authenticated) return;

    let active = true;
    const initialSync = async () => {
      const remote = await api.getSnapshot();
      if (!active) return;

      if (remote) {
        skipPushRef.current = { user: authenticated, synced: true };
        await repository.replaceAll(remote);
        await refresh();
      } else {
        await api.saveSnapshot(dataRef.current);
      }
      if (active) setSyncState({ user: authenticated, synced: true });
    };

    initialSync().catch(() => {
      if (active) setSyncState({ user: authenticated, synced: true });
    });

    return () => {
      active = false;
    };
  }, [authReady, financeReady, apiConfigured, authenticated, refresh]);

  const dataKey = JSON.stringify(data);

  useEffect(() => {
    if (!synced || !authenticated || !apiConfigured) return;

    if (skipPushRef.current.user === authenticated && skipPushRef.current.synced) {
      skipPushRef.current = { user: authenticated, synced: false };
      return;
    }

    const timer = setTimeout(() => {
      api.saveSnapshot(dataRef.current).catch(() => undefined);
    }, PUSH_DELAY_MS);

    return () => clearTimeout(timer);
  }, [dataKey, synced, authenticated, apiConfigured]);

  return <>{children}</>;
}
