import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { colors } from '../../theme/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../../theme/theme';
import AppInput from '../../components/common/AppInput';
import AppButton from '../../components/common/AppButton';
import { useNavigation } from '@react-navigation/native';
import { api } from '../../api/client';

export default function LoginScreen() {
  const navigation = useNavigation<any>();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSendCode = async () => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !trimmed.includes('@')) {
      setError('Ingresa un correo electrónico válido.');
      return;
    }

    setError(null);
    setLoading(true);
    try {
      await api('/auth/email/send-code', {
        method: 'POST',
        body: { email: trimmed },
      });
      navigation.navigate('VerifyCode', { email: trimmed });
    } catch (err: any) {
      setError(err?.message || 'No se pudo enviar el código.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView edges={['top']} style={theme.screen}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Image
          source={require('../../../assets/icons/loginDesi.png')}
          style={[styles.icon]}
          resizeMode="contain"
        />
        <Text style={[theme.loginTitle, styles.title]}>
          ¡BIENVENIDO A ENTRALA🙌!
        </Text>
        <Text style={[theme.text, styles.subtitle]}>
          Regístrate o inicia sesión para comprar tus entradas ya!
        </Text>
        <View style={[styles.inputContainer]}>
          <AppInput
            placeholder="Correo"
            value={email}
            onChangeText={text => {
              setEmail(text);
              if (error) {
                setError(null);
              }
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="emailAddress"
            returnKeyType="done"
            onSubmitEditing={handleSendCode}
            editable={!loading}
          />
        </View>
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        <View style={[styles.btnContainer]}>
          <AppButton
            label="INGRESAR"
            type="purple"
            onPress={handleSendCode}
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
  },
  icon: {
    width: '75%',
    aspectRatio: 1.35,
  },
  title: {
    color: colors.secondary,
    marginTop: 30,
  },
  subtitle: {
    color: colors.white,
    textAlign: 'center',
    marginBottom: 16,
  },
  inputContainer: {
    width: '80%',
    height: 50,
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 10,
    width: '80%',
  },
  btnContainer: {
    marginTop: 30,
    width: '80%',
    height: 55,
  },
});
