import { COLORS } from '../../theme/palette';
import { Pressable, Text, View } from 'react-native';
import { CalendarDays, Pencil, Sparkles, Target } from 'lucide-react-native';
import { Card } from '../ui/Card';
import { Progress } from '../ui/Progress';
import { formatBRL } from '../../lib/money';
import { hapticTap } from '../../lib/haptics';
import type { Goal } from '../../types/finance';

export interface GoalMetrics {
  monthsToGoal: number;
  requiredMonthly: number;
  projectedAtDeadline: number;
}

function monthsLabel(months: number): string {
  if (months === 0) return 'Concluído';
  if (!Number.isFinite(months)) return 'Sem previsão';
  if (months < 12) return `${months} ${months === 1 ? 'mês' : 'meses'}`;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return rest === 0 ? `${years} ${years === 1 ? 'ano' : 'anos'}` : `${years}a ${rest}m`;
}

/** Card inteligente: progresso + cálculos dinâmicos do motor de juros compostos. */
export function GoalCard({
  goal,
  metrics,
  onEdit,
}: {
  goal: Goal;
  metrics: GoalMetrics;
  onEdit: () => void;
}) {
  const progress = goal.targetAmount > 0 ? goal.currentAmount / goal.targetAmount : 0;
  const shortfall = Math.max(0, goal.targetAmount - metrics.projectedAtDeadline);

  return (
    <Card className="p-5">
      <View className="flex-row items-start gap-3">
        <View className="h-11 w-11 items-center justify-center rounded-2xl bg-primary/15">
          <Sparkles size={21} color={COLORS.primary} strokeWidth={2.2} />
        </View>
        <View className="min-w-0 flex-1">
          <Text className="text-[11px] font-bold uppercase tracking-widest text-primary">
            Seu sonho
          </Text>
          <Text numberOfLines={2} className="mt-1 text-xl font-extrabold text-text">
            {goal.title}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Editar meta"
          onPress={() => {
            hapticTap();
            onEdit();
          }}
          className="h-9 w-9 items-center justify-center rounded-full bg-raised"
        >
          <Pencil size={16} color={COLORS.secondary} />
        </Pressable>
      </View>

      <View className="mt-5 flex-row items-end justify-between">
        <View>
          <Text className="text-xs text-secondary">Já acumulado</Text>
          <Text className="mt-1 text-[22px] font-extrabold text-text">
            {formatBRL(goal.currentAmount)}
          </Text>
        </View>
        <View className="items-end">
          <Text className="text-xs text-secondary">Meta</Text>
          <Text className="mt-1 text-[15px] font-bold text-primary">
            {formatBRL(goal.targetAmount)}
          </Text>
        </View>
      </View>

      <Progress value={progress} className="mt-4" />

      <View className="mt-5 flex-row gap-3">
        <View className="flex-1 rounded-2xl bg-raised p-3.5">
          <View className="mb-2 flex-row items-center gap-1.5">
            <CalendarDays size={14} color={COLORS.accent} />
            <Text className="text-[11px] font-semibold text-secondary">Tempo estimado</Text>
          </View>
          <Text className="text-[15px] font-extrabold text-accent">
            {monthsLabel(metrics.monthsToGoal)}
          </Text>
          <Text className="mt-1 text-[10px] leading-3 text-secondary">
            com seu aporte atual a 10% a.a.
          </Text>
        </View>
        <View className="flex-1 rounded-2xl bg-raised p-3.5">
          <View className="mb-2 flex-row items-center gap-1.5">
            <Target size={14} color={COLORS.primary} />
            <Text className="text-[11px] font-semibold text-secondary">Para {goal.deadlineMonths}m</Text>
          </View>
          <Text className="text-[15px] font-extrabold text-primary">
            {formatBRL(metrics.requiredMonthly)}/mês
          </Text>
          <Text className="mt-1 text-[10px] leading-3 text-secondary">
            {shortfall > 0 ? `Faltam ${formatBRL(shortfall)} no prazo` : 'Prazo garantido'}
          </Text>
        </View>
      </View>
    </Card>
  );
}
