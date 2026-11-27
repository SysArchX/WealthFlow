export interface CategoryDefinition {
  id: string;
  label: string;
  color: string;
}

export const EXPENSE_CATEGORIES: CategoryDefinition[] = [
  { id: 'moradia', label: 'Moradia', color: '#F59E0B' },
  { id: 'alimentacao', label: 'Alimentação', color: '#10B981' },
  { id: 'transporte', label: 'Transporte', color: '#3B82F6' },
  { id: 'assinaturas', label: 'Assinaturas', color: '#8B5CF6' },
  { id: 'saude', label: 'Saúde', color: '#F43F5E' },
  { id: 'educacao', label: 'Educação', color: '#06B6D4' },
  { id: 'lazer', label: 'Lazer', color: '#EC4899' },
  { id: 'outros', label: 'Outros', color: '#64748B' },
];

export const INCOME_CATEGORIES: CategoryDefinition[] = [
  { id: 'salario', label: 'Salário', color: '#10B981' },
  { id: 'extras', label: 'Extras', color: '#3B82F6' },
  { id: 'investimentos', label: 'Investimentos', color: '#8B5CF6' },
  { id: 'outros', label: 'Outros', color: '#64748B' },
];

const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export function categoryLabel(id: string): string {
  return ALL_CATEGORIES.find((category) => category.id === id)?.label ?? 'Outros';
}

export function categoryColor(id: string): string {
  return ALL_CATEGORIES.find((category) => category.id === id)?.color ?? '#64748B';
}
