import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../../theme/theme';
import { colors } from '../../theme/colors';
import TopBar from '../../components/layout/TopBar';
import AppInput from '../../components/common/AppInput';
import AppButton from '../../components/common/AppButton';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/client';
import { User } from '../../types/api';

export default function ProfileScreen() {
  const { user, refreshUser, updateUser, logout } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [username, setUsername] = useState(user?.username ?? '');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadMe = useCallback(async () => {
    setRefreshing(true);
    try {
      const fresh = await refreshUser();
      if (fresh?.username) {
        setUsername(fresh.username);
      }
    } catch (err: any) {
      setError(err?.message || 'No se pudo actualizar tu perfil.');
    } finally {
      setRefreshing(false);
    }
  }, [refreshUser]);

  useEffect(() => {
    loadMe();
  }, [loadMe]);

  const handleSaveProfile = async () => {
    const trimmedUsername = username.trim();
    if (trimmedUsername.length < 3 || trimmedUsername.length > 30) {
      setError('El username debe tener entre 3 y 30 caracteres.');
      return;
    }

    setError(null);
    setSuccessMsg(null);
    setSaving(true);
    try {
      const payload: { username: string; bio?: string } = {
        username: trimmedUsername,
      };
      if (bio.trim()) {
        payload.bio = bio.trim();
      }
      const updated = await api<User>('/users/profile', {
        method: 'PATCH',
        body: payload,
      });
      if (updated) {
        await updateUser(updated);
      }
      setSuccessMsg('Perfil actualizado correctamente.');
    } catch (err: any) {
      setError(err?.message || 'No se pudo guardar el perfil.');
    } finally {
      setSaving(false);
    }
  };

  const initials = (user?.fullName || user?.username || user?.email || '?')
    .slice(0, 2)
    .toUpperCase();

  return (
    <SafeAreaView edges={['top']} style={theme.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={loadMe}
            tintColor={colors.secondary}
          />
        }
        contentContainerStyle={styles.scrollContent}
      >
        <TopBar />

        <Text style={[theme.title, styles.pageTitle]}>Mi perfil</Text>

        <View style={styles.card}>
          <View style={styles.headerRow}>
            {user?.profileImageUrl ? (
              <Image
                source={{ uri: user.profileImageUrl }}
                style={styles.avatar}
              />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarInitials}>{initials}</Text>
              </View>
            )}
            <View style={styles.userInfo}>
              <Text style={styles.nameText}>
                {user?.fullName || user?.username || 'Usuario Revente'}
              </Text>
              {user?.username ? (
                <Text style={styles.usernameText}>@{user.username}</Text>
              ) : null}
              <Text style={styles.emailText}>{user?.email}</Text>
            </View>
          </View>

          <View style={styles.badgesRow}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {user?.verified ? 'Verificado ✓' : 'Sin verificar'}
              </Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                2FA: {user?.twoFactorEnabled ? 'Activo' : 'Inactivo'}
              </Text>
            </View>
            {user?.role ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{user.role}</Text>
              </View>
            ) : null}
          </View>
        </View>

        {user && !user.profileComplete ? (
          <View style={styles.card}>
            <Text style={[theme.textSemibold, styles.sectionTitle]}>
              Completa tu perfil
            </Text>
            <Text style={styles.helperText}>
              Elige un nombre de usuario (3 a 30 caracteres) para continuar.
            </Text>

            <View style={styles.inputWrapper}>
              <AppInput
                placeholder="Username (3 a 30 caracteres)"
                value={username}
                onChangeText={text => {
                  setUsername(text);
                  if (error) {
                    setError(null);
                  }
                }}
                autoCapitalize="none"
                autoCorrect={false}
                maxLength={30}
                editable={!saving}
              />
            </View>

            <View style={styles.inputWrapper}>
              <AppInput
                placeholder="Bio (opcional)"
                value={bio}
                onChangeText={setBio}
                maxLength={500}
                editable={!saving}
              />
            </View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}
            {successMsg ? (
              <Text style={styles.successText}>{successMsg}</Text>
            ) : null}

            <View style={styles.actionRow}>
              <AppButton
                label="GUARDAR PERFIL"
                type="green"
                onPress={handleSaveProfile}
                loading={saving}
              />
            </View>
          </View>
        ) : (
          <>
            {error ? <Text style={styles.errorText}>{error}</Text> : null}
            {successMsg ? (
              <Text style={styles.successText}>{successMsg}</Text>
            ) : null}
          </>
        )}

        <View style={styles.footerActions}>
          <View style={styles.actionRow}>
            <AppButton
              label={refreshing ? 'ACTUALIZANDO...' : 'ACTUALIZAR PERFIL'}
              type="green"
              onPress={loadMe}
              disabled={refreshing}
            />
          </View>

          <View style={styles.actionRow}>
            <AppButton
              label="CERRAR SESIÓN"
              type="purple"
              onPress={logout}
            />
          </View>
        </View>

        {refreshing && !user ? (
          <ActivityIndicator color={colors.secondary} style={styles.loader} />
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 32,
  },
  pageTitle: {
    color: colors.secondary,
    marginBottom: 16,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.gray,
    padding: 16,
    marginBottom: 16,
    backgroundColor: '#0C1628',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  avatarPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitials: {
    color: colors.white,
    fontSize: 20,
    fontWeight: '700',
  },
  userInfo: {
    flex: 1,
  },
  nameText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '700',
  },
  usernameText: {
    color: colors.secondary,
    fontSize: 14,
    marginTop: 2,
  },
  emailText: {
    color: colors.lightGray,
    fontSize: 13,
    marginTop: 2,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  badge: {
    backgroundColor: '#16233A',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: colors.white,
    fontSize: 12,
  },
  sectionTitle: {
    color: colors.white,
    marginBottom: 6,
  },
  helperText: {
    color: colors.lightGray,
    fontSize: 13,
    marginBottom: 14,
  },
  inputWrapper: {
    marginBottom: 12,
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 13,
    marginBottom: 10,
  },
  successText: {
    color: colors.secondary,
    fontSize: 13,
    marginBottom: 10,
  },
  footerActions: {
    marginTop: 8,
    gap: 12,
  },
  actionRow: {
    height: 50,
  },
  loader: {
    marginTop: 20,
  },
});
