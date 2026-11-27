import { Text, View } from 'react-native';
import { PieChart } from 'react-native-gifted-charts';
import { formatBRL, formatCompactBRL } from '../../lib/money';
import type { CategorySlice } from '../../lib/finance';

/** Rosca de gastos por categoria com fatias clicáveis e total no centro. */
export function SpendingDonut({ slices, total }: { slices: CategorySlice[]; total: number }) {
  if (slices.length === 0) {
    return (
      <View className="h-[190px] items-center justify-center">
        <Text className="text-sm text-secondary">Lance despesas para ver a distribuição.</Text>
      </View>
    );
  }

  return (
    <View>
      <PieChart
        data={slices.map((slice) => ({
          value: slice.value,
          color: slice.color,
          text: slice.label,
        }))}
        donut
        radius={80}
        innerRadius={55}
        strokeWidth={0}
        isAnimated
        showTooltip
        focusOnPress
        toggleFocusOnPress
        backgroundColor="transparent"
        centerLabelComponent={() => (
          <View className="items-center">
            <Text className="text-[10px] text-secondary">Total</Text>
            <Text className="text-[13px] font-extrabold text-text">
              {formatCompactBRL(total)}
            </Text>
          </View>
        )}
      />
      <View className="mt-3 flex-row flex-wrap gap-x-4 gap-y-2">
        {slices.map((slice) => (
          <View key={slice.category} className="flex-row items-center gap-1.5">
            <View style={{ backgroundColor: slice.color }} className="h-2.5 w-2.5 rounded-full" />
            <Text className="text-[11px] text-secondary">
              {slice.label} {formatBRL(slice.value)}
            </Text>
          </View>
        ))}
      </View>
      <Text className="mt-3 text-center text-[10px] text-secondary">Toque em uma fatia para destacar</Text>
    </View>
  );
}
