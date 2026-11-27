import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ArrowRight, Scissors, Sparkles } from 'lucide-react-native';
import { Card } from '../ui/Card';
import { formatBRL } from '../../lib/money';
import { simulateSubscriptionCut } from '../../lib/compound';
import { hapticTap, hapticSuccess } from '../../lib/haptics';
import type { Goal } from '../../types/finance';

const STEPS = [50, 100, 250];

/** Simulador "E se eu cortar R$ X em assinaturas?" com aplicação opcional do corte. */
export function CutSimulator({
  goal,
  contribution,
  annualRate,
  maxCut,
  onApply,
}: {
  goal: Goal;
  contribution: number;
  annualRate: number;
  maxCut: number;
  onApply: (cut: number) => void;
}) {
  const [cut, setCut] = useState(0);
  const boundedCut = Math.min(cut, Math.max(0, maxCut));
  const simulation = simulateSubscriptionCut(
    goal.targetAmount,
    goal.currentAmount,
    contribution,
    annualRate,
    boundedCut,
  );

  return (
    <Card className="p-5">
      <View className="flex-row items-center gap-2">
        <View className="h-9 w-9 items-center justify-center rounded-xl bg-accent/15">
          <Scissors size={18} color="#3B82F6" strokeWidth={2.2} />
        </View>
        <View className="flex-1">
          <Text className="text-[15px] font-bold text-ink">Simulador de cortes</Text>
          <Text className="text-[11px] text-muted">Quanto tempo você ganha ao economizar?</Text>
        </View>
      </View>

      <View className="mt-4 flex-row flex-wrap gap-2">
        {STEPS.map((step) => {
          const active = boundedCut === step;
          return (
            <Pressable
              key={step}
              accessibilityRole="button"
              onPress={() => {
                hapticTap();
                setCut(active ? 0 : step);
              }}
              className={`rounded-full px-3.5 py-2 ${
                active ? 'bg-accent' : 'bg-raised'
              }`}
            >
              <Text className={`text-xs font-bold ${active ? 'text-white' : 'text-muted'}`}>
                - {formatBRL(step)}/mês
              </Text>
            </Pressable>
          );
        })}
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            hapticTap();
            setCut(maxCut);
          }}
          className="rounded-full bg-raised px-3.5 py-2"
        >
          <Text className="text-xs font-bold text-muted">Cortar tudo</Text>
        </Pressable>
      </View>

      <View className="mt-4 flex-row items-center justify-between rounded-2xl bg-raised px-4 py-3">
        <View>
          <Text className="text-[11px] text-muted">Novo aporte</Text>
          <Text className="text-[15px] font-extrabold text-ink">
            {formatBRL(simulation.newContribution)}
          </Text>
        </View>
        <ArrowRight size={18} color="#64748B" />
        <View className="items-end">
          <Text className="text-[11px] text-muted">Tempo ganho</Text>
          <Text className="text-[15px] font-extrabold text-brand">
            {simulation.monthsGained} meses
          </Text>
        </View>
      </View>

      {boundedCut > 0 ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            hapticSuccess();
            onApply(boundedCut);
            setCut(0);
          }}
          className="mt-3 flex-row items-center justify-center gap-2 rounded-2xl border border-brand/40 py-3"
        >
          <Sparkles size={15} color="#10B981" />
          <Text className="text-xs font-bold text-brand">
            Aplicar corte no meu aporte mensal
          </Text>
        </Pressable>
      ) : null}
    </Card>
  );
}
