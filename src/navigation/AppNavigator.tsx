import { useEffect } from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as SplashScreen from 'expo-splash-screen';
import { useFinance } from '../store/FinanceProvider';
import { usePalette } from '../theme/usePalette';
import { MainTabs } from './MainTabs';
import { OnboardingNavigator } from '../screens/onboarding/OnboardingNavigator';
import { TransactionFormScreen } from '../screens/transactions/TransactionFormScreen';
import { RecurringFormScreen } from '../screens/recurring/RecurringFormScreen';
import { GoalEditorScreen } from '../screens/goals/GoalEditorScreen';
import type { RootStackParamList } from './types';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  const { ready, profile } = useFinance();
  const { isDark, colors } = usePalette();

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => undefined);
  }, [ready]);

  const navigationTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme : DefaultTheme).colors,
      primary: colors.brand,
      background: colors.canvas,
      card: colors.surface,
      text: colors.ink,
      border: colors.line,
      notification: colors.danger,
    },
  };

  if (!ready) return null;

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        {profile.onboarded ? (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen
              name="TransactionForm"
              component={TransactionFormScreen}
              options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
            />
            <Stack.Screen
              name="RecurringForm"
              component={RecurringFormScreen}
              options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
            />
            <Stack.Screen
              name="GoalEditor"
              component={GoalEditorScreen}
              options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
            />
          </>
        ) : (
          <Stack.Screen name="Onboarding" component={OnboardingNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
