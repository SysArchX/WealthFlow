import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Coins, Landmark, RefreshCw, TrendingUp, type LucideIcon } from 'lucide-react-native';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { COLORS } from '../../theme/palette';
import { formatSignedPercent, formatTimestamp, type MarketQuote } from '../../lib/market';
import { useMarketData, type MarketSectionState } from '../../hooks/useMarketData';
import { hapticTap } from '../../lib/haptics';

export function MarketScreen() {
  const { rates, crypto, stocks, refreshing, refresh } = useMarketData();
  const updatedAt = [rates.updatedAt, crypto.updatedAt, stocks.updatedAt]
    .filter((value): value is string => Boolean(value))
    .sort()
    .pop();

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top', 'bottom']}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-5 pt-3">
          <View className="flex-row items-start justify-between">
            <View>
              <Text className="text-[13px] text-secondary">Consultas online</Text>
              <Text className="text-[23px] font-black text-text">Mercado</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Atualizar cotações"
              disabled={refreshing}
              onPress={() => {
                hapticTap();
                void refresh();
              }}
              className="h-10 w-10 items-center justify-center rounded-full bg-raised"
            >
              <RefreshCw size={19} color={COLORS.accent} />
            </Pressable>
          </View>

          <Text className="mt-2 text-[12px] text-secondary">
            {refreshing
              ? 'Atualizando cotações...'
              : updatedAt
                ? `Atualizado em ${formatTimestamp(updatedAt)}`
                : 'Aguardando primeira consulta.'}
          </Text>

          <MarketSection
            title="Juros e índices"
            icon={Landmark}
            state={rates}
            onRetry={() => void refresh()}
          />
          <MarketSection
            title="Criptomoedas"
            icon={Coins}
            state={crypto}
            onRetry={() => void refresh()}
          />
          <MarketSection
            title="Bolsa e ações"
            icon={TrendingUp}
            state={stocks}
            onRetry={() => void refresh()}
          />

          <Text className="mt-6 text-center text-[11px] leading-4 text-secondary">
            Os valores são consultados em fontes públicas e podem sofrer atraso. Esta tela não registra ordens nem investimentos.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function MarketSection({
  title,
  icon: Icon,
  state,
  onRetry,
}: {
  title: string;
  icon: LucideIcon;
  state: MarketSectionState;
  onRetry: () => void;
}) {
  return (
    <View className="mt-6">
      <View className="mb-3 flex-row items-center gap-2">
        <Icon size={18} color={COLORS.accent} strokeWidth={2.2} />
        <Text className="text-lg font-extrabold text-text">{title}</Text>
      </View>

      <Card>
        {state.status === 'loading' ? (
          <View className="items-center py-10">
            <ActivityIndicator color={COLORS.primary} />
            <Text className="mt-3 text-[12px] text-secondary">Consultando dados...</Text>
          </View>
        ) : null}

        {state.status === 'error' ? (
          <View>
            <EmptyState
              icon={Icon}
              title="Consulta indisponível"
              message={state.message ?? 'Não foi possível carregar os dados.'}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Tentar carregar ${title} novamente`}
              onPress={() => {
                hapticTap();
                onRetry();
              }}
              className="mx-5 mb-5 items-center justify-center rounded-2xl border border-line py-3"
            >
              <Text className="text-[13px] font-bold text-primary">Tentar novamente</Text>
            </Pressable>
          </View>
        ) : null}

        {state.status === 'empty' ? (
          <EmptyState
            icon={Icon}
            title="Sem dados disponíveis"
            message={state.message ?? 'Nenhum valor foi retornado nesta consulta.'}
          />
        ) : null}

        {state.status === 'ready'
          ? state.items.map((quote, index) => (
              <QuoteRow key={quote.id} quote={quote} separated={index > 0} />
            ))
          : null}
      </Card>

      {state.status === 'ready' && state.items[0] ? (
        <Text className="mt-2 text-[11px] text-secondary">Fonte: {state.items[0].source}</Text>
      ) : null}
    </View>
  );
}

function QuoteRow({ quote, separated }: { quote: MarketQuote; separated: boolean }) {
  const positive = (quote.changePercent ?? 0) >= 0;
  return (
    <View className={`flex-row items-center justify-between px-4 py-3.5 ${separated ? 'border-t border-line' : ''}`}>
      <View className="mr-3 flex-1">
        <Text className="text-[13px] font-bold text-text">{quote.label}</Text>
        {quote.detail && quote.changePercent === undefined ? (
          <Text className="mt-0.5 text-[11px] text-secondary">{quote.detail}</Text>
        ) : null}
      </View>
      <View className="items-end">
        <Text className="text-[15px] font-extrabold text-text">{quote.display}</Text>
        {quote.changePercent !== undefined ? (
          <Text className={`mt-0.5 text-[11px] font-bold ${positive ? 'text-primary' : 'text-destructive'}`}>
            {formatSignedPercent(quote.changePercent)}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
