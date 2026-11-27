import type { Goal, Profile, RecurringItem } from './finance';

export interface OnboardingResult {
  profile: Pick<
    Profile,
    'name' | 'monthlyIncome' | 'extras' | 'monthlyContribution' | 'savingsCommitmentAccepted'
  >;
  goal: Pick<Goal, 'title' | 'targetAmount' | 'currentAmount' | 'deadlineMonths'>;
  recurring: RecurringItem[];
}
