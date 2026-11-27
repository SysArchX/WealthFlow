import { COLORS } from '../../theme/palette';
import { useMemo, useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Plus, Search, Trash2 } from 'lucide-react-native';
import { AppScreen } from '../../components/ui/AppScreen';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { TransactionRow } from '../../components/ui/TransactionRow';
import { Segmented } from '../../components/ui/Segmented';
import { categoryLabel } from '../../constants/categories';
import { formatBRL } from '../../lib/money';
import { monthlySummary } from '../../lib/finance';
import { useFinance } from '../../store/FinanceProvider';
import type { RootNavigation } from '../../navigation/types';
import type { TransactionType } from '../../types/finance';

type Filter = 'all' | TransactionType;

export function TransactionsScreen() {
  const { transactions, deleteTransaction } = useFinance();
  const navigation = useNavigation<RootNavigation>();
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const summary = useMemo(() => monthlySummary(transactions), [transactions]);

  const visible = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (filter !== 'all' && tx.type !== filter) return false;
      if (!normalized) return true;
      return (
        tx.description.toLowerCase().includes(normalized) ||
        categoryLabel(tx.category).toLowerCase().includes(normalized)
      );
    });
  }, [transactions, filter, query]);

  const askDelete = (id: string, description: string) => {
    Alert.alert('Excluir lançamento?', `"${description}" será removido deste dispositivo.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () => void deleteTransaction(id),
      },
    ]);
  };

  return (
    <AppScreen
      title="Lançamentos"
      subtitle={`${transactions.length} registro(s) no total`}
      headerRight={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Novo lançamento"
          onPress={() => navigation.navigate('TransactionForm', { type: 'expense' })}
          className="h-10 w-10 items-center justify-center rounded-full bg-primary"
        >
          <Plus size={21} color={COLORS.onAccent} strokeWidth={2.5} />
        </Pressable>
      }
    >
      <Card className="mb-4 flex-row p-4">
        <View className="flex-1">
          <Text className="text-[11px] text-secondary">Receitas do mês</Text>
          <Text className="mt-1 text-[15px] font-bold text-primary">{formatBRL(summary.income)}</Text>
        </View>
        <View className="w-px bg-line" />
        <View className="flex-1 items-end">
          <Text className="text-[11px] text-secondary">Despesas do mês</Text>
          <Text className="mt-1 text-[15px] font-bold text-text">{formatBRL(summary.expense)}</Text>
        </View>
      </Card>

      <Segmented
        options={[
          { value: 'all', label: 'Todos' },
          { value: 'income', label: 'Receitas' },
          { value: 'expense', label: 'Despesas' },
        ]}
        value={filter}
        onChange={setFilter}
      />

      <View className="mb-3 flex-row items-center gap-2 rounded-2xl border border-line bg-card px-4 py-3">
        <Search size={17} color={COLORS.secondary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Buscar por descrição ou categoria"
          placeholderTextColor={COLORS.secondary}
          className="flex-1 text-sm text-text"
        />
      </View>

      {visible.length === 0 ? (
        <EmptyState
          icon={Trash2}
          title="Nada por aqui"
          message="Registre sua primeira receita ou despesa com o botão + da barra inferior."
        />
      ) : (
        <Card className="px-4">
          {visible.map((tx) => (
            <TransactionRow
              key={tx.id}
              transaction={tx}
              onLongPress={() => {
                Alert.alert('Lançamento', tx.description, [
                  { text: 'Cancelar', style: 'cancel' },
                  { text: 'Editar', onPress: () => navigation.navigate('TransactionForm', { id: tx.id }) },
                  { text: 'Excluir', style: 'destructive', onPress: () => askDelete(tx.id, tx.description) },
                ]);
              }}
            />
          ))}
        </Card>
      )}
    </AppScreen>
  );
}
