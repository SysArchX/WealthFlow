export interface AppPalette {
  canvas: string;
  surface: string;
  raised: string;
  line: string;
  ink: string;
  muted: string;
  brand: string;
  accent: string;
  danger: string;
  warning: string;
}

export const DARK_PALETTE: AppPalette = {
  canvas: '#0A0E17',
  surface: '#131B2E',
  raised: '#1B2640',
  line: '#1E293B',
  ink: '#F8FAFC',
  muted: '#94A3B8',
  brand: '#10B981',
  accent: '#3B82F6',
  danger: '#F43F5E',
  warning: '#F59E0B',
};

export const LIGHT_PALETTE: AppPalette = {
  canvas: '#F5F7FB',
  surface: '#FFFFFF',
  raised: '#F1F5F9',
  line: '#E2E8F0',
  ink: '#0F172A',
  muted: '#64748B',
  brand: '#059669',
  accent: '#2563EB',
  danger: '#E11D48',
  warning: '#D97706',
};
