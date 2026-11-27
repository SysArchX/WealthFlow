export interface OnboardingDraft {
  name: string;
  monthlyIncome: number;
  extras: number;
  monthlyContribution: number;
  dream: string;
  targetAmount: number;
  currentAmount: number;
  deadlineMonths: number;
  /** key do serviço -> valor mensal informado pelo usuário. */
  selected: Record<string, number>;
  savingsCommitmentAccepted: boolean;
}

export const INITIAL_DRAFT: OnboardingDraft = {
  name: '',
  monthlyIncome: 0,
  extras: 0,
  monthlyContribution: 0,
  dream: '',
  targetAmount: 0,
  currentAmount: 0,
  deadlineMonths: 24,
  selected: {},
  savingsCommitmentAccepted: false,
};
