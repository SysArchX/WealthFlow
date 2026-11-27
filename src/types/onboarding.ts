import type { Goal, Profile, RecurringItem } from './finance';

export interface OnboardingResult {
  profile: Pick<Profile, 'name' | 'monthlyIncome' | 'extras' | 'monthlyContribution'>;
  goal: Pick<Goal, 'title' | 'targetAmount' | 'currentAmount' | 'deadlineMonths'>;
  recurring: RecurringItem[];
}
