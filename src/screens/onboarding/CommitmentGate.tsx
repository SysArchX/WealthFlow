import { useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { ArrowRight } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PrimaryButton } from '../../components/ui/PrimaryButton';
import { useFinance } from '../../store/FinanceProvider';
import { CommitmentStep } from './CommitmentStep';

export function CommitmentGate() {
  const { profile, goal, updateProfile } = useFinance();
  const [accepted, setAccepted] = useState(false);
  const [saving, setSaving] = useState(false);

  const confirm = async () => {
    if (!accepted) {
      Alert.alert('Confirmação pendente', 'Marque a opção de leitura para continuar.');
      return;
    }
    setSaving(true);
    try {
      await updateProfile({ savingsCommitmentAccepted: true });
    } catch {
      setSaving(false);
      Alert.alert('Não foi possível salvar', 'Tente novamente em alguns segundos.');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top', 'bottom']}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 26, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <CommitmentStep
          monthlyContribution={profile.monthlyContribution}
          goalTitle={goal?.title ?? ''}
          accepted={accepted}
          onToggle={setAccepted}
        />
        <Text className="mt-6 text-center text-[11px] leading-4 text-secondary">
          Etapa obrigatória para acessar o painel.
        </Text>
      </ScrollView>
      <View className="border-t border-line px-5 py-3">
        <PrimaryButton
          label="Confirmar e continuar"
          icon={ArrowRight}
          onPress={() => void confirm()}
          loading={saving}
        />
      </View>
    </SafeAreaView>
  );
}
