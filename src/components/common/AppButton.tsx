import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  ActivityIndicator,
} from 'react-native';
import { colors } from '../../theme/colors';

type ButtonType = 'green' | 'purple';

interface AppButtonProps {
  label: string;
  type: ButtonType;
  onPress: () => void;
  style?: ViewStyle;
  disabled?: boolean;
  loading?: boolean;
}

export default function AppButton({
  label,
  type,
  onPress,
  style,
  disabled = false,
  loading = false,
}: AppButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      disabled={isDisabled}
      style={[
        styles.base,
        styles[type],
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color="#FFFFFF" />
      ) : (
        <Text style={styles.label}>{label}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 50,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
  },

  green: {
    backgroundColor: colors.secondary,
  },

  purple: {
    backgroundColor: colors.primary,
  },

  disabled: {
    opacity: 0.6,
  },

  label: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
