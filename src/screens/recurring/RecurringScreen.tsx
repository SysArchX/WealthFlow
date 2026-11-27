import { COLORS } from '../../theme/palette';
import { useMemo } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Plus, ReceiptText } from 'lucide-react-native';
import { AppScreen } from '../../components/ui/AppScreen';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { RecurringRow } from '../../components/ui/RecurringRow';
import { formatBRL } from '../../lib/money';
import { recurringStatus, sortRecurring } from '../../lib/recurring';
import { hapticSuccess } from '../../lib/haptics';
import { useFinance } from '../../store/FinanceProvider';
import type { RootNavigation } from '../../navigation/types';

export function RecurringScreen() {
  const { recurring, payBill } = useFinance();
  const navigation = useNavigation<RootNavigation>();

  const ordered = useMemo(() => sortRecurring(recurring), [recurring]);
  const total = useMemo(() => recurring.reduce((sum, item) => sum + item.amount, 0), [recurring]);
  const overdue = useMemo(
    () => recurring.filter((item) => recurringStatus(item) === 'overdue').length,
    [recurring],
  );

  const confirmPayment = (id: string) => {
    const item = recurring.find((entry) => entry.id === id);
    if (!item) return;
    Alert.alert('Dar baixa?', `A despesa de ${formatBRL(item.amount)} será registrada e o próximo vencimento será avançado.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Pagar',
        onPress: () => {
          void payBill(item);
          hapticSuccess();
        },
      },
    ]);
  };

  return (
    <AppScreen
      title="Contas e assinaturas"
      subtitle="Organizadas por urgência"
      headerRight={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Adicionar conta"
          onPress={() => navigation.navigate('RecurringForm')}
          className="h-10 w-10 items-center justify-center rounded-full bg-primary"
        >
          <Plus size={21} color={COLORS.onAccent} strokeWidth={2.5} />
        </Pressable>
      }
    >
      <Card className="mb-4 p-4">
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-[11px] text-secondary">Compromisso mensal</Text>
            <Text className="mt-1 text-[24px] font-black text-text">{formatBRL(total)}</Text>
          </View>
          <View className="items-end">
            <Text className="text-[11px] text-secondary">Atrasadas</Text>
            <Text className={`mt-1 text-[20px] font-black ${overdue > 0 ? 'text-destructive' : 'text-primary'}`}>
              {overdue}
            </Text>
          </View>
        </View>
      </Card>

      {ordered.length === 0 ? (
        <Card className="p-2">
          <EmptyState
            icon={ReceiptText}
            title="Nenhuma conta cadastrada"
            message="Adicione Netflix, luz, aluguel ou qualquer gasto recorrente para nunca mais esquecer."
          />
        </Card>
      ) : (
        ordered.map((item) => (
          <RecurringRow
            key={item.id}
            item={item}
            status={recurringStatus(item)}
            onPay={() => confirmPayment(item.id)}
            onEdit={() => navigation.navigate('RecurringForm', { id: item.id })}
          />
        ))
      )}
    </AppScreen>
  );
}
