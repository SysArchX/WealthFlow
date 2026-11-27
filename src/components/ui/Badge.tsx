import { Text, View } from 'react-native';
import type { RecurringStatus } from '../../types/finance';

const STATUS_STYLES: Record<RecurringStatus, { label: string; className: string }> = {
  paid: { label: 'Pago', className: 'bg-brand/15' },
  pending: { label: 'Pendente', className: 'bg-accent/15' },
  overdue: { label: 'Atrasado', className: 'bg-danger/15' },
};

const STATUS_TEXT: Record<RecurringStatus, string> = {
  paid: 'text-brand',
  pending: 'text-accent',
  overdue: 'text-danger',
};

export function StatusBadge({ status }: { status: RecurringStatus }) {
  const style = STATUS_STYLES[status];
  return (
    <View className={`rounded-full px-2.5 py-1 ${style.className}`}>
      <Text className={`text-[11px] font-bold ${STATUS_TEXT[status]}`}>{style.label}</Text>
    </View>
  );
}
