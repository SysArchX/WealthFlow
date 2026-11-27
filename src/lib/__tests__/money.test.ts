import { formatBRL, formatCompactBRL, maskCurrencyInput, parseCurrencyInput } from '../money';

describe('formatação monetária brasileira', () => {
  it('agrupa milhares e separa centavos com vírgula', () => {
    expect(formatBRL(0)).toBe('R$ 0,00');
    expect(formatBRL(1234.5)).toBe('R$ 1.234,50');
    expect(formatBRL(1234567.89)).toBe('R$ 1.234.567,89');
    expect(formatBRL(-42.3)).toBe('-R$ 42,30');
  });

  it('mascara a entrada de dígitos como centavos', () => {
    expect(parseCurrencyInput('R$ 1.234,56')).toBe(1234.56);
    expect(maskCurrencyInput('123456')).toBe('R$ 1.234,56');
    expect(maskCurrencyInput('')).toBe('R$ 0,00');
  });

  it('abrevia valores altos para os eixos do gráfico', () => {
    expect(formatCompactBRL(950)).toBe('R$ 950,00');
    expect(formatCompactBRL(1500)).toBe('R$ 1,5 mil');
    expect(formatCompactBRL(2_400_000)).toBe('R$ 2,4 mi');
  });
});
