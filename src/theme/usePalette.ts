import { DARK_PALETTE } from './palette';

/**
 * A identidade visual é fixa. O gancho permanece para que os componentes
 * continuem consumindo tokens em vez de valores soltos.
 */
export function usePalette() {
  return {
    isDark: true,
    colors: DARK_PALETTE,
  };
}
