import { COLORS } from '../../theme/palette';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { Save, Trash2 } from 'lucide-react-native';
import { AppScreen } from '../../components/ui/AppScreen';
import { CurrencyInput } from '../../components/ui/CurrencyInput';
import { TextField } from '../../components/ui/TextField';
import { PrimaryButton } from '../../components/ui/PrimaryButton';
import { ServiceIcon } from '../../components/ui/ServiceIcon';
import { EXPENSE_CATEGORIES } from '../../constants/categories';
import { SUBSCRIPTION_PRESETS } from '../../constants/subscriptions';
import { nextDueFromDay } from '../../lib/dates';
import { createId } from '../../lib/ids';
import { hapticSuccess, hapticTap } from '../../lib/haptics';
import { useFinance } from '../../store/FinanceProvider';
import type { RootStackParamList, RootNavigation } from '../../navigation/types';
import type { RecurringItem } from '../../types/finance';

type ScreenRoute = RouteProp<RootStackParamList, 'RecurringForm'>;

export function RecurringFormScreen() {
  const route = useRoute<ScreenRoute>();
  const navigation = useNavigation<RootNavigation>();
  const { recurring, saveRecurring, deleteRecurring } = useFinance();
  const existing = route.params?.id
    ? recurring.find((item) => item.id === route.params?.id)
    : undefined;

  const [name, setName] = useState(existing?.name ?? '');
  const [iconKey, setIconKey] = useState(existing?.iconKey ?? 'outro');
  const [amount, setAmount] = useState(existing?.amount ?? 0);
  const [category, setCategory] = useState(existing?.category ?? 'assinaturas');
  const [dueDay, setDueDay] = useState(String(existing?.dueDay ?? 10));
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const day = Number(dueDay);
    if (name.trim().length === 0) {
      Alert.alert('Nome obrigatório', 'Informe o nome da conta ou assinatura.');
      return;
    }
    if (amount <= 0) {
      Alert.alert('Valor inválido', 'Informe um valor maior que zero.');
      return;
    }
    if (!Number.isInteger(day) || day < 1 || day > 28) {
      Alert.alert('Dia inválido', 'Escolha um dia entre 1 e 28.');
      return;
    }
    setSaving(true);
    const record: RecurringItem = {
      id: existing?.id ?? createId(),
      name: name.trim(),
      iconKey,
      amount,
      category,
      dueDay: day,
      nextDueDate:
        existing && existing.dueDay === day ? existing.nextDueDate : nextDueFromDay(day),
      lastPaidDate: existing?.lastPaidDate ?? null,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };
    await saveRecurring(record);
    hapticSuccess();
    navigation.goBack();
  };

  const remove = () => {
    if (!existing) return;
    Alert.alert('Remover conta?', `${existing.name} será removida da sua lista.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: () => {
          void deleteRecurring(existing.id);
          hapticSuccess();
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <AppScreen
      title={existing ? 'Editar conta' : 'Nova conta'}
      subtitle="Assinaturas e contas fixas"
      showBack
      scroll={false}
      footer={
        <PrimaryButton
          label={existing ? 'Salvar alterações' : 'Adicionar conta'}
          icon={Save}
          onPress={() => void save()}
          loading={saving}
        />
      }
    >
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
        <Text className="mb-2 mt-1 text-[13px] font-semibold text-secondary">Serviço</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-5">
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              hapticTap();
              setIconKey('outro');
            }}
            className={`mr-2 h-[74px] w-[74px] items-center justify-center rounded-2xl border ${
              iconKey === 'outro' ? 'border-primary bg-primary/10' : 'border-line bg-card'
            }`}
          >
            <ServiceIcon iconKey="outro" size={20} color={iconKey === 'outro' ? COLORS.primary : COLORS.secondary} />
            <Text className="mt-1.5 text-[10px] font-semibold text-secondary">Outro</Text>
          </Pressable>
          {SUBSCRIPTION_PRESETS.map((preset) => {
            const active = iconKey === preset.key;
            return (
              <Pressable
                key={preset.key}
                accessibilityRole="button"
                onPress={() => {
                  hapticTap();
                  setIconKey(preset.key);
                  if (!name) setName(preset.label);
                  if (!amount) setAmount(preset.suggestedAmount);
                  setCategory(preset.category);
                }}
                className={`mr-2 h-[74px] w-[74px] items-center justify-center rounded-2xl border ${
                  active ? 'border-primary bg-primary/10' : 'border-line bg-card'
                }`}
              >
                <ServiceIcon iconKey={preset.key} size={20} color={active ? COLORS.primary : COLORS.secondary} />
                <Text numberOfLines={1} className="mt-1.5 max-w-[64px] text-[10px] font-semibold text-secondary">
                  {preset.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <TextField label="Nome" value={name} onChange={setName} placeholder="Ex: Netflix" maxLength={40} />
        <CurrencyInput label="Valor mensal" value={amount} onChange={setAmount} />

        <View className="mb-4">
          <Text className="mb-2 text-[13px] font-semibold text-secondary">Vencimento (dia)</Text>
          <View className="flex-row gap-2">
            <View className="flex-1 flex-row flex-wrap gap-1.5 rounded-2xl border border-line bg-card p-3">
              {[5, 10, 15, 20, 25, 28].map((day) => (
                <Pressable
                  key={day}
                  accessibilityRole="button"
                  onPress={() => {
                    hapticTap();
                    setDueDay(String(day));
                  }}
                  className={`h-8 w-8 items-center justify-center rounded-lg ${
                    dueDay === String(day) ? 'bg-accent' : 'bg-raised'
                  }`}
                >
                  <Text className={`text-xs font-bold ${dueDay === String(day) ? 'text-on-accent' : 'text-secondary'}`}>
                    {day}
                  </Text>
                </Pressable>
              ))}
            </View>
            <View className="w-20 rounded-2xl border border-line bg-raised px-2 py-3">
              <Text className="text-center text-[16px] font-bold text-text">{dueDay}</Text>
            </View>
          </View>
        </View>

        <Text className="mb-2 mt-1 text-[13px] font-semibold text-secondary">Categoria</Text>
        <View className="mb-5 flex-row flex-wrap gap-2">
          {EXPENSE_CATEGORIES.map((item) => (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              onPress={() => setCategory(item.id)}
              className={`rounded-full px-3.5 py-2 ${
                category === item.id ? 'bg-primary' : 'bg-raised'
              }`}
            >
              <Text className={`text-xs font-bold ${category === item.id ? 'text-on-accent' : 'text-secondary'}`}>
                {item.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {existing ? (
          <Pressable
            accessibilityRole="button"
            onPress={remove}
            className="flex-row items-center justify-center gap-2 rounded-2xl bg-destructive/10 py-3.5"
          >
            <Trash2 size={17} color={COLORS.destructive} />
            <Text className="text-sm font-bold text-destructive">Remover conta</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </AppScreen>
  );
}
