export interface SubscriptionPreset {
  key: string;
  label: string;
  category: string;
  suggestedAmount: number;
}

/** Catálogo usado no grid de seleção rápida do onboarding e no formulário de contas. */
export const SUBSCRIPTION_PRESETS: SubscriptionPreset[] = [
  { key: 'netflix', label: 'Netflix', category: 'assinaturas', suggestedAmount: 55.9 },
  { key: 'spotify', label: 'Spotify', category: 'assinaturas', suggestedAmount: 21.9 },
  { key: 'amazon', label: 'Amazon Prime', category: 'assinaturas', suggestedAmount: 19.9 },
  { key: 'icloud', label: 'iCloud+', category: 'assinaturas', suggestedAmount: 10.9 },
  { key: 'academia', label: 'Academia', category: 'saude', suggestedAmount: 119.9 },
  { key: 'internet', label: 'Internet', category: 'moradia', suggestedAmount: 99.9 },
  { key: 'luz', label: 'Luz', category: 'moradia', suggestedAmount: 150 },
  { key: 'aluguel', label: 'Aluguel', category: 'moradia', suggestedAmount: 1500 },
];

export function presetByKey(key: string): SubscriptionPreset | undefined {
  return SUBSCRIPTION_PRESETS.find((preset) => preset.key === key);
}
