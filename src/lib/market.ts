/**
 * Consultas de mercado. Nenhum valor é fixo no código: tudo vem das APIs.
 * Fontes: Banco Central do Brasil (SGS), CoinGecko e Yahoo Finance.
 */
export interface MarketQuote {
  id: string;
  label: string;
  display: string;
  detail?: string;
  changePercent?: number;
  source: string;
}

interface RateSeries {
  code: string;
  id: string;
  label: string;
  unit: string;
  digits: number;
}

const RATE_SERIES: RateSeries[] = [
  { code: '432', id: 'selic-meta', label: 'Selic meta', unit: '% ao ano', digits: 2 },
  { code: '12', id: 'cdi', label: 'CDI', unit: '% ao dia', digits: 4 },
  { code: '433', id: 'ipca', label: 'IPCA', unit: '% no mês', digits: 2 },
];

const CRYPTO_IDS = [
  { id: 'bitcoin', label: 'Bitcoin (BTC)' },
  { id: 'ethereum', label: 'Ethereum (ETH)' },
  { id: 'solana', label: 'Solana (SOL)' },
];

const STOCK_SYMBOLS = [
  { symbol: '^BVSP', label: 'Ibovespa', currency: false },
  { symbol: 'PETR4.SA', label: 'Petrobras PN', currency: true },
  { symbol: 'VALE3.SA', label: 'Vale ON', currency: true },
  { symbol: 'ITUB4.SA', label: 'Itaú Unibanco PN', currency: true },
];

export const MARKET_SOURCES = {
  rates: 'Banco Central do Brasil (SGS)',
  crypto: 'CoinGecko',
  stocks: 'Yahoo Finance, cotações com atraso',
};

function formatNumberBR(value: number, digits: number): string {
  const [integer, decimals] = Math.abs(value).toFixed(digits).split('.');
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const signal = value < 0 ? '-' : '';
  return digits > 0 ? `${signal}${grouped},${decimals}` : `${signal}${grouped}`;
}

export function formatSignedPercent(value: number): string {
  const signal = value > 0 ? '+' : '';
  return `${signal}${formatNumberBR(value, 2)}%`;
}

export function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

async function fetchJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal,
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return (await response.json()) as T;
}

function parseNumber(value: unknown): number {
  const parsed = typeof value === 'number' ? value : Number(String(value).replace(',', '.'));
  if (!Number.isFinite(parsed)) throw new Error('Valor numérico inválido');
  return parsed;
}

interface SgsPoint {
  data: string;
  valor: string;
}

export async function fetchRates(signal: AbortSignal): Promise<MarketQuote[]> {
  const results = await Promise.allSettled(
    RATE_SERIES.map(async (series) => {
      const url = `https://api.bcb.gov.br/dados/serie/bcdata.sgs.${series.code}/dados/ultimos/1?formato=json`;
      const points = await fetchJson<SgsPoint[]>(url, signal);
      const point = points[0];
      if (!point) return null;
      const value = parseNumber(point.valor);
      return {
        id: series.id,
        label: series.label,
        display: `${formatNumberBR(value, series.digits)}%`,
        detail: `${series.unit} · ${point.data}`,
        source: MARKET_SOURCES.rates,
      } satisfies MarketQuote;
    }),
  );

  const items: MarketQuote[] = [];
  for (const result of results) {
    if (result.status === 'fulfilled' && result.value) items.push(result.value);
  }

  if (items.length === 0) throw new Error('Nenhum indicador disponível');
  return items;
}

interface CoinGeckoPrice {
  brl: number;
  brl_24h_change?: number;
}

export async function fetchCrypto(signal: AbortSignal): Promise<MarketQuote[]> {
  const ids = CRYPTO_IDS.map((item) => item.id).join(',');
  const url = `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=brl&include_24hr_change=true`;
  const prices = await fetchJson<Record<string, CoinGeckoPrice>>(url, signal);

  const items: MarketQuote[] = [];
  for (const definition of CRYPTO_IDS) {
    const price = prices[definition.id];
    if (!price || !Number.isFinite(price.brl)) continue;
    const change = Number.isFinite(price.brl_24h_change) ? price.brl_24h_change : undefined;
    items.push({
      id: definition.id,
      label: definition.label,
      display: `R$ ${formatNumberBR(price.brl, 2)}`,
      detail: change === undefined ? undefined : `24h ${formatSignedPercent(change)}`,
      changePercent: change,
      source: MARKET_SOURCES.crypto,
    });
  }

  if (items.length === 0) throw new Error('Nenhuma criptomoeda disponível');
  return items;
}

interface YahooChartResponse {
  chart: {
    result?: {
      meta: {
        regularMarketPrice: number;
        regularMarketChangePercent?: number;
      };
    }[];
    error?: unknown;
  };
}

export async function fetchStocks(signal: AbortSignal): Promise<MarketQuote[]> {
  const results = await Promise.allSettled(
    STOCK_SYMBOLS.map(async (definition) => {
      const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(definition.symbol)}?interval=1d&range=1d`;
      const payload = await fetchJson<YahooChartResponse>(url, signal);
      const meta = payload.chart.result?.[0]?.meta;
      if (!meta || !Number.isFinite(meta.regularMarketPrice)) return null;
      const change = Number.isFinite(meta.regularMarketChangePercent)
        ? meta.regularMarketChangePercent
        : undefined;
      const value = meta.regularMarketPrice;
      return {
        id: definition.symbol,
        label: definition.label,
        display: definition.currency ? `R$ ${formatNumberBR(value, 2)}` : formatNumberBR(value, 2),
        detail: change === undefined ? undefined : formatSignedPercent(change),
        changePercent: change,
        source: MARKET_SOURCES.stocks,
      } satisfies MarketQuote;
    }),
  );

  const items: MarketQuote[] = [];
  for (const result of results) {
    if (result.status === 'fulfilled' && result.value) items.push(result.value);
  }

  if (items.length === 0) throw new Error('Nenhuma cotação disponível');
  return items;
}
