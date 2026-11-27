import { COLORS } from '../../theme/palette';
import { Text, View } from 'react-native';
import { Check, PartyPopper } from 'lucide-react-native';
import { monthsToGoal, requiredMonthlyContribution } from '../../lib/compound';
import { formatBRL } from '../../lib/money';
import type { OnboardingDraft } from './types';

export function ReviewStep({ draft }: { draft: OnboardingDraft }) {
  const income = draft.monthlyIncome + draft.extras;
  const months = monthsToGoal(draft.targetAmount, draft.currentAmount, draft.monthlyContribution, 0.1);
  const required = requiredMonthlyContribution(
    draft.targetAmount,
    draft.currentAmount,
    draft.deadlineMonths,
    0.1,
  );
  const billsTotal = Object.values(draft.selected).reduce((sum, value) => sum + value, 0);

  return (
    <View>
      <View className="mb-6 h-16 w-16 items-center justify-center rounded-3xl bg-primary/15">
        <PartyPopper size={30} color={COLORS.primary} strokeWidth={2} />
      </View>
      <Text className="text-[28px] font-black text-text">Seu plano está pronto</Text>
      <Text className="mt-2 text-sm leading-5 text-secondary">
        Confira antes de ativar seu WealthFlow.
      </Text>

      <View className="mt-7 gap-2.5">
        <Row label="Renda mensal" value={formatBRL(income)} />
        <Row label="Meta" value={draft.dream} />
        <Row label="Valor alvo" value={formatBRL(draft.targetAmount)} />
        <Row label="Prazo desejado" value={`${draft.deadlineMonths} meses`} />
        <Row label="Aporte mensal" value={formatBRL(draft.monthlyContribution)} />
        <Row label="Contas recorrentes" value={formatBRL(billsTotal)} />
      </View>

      <View className="mt-6 rounded-2xl border border-primary/30 bg-primary/10 p-4">
        <Text className="text-xs font-semibold uppercase tracking-wide text-primary">
          Seu motor de metas
        </Text>
        <Text className="mt-2 text-sm leading-5 text-text">
          No ritmo atual: <Text className="font-bold text-primary">{Number.isFinite(months) ? `${months} meses` : 'sem previsão'}</Text>.
          {' '}Para chegar em {draft.deadlineMonths} meses:{' '}
          <Text className="font-bold text-primary">{formatBRL(required)}/mês</Text>.
        </Text>
      </View>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-center justify-between rounded-2xl bg-card px-4 py-3.5">
      <Text className="text-xs text-secondary">{label}</Text>
      <View className="max-w-[62%] flex-row items-center gap-1.5">
        <Check size={13} color={COLORS.primary} />
        <Text numberOfLines={1} className="text-right text-[13px] font-bold text-text">
          {value}
        </Text>
      </View>
    </View>
  );
}
