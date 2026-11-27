import { COLORS } from '../../theme/palette';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, ArrowRight } from 'lucide-react-native';
import { SUBSCRIPTION_PRESETS } from '../../constants/subscriptions';
import { buildRecurringItem } from '../../lib/recurring';
import { createId } from '../../lib/ids';
import { hapticTap, hapticSuccess } from '../../lib/haptics';
import { useFinance } from '../../store/FinanceProvider';
import { PrimaryButton } from '../../components/ui/PrimaryButton';
import { Progress } from '../../components/ui/Progress';
import { WelcomeStep } from './WelcomeStep';
import { IncomeStep } from './IncomeStep';
import { GoalStep } from './GoalStep';
import { ContributionStep } from './ContributionStep';
import { SubscriptionsStep } from './SubscriptionsStep';
import { CommitmentStep } from './CommitmentStep';
import { ReviewStep } from './ReviewStep';
import { INITIAL_DRAFT, type OnboardingDraft } from './types';

const TOTAL_STEPS = 7;

export function OnboardingNavigator() {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<OnboardingDraft>(INITIAL_DRAFT);
  const [saving, setSaving] = useState(false);
  const { completeOnboarding } = useFinance();

  const patch = (changes: Partial<OnboardingDraft>) =>
    setDraft((current) => ({ ...current, ...changes }));

  const validate = (): string | null => {
    if (step === 1 && draft.monthlyIncome <= 0) {
      return 'Informe seu salário líquido para continuar.';
    }
    if (step === 2) {
      if (draft.dream.trim().length < 2) return 'Escreva o nome do seu sonho.';
      if (draft.targetAmount <= 0) return 'Defina um valor alvo maior que zero.';
      if (draft.deadlineMonths <= 0) return 'Defina o prazo desejado.';
    }
    if (step === 3 && draft.monthlyContribution <= 0) {
      return 'Informe quanto você consegue poupar por mês (pode ser R$ 1,00).';
    }
    if (step === 5 && !draft.savingsCommitmentAccepted) {
      return 'Confirme a leitura do compromisso de poupança para continuar.';
    }
    return null;
  };

  const finish = async () => {
    setSaving(true);
    try {
      const recurring = SUBSCRIPTION_PRESETS.filter((preset) => preset.key in draft.selected).map(
        (preset) => ({
          ...buildRecurringItem({
            name: preset.label,
            iconKey: preset.key,
            amount: draft.selected[preset.key],
            category: preset.category,
            // Dia padrão até o usuário ajustar o vencimento em Contas.
            dueDay: 1,
          }),
          id: createId(),
        }),
      );

      await completeOnboarding({
        profile: {
          name: draft.name.trim(),
          monthlyIncome: draft.monthlyIncome,
          extras: draft.extras,
          monthlyContribution: draft.monthlyContribution,
          savingsCommitmentAccepted: draft.savingsCommitmentAccepted,
        },
        goal: {
          title: draft.dream.trim(),
          targetAmount: draft.targetAmount,
          currentAmount: draft.currentAmount,
          deadlineMonths: draft.deadlineMonths,
        },
        recurring,
      });
      hapticSuccess();
    } catch {
      setSaving(false);
      Alert.alert('Não foi possível salvar', 'Tente novamente em alguns segundos.');
    }
  };

  const next = () => {
    const error = validate();
    if (error) {
      hapticTap();
      Alert.alert('Falta pouco', error);
      return;
    }
    hapticTap();
    if (step === TOTAL_STEPS - 1) void finish();
    else setStep((current) => current + 1);
  };

  if (step === 0) {
    return (
      <SafeAreaView className="flex-1 bg-background" edges={['top', 'bottom']}>
        <WelcomeStep onNext={next} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top', 'bottom']}>
      <View className="px-5 pt-3">
        <View className="mb-3 flex-row items-center justify-between">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Voltar etapa"
            onPress={() => {
              hapticTap();
              setStep((current) => Math.max(0, current - 1));
            }}
            className="h-9 w-9 items-center justify-center rounded-full bg-raised"
          >
            <ArrowLeft size={19} color={COLORS.secondary} />
          </Pressable>
          <Text className="text-xs font-bold text-secondary">
            Etapa {step + 1} de {TOTAL_STEPS}
          </Text>
          <View className="w-9" />
        </View>
        <Progress value={(step + 1) / TOTAL_STEPS} />
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 26, paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {step === 1 ? <IncomeStep draft={draft} onChange={patch} /> : null}
        {step === 2 ? <GoalStep draft={draft} onChange={patch} /> : null}
        {step === 3 ? <ContributionStep draft={draft} onChange={patch} /> : null}
        {step === 4 ? <SubscriptionsStep draft={draft} onChange={patch} /> : null}
        {step === 5 ? (
          <CommitmentStep
            monthlyContribution={draft.monthlyContribution}
            goalTitle={draft.dream}
            accepted={draft.savingsCommitmentAccepted}
            onToggle={(accepted) => patch({ savingsCommitmentAccepted: accepted })}
          />
        ) : null}
        {step === 6 ? <ReviewStep draft={draft} /> : null}
      </ScrollView>

      <View className="border-t border-line px-5 py-3">
        <PrimaryButton
          label={
            step === TOTAL_STEPS - 1
              ? 'Ativar meu WealthFlow'
              : step === 5
                ? 'Confirmar compromisso'
                : 'Continuar'
          }
          icon={ArrowRight}
          onPress={next}
          loading={saving}
        />
      </View>
    </SafeAreaView>
  );
}
