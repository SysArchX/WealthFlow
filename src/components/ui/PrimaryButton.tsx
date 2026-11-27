import { COLORS } from '../../theme/palette';
import { ActivityIndicator, Pressable, Text } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { hapticTap } from '../../lib/haptics';

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  icon?: LucideIcon;
  className?: string;
}

const VARIANTS = {
  primary: 'bg-primary',
  secondary: 'bg-accent',
  ghost: 'border border-line bg-raised',
  danger: 'bg-destructive',
};

export function PrimaryButton({
  label,
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary',
  icon: Icon,
  className = '',
}: PrimaryButtonProps) {
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={inactive}
      onPress={() => {
        hapticTap();
        onPress();
      }}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : inactive ? 0.5 : 1 })}
      className={`min-h-[52px] flex-row items-center justify-center gap-2 rounded-2xl px-5 py-3 ${VARIANTS[variant]} ${className}`}
    >
      {loading ? (
        <ActivityIndicator color={COLORS.onAccent} />
      ) : (
        <>
          {Icon ? <Icon size={19} color={COLORS.onAccent} strokeWidth={2.4} /> : null}
          <Text className="text-[15px] font-bold text-on-accent">{label}</Text>
        </>
      )}
    </Pressable>
  );
}

export function IconButton({
  icon: Icon,
  onPress,
  label,
  tone = 'neutral',
}: {
  icon: LucideIcon;
  onPress: () => void;
  label: string;
  tone?: 'neutral' | 'danger';
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        hapticTap();
        onPress();
      }}
      style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}
      className={`h-10 w-10 items-center justify-center rounded-full ${
        tone === 'danger' ? 'bg-destructive/15' : 'bg-raised'
      }`}
    >
      <Icon
        size={18}
        color={tone === 'danger' ? COLORS.destructive : undefined}
        strokeWidth={2.2}
      />
    </Pressable>
  );
}
