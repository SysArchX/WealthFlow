import { COLORS } from '../../theme/palette';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Save, Trash2 } from 'lucide-react-native';
import { AppScreen } from '../../components/ui/AppScreen';
import { CurrencyInput } from '../../components/ui/CurrencyInput';
import { TextField } from '../../components/ui/TextField';
import { PrimaryButton } from '../../components/ui/PrimaryButton';
import { monthsToGoal, requiredMonthlyContribution } from '../../lib/compound';
import { formatBRL } from '../../lib/money';
import { hapticSuccess } from '../../lib/haptics';
import { useFinance } from '../../store/FinanceProvider';
import type { RootNavigation } from '../../navigation/types';
import type { Goal } from '../../types/finance';

const DEADLINES = [12, 24, 36, 60, 120];

export function GoalEditorScreen() {
  const navigation = useNavigation<RootNavigation>();
  const { goal, profile, saveGoal } = useFinance();
  const [title, setTitle] = useState(goal?.title ?? '');
  const [targetAmount, setTargetAmount] = useState(goal?.targetAmount ?? 0);
  const [currentAmount, setCurrentAmount] = useState(goal?.currentAmount ?? 0);
  const [deadlineMonths, setDeadlineMonths] = useState(goal?.deadlineMonths ?? 24);
  const [saving, setSaving] = useState(false);

  const projectedMonths = monthsToGoal(targetAmount, currentAmount, profile.monthlyContribution, profile.annualRate);
  const required = requiredMonthlyContribution(targetAmount, currentAmount, deadlineMonths, profile.annualRate);

  const save = async () => {
    if (title.trim().length < 2) {
      Alert.alert('Nome da meta', 'Escreva um nome com pelo menos 2 caracteres.');
      return;
    }
    if (targetAmount <= 0) {
      Alert.alert('Valor alvo', 'O valor alvo deve ser maior que zero.');
      return;
    }
    setSaving(true);
    const record: Goal = {
      id: goal?.id ?? 'principal',
      title: title.trim(),
      targetAmount,
      currentAmount,
      deadlineMonths,
      createdAt: goal?.createdAt ?? new Date().toISOString(),
    };
    await saveGoal(record);
    hapticSuccess();
    navigation.goBack();
  };

  const remove = () => {
    Alert.alert('Remover meta?', 'Você poderá criar uma nova meta depois.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: () => {
          void saveGoal(null);
          hapticSuccess();
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <AppScreen
      title={goal ? 'Editar meta' : 'Nova meta'}
      subtitle="Ajuste seu plano quando quiser"
      showBack
      scroll={false}
      footer={
        <PrimaryButton label="Salvar meta" icon={Save} onPress={() => void save()} loading={saving} />
      }
    >
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
        <TextField label="O que você quer conquistar?" value={title} onChange={setTitle} placeholder="Ex: Independência Financeira" maxLength={60} />
        <CurrencyInput label="Valor alvo" value={targetAmount} onChange={setTargetAmount} />
        <CurrencyInput label="Já acumulado" value={currentAmount} onChange={setCurrentAmount} />

        <Text className="mb-2 mt-1 text-[13px] font-semibold text-secondary">Prazo desejado</Text>
        <View className="mb-5 flex-row flex-wrap gap-2">
          {DEADLINES.map((months) => (
            <Pressable
              key={months}
              accessibilityRole="button"
              onPress={() => setDeadlineMonths(months)}
              className={`rounded-full px-3.5 py-2 ${
                deadlineMonths === months ? 'bg-primary' : 'bg-raised'
              }`}
            >
              <Text className={`text-xs font-bold ${deadlineMonths === months ? 'text-on-accent' : 'text-secondary'}`}>
                {months >= 12 ? `${months / 12} ${months === 12 ? 'ano' : 'anos'}` : `${months}m`}
              </Text>
            </Pressable>
          ))}
        </View>

        <View className="mb-5 rounded-2xl border border-primary/30 bg-primary/10 p-4">
          <Text className="text-xs text-secondary">No ritmo atual</Text>
          <Text className="mt-1 text-[15px] font-bold text-text">
            {Number.isFinite(projectedMonths) ? `${projectedMonths} meses` : 'Sem previsão'}
          </Text>
          <Text className="mt-2 text-xs text-secondary">Para chegar no prazo</Text>
          <Text className="mt-1 text-[15px] font-extrabold text-primary">
            {formatBRL(required)}/mês
          </Text>
        </View>

        {goal ? (
          <Pressable
            accessibilityRole="button"
            onPress={remove}
            className="flex-row items-center justify-center gap-2 rounded-2xl bg-destructive/10 py-3.5"
          >
            <Trash2 size={17} color={COLORS.destructive} />
            <Text className="text-sm font-bold text-destructive">Remover meta</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </AppScreen>
  );
}
