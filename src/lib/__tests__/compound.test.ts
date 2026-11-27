import {
  buildWealthSeries,
  futureValue,
  monthlyRate,
  monthsToGoal,
  requiredMonthlyContribution,
  simulateSubscriptionCut,
} from '../compound';

const RATE = 0.1;

describe('motor de juros compostos', () => {
  it('converte 10% a.a. em taxa mensal equivalente', () => {
    expect(monthlyRate(RATE)).toBeCloseTo(Math.pow(1.1, 1 / 12) - 1, 10);
  });

  it('não aplica juros quando a taxa é zero', () => {
    expect(futureValue(0, 100, 12, 0)).toBe(1200);
    expect(monthsToGoal(1200, 0, 100, 0)).toBe(12);
  });

  it('projeta aportes com capitalização mensal', () => {
    const expected = 1000 * Math.pow(1 + monthlyRate(RATE), 12);
    expect(futureValue(1000, 0, 12, RATE)).toBeCloseTo(expected, 6);
  });

  it('retorna zero meses quando a meta já foi atingida', () => {
    expect(monthsToGoal(1000, 1200, 100, RATE)).toBe(0);
  });

  it('retorna infinito quando o aporte não cobre o caminho até a meta', () => {
    expect(monthsToGoal(1000, 0, 0, RATE)).toBe(Infinity);
  });

  it('o aporte necessário zerar o prazo leva exatamente à meta', () => {
    const months = 24;
    const target = 50_000;
    const pmt = requiredMonthlyContribution(target, 0, months, RATE);
    expect(futureValue(0, pmt, months, RATE)).toBeGreaterThanOrEqual(target);
    expect(futureValue(0, pmt - 0.01, months, RATE)).toBeLessThan(target);
  });

  it('cortar assinaturas antecipa a meta e nunca a atrasa', () => {
    const simulation = simulateSubscriptionCut(100_000, 10_000, 800, RATE, 200);
    expect(simulation.newContribution).toBe(1000);
    expect(simulation.monthsGained).toBeGreaterThan(0);
    expect(simulation.newMonths).toBeLessThan(
      monthsToGoal(100_000, 10_000, 800, RATE),
    );
  });

  it('gera uma série ordenada terminando no prazo da meta', () => {
    const series = buildWealthSeries(1000, 500, 60, RATE, 6);
    expect(series[0]).toEqual({ label: 'Hoje', value: 1000 });
    expect(series[series.length - 1].label).toBe('M60');
    for (let i = 1; i < series.length; i += 1) {
      expect(series[i].value).toBeGreaterThan(series[i - 1].value);
    }
  });
});
