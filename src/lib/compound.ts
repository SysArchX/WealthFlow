import { roundMoney } from './money';

const MONTHS_PER_YEAR = 12;

/** Converte uma taxa anual efetiva na taxa mensal equivalente (juros compostos). */
export function monthlyRate(annualRate: number): number {
  return Math.pow(1 + annualRate, 1 / MONTHS_PER_YEAR) - 1;
}

/** Valor futuro de um aporte inicial mais aportes mensais constantes (anuidade). */
export function futureValue(
  initial: number,
  monthlyContribution: number,
  months: number,
  annualRate: number,
): number {
  if (months <= 0) return initial;
  const rate = monthlyRate(annualRate);
  if (rate === 0) return initial + monthlyContribution * months;
  const growth = Math.pow(1 + rate, months);
  return initial * growth + monthlyContribution * ((growth - 1) / rate);
}

/**
 * Tempo necessário para atingir a meta com aporte mensal fixo.
 * Fórmula invertida da anuidade: n = ln((VF·i + PMT) / (VP·i + PMT)) / ln(1+i).
 * Retorna Infinity quando o aporte não é suficiente nem para cobrir os juros.
 */
export function monthsToGoal(
  target: number,
  current: number,
  monthlyContribution: number,
  annualRate: number,
): number {
  if (current >= target) return 0;
  if (monthlyContribution <= 0) return Infinity;

  const rate = monthlyRate(annualRate);
  const months =
    rate === 0
      ? (target - current) / monthlyContribution
      : Math.log(
          (target * rate + monthlyContribution) /
            (current * rate + monthlyContribution),
        ) / Math.log(1 + rate);

  return Number.isFinite(months) ? Math.ceil(Math.max(0, months)) : Infinity;
}

/** Aporte mensal necessário para atingir o valor alvo no prazo informado (PMT). */
export function requiredMonthlyContribution(
  target: number,
  current: number,
  months: number,
  annualRate: number,
): number {
  if (target <= current || months <= 0) return 0;
  const rate = monthlyRate(annualRate);
  // Arredondar para CIMA na casa dos centavos: arredondar para baixo faria o
  // valor futuro ficar alguns centavos abaixo da meta no último mês.
  if (rate === 0) return Math.ceil(((target - current) / months) * 100) / 100;
  const growth = Math.pow(1 + rate, months);
  const pmt = ((target - current * growth) * rate) / (growth - 1);
  return Math.ceil(Math.max(0, pmt) * 100) / 100;
}

export interface CutSimulation {
  cutAmount: number;
  newContribution: number;
  newMonths: number;
  monthsGained: number;
}

/** "E se eu cortar R$ X em assinaturas?" — quanto tempo e juros isso economiza. */
export function simulateSubscriptionCut(
  target: number,
  current: number,
  contribution: number,
  annualRate: number,
  cutAmount: number,
): CutSimulation {
  const baselineMonths = monthsToGoal(target, current, contribution, annualRate);
  const newContribution = Math.max(0, contribution + Math.max(0, cutAmount));
  const newMonths = monthsToGoal(target, current, newContribution, annualRate);
  const safeBaseline = Number.isFinite(baselineMonths) ? baselineMonths : 0;
  const safeNew = Number.isFinite(newMonths) ? newMonths : 0;
  const monthsGained = Number.isFinite(baselineMonths) && Number.isFinite(newMonths)
    ? Math.max(0, safeBaseline - safeNew)
    : 0;
  return { cutAmount, newContribution, newMonths, monthsGained };
}

export interface WealthPoint {
  label: string;
  value: number;
}

/** Série de patrimônio para o gráfico de linha, amostrada em até `maxPoints`. */
export function buildWealthSeries(
  current: number,
  contribution: number,
  months: number,
  annualRate: number,
  maxPoints = 12,
): WealthPoint[] {
  if (months <= 0) return [{ label: 'Hoje', value: roundMoney(current) }];
  const step = Math.max(1, Math.ceil(months / maxPoints));
  const points: WealthPoint[] = [{ label: 'Hoje', value: roundMoney(current) }];
  for (let month = step; month < months; month += step) {
    points.push({
      label: `M${month}`,
      value: roundMoney(futureValue(current, contribution, month, annualRate)),
    });
  }
  points.push({
    label: `M${months}`,
    value: roundMoney(futureValue(current, contribution, months, annualRate)),
  });
  return points;
}
