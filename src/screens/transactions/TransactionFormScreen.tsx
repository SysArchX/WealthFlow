import { COLORS } from '../../theme/palette';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { Save, Trash2 } from 'lucide-react-native';
import { AppScreen } from '../../components/ui/AppScreen';
import { CurrencyInput } from '../../components/ui/CurrencyInput';
import { TextField } from '../../components/ui/TextField';
import { Segmented } from '../../components/ui/Segmented';
import { PrimaryButton } from '../../components/ui/PrimaryButton';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../constants/categories';
import { todayISO } from '../../lib/dates';
import { createId } from '../../lib/ids';
import { hapticSuccess } from '../../lib/haptics';
import { useFinance } from '../../store/FinanceProvider';
import type { RootStackParamList, RootNavigation } from '../../navigation/types';
import type { Transaction, TransactionType } from '../../types/finance';

type ScreenRoute = RouteProp<RootStackParamList, 'TransactionForm'>;

export function TransactionFormScreen() {
  const route = useRoute<ScreenRoute>();
  const navigation = useNavigation<RootNavigation>();
  const { transactions, saveTransaction, deleteTransaction } = useFinance();
  const existing = route.params?.id
    ? transactions.find((tx) => tx.id === route.params?.id)
    : undefined;

  const [type, setType] = useState<TransactionType>(route.params?.type ?? existing?.type ?? 'expense');
  const [amount, setAmount] = useState(existing?.amount ?? 0);
  const [category, setCategory] = useState(existing?.category ?? 'alimentacao');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [date, setDate] = useState(existing?.date ?? todayISO());
  const [saving, setSaving] = useState(false);

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const selectedCategory = categories.some((item) => item.id === category)
    ? category
    : categories[0].id;

  const save = async () => {
    if (amount <= 0) {
      Alert.alert('Valor inválido', 'Informe um valor maior que zero.');
      return;
    }
    if (description.trim().length === 0) {
      Alert.alert('Descrição obrigatória', 'Descreva o lançamento para identificar depois.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      Alert.alert('Data inválida', 'Use o formato AAAA-MM-DD.');
      return;
    }
    setSaving(true);
    const record: Transaction = {
      id: existing?.id ?? createId(),
      type,
      amount,
      category: selectedCategory,
      description: description.trim(),
      date,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };
    await saveTransaction(record);
    hapticSuccess();
    navigation.goBack();
  };

  const remove = () => {
    if (!existing) return;
    Alert.alert('Excluir lançamento?', 'Esta ação não pode ser desfeita.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () => {
          void deleteTransaction(existing.id);
          hapticSuccess();
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <AppScreen
      title={existing ? 'Editar lançamento' : 'Novo lançamento'}
      subtitle="Rápido, simples e nativo"
      showBack
      scroll={false}
      footer={
        <PrimaryButton
          label={existing ? 'Salvar alterações' : 'Registrar'}
          icon={Save}
          onPress={() => void save()}
          loading={saving}
        />
      }
    >
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
        <Segmented
          options={[
            { value: 'expense', label: 'Despesa' },
            { value: 'income', label: 'Receita' },
          ]}
          value={type}
          onChange={(next) => {
            setType(next);
            setCategory(next === 'income' ? 'salario' : 'alimentacao');
          }}
        />

        <CurrencyInput label="Valor" value={amount} onChange={setAmount} autoFocus />
        <TextField
          label="Descrição"
          value={description}
          onChange={setDescription}
          placeholder="Ex: Almoço, salário, Netflix..."
          maxLength={60}
        />

        <Text className="mb-2 mt-1 text-[13px] font-semibold text-secondary">Categoria</Text>
        <View className="mb-5 flex-row flex-wrap gap-2">
          {categories.map((item) => (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              onPress={() => setCategory(item.id)}
              className={`rounded-full px-3.5 py-2 ${
                selectedCategory === item.id ? 'bg-primary' : 'bg-raised'
              }`}
            >
              <Text className={`text-xs font-bold ${selectedCategory === item.id ? 'text-on-accent' : 'text-secondary'}`}>
                {item.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <View className="mb-4">
          <Text className="mb-2 text-[13px] font-semibold text-secondary">Data (AAAA-MM-DD)</Text>
          <View className="flex-row gap-2">
            <View className="flex-1 rounded-2xl border border-line bg-raised px-4 py-3">
              <TextInput
                value={date}
                onChangeText={setDate}
                keyboardType="numeric"
                maxLength={10}
                placeholderTextColor={COLORS.secondary}
                className="text-[16px] font-semibold text-text"
              />
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => setDate(todayISO())}
              className="items-center justify-center rounded-2xl bg-raised px-4"
            >
              <Text className="text-xs font-bold text-accent">Hoje</Text>
            </Pressable>
          </View>
        </View>

        {existing ? (
          <Pressable
            accessibilityRole="button"
            onPress={remove}
            className="flex-row items-center justify-center gap-2 rounded-2xl bg-destructive/10 py-3.5"
          >
            <Trash2 size={17} color={COLORS.destructive} />
            <Text className="text-sm font-bold text-destructive">Excluir lançamento</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </AppScreen>
  );
}
