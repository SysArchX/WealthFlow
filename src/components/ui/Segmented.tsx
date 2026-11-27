import { Pressable, Text, View } from 'react-native';
import { hapticTap } from '../../lib/haptics';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <View className="mb-5 flex-row rounded-2xl bg-raised p-1">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            onPress={() => {
              hapticTap();
              onChange(option.value);
            }}
            className={`flex-1 rounded-xl py-3 ${active ? 'bg-primary' : ''}`}
          >
            <Text
              className={`text-center text-sm font-bold ${active ? 'text-on-accent' : 'text-secondary'}`}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
