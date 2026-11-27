import { useEffect, type ReactNode } from 'react';
import { useColorScheme } from 'nativewind';
import { StatusBar } from 'expo-status-bar';
import { useFinance } from './FinanceProvider';
import { usePalette } from '../theme/usePalette';

/** Sincroniza a preferência salva no SQLite com o modo de cores do NativeWind. */
export function ThemeBridge({ children }: { children: ReactNode }) {
  const { profile } = useFinance();
  const { setColorScheme } = useColorScheme();
  const { isDark } = usePalette();

  useEffect(() => {
    setColorScheme(profile.themeMode);
  }, [profile.themeMode, setColorScheme]);

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      {children}
    </>
  );
}
