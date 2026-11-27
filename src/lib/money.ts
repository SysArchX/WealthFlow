/** Formatação monetária brasileira determinística (não depende de Intl no Hermes). */
export function formatBRL(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  const signal = safe < 0 ? '-' : '';
  const [integer, cents] = Math.abs(safe).toFixed(2).split('.');
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${signal}R$ ${grouped},${cents}`;
}

/** Versão curta para eixos de gráficos: R$ 1,2 mil / R$ 3,4 mi. */
export function formatCompactBRL(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  const abs = Math.abs(safe);
  const signal = safe < 0 ? '-' : '';
  if (abs >= 1_000_000) return `${signal}R$ ${(abs / 1_000_000).toFixed(1).replace('.', ',')} mi`;
  if (abs >= 10_000) return `${signal}R$ ${(abs / 1000).toFixed(0)} mil`;
  if (abs >= 1000) return `${signal}R$ ${(abs / 1000).toFixed(1).replace('.', ',')} mil`;
  return formatBRL(safe);
}

/** Converte a texto digitado em centavos para o número correspondente. */
export function parseCurrencyInput(text: string): number {
  const digits = text.replace(/\D/g, '');
  return digits ? Number(digits) / 100 : 0;
}

/** Aplica máscara R$ 0.000,00 enquanto o usuário digita apenas dígitos. */
export function maskCurrencyInput(text: string): string {
  return formatBRL(parseCurrencyInput(text));
}

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatPercent(value: number, digits = 0): string {
  return `${(value * 100).toFixed(digits).replace('.', ',')}%`;
}
