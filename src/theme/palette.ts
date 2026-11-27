/**
 * Paleta única do WealthFlow.
 *
 * Todas as cores usadas na interface vêm daqui. Os nomes semânticos são
 * espelhados por variáveis CSS em global.css e por tokens no Tailwind.
 */
export interface AppPalette {
  background: string;
  primary: string;
  accent: string;
  card: string;
  raised: string;
  line: string;
  text: string;
  secondary: string;
  destructive: string;
  /** Texto e ícones sobre primary/accent: sempre preto. */
  onAccent: string;
  gradientStart: string;
  gradientEnd: string;

  // Aliases mantidos para os componentes existentes.
  canvas: string;
  surface: string;
  ink: string;
  muted: string;
  brand: string;
  danger: string;
  warning: string;
}

const background = '#000000';
const primary = '#00FA9A';
const accent = '#7FFFD4';
const card = '#0D0D0D';
const raised = '#141414';
const line = '#1F1F1F';
const text = '#F5F5F5';
const secondary = '#8A8A8A';
const destructive = '#FF5C7A';
const onAccent = '#000000';

export const PALETTE: AppPalette = {
  background,
  primary,
  accent,
  card,
  raised,
  line,
  text,
  secondary,
  destructive,
  onAccent,
  gradientStart: primary,
  gradientEnd: accent,
  canvas: background,
  surface: card,
  ink: text,
  muted: secondary,
  brand: primary,
  danger: destructive,
  warning: accent,
};

export const COLORS = PALETTE;
export const DARK_PALETTE = PALETTE;
export const LIGHT_PALETTE = PALETTE;
