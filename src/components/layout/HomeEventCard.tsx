// src/components/HomeEventCard.tsx
import React, { useState } from 'react';
import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';

interface Props {
  item: any;
  onPress?: (item: any) => void;
  isFavorite?: boolean;
  onToggleFavorite?: (item: any) => void;
}

export default function HomeEventCard({
  item,
  onPress,
  isFavorite: controlledFavorite,
  onToggleFavorite,
}: Props) {
  const [localFavorite, setLocalFavorite] = useState(false);

  const isFavorite =
    controlledFavorite !== undefined ? controlledFavorite : localFavorite;

  const markFavorite = () => {
    if (onToggleFavorite) {
      onToggleFavorite(item);
    } else {
      setLocalFavorite(prev => !prev);
    }
  };

  const imageUri = item.image || item.imageUrl;

  return (
    <Pressable onPress={() => onPress?.(item)} style={styles.container}>
      {imageUri ? (
        <Image source={{ uri: imageUri }} style={styles.image} />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Text style={styles.placeholderText}>🎟️</Text>
        </View>
      )}

      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>
        {item.date ? <Text style={styles.meta}>{item.date}</Text> : null}
        {item.location ? (
          <Text style={styles.meta} numberOfLines={1}>
            {item.location}
          </Text>
        ) : null}
        {item.price ? <Text style={styles.price}>{item.price}</Text> : null}
      </View>

      <Pressable onPress={markFavorite} hitSlop={8}>
        <Image
          source={
            isFavorite
              ? require('../../../assets/icons/full-heart.png')
              : require('../../../assets/icons/heart.png')
          }
          style={styles.icon}
        />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.gray,
    padding: 8,
    marginBottom: 12,
  },
  image: {
    width: 90,
    height: 120,
    borderRadius: 12,
    backgroundColor: '#12203A',
  },
  imagePlaceholder: {
    width: 90,
    height: 120,
    borderRadius: 12,
    backgroundColor: '#12203A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 28,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    gap: 6,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.white,
  },
  price: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.secondary,
  },
  meta: {
    fontSize: 12,
    opacity: 0.7,
    color: colors.white,
  },
  icon: {
    width: 25,
    height: 25,
  },
});
