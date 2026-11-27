import { useColorScheme } from 'nativewind';
import { DARK_PALETTE, LIGHT_PALETTE } from './palette';

export function usePalette() {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  return {
    isDark,
    colors: isDark ? DARK_PALETTE : LIGHT_PALETTE,
  };
}
