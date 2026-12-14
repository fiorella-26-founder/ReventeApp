import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { colors } from '../../theme/colors';

interface TraderCardProps {
  name: string;
  tickets: number;
  price: number;
  role: string;
  avatar?: string | null;
  subtitle?: string;
  originalPrice?: number;
  verified?: boolean;
  rating?: number | null;
  onPress?: () => void;
}

export default function TraderCard({
  name,
  tickets,
  price,
  role,
  avatar,
  subtitle,
  originalPrice,
  verified,
  rating,
  onPress,
}: TraderCardProps) {
  const isSeller = role === 'seller';
  const initials = name.replace(/^@/, '').slice(0, 2).toUpperCase() || 'V';

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[styles.container, isSeller ? styles.seller : styles.buyer]}
    >
      {/* Left */}
      <View style={styles.left}>
        {avatar ? (
          <Image source={{ uri: avatar }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarFallback}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
        )}

        <View style={styles.infoBlock}>
          <Text style={styles.name} numberOfLines={1}>
            {name}
            {verified ? ' ✓' : ''}
            {rating != null && rating > 0 ? `  ★ ${rating.toFixed(1)}` : ''}
          </Text>
          <Text style={styles.subtitle} numberOfLines={2}>
            {subtitle ||
              `${tickets} ticket${tickets > 1 ? 's' : ''} ${
                isSeller ? 'en venta' : 'buscado'
              }`}
          </Text>
        </View>
      </View>

      {/* Right */}
      <View style={styles.right}>
        <Text style={styles.price}>S/. {price}</Text>
        {originalPrice !== undefined && originalPrice !== price ? (
          <Text style={styles.originalPrice}>Orig. S/. {originalPrice}</Text>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
    gap: 10,
  },

  seller: {
    backgroundColor: '#19271eff',
    borderLeftWidth: 4,
    borderLeftColor: colors.secondary,
  },

  buyer: {
    backgroundColor: '#241E2F',
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },

  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },

  infoBlock: {
    flex: 1,
  },

  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },

  avatarFallback: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },

  avatarText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '700',
  },

  name: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '600',
  },

  subtitle: {
    color: colors.lightGray,
    fontSize: 13,
    marginTop: 2,
  },

  right: {
    alignItems: 'flex-end',
  },

  price: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '700',
  },

  originalPrice: {
    color: colors.lightGray,
    fontSize: 11,
    marginTop: 2,
  },
});
