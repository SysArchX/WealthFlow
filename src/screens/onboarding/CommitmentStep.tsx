import { Pressable, Text, View } from 'react-native';
import { Check, ShieldCheck } from 'lucide-react-native';
import { COLORS } from '../../theme/palette';
import { formatBRL } from '../../lib/money';

interface CommitmentStepProps {
  monthlyContribution: number;
  goalTitle: string;
  accepted: boolean;
  onToggle: (accepted: boolean) => void;
}

export function CommitmentStep({
  monthlyContribution,
  goalTitle,
  accepted,
  onToggle,
}: CommitmentStepProps) {
  const goal = goalTitle.trim() || 'sua meta';

  return (
    <View>
      <View className="mb-6 h-16 w-16 items-center justify-center rounded-3xl bg-primary/15">
        <ShieldCheck size={30} color={COLORS.primary} strokeWidth={2} />
      </View>

      <Text className="text-[28px] font-black text-text">Compromisso de poupança</Text>
      <Text className="mt-2 text-sm leading-5 text-secondary">
        Leia as diretrizes abaixo antes de acessar o painel financeiro.
      </Text>

      <View className="mt-7 rounded-card border border-line bg-card p-5">
        <Text className="text-[13px] font-bold text-text">
          Reserva mensal planejada: {formatBRL(monthlyContribution)}
        </Text>
        <Text className="mt-1 text-[13px] text-secondary">Meta: {goal}</Text>

        <View className="mt-5 gap-4">
          <Guideline number="01">
            Reservar o valor informado todos os meses enquanto este plano estiver ativo.
          </Guideline>
          <Guideline number="02">
            Revisar a reserva quando a renda ou as despesas mudarem.
          </Guideline>
          <Guideline number="03">
            Manter as informações financeiras neste dispositivo. O aplicativo não envia dados para servidores.
          </Guideline>
          <Guideline number="04">
            Considerar as projeções como estimativas baseadas em juros compostos, não como garantia de resultado.
          </Guideline>
        </View>
      </View>

      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: accepted }}
        accessibilityLabel="Li e confirmo o compromisso de poupança"
        onPress={() => {
          onToggle(!accepted);
        }}
        className="mt-6 flex-row items-center gap-3 rounded-2xl border border-line bg-raised p-4"
      >
        <View
          className={`h-6 w-6 items-center justify-center rounded-md border ${
            accepted ? 'border-primary bg-primary' : 'border-secondary'
          }`}
        >
          {accepted ? <Check size={16} color={COLORS.onAccent} strokeWidth={3} /> : null}
        </View>
        <Text className="flex-1 text-[13px] font-semibold leading-5 text-text">
          Li e confirmo o compromisso de poupança.
        </Text>
      </Pressable>
    </View>
  );
}

function Guideline({ number, children }: { number: string; children: React.ReactNode }) {
  return (
    <View className="flex-row gap-3">
      <Text className="w-7 text-[12px] font-extrabold text-primary">{number}</Text>
      <Text className="flex-1 text-[13px] leading-5 text-secondary">{children}</Text>
    </View>
  );
}
