import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchCrypto, fetchRates, fetchStocks, type MarketQuote } from '../lib/market';

export type MarketStatus = 'loading' | 'ready' | 'error' | 'empty';

export interface MarketSectionState {
  status: MarketStatus;
  items: MarketQuote[];
  message: string | null;
  updatedAt: string | null;
}

const EMPTY_SECTION: MarketSectionState = {
  status: 'loading',
  items: [],
  message: null,
  updatedAt: null,
};

function fromResult(
  result: PromiseSettledResult<MarketQuote[]>,
  sectionLabel: string,
): MarketSectionState {
  if (result.status === 'rejected') {
    return {
      status: 'error',
      items: [],
      message: `Não foi possível consultar ${sectionLabel}. Verifique a conexão e tente novamente.`,
      updatedAt: null,
    };
  }
  if (result.value.length === 0) {
    return {
      status: 'empty',
      items: [],
      message: `Nenhum dado disponível para ${sectionLabel}.`,
      updatedAt: new Date().toISOString(),
    };
  }
  return {
    status: 'ready',
    items: result.value,
    message: null,
    updatedAt: new Date().toISOString(),
  };
}

export function useMarketData() {
  const [rates, setRates] = useState<MarketSectionState>(EMPTY_SECTION);
  const [crypto, setCrypto] = useState<MarketSectionState>(EMPTY_SECTION);
  const [stocks, setStocks] = useState<MarketSectionState>(EMPTY_SECTION);
  const [refreshing, setRefreshing] = useState(false);
  const controllerRef = useRef<AbortController | null>(null);

  const load = useCallback(async () => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    const timer = setTimeout(() => controller.abort(), 15000);
    const loading: MarketSectionState = { ...EMPTY_SECTION };
    setRates(loading);
    setCrypto(loading);
    setStocks(loading);
    setRefreshing(true);

    const [ratesResult, cryptoResult, stocksResult] = await Promise.allSettled([
      fetchRates(controller.signal),
      fetchCrypto(controller.signal),
      fetchStocks(controller.signal),
    ]);

    clearTimeout(timer);
    if (controller.signal.aborted) return;

    setRates(fromResult(ratesResult, 'os indicadores do Banco Central'));
    setCrypto(fromResult(cryptoResult, 'as criptomoedas'));
    setStocks(fromResult(stocksResult, 'as cotações de bolsa'));
    setRefreshing(false);
  }, []);

  useEffect(() => {
    const initialLoad = setTimeout(() => void load(), 0);
    return () => {
      clearTimeout(initialLoad);
      controllerRef.current?.abort();
    };
  }, [load]);

  return { rates, crypto, stocks, refreshing, refresh: load };
}
