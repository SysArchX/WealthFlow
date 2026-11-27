import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import * as repository from '../storage/repository';
import { DEFAULT_PROFILE, type AppData, type Goal, type Profile, type RecurringItem, type ThemePreference, type Transaction } from '../types/finance';
import type { OnboardingResult } from '../types/onboarding';

interface FinanceContextValue {
  ready: boolean;
  data: AppData;
  profile: Profile;
  goal: Goal | null;
  transactions: Transaction[];
  recurring: RecurringItem[];
  refresh: () => Promise<void>;
  completeOnboarding: (result: OnboardingResult) => Promise<void>;
  updateProfile: (patch: Partial<Profile>) => Promise<void>;
  setThemePreference: (mode: ThemePreference) => Promise<void>;
  saveGoal: (goal: Goal | null) => Promise<void>;
  saveTransaction: (transaction: Transaction) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  saveRecurring: (item: RecurringItem) => Promise<void>;
  deleteRecurring: (id: string) => Promise<void>;
  payBill: (item: RecurringItem) => Promise<void>;
  resetAll: () => Promise<void>;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

const INITIAL_DATA: AppData = {
  profile: DEFAULT_PROFILE,
  goal: null,
  transactions: [],
  recurring: [],
};

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(INITIAL_DATA);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    setData(await repository.loadAppData());
  }, []);

  useEffect(() => {
    let active = true;
    repository
      .loadAppData()
      .then((loaded) => {
        if (active) setData(loaded);
      })
      .catch(() => {
        if (active) setData(INITIAL_DATA);
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const completeOnboarding = useCallback(
    async (result: OnboardingResult) => {
      const profile: Profile = {
        ...DEFAULT_PROFILE,
        ...result.profile,
        themeMode: data.profile.themeMode,
        onboarded: true,
      };
      const goal: Goal = {
        ...result.goal,
        id: data.goal?.id ?? 'principal',
        createdAt: data.goal?.createdAt ?? new Date().toISOString(),
      };
      await repository.saveProfile(profile);
      await repository.saveGoal(goal);
      for (const item of result.recurring) {
        await repository.upsertRecurring(item);
      }
      await refresh();
    },
    [data.goal?.createdAt, data.goal?.id, data.profile.themeMode, refresh],
  );

  const updateProfile = useCallback(
    async (patch: Partial<Profile>) => {
      await repository.saveProfile({ ...data.profile, ...patch });
      await refresh();
    },
    [data.profile, refresh],
  );

  const setThemePreference = useCallback(
    async (mode: ThemePreference) => {
      setData((current) => ({
        ...current,
        profile: { ...current.profile, themeMode: mode },
      }));
      await repository.setThemeMode(mode);
    },
    [],
  );

  const saveGoal = useCallback(
    async (goal: Goal | null) => {
      if (goal) await repository.saveGoal(goal);
      else await repository.deleteGoal();
      await refresh();
    },
    [refresh],
  );

  const saveTransaction = useCallback(
    async (transaction: Transaction) => {
      await repository.upsertTransaction(transaction);
      await refresh();
    },
    [refresh],
  );

  const deleteTransaction = useCallback(
    async (id: string) => {
      await repository.deleteTransaction(id);
      await refresh();
    },
    [refresh],
  );

  const saveRecurring = useCallback(
    async (item: RecurringItem) => {
      await repository.upsertRecurring(item);
      await refresh();
    },
    [refresh],
  );

  const deleteRecurring = useCallback(
    async (id: string) => {
      await repository.deleteRecurring(id);
      await refresh();
    },
    [refresh],
  );

  const payBill = useCallback(
    async (item: RecurringItem) => {
      await repository.payRecurring(item);
      await refresh();
    },
    [refresh],
  );

  const resetAll = useCallback(async () => {
    await repository.resetAll();
    await refresh();
  }, [refresh]);

  const value = useMemo<FinanceContextValue>(
    () => ({
      ready,
      data,
      profile: data.profile,
      goal: data.goal,
      transactions: data.transactions,
      recurring: data.recurring,
      refresh,
      completeOnboarding,
      updateProfile,
      setThemePreference,
      saveGoal,
      saveTransaction,
      deleteTransaction,
      saveRecurring,
      deleteRecurring,
      payBill,
      resetAll,
    }),
    [
      ready,
      data,
      refresh,
      completeOnboarding,
      updateProfile,
      setThemePreference,
      saveGoal,
      saveTransaction,
      deleteTransaction,
      saveRecurring,
      deleteRecurring,
      payBill,
      resetAll,
    ],
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance(): FinanceContextValue {
  const context = useContext(FinanceContext);
  if (!context) throw new Error('useFinance deve ser usado dentro de FinanceProvider');
  return context;
}
