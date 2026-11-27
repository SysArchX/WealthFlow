import { COLORS } from '../../theme/palette';
import { useEffect, useMemo } from 'react';
import { Animated, View } from 'react-native';

/** Barra de progresso com animação nativa e valor limitado a 0..1. */
export function Progress({
  value,
  color = COLORS.primary,
  className = '',
}: {
  value: number;
  color?: string;
  className?: string;
}) {
  const width = useMemo(() => new Animated.Value(0), []);
  const clamped = Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));

  useEffect(() => {
    Animated.timing(width, {
      toValue: clamped,
      duration: 420,
      useNativeDriver: false,
    }).start();
  }, [clamped, width]);

  return (
    <View className={`h-2.5 overflow-hidden rounded-full bg-raised ${className}`}>
      <Animated.View
        style={{
          width: width.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
          backgroundColor: color,
        }}
        className="h-full rounded-full"
      />
    </View>
  );
}
