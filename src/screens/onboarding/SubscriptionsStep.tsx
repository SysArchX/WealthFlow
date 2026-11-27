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
      <Text className="text-[28px] font-black text-ink">O que você paga todo mês?</Text>
      <Text className="mt-2 text-sm leading-5 text-muted">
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
                active ? 'border-brand bg-brand/10' : 'border-line bg-surface'
              }`}
            >
              <ServiceIcon iconKey={preset.key} color={active ? '#10B981' : '#94A3B8'} />
              <View className="min-w-0 flex-1">
                <Text numberOfLines={1} className="text-[13px] font-bold text-ink">
                  {preset.label}
                </Text>
                <Text className="text-[10px] text-muted">
                  ~ R$ {preset.suggestedAmount.toFixed(2).replace('.', ',')}
                </Text>
              </View>
              {active ? (
                <View className="h-5 w-5 items-center justify-center rounded-full bg-brand">
                  <Check size={13} color="#FFFFFF" strokeWidth={3} />
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      {selectedPresets.length > 0 ? (
        <View className="mt-6">
          <Text className="mb-3 text-sm font-bold text-ink">Ajuste os valores</Text>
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
            <Text className="text-xs text-muted">Total recorrente</Text>
            <Text className="text-base font-extrabold text-danger">
              {`R$ ${total.toFixed(2).replace('.', ',')}`}
            </Text>
          </View>
        </View>
      ) : (
        <Text className="mt-6 text-center text-xs text-muted">
          Sem assinaturas? Tudo bem, você pode adicionar depois.
        </Text>
      )}
    </View>
  );
}
