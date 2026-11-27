import { useState } from 'react';
import { Text, View } from 'react-native';
import { Cloud, LockKeyhole, Mail } from 'lucide-react-native';
import { COLORS } from '../../theme/palette';
import { AppScreen } from '../../components/ui/AppScreen';
import { Card } from '../../components/ui/Card';
import { PrimaryButton } from '../../components/ui/PrimaryButton';
import { Segmented } from '../../components/ui/Segmented';
import { TextField } from '../../components/ui/TextField';
import { hapticSuccess } from '../../lib/haptics';
import { useAuth } from '../../store/AuthProvider';

type Mode = 'login' | 'register';

export function AuthScreen() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Informe um e-mail válido.');
      return;
    }
    if (password.length < 6) {
      setError('A senha precisa ter pelo menos 6 caracteres.');
      return;
    }

    setBusy(true);
    setError('');
    try {
      if (mode === 'register') await signUp(cleanEmail, password);
      else await signIn(cleanEmail, password);
      hapticSuccess();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Não foi possível entrar. Tente novamente.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppScreen
      title="Sua conta"
      subtitle="Entre para manter seus dados após reinstalar o app"
      scroll
      footer={
        <PrimaryButton
          label={mode === 'register' ? 'Criar conta' : 'Entrar'}
          onPress={() => void submit()}
          loading={busy}
          disabled={!email.trim() || password.length === 0}
        />
      }
    >
      <Card className="mb-5 p-5">
        <View className="mb-4 flex-row items-center gap-3">
          <View className="h-11 w-11 items-center justify-center rounded-2xl bg-primary/15">
            <Cloud size={20} color={COLORS.primary} />
          </View>
          <View className="flex-1">
            <Text className="text-[15px] font-extrabold text-text">WealthFlow</Text>
            <Text className="text-xs text-secondary">Seu plano sempre disponível</Text>
          </View>
        </View>

        <Segmented
          options={[
            { value: 'login', label: 'Entrar' },
            { value: 'register', label: 'Criar conta' },
          ]}
          value={mode}
          onChange={(next) => {
            setMode(next);
            setError('');
          }}
        />

        <TextField
          label="E-mail"
          value={email}
          onChange={(value) => {
            setEmail(value);
            setError('');
          }}
          placeholder="voce@email.com"
          keyboardType="email-address"
          autoCapitalize="none"
          textContentType="emailAddress"
          maxLength={120}
        />
        <TextField
          label="Senha"
          value={password}
          onChange={(value) => {
            setPassword(value);
            setError('');
          }}
          placeholder="Pelo menos 6 caracteres"
          secureTextEntry
          textContentType="password"
          maxLength={128}
        />

        {error ? (
          <View className="mb-3 flex-row items-center gap-2 rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3">
            <LockKeyhole size={16} color={COLORS.destructive} />
            <Text className="flex-1 text-xs font-semibold text-destructive">{error}</Text>
          </View>
        ) : null}

        <View className="mt-1 flex-row items-center gap-2">
          <Mail size={14} color={COLORS.secondary} />
          <Text className="flex-1 text-[11px] leading-4 text-secondary">
            Use o mesmo e-mail e senha em qualquer dispositivo para recuperar seu planejamento.
          </Text>
        </View>
      </Card>
    </AppScreen>
  );
}
