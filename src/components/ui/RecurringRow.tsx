import { COLORS } from '../../theme/palette';
import { Pressable, Text, View } from 'react-native';
import { Check, Pencil } from 'lucide-react-native';
import { categoryLabel } from '../../constants/categories';
import { formatDateBR, daysUntil } from '../../lib/dates';
import { formatBRL } from '../../lib/money';
import { hapticTap } from '../../lib/haptics';
import type { RecurringItem, RecurringStatus } from '../../types/finance';
import { StatusBadge } from './Badge';
import { ServiceIcon } from './ServiceIcon';

export function RecurringRow({
  item,
  status,
  onPay,
  onEdit,
}: {
  item: RecurringItem;
  status: RecurringStatus;
  onPay: () => void;
  onEdit: () => void;
}) {
  const days = daysUntil(item.nextDueDate);
  const detail =
    status === 'paid'
      ? 'Baixado neste ciclo'
      : status === 'overdue'
        ? `Atrasada há ${Math.abs(days)} dia(s)`
        : days === 0
          ? 'Vence hoje'
          : `Vence em ${days} dia(s)`;

  return (
    <View className="mb-3 rounded-2xl border border-line bg-card p-4">
      <View className="flex-row items-center gap-3">
        <View className="h-11 w-11 items-center justify-center rounded-2xl bg-primary/15">
          <ServiceIcon iconKey={item.iconKey} />
        </View>
        <View className="min-w-0 flex-1">
          <Text numberOfLines={1} className="text-[15px] font-bold text-text">
            {item.name}
          </Text>
          <Text className="mt-0.5 text-xs text-secondary">
            {categoryLabel(item.category)} · {formatDateBR(item.nextDueDate)}
          </Text>
        </View>
        <View className="items-end">
          <Text className="text-[15px] font-bold text-text">{formatBRL(item.amount)}</Text>
          <View className="mt-1">
            <StatusBadge status={status} />
          </View>
        </View>
      </View>
      <View className="mt-3 flex-row items-center justify-between border-t border-line pt-3">
        <Text className="text-xs text-secondary">{detail}</Text>
        <View className="flex-row gap-2">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Editar ${item.name}`}
            onPress={() => {
              hapticTap();
              onEdit();
            }}
            className="h-9 w-9 items-center justify-center rounded-full bg-raised"
          >
            <Pencil size={16} color={COLORS.secondary} />
          </Pressable>
          {status !== 'paid' ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Dar baixa em ${item.name}`}
              onPress={() => {
                hapticTap();
                onPay();
              }}
              className="h-9 flex-row items-center gap-1.5 rounded-full bg-primary px-3.5"
            >
              <Check size={16} color={COLORS.onAccent} strokeWidth={2.6} />
              <Text className="text-xs font-bold text-on-accent">Dar baixa</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}
