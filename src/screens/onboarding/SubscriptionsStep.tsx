import { COLORS } from '../../theme/palette';
import { Pressable, Text, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { CurrencyInput } from '../../components/ui/CurrencyInput';
import { ServiceIcon } from '../../components/ui/ServiceIcon';
import { SUBSCRIPTION_PRESETS } from '../../constants/subscriptions';
import { hapticTap } from '../../lib/haptics';
import type { OnboardingDraft } from './types';

export function SubscriptionsStep({
  draft,
  onChange,
}: {
  draft: OnboardingDraft;
  onChange: (patch: Partial<OnboardingDraft>) => void;
}) {
  const toggle = (key: string, amount: number) => {
    hapticTap();
    const selected = { ...draft.selected };
    if (key in selected) delete selected[key];
    else selected[key] = amount;
    onChange({ selected });
  };

  const total = Object.values(draft.selected).reduce((sum, value) => sum + value, 0);
  const selectedPresets = SUBSCRIPTION_PRESETS.filter((preset) => preset.key in draft.selected);

  return (
    <View>
      <Text className="text-[28px] font-black text-text">O que você paga todo mês?</Text>
      <Text className="mt-2 text-sm leading-5 text-secondary">
        Toque para marcar. Depois ajuste os valores — isso alimenta o simulador de cortes.
      </Text>

      <View className="mt-7 flex-row flex-wrap gap-2.5">
        {SUBSCRIPTION_PRESETS.map((preset) => {
          const active = preset.key in draft.selected;
          return (
            <Pressable
              key={preset.key}
              accessibilityRole="button"
              accessibilityLabel={`Selecionar ${preset.label}`}
              onPress={() => toggle(preset.key, preset.suggestedAmount)}
              style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
              className={`w-[46%] flex-row items-center gap-2.5 rounded-2xl border p-3 ${
                active ? 'border-primary bg-primary/10' : 'border-line bg-card'
              }`}
            >
              <ServiceIcon iconKey={preset.key} color={active ? COLORS.primary : COLORS.secondary} />
              <View className="min-w-0 flex-1">
                <Text numberOfLines={1} className="text-[13px] font-bold text-text">
                  {preset.label}
                </Text>
                <Text className="text-[10px] text-secondary">
                  ~ R$ {preset.suggestedAmount.toFixed(2).replace('.', ',')}
                </Text>
              </View>
              {active ? (
                <View className="h-5 w-5 items-center justify-center rounded-full bg-primary">
                  <Check size={13} color={COLORS.onAccent} strokeWidth={3} />
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      {selectedPresets.length > 0 ? (
        <View className="mt-6">
          <Text className="mb-3 text-sm font-bold text-text">Ajuste os valores</Text>
          {selectedPresets.map((preset) => (
            <CurrencyInput
              key={preset.key}
              label={preset.label}
              value={draft.selected[preset.key]}
              onChange={(value) =>
                onChange({ selected: { ...draft.selected, [preset.key]: value } })
              }
            />
          ))}
          <View className="flex-row items-center justify-between rounded-2xl bg-raised px-4 py-3">
            <Text className="text-xs text-secondary">Total recorrente</Text>
            <Text className="text-base font-extrabold text-destructive">
              {`R$ ${total.toFixed(2).replace('.', ',')}`}
            </Text>
          </View>
        </View>
      ) : (
        <Text className="mt-6 text-center text-xs text-secondary">
          Sem assinaturas? Tudo bem, você pode adicionar depois.
        </Text>
      )}
    </View>
  );
}
