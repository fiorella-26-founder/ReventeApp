import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute } from '@react-navigation/native';
import { theme } from '../../theme/theme';
import { colors } from '../../theme/colors';
import AppInput from '../../components/common/AppInput';
import AppButton from '../../components/common/AppButton';
import BackButton from '../../components/layout/BackButton';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { AuthResponse } from '../../types/api';

export default function TwoFactorScreen() {
  const route = useRoute<any>();
  const challengeId: string = route.params?.challengeId ?? '';

  const { login } = useAuth();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleVerify2FA = async () => {
    const trimmed = code.trim();
    if (!trimmed) {
      setError('Ingresa el código de tu app autenticadora o código de respaldo.');
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const data = await api<AuthResponse>('/auth/2fa/verify', {
        method: 'POST',
        body: { challengeId, code: trimmed },
      });

      if (data?.token && data?.user) {
        await login(data.token, data.user);
        return;
      }

      setError('No se pudo completar la verificación en dos pasos.');
    } catch (err: any) {
      setError(err?.message || 'Código inválido. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView edges={['top']} style={theme.screen}>
      <BackButton />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Text style={[theme.loginTitle, styles.title]}>VERIFICACIÓN 2FA</Text>
        <Text style={[theme.text, styles.subtitle]}>
          Ingresa el código de tu app autenticadora o uno de tus códigos de
          respaldo.
        </Text>

        <View style={styles.inputContainer}>
          <AppInput
            placeholder="Código de tu app autenticadora o código de respaldo"
            value={code}
            onChangeText={text => {
              setCode(text);
              if (error) {
                setError(null);
              }
            }}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={handleVerify2FA}
            editable={!loading}
          />
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <View style={styles.btnContainer}>
          <AppButton
            label="VERIFICAR"
            type="purple"
            onPress={handleVerify2FA}
            loading={loading}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingBottom: 40,
  },
  title: {
    color: colors.secondary,
    textAlign: 'center',
  },
  subtitle: {
    color: colors.white,
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 24,
    paddingHorizontal: 12,
  },
  inputContainer: {
    width: '85%',
    height: 50,
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 12,
    width: '85%',
  },
  btnContainer: {
    marginTop: 28,
    width: '85%',
    height: 55,
  },
});
