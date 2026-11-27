import { COLORS } from '../../theme/palette';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeftRight,
  LayoutDashboard,
  Plus,
  ReceiptText,
  TrendingUp,
  UserRound,
  type LucideIcon,
} from 'lucide-react-native';
import { hapticTap } from '../../lib/haptics';
import { usePalette } from '../../theme/usePalette';
import type { RootNavigation, TabsParamList } from '../../navigation/types';
import { useFinance } from '../../store/FinanceProvider';
import { recurringStatus } from '../../lib/recurring';

const TABS: { name: keyof TabsParamList; label: string; icon: LucideIcon }[] = [
  { name: 'Dashboard', label: 'Início', icon: LayoutDashboard },
  { name: 'Transactions', label: 'Lançamentos', icon: ArrowLeftRight },
  { name: 'Market', label: 'Mercado', icon: TrendingUp },
  { name: 'Recurring', label: 'Contas', icon: ReceiptText },
  { name: 'Profile', label: 'Perfil', icon: UserRound },
];

export function CustomTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { colors } = usePalette();
  const rootNavigation = useNavigation<RootNavigation>();
  const { recurring } = useFinance();
  const openBills = recurring.filter(
    (item) => recurringStatus(item) === 'overdue' || recurringStatus(item) === 'pending',
  ).length;

  return (
    <View
      style={{
        borderTopColor: colors.line,
        paddingBottom: Math.max(insets.bottom, 12),
      }}
      className="flex-row items-end border-t bg-card px-2 pt-2"
    >
      {TABS.slice(0, 2).map((tab) => (
        <TabItem
          key={tab.name}
          tab={tab}
          focused={state.routeNames[state.index] === tab.name}
          badge={0}
          onPress={() => navigation.navigate(tab.name)}
        />
      ))}

      <View className="w-16 items-center">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Registrar lançamento"
          onPress={() => {
            hapticTap();
            rootNavigation.navigate('TransactionForm', { type: 'expense' });
          }}
          style={({ pressed }) => ({
            transform: [{ scale: pressed ? 0.92 : 1 }],
            ...styles.fabShadow,
          })}
          className="-mt-7 h-14 w-14 items-center justify-center rounded-full bg-primary"
        >
          <Plus size={28} color={COLORS.onAccent} strokeWidth={2.6} />
        </Pressable>
      </View>

      {TABS.slice(2).map((tab) => (
        <TabItem
          key={tab.name}
          tab={tab}
          focused={state.routeNames[state.index] === tab.name}
          badge={tab.name === 'Recurring' ? openBills : 0}
          onPress={() => navigation.navigate(tab.name)}
        />
      ))}
    </View>
  );
}

function TabItem({
  tab,
  focused,
  badge,
  onPress,
}: {
  tab: { name: string; label: string; icon: LucideIcon };
  focused: boolean;
  badge: number;
  onPress: () => void;
}) {
  const { colors } = usePalette();
  const Icon = tab.icon;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={tab.label}
      onPress={() => {
        hapticTap();
        onPress();
      }}
      className="min-w-0 flex-1 items-center justify-center px-0.5 py-1"
    >
      <View className="relative">
        <Icon
          size={21}
          color={focused ? colors.primary : colors.secondary}
          strokeWidth={focused ? 2.5 : 1.9}
        />
        {badge > 0 ? (
          <View className="absolute -right-2 -top-2 h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1">
            <Text className="text-[9px] font-bold text-on-accent">{Math.min(badge, 9)}</Text>
          </View>
        ) : null}
      </View>
      <Text
        className={`mt-1 text-[9px] font-semibold ${focused ? 'text-primary' : 'text-secondary'}`}
      >
        {tab.label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fabShadow: {
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
});
