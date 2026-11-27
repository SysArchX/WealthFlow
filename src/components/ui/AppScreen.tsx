import { COLORS } from '../../theme/palette';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ChevronLeft } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { hapticTap } from '../../lib/haptics';

interface AppScreenProps {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  headerRight?: ReactNode;
  showBack?: boolean;
  scroll?: boolean;
  footer?: ReactNode;
}

/** Casca comum: safe area, cabeçalho e rolagem consistente em todas as telas. */
export function AppScreen({
  title,
  subtitle,
  children,
  headerRight,
  showBack = false,
  scroll = true,
  footer,
}: AppScreenProps) {
  const navigation = useNavigation();

  const header =
    title || showBack || headerRight ? (
      <View className="mb-5 flex-row items-center gap-3">
        {showBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            onPress={() => {
              hapticTap();
              navigation.goBack();
            }}
            style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}
            className="h-10 w-10 items-center justify-center rounded-full bg-raised"
          >
            <ChevronLeft size={22} color={COLORS.secondary} strokeWidth={2.4} />
          </Pressable>
        ) : null}
        <View className="flex-1">
          {title ? <Text className="text-[22px] font-extrabold text-text">{title}</Text> : null}
          {subtitle ? <Text className="mt-0.5 text-[13px] text-secondary">{subtitle}</Text> : null}
        </View>
        {headerRight}
      </View>
    ) : null;

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top', 'bottom']}>
      {header ? <View className="px-5 pt-2">{header}</View> : null}
      {scroll ? (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View className="flex-1 px-5">{children}</View>
      )}
      {footer ? <View className="border-t border-line bg-background px-5 py-3">{footer}</View> : null}
    </SafeAreaView>
  );
}
