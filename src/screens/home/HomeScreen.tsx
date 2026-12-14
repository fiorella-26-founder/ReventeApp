import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { theme } from '../../theme/theme';
import { colors } from '../../theme/colors';
import TopBar from '../../components/layout/TopBar';
import AppInput from '../../components/common/AppInput';
import AppCarousel from '../../components/common/Carousel';
import HomeEventCard from '../../components/layout/HomeEventCard';
import { api } from '../../api/client';
import { EventCategory, EventItem, PageResponse } from '../../types/api';
import { formatCategory, formatEventDate } from '../../utils/date';

const CATEGORIES: { label: string; value: EventCategory | '' }[] = [
  { label: 'Todos', value: '' },
  { label: 'Conciertos', value: 'CONCERT' },
  { label: 'Deportes', value: 'SPORTS' },
  { label: 'Teatro', value: 'THEATER' },
];

export default function HomeScreen() {
  const navigation = useNavigation<any>();
  const [favorites, setFavorites] = useState<string[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [category, setCategory] = useState<EventCategory | ''>('');
  const [searchText, setSearchText] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchText.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchText]);

  const fetchEvents = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const params: string[] = ['page=0', 'size=20'];
        if (category) {
          params.push(`category=${encodeURIComponent(category)}`);
        }
        if (debouncedQuery) {
          params.push(`q=${encodeURIComponent(debouncedQuery)}`);
        }
        const queryString = params.join('&');
        const pageData = await api<PageResponse<EventItem>>(
          `/events?${queryString}`,
        );
        setEvents(pageData?.content ?? []);
      } catch (err: any) {
        setError(err?.message || 'No se pudieron cargar los eventos.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [category, debouncedQuery],
  );

  useEffect(() => {
    fetchEvents(false);
  }, [fetchEvents]);

  const toggleFavorite = (item: any) => {
    setFavorites(prev =>
      prev.includes(item.id)
        ? prev.filter(id => id !== item.id)
        : [...prev, item.id],
    );
  };

  const goEvent = (eventItem: EventItem) => {
    navigation.navigate('EventDetail', {
      eventId: eventItem.id,
      event: eventItem,
    });
  };

  const carouselEvents = useMemo(
    () =>
      events.slice(0, 5).map(ev => ({
        ...ev,
        image: ev.imageUrl,
        desc: `${ev.location} - ${formatEventDate(ev.eventDate)}`,
        price: formatCategory(ev.category),
      })),
    [events],
  );

  const listEvents = useMemo(
    () =>
      events.map(ev => ({
        ...ev,
        image: ev.imageUrl,
        date: formatEventDate(ev.eventDate),
        price: formatCategory(ev.category),
      })),
    [events],
  );

  return (
    <SafeAreaView edges={['top']} style={theme.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchEvents(true)}
            tintColor={colors.secondary}
          />
        }
      >
        <TopBar />
        <Text style={[theme.title, styles.title]}>Consigue tus tickets</Text>
        <Text style={[theme.text, styles.subtitle]}>
          Rápido, seguro y desde cualquier lugar
        </Text>
        <AppInput
          search
          placeholder="Buscar eventos, artistas o lugares"
          value={searchText}
          onChangeText={setSearchText}
          returnKeyType="search"
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesRow}
        >
          {CATEGORIES.map(cat => {
            const active = category === cat.value;
            return (
              <TouchableOpacity
                key={cat.label}
                onPress={() => setCategory(cat.value)}
                style={[styles.categoryChip, active && styles.categoryChipActive]}
              >
                <Text
                  style={[
                    styles.categoryChipText,
                    active && styles.categoryChipTextActive,
                  ]}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {loading && !refreshing ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={colors.secondary} />
          </View>
        ) : error ? (
          <View style={styles.centerBox}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity
              onPress={() => fetchEvents(false)}
              style={styles.retryBtn}
            >
              <Text style={styles.retryText}>Reintentar</Text>
            </TouchableOpacity>
          </View>
        ) : events.length === 0 ? (
          <View style={styles.centerBox}>
            <Text style={styles.emptyText}>
              No se encontraron eventos con esos filtros.
            </Text>
          </View>
        ) : (
          <>
            <View style={styles.container}>
              <Text style={[theme.textSemibold, styles.trendingTxt]}>
                Eventos más buscados 🔥
              </Text>
              <AppCarousel
                data={carouselEvents}
                favorites={favorites}
                onPressItem={event => goEvent(event)}
                onToggleFavorite={toggleFavorite}
              />
            </View>
            <View style={styles.container}>
              <Text style={[theme.textSemibold, styles.trendingTxt]}>
                Eventos en tu ciudad
              </Text>
              {listEvents.map(event => (
                <HomeEventCard
                  key={event.id}
                  item={event}
                  isFavorite={favorites.includes(event.id)}
                  onToggleFavorite={toggleFavorite}
                  onPress={() => goEvent(event)}
                />
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 24,
  },
  title: {
    color: colors.secondary,
  },
  subtitle: {
    marginBottom: 8,
  },
  categoriesRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.gray,
    backgroundColor: 'transparent',
  },
  categoryChipActive: {
    backgroundColor: colors.secondary,
    borderColor: colors.secondary,
  },
  categoryChipText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '500',
  },
  categoryChipTextActive: {
    color: colors.white,
    fontWeight: '700',
  },
  container: {
    marginTop: 24,
  },
  trendingTxt: {
    marginBottom: 8,
  },
  centerBox: {
    marginTop: 48,
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 12,
  },
  retryBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  retryText: {
    color: colors.white,
    fontWeight: '600',
  },
  emptyText: {
    color: colors.lightGray,
    fontSize: 15,
    textAlign: 'center',
  },
});
