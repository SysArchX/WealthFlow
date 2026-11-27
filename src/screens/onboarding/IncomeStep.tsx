import { Text, View } from 'react-native';
import { CurrencyInput } from '../../components/ui/CurrencyInput';
import { TextField } from '../../components/ui/TextField';
import { formatBRL } from '../../lib/money';
import type { OnboardingDraft } from './types';

export function IncomeStep({
  draft,
  onChange,
}: {
  draft: OnboardingDraft;
  onChange: (patch: Partial<OnboardingDraft>) => void;
}) {
  const total = draft.monthlyIncome + draft.extras;
  return (
    <View>
      <Text className="text-[28px] font-black text-text">Quanto entra por mês?</Text>
      <Text className="mt-2 text-sm leading-5 text-secondary">
        A gente usa esse número para calcular seu saldo livre e seus planos.
      </Text>

      <View className="mt-7">
        <TextField
          label="Como podemos te chamar? (opcional)"
          value={draft.name}
          onChange={(name) => onChange({ name })}
          placeholder="Seu primeiro nome"
          maxLength={30}
        />
        <CurrencyInput
          label="Salário líquido"
          value={draft.monthlyIncome}
          onChange={(monthlyIncome) => onChange({ monthlyIncome })}
          placeholder="R$ 5.000,00"
        />
        <CurrencyInput
          label="Extras (freelas, rendas, etc.)"
          value={draft.extras}
          onChange={(extras) => onChange({ extras })}
          placeholder="R$ 0,00"
        />
      </View>

      <View className="mt-2 flex-row items-center justify-between rounded-2xl bg-primary/10 px-4 py-4">
        <View>
          <Text className="text-xs font-semibold text-secondary">Renda mensal total</Text>
          <Text className="mt-1 text-[22px] font-extrabold text-primary">{formatBRL(total)}</Text>
        </View>
        <Text className="text-[11px] text-secondary">líquida + extras</Text>
      </View>
    </View>
  );
}
