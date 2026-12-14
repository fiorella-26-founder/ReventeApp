import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { theme } from '../../theme/theme';
import { colors } from '../../theme/colors';
import AppInput from '../../components/common/AppInput';
import AppButton from '../../components/common/AppButton';
import BackButton from '../../components/layout/BackButton';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { AuthResponse } from '../../types/api';

export default function VerifyCodeScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const email: string = route.params?.email ?? '';

  const { login } = useAuth();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleVerify = async () => {
    const trimmedCode = code.trim();
    if (trimmedCode.length !== 6) {
      setError('Ingresa el código de 6 dígitos.');
      return;
    }

    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      const data = await api<AuthResponse>('/auth/email/login', {
        method: 'POST',
        body: { email, code: trimmedCode },
      });

      if (data?.twoFactorRequired && data?.challengeId) {
        navigation.navigate('TwoFactor', { challengeId: data.challengeId });
        return;
      }

      if (data?.token && data?.user) {
        await login(data.token, data.user);
        return;
      }

      setError('Respuesta inesperada del servidor.');
    } catch (err: any) {
      setError(err?.message || 'No se pudo verificar el código.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email || resending) {
      return;
    }

    setError(null);
    setInfo(null);
    setResending(true);
    try {
      await api('/auth/email/send-code', {
        method: 'POST',
        body: { email },
      });
      setCode('');
      setInfo('Te enviamos un nuevo código a tu correo.');
    } catch (err: any) {
      setError(err?.message || 'No se pudo reenviar el código.');
    } finally {
      setResending(false);
    }
  };

  return (
    <SafeAreaView edges={['top']} style={theme.screen}>
      <BackButton />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Text style={[theme.loginTitle, styles.title]}>VERIFICA TU CORREO</Text>
        <Text style={[theme.text, styles.subtitle]}>
          Ingresa el código de 6 dígitos enviado a{' '}
          <Text style={styles.emailText}>{email}</Text>
        </Text>

        <View style={styles.inputContainer}>
          <AppInput
            placeholder="Código de 6 dígitos"
            value={code}
            onChangeText={text => {
              const digits = text.replace(/[^0-9]/g, '').slice(0, 6);
              setCode(digits);
              if (error) {
                setError(null);
              }
            }}
            keyboardType="number-pad"
            maxLength={6}
            returnKeyType="done"
            onSubmitEditing={handleVerify}
            editable={!loading}
          />
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        {info ? <Text style={styles.infoText}>{info}</Text> : null}

        <View style={styles.btnContainer}>
          <AppButton
            label="VERIFICAR"
            type="purple"
            onPress={handleVerify}
            loading={loading}
          />
        </View>

        <TouchableOpacity
          onPress={handleResend}
          disabled={resending || loading}
          style={styles.resendBtn}
        >
          <Text style={styles.resendText}>
            {resending ? 'Reenviando código...' : 'Reenviar código'}
          </Text>
        </TouchableOpacity>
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
  emailText: {
    color: colors.secondary,
    fontWeight: '600',
  },
  inputContainer: {
    width: '80%',
    height: 50,
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 12,
    width: '80%',
  },
  infoText: {
    color: colors.secondary,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 12,
    width: '80%',
  },
  btnContainer: {
    marginTop: 28,
    width: '80%',
    height: 55,
  },
  resendBtn: {
    marginTop: 20,
    paddingVertical: 8,
  },
  resendText: {
    color: colors.secondary,
    fontSize: 15,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});
