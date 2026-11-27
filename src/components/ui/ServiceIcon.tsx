import { COLORS } from '../../theme/palette';
import {
  Clapperboard,
  Cloud,
  Dumbbell,
  Droplets,
  Home,
  Music2,
  ReceiptText,
  ShoppingBag,
  Wifi,
  Zap,
  type LucideIcon,
} from 'lucide-react-native';

const ICONS: Record<string, LucideIcon> = {
  netflix: Clapperboard,
  spotify: Music2,
  amazon: ShoppingBag,
  icloud: Cloud,
  academia: Dumbbell,
  internet: Wifi,
  luz: Zap,
  aluguel: Home,
  agua: Droplets,
  outro: ReceiptText,
};

export function ServiceIcon({
  iconKey,
  size = 22,
  color = COLORS.primary,
}: {
  iconKey: string;
  size?: number;
  color?: string;
}) {
  const Icon = ICONS[iconKey] ?? ReceiptText;
  return <Icon size={size} color={color} strokeWidth={2} />;
}
