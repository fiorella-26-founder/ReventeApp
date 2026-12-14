// src/components/Carousel/AppCarousel.tsx
import React from 'react';
import {
  View,
  Image,
  Text,
  Dimensions,
  Pressable,
  StyleSheet,
} from 'react-native';
import Carousel from 'react-native-reanimated-carousel';
import { colors } from '../../theme/colors';

const { width } = Dimensions.get('window');

interface Props {
  data: any[];
  onPressItem?: (item: any) => void;
  onToggleFavorite?: (item: any) => void;
  favorites?: string[];
}

export default function AppCarousel({
  data,
  onPressItem,
  onToggleFavorite,
  favorites = [],
}: Props) {
  if (!data || data.length === 0) {
    return null;
  }

  const canLoop = data.length > 1;

  return (
    <Carousel
      width={width}
      height={220}
      data={data}
      autoPlay={canLoop}
      autoPlayInterval={4000}
      loop={canLoop}
      renderItem={({ item }) => {
        const isFavorite = favorites.includes(item.id);
        const imageUri = item.image || item.imageUrl;

        return (
          <Pressable onPress={() => onPressItem?.(item)}>
            <View style={styles.card}>
              {imageUri ? (
                <Image source={{ uri: imageUri }} style={styles.image} />
              ) : (
                <View style={styles.imagePlaceholder} />
              )}

              <View style={styles.overlay}>
                <View style={styles.dataCtnr}>
                  <View style={styles.textBlock}>
                    <Text style={styles.title} numberOfLines={1}>
                      {item.title}
                    </Text>
                    {item.desc ? (
                      <Text style={styles.subtitle} numberOfLines={1}>
                        {item.desc}
                      </Text>
                    ) : null}
                    {item.price ? (
                      <Text style={styles.title}>{item.price}</Text>
                    ) : null}
                  </View>

                  <Pressable
                    onPress={() => onToggleFavorite?.(item)}
                    hitSlop={10}
                    style={styles.icon}
                  >
                    <Image
                      source={
                        isFavorite
                          ? require('../../../assets/icons/full-heart.png')
                          : require('../../../assets/icons/heart.png')
                      }
                      style={styles.icon}
                    />
                  </Pressable>
                </View>
              </View>
            </View>
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    marginRight: 30,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#12203A',
    height: 220,
  },
  image: {
    width: '100%',
    height: '100%',
    backgroundColor: '#12203A',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#12203A',
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    padding: 10,
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  dataCtnr: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  textBlock: {
    flex: 1,
  },
  title: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  subtitle: {
    color: colors.white,
    fontSize: 14,
  },
  icon: {
    width: 28,
    height: 28,
    alignSelf: 'center',
  },
});
