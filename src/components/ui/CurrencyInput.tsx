import { COLORS } from '../../theme/palette';
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { formatBRL, parseCurrencyInput } from '../../lib/money';

interface CurrencyInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  placeholder?: string;
  autoFocus?: boolean;
  helper?: string;
}

/** Campo monetário com máscara brasileira: o usuário digita dígitos e vê R$ 0,00. */
export function CurrencyInput({
  label,
  value,
  onChange,
  placeholder = 'R$ 0,00',
  autoFocus = false,
  helper,
}: CurrencyInputProps) {
  const [text, setText] = useState(() => (value > 0 ? formatBRL(value) : ''));
  // Ajuste derivado durante a renderização (padrão oficial React para
  // "sincronizar" estado com uma prop) evita um efeito com setState cascateado.
  const [syncedValue, setSyncedValue] = useState(value);
  if (syncedValue !== value) {
    setSyncedValue(value);
    setText(value > 0 ? formatBRL(value) : '');
  }

  return (
    <View className="mb-4">
      <Text className="mb-2 text-[13px] font-semibold text-secondary">{label}</Text>
      <View className="rounded-2xl border border-line bg-raised px-4 py-3">
        <TextInput
          value={text}
          placeholder={placeholder}
          placeholderTextColor={COLORS.secondary}
          keyboardType="numeric"
          autoFocus={autoFocus}
          autoCorrect={false}
          selectTextOnFocus
          onChangeText={(raw) => {
            setText(raw.length === 0 ? '' : formatBRL(parseCurrencyInput(raw)));
            onChange(parseCurrencyInput(raw));
          }}
          className="min-h-[28px] text-[19px] font-bold text-text"
        />
      </View>
      {helper ? <Text className="mt-2 text-xs text-secondary">{helper}</Text> : null}
    </View>
  );
}
