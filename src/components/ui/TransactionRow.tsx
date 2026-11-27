import { COLORS } from '../../theme/palette';
import { Pressable, Text, View } from 'react-native';
import { ArrowDownLeft, ArrowUpRight, Trash2 } from 'lucide-react-native';
import { categoryLabel } from '../../constants/categories';
import { formatDateBR } from '../../lib/dates';
import { formatBRL } from '../../lib/money';
import { hapticTap } from '../../lib/haptics';
import type { Transaction } from '../../types/finance';

export function TransactionRow({
  transaction,
  onLongPress,
}: {
  transaction: Transaction;
  onLongPress?: () => void;
}) {
  const income = transaction.type === 'income';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${transaction.description}, ${formatBRL(transaction.amount)}`}
      onLongPress={() => {
        hapticTap();
        onLongPress?.();
      }}
      delayLongPress={350}
      style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
      className="flex-row items-center gap-3 border-b border-line py-3.5"
    >
      <View
        className={`h-11 w-11 items-center justify-center rounded-2xl ${
          income ? 'bg-primary/15' : 'bg-destructive/15'
        }`}
      >
        {income ? (
          <ArrowDownLeft size={20} color={COLORS.primary} strokeWidth={2.4} />
        ) : (
          <ArrowUpRight size={20} color={COLORS.destructive} strokeWidth={2.4} />
        )}
      </View>
      <View className="min-w-0 flex-1">
        <Text numberOfLines={1} className="text-[15px] font-semibold text-text">
          {transaction.description}
        </Text>
        <Text className="mt-0.5 text-xs text-secondary">
          {categoryLabel(transaction.category)} · {formatDateBR(transaction.date)}
        </Text>
      </View>
      <View className="items-end">
        <Text
          className={`text-[15px] font-bold ${income ? 'text-primary' : 'text-text'}`}
        >
          {income ? '+' : '-'} {formatBRL(transaction.amount)}
        </Text>
        {onLongPress ? (
          <View className="mt-1 flex-row items-center gap-1">
            <Trash2 size={11} color={COLORS.secondary} />
            <Text className="text-[10px] text-secondary">segure para editar</Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}
