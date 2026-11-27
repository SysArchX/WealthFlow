import { View } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';
import { formatCompactBRL } from '../../lib/money';
import type { WealthPoint } from '../../lib/compound';
import { usePalette } from '../../theme/usePalette';

/** Curva de evolução do patrimônio projetada com juros compostos. */
export function WealthChart({ points }: { points: WealthPoint[] }) {
  const { colors } = usePalette();
  const maxValue = Math.max(...points.map((point) => point.value), 1) * 1.1;

  return (
    <View className="h-[200px] overflow-hidden">
      <LineChart
        data={points.map((point) => ({ value: point.value }))}
        height={180}
        isAnimated
        areaChart
        adjustToWidth
        maxValue={maxValue}
        noOfSections={4}
        xAxisLabelTexts={points.map((point) => point.label)}
        xAxisLabelsVerticalShift={6}
        yAxisTextStyle={{ color: colors.secondary, fontSize: 10 }}
        xAxisLabelTextStyle={{ color: colors.secondary, fontSize: 10 }}
        rulesColor={colors.line}
        showVerticalLines={false}
        xAxisColor={colors.line}
        yAxisColor={colors.line}
        color={colors.primary}
        dataPointsColor={colors.accent}
        dataPointsRadius={3}
        thickness={2.5}
        yAxisLabelPrefix="R$"
        formatYLabel={(value) => formatCompactBRL(Number(value)).replace('R$ ', '')}
      />
    </View>
  );
}
