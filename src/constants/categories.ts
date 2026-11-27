import { COLORS } from '../theme/palette';
export interface CategoryDefinition {
  id: string;
  label: string;
  color: string;
}

export const EXPENSE_CATEGORIES: CategoryDefinition[] = [
  { id: 'moradia', label: 'Moradia', color: COLORS.accent },
  { id: 'alimentacao', label: 'Alimentação', color: COLORS.primary },
  { id: 'transporte', label: 'Transporte', color: COLORS.accent },
  { id: 'assinaturas', label: 'Assinaturas', color: COLORS.accent },
  { id: 'saude', label: 'Saúde', color: COLORS.destructive },
  { id: 'educacao', label: 'Educação', color: COLORS.accent },
  { id: 'lazer', label: 'Lazer', color: COLORS.primary },
  { id: 'outros', label: 'Outros', color: COLORS.secondary },
];

export const INCOME_CATEGORIES: CategoryDefinition[] = [
  { id: 'salario', label: 'Salário', color: COLORS.primary },
  { id: 'extras', label: 'Extras', color: COLORS.accent },
  { id: 'investimentos', label: 'Investimentos', color: COLORS.accent },
  { id: 'outros', label: 'Outros', color: COLORS.secondary },
];

const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export function categoryLabel(id: string): string {
  return ALL_CATEGORIES.find((category) => category.id === id)?.label ?? 'Outros';
}

export function categoryColor(id: string): string {
  return ALL_CATEGORIES.find((category) => category.id === id)?.color ?? COLORS.secondary;
}
