import { COLORS } from '../../theme/palette';
import { Text, TextInput, View } from 'react-native';

interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  autoFocus?: boolean;
  maxLength?: number;
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  multiline = false,
  autoFocus = false,
  maxLength,
}: TextFieldProps) {
  return (
    <View className="mb-4">
      <Text className="mb-2 text-[13px] font-semibold text-secondary">{label}</Text>
      <View className="rounded-2xl border border-line bg-raised px-4 py-3">
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={COLORS.secondary}
          autoFocus={autoFocus}
          autoCorrect={false}
          multiline={multiline}
          maxLength={maxLength}
          textAlignVertical={multiline ? 'top' : 'center'}
          className={`min-h-[28px] text-[16px] font-medium text-text ${multiline ? 'h-24' : ''}`}
        />
      </View>
    </View>
  );
}
