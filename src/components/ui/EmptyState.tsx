import { COLORS } from '../../theme/palette';
import { Text, View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';

export function EmptyState({
  icon: Icon,
  title,
  message,
}: {
  icon: LucideIcon;
  title: string;
  message: string;
}) {
  return (
    <View className="items-center px-8 py-12">
      <View className="mb-4 h-14 w-14 items-center justify-center rounded-full bg-raised">
        <Icon size={24} color={COLORS.secondary} strokeWidth={1.8} />
      </View>
      <Text className="text-center text-base font-bold text-text">{title}</Text>
      <Text className="mt-2 text-center text-sm leading-5 text-secondary">{message}</Text>
    </View>
  );
}
