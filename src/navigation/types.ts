import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { TransactionType } from '../types/finance';

export type RootStackParamList = {
  Auth: undefined;
  Onboarding: undefined;
  MainTabs: NavigatorScreenParams<TabsParamList> | undefined;
  TransactionForm: { type?: TransactionType; id?: string } | undefined;
  RecurringForm: { id?: string } | undefined;
  GoalEditor: undefined;
};

export type TabsParamList = {
  Dashboard: undefined;
  Transactions: undefined;
  Market: undefined;
  Recurring: undefined;
  Profile: undefined;
};

export type RootNavigation = NativeStackNavigationProp<RootStackParamList>;
