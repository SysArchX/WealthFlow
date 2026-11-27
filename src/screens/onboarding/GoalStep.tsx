import { Pressable, Text, View } from 'react-native';
import { CurrencyInput } from '../../components/ui/CurrencyInput';
import { TextField } from '../../components/ui/TextField';
import { hapticTap } from '../../lib/haptics';
import type { OnboardingDraft } from './types';

const DEADLINES = [12, 24, 60, 120];

const SUGGESTIONS = ['Primeiro R$ 1 Milhão', 'Independência Financeira', 'Ficar rico', 'Viagem dos sonhos'];

export function GoalStep({
  draft,
  onChange,
}: {
  draft: OnboardingDraft;
  onChange: (patch: Partial<OnboardingDraft>) => void;
}) {
  return (
    <View>
      <Text className="text-[28px] font-black text-text">Qual é o seu sonho?</Text>
      <Text className="mt-2 text-sm leading-5 text-secondary">
        Escreva com as suas palavras. O WealthFlow cuida dos números.
      </Text>

      <View className="mt-7">
        <TextField
          label="Seu objetivo"
          value={draft.dream}
          onChange={(dream) => onChange({ dream })}
          placeholder="Ex: Primeiro R$ 1 Milhão"
          maxLength={60}
        />
        <View className="mb-5 flex-row flex-wrap gap-2">
          {SUGGESTIONS.map((suggestion) => (
            <Pressable
              key={suggestion}
              accessibilityRole="button"
              onPress={() => {
                hapticTap();
                onChange({ dream: suggestion });
              }}
              className={`rounded-full border px-3 py-1.5 ${
                draft.dream === suggestion ? 'border-primary bg-primary/10' : 'border-line bg-raised'
              }`}
            >
              <Text className={`text-[11px] font-semibold ${draft.dream === suggestion ? 'text-primary' : 'text-secondary'}`}>
                {suggestion}
              </Text>
            </Pressable>
          ))}
        </View>

        <CurrencyInput
          label="Valor alvo"
          value={draft.targetAmount}
          onChange={(targetAmount) => onChange({ targetAmount })}
          placeholder="R$ 1.000.000,00"
        />
        <CurrencyInput
          label="Já tenho guardado (opcional)"
          value={draft.currentAmount}
          onChange={(currentAmount) => onChange({ currentAmount })}
          placeholder="R$ 0,00"
        />

        <Text className="mb-2 mt-1 text-[13px] font-semibold text-secondary">Prazo desejado</Text>
        <View className="mb-2 flex-row items-center justify-between rounded-2xl border border-line bg-raised px-4 py-3">
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              hapticTap();
              onChange({ deadlineMonths: Math.max(1, draft.deadlineMonths - 1) });
            }}
            className="h-9 w-9 items-center justify-center rounded-full bg-card"
          >
            <Text className="text-xl font-bold text-text">−</Text>
          </Pressable>
          <Text className="text-[17px] font-extrabold text-text">
            {draft.deadlineMonths} meses
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              hapticTap();
              onChange({ deadlineMonths: Math.min(600, draft.deadlineMonths + 1) });
            }}
            className="h-9 w-9 items-center justify-center rounded-full bg-card"
          >
            <Text className="text-xl font-bold text-text">+</Text>
          </Pressable>
        </View>
        <View className="flex-row flex-wrap gap-2">
          {DEADLINES.map((months) => (
            <Pressable
              key={months}
              accessibilityRole="button"
              onPress={() => {
                hapticTap();
                onChange({ deadlineMonths: months });
              }}
              className={`rounded-full px-3.5 py-2 ${
                draft.deadlineMonths === months ? 'bg-accent' : 'bg-raised'
              }`}
            >
              <Text className={`text-xs font-bold ${draft.deadlineMonths === months ? 'text-on-accent' : 'text-secondary'}`}>
                {months / 12 === 1 ? '1 ano' : `${months / 12} anos`}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}
