import { Pressable, Text, View } from 'react-native';
import { CurrencyInput } from '../../components/ui/CurrencyInput';
import { monthsToGoal } from '../../lib/compound';
import { formatBRL } from '../../lib/money';
import { hapticTap } from '../../lib/haptics';
import type { OnboardingDraft } from './types';

const PERCENTAGES = [0.1, 0.2, 0.3];

export function ContributionStep({
  draft,
  onChange,
}: {
  draft: OnboardingDraft;
  onChange: (patch: Partial<OnboardingDraft>) => void;
}) {
  const income = draft.monthlyIncome + draft.extras;
  const months = monthsToGoal(
    draft.targetAmount,
    draft.currentAmount,
    draft.monthlyContribution,
    0.1,
  );

  return (
    <View>
      <Text className="text-[28px] font-black text-text">Quanto você consegue poupar?</Text>
      <Text className="mt-2 text-sm leading-5 text-secondary">
        Não precisa ser perfeito. Você pode ajustar isso quando quiser.
      </Text>

      <View className="mt-7">
        <CurrencyInput
          label="Aporte mensal"
          value={draft.monthlyContribution}
          onChange={(monthlyContribution) => onChange({ monthlyContribution })}
          placeholder="R$ 1.000,00"
        />
        <View className="mb-5 flex-row gap-2">
          {PERCENTAGES.map((percentage) => {
            const amount = Math.round(income * percentage * 100) / 100;
            return (
              <Pressable
                key={percentage}
                accessibilityRole="button"
                onPress={() => {
                  hapticTap();
                  onChange({ monthlyContribution: amount });
                }}
                className="flex-1 rounded-2xl bg-raised px-2 py-3"
              >
                <Text className="text-center text-sm font-extrabold text-accent">
                  {percentage * 100}%
                </Text>
                <Text className="mt-1 text-center text-[10px] text-secondary">{formatBRL(amount)}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View className="rounded-2xl border border-primary/30 bg-primary/10 p-4">
        <Text className="text-xs font-semibold uppercase tracking-wide text-primary">
          Projeção com 100% do CDI
        </Text>
        <Text className="mt-2 text-[15px] leading-5 text-text">
          Com {formatBRL(draft.monthlyContribution)} por mês, você chega ao objetivo em{' '}
          <Text className="font-extrabold text-primary">
            {Number.isFinite(months) ? `${months} meses` : 'um prazo indefinido'}
          </Text>
          .
        </Text>
      </View>
    </View>
  );
}
