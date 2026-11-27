import { Text, View } from 'react-native';
import type { RecurringStatus } from '../../types/finance';

const STATUS_STYLES: Record<RecurringStatus, { label: string; className: string }> = {
  paid: { label: 'Pago', className: 'bg-primary/15' },
  pending: { label: 'Pendente', className: 'bg-accent/15' },
  overdue: { label: 'Atrasado', className: 'bg-destructive/15' },
};

const STATUS_TEXT: Record<RecurringStatus, string> = {
  paid: 'text-primary',
  pending: 'text-accent',
  overdue: 'text-destructive',
};

export function StatusBadge({ status }: { status: RecurringStatus }) {
  const style = STATUS_STYLES[status];
  return (
    <View className={`rounded-full px-2.5 py-1 ${style.className}`}>
      <Text className={`text-[11px] font-bold ${STATUS_TEXT[status]}`}>{style.label}</Text>
    </View>
  );
}
