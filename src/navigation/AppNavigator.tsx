import { useEffect } from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as SplashScreen from 'expo-splash-screen';
import { useFinance } from '../store/FinanceProvider';
import { useAuth } from '../store/AuthProvider';
import { usePalette } from '../theme/usePalette';
import { MainTabs } from './MainTabs';
import { AuthScreen } from '../screens/auth/AuthScreen';
import { OnboardingNavigator } from '../screens/onboarding/OnboardingNavigator';
import { CommitmentGate } from '../screens/onboarding/CommitmentGate';
import { TransactionFormScreen } from '../screens/transactions/TransactionFormScreen';
import { RecurringFormScreen } from '../screens/recurring/RecurringFormScreen';
import { GoalEditorScreen } from '../screens/goals/GoalEditorScreen';
import type { RootStackParamList } from './types';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  const { ready, profile } = useFinance();
  const { ready: authReady, apiConfigured, authenticated } = useAuth();
  const { isDark, colors } = usePalette();

  useEffect(() => {
    if (ready && authReady) SplashScreen.hideAsync().catch(() => undefined);
  }, [ready, authReady]);

  const navigationTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme : DefaultTheme).colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.text,
      border: colors.line,
      notification: colors.destructive,
    },
  };

  if (!ready || !authReady) return null;

  if (apiConfigured && !authenticated) {
    return (
      <NavigationContainer theme={navigationTheme}>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Auth" component={AuthScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    );
  }

  // Usuários já cadastrados também passam pela leitura antes de entrar no painel.
  if (profile.onboarded && !profile.savingsCommitmentAccepted) {
    return <CommitmentGate />;
  }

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
