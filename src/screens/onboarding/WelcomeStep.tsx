import { COLORS } from '../../theme/palette';
import { LinearGradient } from 'expo-linear-gradient';
import { Text, View } from 'react-native';
import { ArrowRight, ChartNoAxesCombined, PiggyBank, Sparkles } from 'lucide-react-native';
import { PrimaryButton } from '../../components/ui/PrimaryButton';

export function WelcomeStep({ onNext }: { onNext: () => void }) {
  return (
    <LinearGradient
      colors={[COLORS.background, COLORS.raised, COLORS.background]}
      className="flex-1"
    >
      <View className="flex-1 px-6 pb-8 pt-10">
        <View className="mb-10 h-16 w-16 items-center justify-center rounded-3xl bg-primary">
          <Sparkles size={32} color={COLORS.onAccent} strokeWidth={2.2} />
        </View>

        <Text className="text-[42px] font-black leading-[46px] text-text">WealthFlow</Text>
        <Text className="mt-3 max-w-[320px] text-[17px] leading-6 text-text">
          Seu dinheiro com direção.Transforme vontade em plano e plano em patrimônio.
        </Text>

        <View className="mt-10 gap-3">
          <Feature
            icon={PiggyBank}
            title="Entenda para onde vai"
            text="Renda, gastos e assinaturas em um só lugar."
          />
          <Feature
            icon={ChartNoAxesCombined}
            title="Veja o futuro antes dele acontecer"
            text="Projeções com juros compostos a 100% do CDI."
          />
          <Feature
            icon={Sparkles}
            title="Um plano feito para o seu sonho"
            text="Descubra quanto poupar e quanto tempo falta."
          />
        </View>

        <View className="flex-1" />
        <PrimaryButton label="Começar agora" icon={ArrowRight} onPress={onNext} />
        <Text className="mt-4 text-center text-xs text-secondary">
          Seus dados ficam apenas neste dispositivo.
        </Text>
      </View>
    </LinearGradient>
  );
}

function Feature({
  icon: Icon,
  title,
  text,
}: {
  icon: typeof PiggyBank;
  title: string;
  text: string;
}) {
  return (
    <View className="flex-row items-center gap-3 rounded-2xl border border-line bg-card p-3.5">
      <View className="h-10 w-10 items-center justify-center rounded-xl bg-primary/20">
        <Icon size={19} color={COLORS.primary} strokeWidth={2.2} />
      </View>
      <View className="flex-1">
        <Text className="text-sm font-bold text-text">{title}</Text>
        <Text className="mt-0.5 text-xs text-secondary">{text}</Text>
      </View>
    </View>
  );
}
