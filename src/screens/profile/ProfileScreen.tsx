import { COLORS } from '../../theme/palette';
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  CalendarRange,
  ChevronRight,
  Cloud,
  Coins,
  Database,
  LogOut,
  MoonStar,
  Pencil,
  RotateCcw,
  ShieldCheck,
  Target,
} from 'lucide-react-native';
import { AppScreen } from '../../components/ui/AppScreen';
import { Card } from '../../components/ui/Card';
import { PrimaryButton } from '../../components/ui/PrimaryButton';
import { CurrencyInput } from '../../components/ui/CurrencyInput';
import { Segmented } from '../../components/ui/Segmented';
import { formatBRL, formatPercent } from '../../lib/money';
import { hapticSuccess } from '../../lib/haptics';
import { useFinance } from '../../store/FinanceProvider';
import { useAuth } from '../../store/AuthProvider';
import type { RootNavigation } from '../../navigation/types';
import type { ThemePreference } from '../../types/finance';

export function ProfileScreen() {
  const { profile, goal, recurring, transactions, updateProfile, setThemePreference, resetAll } = useFinance();
  const { user, apiConfigured, signOut } = useAuth();
  const navigation = useNavigation<RootNavigation>();
  const [contribution, setContribution] = useState(profile.monthlyContribution);
  const [editingContribution, setEditingContribution] = useState(false);

  const saveContribution = async () => {
    await updateProfile({ monthlyContribution: contribution });
    setEditingContribution(false);
    hapticSuccess();
  };

  const confirmSignOut = () => {
    Alert.alert('Sair da conta?', 'Use o mesmo e-mail e senha para restaurar seus dados em outro dispositivo.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: () => void signOut(),
      },
    ]);
  };

  const confirmReset = () => {
    Alert.alert(
      'Redefinir WealthFlow?',
      'Todas as metas, lançamentos e contas serão apagados deste dispositivo e o onboarding voltará ao início.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Redefinir',
          style: 'destructive',
          onPress: () => {
            hapticSuccess();
            void resetAll();
          },
        },
      ],
    );
  };

  return (
    <AppScreen title="Perfil e ajustes" subtitle="Seu plano, suas regras">
      <Card className="mb-4 p-5">
        <View className="flex-row items-center gap-3">
          <View className="h-12 w-12 items-center justify-center rounded-2xl bg-primary/15">
            <Text className="text-lg font-black text-primary">
              {(profile.name.trim()[0] ?? 'W').toUpperCase()}
            </Text>
          </View>
          <View className="flex-1">
            <Text className="text-[17px] font-extrabold text-text">
              {profile.name.trim() || 'Seu perfil'}
            </Text>
            <Text className="text-xs text-secondary">
              Renda planejada: {formatBRL(profile.monthlyIncome + profile.extras)}
            </Text>
          </View>
        </View>
      </Card>

      <SectionTitle title="Seu plano" />
      <Card className="mb-4 p-4">
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('GoalEditor')}
          className="flex-row items-center gap-3 py-1"
        >
          <View className="h-10 w-10 items-center justify-center rounded-xl bg-primary/15">
            <Target size={18} color={COLORS.primary} />
          </View>
          <View className="flex-1">
            <Text className="text-sm font-bold text-text">{goal?.title ?? 'Sem meta definida'}</Text>
            <Text className="text-[11px] text-secondary">
              {goal ? `${formatBRL(goal.targetAmount)} em ${goal.deadlineMonths} meses` : 'Crie uma meta'}
            </Text>
          </View>
          <Pencil size={16} color={COLORS.secondary} />
        </Pressable>

        <View className="my-3 h-px bg-line" />

        <View className="flex-row items-center gap-3">
          <View className="h-10 w-10 items-center justify-center rounded-xl bg-accent/15">
            <Coins size={18} color={COLORS.accent} />
          </View>
          <View className="flex-1">
            <Text className="text-sm font-bold text-text">Aporte mensal</Text>
            <Text className="text-[11px] text-secondary">{formatBRL(profile.monthlyContribution)}</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => setEditingContribution((current) => !current)}
            className="rounded-full bg-raised px-3 py-1.5"
          >
            <Text className="text-xs font-bold text-accent">Ajustar</Text>
          </Pressable>
        </View>
        {editingContribution ? (
          <View className="mt-4">
            <CurrencyInput label="Novo aporte" value={contribution} onChange={setContribution} />
            <PrimaryButton label="Salvar aporte" onPress={() => void saveContribution()} />
          </View>
        ) : null}

        <View className="my-3 h-px bg-line" />
        <InfoRow
          icon={CalendarRange}
          label="Taxa de referência"
          value={`${formatPercent(profile.annualRate, 0)} a.a. (100% do CDI)`}
        />
      </Card>

      <SectionTitle title="Aparência" />
      <Card className="mb-4 p-4">
        <View className="mb-2 flex-row items-center gap-2">
          <MoonStar size={17} color={COLORS.secondary} />
          <Text className="text-sm font-bold text-text">Modo de cores</Text>
        </View>
        <Segmented
          options={[
            { value: 'system', label: 'Sistema' },
            { value: 'light', label: 'Claro' },
            { value: 'dark', label: 'Escuro' },
          ]}
          value={profile.themeMode}
          onChange={(mode: ThemePreference) => void setThemePreference(mode)}
        />
      </Card>

      {apiConfigured ? (
        <>
          <SectionTitle title="Conta" />
          <Card className="mb-4 p-4">
            <InfoRow icon={Cloud} label={user?.email ?? 'Conta'} value="Sincronizada" />
            <View className="my-3 h-px bg-line" />
            <Pressable
              accessibilityRole="button"
              onPress={confirmSignOut}
              className="flex-row items-center gap-3"
            >
              <View className="h-9 w-9 items-center justify-center rounded-xl bg-destructive/15">
                <LogOut size={16} color={COLORS.destructive} />
              </View>
              <Text className="flex-1 text-sm font-semibold text-destructive">Sair da conta</Text>
            </Pressable>
          </Card>
        </>
      ) : null}

      <SectionTitle title="Seus dados" />
      <Card className="mb-4 p-4">
        <InfoRow icon={Database} label="Lançamentos" value={String(transactions.length)} />
        <View className="my-3 h-px bg-line" />
        <InfoRow icon={CalendarRange} label="Contas ativas" value={String(recurring.length)} />
        <View className="my-3 h-px bg-line" />
        <InfoRow
          icon={ShieldCheck}
          label="Armazenamento"
          value={apiConfigured ? 'SQLite local e conta' : 'SQLite local'}
        />
      </Card>

      <Pressable
        accessibilityRole="button"
        onPress={confirmReset}
        className="mb-4 flex-row items-center justify-center gap-2 rounded-2xl border border-destructive/40 py-3.5"
      >
        <RotateCcw size={17} color={COLORS.destructive} />
        <Text className="text-sm font-bold text-destructive">Redefinir aplicativo</Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        onPress={() => navigation.navigate('GoalEditor')}
        className="flex-row items-center justify-center gap-1 py-2"
      >
        <Text className="text-xs font-semibold text-secondary">WealthFlow · versão 1.0.0</Text>
        <ChevronRight size={13} color={COLORS.secondary} />
      </Pressable>
    </AppScreen>
  );
}

function SectionTitle({ title }: { title: string }) {
  return <Text className="mb-2 mt-2 text-[11px] font-bold uppercase tracking-widest text-secondary">{title}</Text>;
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Coins;
  label: string;
  value: string;
}) {
  return (
    <View className="flex-row items-center gap-3">
      <View className="h-9 w-9 items-center justify-center rounded-xl bg-raised">
        <Icon size={16} color={COLORS.secondary} />
      </View>
      <Text className="flex-1 text-sm text-text">{label}</Text>
      <Text className="max-w-[60%] text-right text-xs font-semibold text-secondary">{value}</Text>
    </View>
  );
}
