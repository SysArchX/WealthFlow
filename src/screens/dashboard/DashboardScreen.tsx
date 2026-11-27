import { COLORS } from '../../theme/palette';
import { useMemo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { ArrowDownLeft, ArrowUpRight, BellRing, ChevronRight, Plus, Wallet } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../../components/ui/Card';
import { GoalCard } from '../../components/goal/GoalCard';
import { CutSimulator } from '../../components/goal/CutSimulator';
import { SpendingDonut } from '../../components/charts/SpendingDonut';
import { WealthChart } from '../../components/charts/WealthChart';
import { StatusBadge } from '../../components/ui/Badge';
import { ServiceIcon } from '../../components/ui/ServiceIcon';
import { EmptyState } from '../../components/ui/EmptyState';
import { formatBRL } from '../../lib/money';
import { formatDateBR, daysUntil } from '../../lib/dates';
import { buildWealthSeries, futureValue, monthsToGoal, requiredMonthlyContribution } from '../../lib/compound';
import { availableBalance, monthlySummary, spendingByCategory } from '../../lib/finance';
import { recurringStatus, sortRecurring } from '../../lib/recurring';
import { hapticTap } from '../../lib/haptics';
import { useFinance } from '../../store/FinanceProvider';
import type { RootNavigation } from '../../navigation/types';

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

export function DashboardScreen() {
  const { profile, goal, transactions, recurring, updateProfile } = useFinance();
  const navigation = useNavigation<RootNavigation>();

  const summary = useMemo(() => monthlySummary(transactions), [transactions]);
  const balance = useMemo(
    () => availableBalance(profile, recurring, transactions),
    [profile, recurring, transactions],
  );
  const slices = useMemo(() => spendingByCategory(transactions), [transactions]);
  const billsTotal = useMemo(
    () => recurring.reduce((sum, item) => sum + item.amount, 0),
    [recurring],
  );
  const upcoming = useMemo(() => sortRecurring(recurring).slice(0, 3), [recurring]);

  const metrics = useMemo(() => {
    if (!goal) return null;
    return {
      monthsToGoal: monthsToGoal(goal.targetAmount, goal.currentAmount, profile.monthlyContribution, profile.annualRate),
      requiredMonthly: requiredMonthlyContribution(goal.targetAmount, goal.currentAmount, goal.deadlineMonths, profile.annualRate),
      projectedAtDeadline: futureValue(goal.currentAmount, profile.monthlyContribution, goal.deadlineMonths, profile.annualRate),
    };
  }, [goal, profile.monthlyContribution, profile.annualRate]);

  const series = useMemo(() => {
    if (!goal || !metrics) return [];
    const estimated = Number.isFinite(metrics.monthsToGoal) ? metrics.monthsToGoal : goal.deadlineMonths;
    const horizon = Math.min(360, Math.max(goal.deadlineMonths, estimated));
    return buildWealthSeries(goal.currentAmount, profile.monthlyContribution, horizon, profile.annualRate, 12);
  }, [goal, metrics, profile.monthlyContribution, profile.annualRate]);

  const firstName = profile.name.split(' ')[0] || 'você';

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top', 'bottom']}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-5 pt-3">
          <View className="mb-4 flex-row items-center justify-between">
            <View>
              <Text className="text-[13px] text-secondary">{greeting()}, {firstName}</Text>
              <Text className="text-[23px] font-black text-text">Seu painel</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Ver contas"
              onPress={() => {
                hapticTap();
                navigation.navigate('MainTabs', { screen: 'Recurring' });
              }}
              className="h-10 w-10 items-center justify-center rounded-full bg-raised"
            >
              <BellRing size={19} color={COLORS.secondary} />
            </Pressable>
          </View>

          <LinearGradient
            colors={[COLORS.primary, COLORS.accent]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="rounded-card p-5"
          >
            <Text className="text-xs font-semibold text-on-accent/75">Saldo livre no mês</Text>
            <Text className="mt-1 text-[32px] font-black text-on-accent">{formatBRL(balance)}</Text>
            <View className="mt-3 flex-row items-center justify-between border-t border-on-accent/20 pt-3">
              <View className="flex-row items-center gap-2">
                <Wallet size={16} color={COLORS.onAccent} strokeWidth={2.2} />
                <Text className="text-[12px] font-semibold text-on-accent/80">Salário mensal</Text>
              </View>
              <Text className="text-[15px] font-extrabold text-on-accent">
                {formatBRL(profile.monthlyIncome)}
              </Text>
            </View>
            <View className="mt-4 flex-row gap-3">
              <View className="flex-1 rounded-2xl bg-on-accent/10 p-3">
                <View className="flex-row items-center gap-1.5">
                  <ArrowDownLeft size={14} color={COLORS.onAccent} />
                  <Text className="text-[11px] text-on-accent/80">Receitas</Text>
                </View>
                <Text className="mt-1 text-[15px] font-bold text-on-accent">
                  {formatBRL(profile.monthlyIncome + profile.extras + summary.income)}
                </Text>
              </View>
              <View className="flex-1 rounded-2xl bg-on-accent/10 p-3">
                <View className="flex-row items-center gap-1.5">
                  <ArrowUpRight size={14} color={COLORS.onAccent} />
                  <Text className="text-[11px] text-on-accent/80">Despesas</Text>
                </View>
                <Text className="mt-1 text-[15px] font-bold text-on-accent">
                  {formatBRL(summary.expense)}
                </Text>
              </View>
            </View>
            <Text className="mt-3 text-[11px] text-on-accent/70">
              Contas em aberto: {formatBRL(billsTotal - recurring.filter((item) => recurringStatus(item) === 'paid').reduce((sum, item) => sum + item.amount, 0))}
            </Text>
          </LinearGradient>

          {goal && metrics ? (
            <View className="mt-5">
              <GoalCard
                goal={goal}
                metrics={metrics}
                onEdit={() => navigation.navigate('GoalEditor')}
              />
            </View>
          ) : (
            <Card className="mt-5 p-5">
              <Text className="text-base font-bold text-text">Defina sua primeira meta</Text>
              <Text className="mt-1 text-sm text-secondary">Seu painel fica muito mais poderoso com um objetivo.</Text>
            </Card>
          )}

          {goal ? (
            <View className="mt-4">
              <CutSimulator
                goal={goal}
                contribution={profile.monthlyContribution}
                annualRate={profile.annualRate}
                maxCut={Math.max(0, billsTotal)}
                onApply={(cut) => {
                  void updateProfile({ monthlyContribution: profile.monthlyContribution + cut });
                }}
              />
            </View>
          ) : null}

          <View className="mt-5 flex-row items-center justify-between">
            <Text className="text-lg font-extrabold text-text">Gastos por categoria</Text>
            <Text className="text-xs text-secondary">neste mês</Text>
          </View>
          <Card className="mt-3 p-4">
            <SpendingDonut slices={slices} total={summary.expense} />
          </Card>

          <View className="mt-5 flex-row items-center justify-between">
            <Text className="text-lg font-extrabold text-text">Evolução do patrimônio</Text>
            <View className="flex-row items-center gap-1.5">
              <View className="h-2 w-2 rounded-full bg-primary" />
              <Text className="text-xs text-secondary">projeção</Text>
            </View>
          </View>
          <Card className="mt-3 p-4">
            {series.length > 0 ? (
              <WealthChart points={series} />
            ) : (
              <Text className="py-10 text-center text-sm text-secondary">Defina uma meta para ver a curva.</Text>
            )}
          </Card>

          <View className="mt-5 flex-row items-center justify-between">
            <Text className="text-lg font-extrabold text-text">Próximas contas</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                hapticTap();
                navigation.navigate('MainTabs', { screen: 'Recurring' });
              }}
              className="flex-row items-center gap-1"
            >
              <Text className="text-xs font-bold text-primary">Ver todas</Text>
              <ChevronRight size={14} color={COLORS.primary} />
            </Pressable>
          </View>
          <Card className="mt-3">
            {upcoming.length === 0 ? (
              <EmptyState
                icon={BellRing}
                title="Nenhuma conta cadastrada"
                message="Adicione assinaturas e contas para acompanhar os vencimentos."
              />
            ) : (
              upcoming.map((item, index) => {
                const status = recurringStatus(item);
                const days = daysUntil(item.nextDueDate);
                return (
                  <Pressable
                    key={item.id}
                    accessibilityRole="button"
                    onPress={() => navigation.navigate('RecurringForm', { id: item.id })}
                    className={`flex-row items-center gap-3 px-4 py-3.5 ${index > 0 ? 'border-t border-line' : ''}`}
                  >
                    <View className="h-10 w-10 items-center justify-center rounded-2xl bg-raised">
                      <ServiceIcon iconKey={item.iconKey} size={18} color={COLORS.secondary} />
                    </View>
                    <View className="flex-1">
                      <Text className="text-sm font-bold text-text">{item.name}</Text>
                      <Text className="text-[11px] text-secondary">
                        {formatDateBR(item.nextDueDate)} · {status === 'paid' ? 'paga' : days <= 0 ? 'vencida' : `${days}d`}
                      </Text>
                    </View>
                    <Text className="text-sm font-bold text-text">{formatBRL(item.amount)}</Text>
                    <StatusBadge status={status} />
                  </Pressable>
                );
              })
            )}
          </Card>

          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate('TransactionForm', { type: 'expense' })}
            className="mt-5 flex-row items-center justify-center gap-2 rounded-2xl border border-dashed border-line py-4"
          >
            <Plus size={17} color={COLORS.secondary} />
            <Text className="text-sm font-semibold text-secondary">Registrar um lançamento</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
