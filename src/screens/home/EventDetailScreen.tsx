import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors } from '../../theme/colors';
import { theme } from '../../theme/theme';
import BackButton from '../../components/layout/BackButton';
import AppButton from '../../components/common/AppButton';
import AppTabs, { AppTab } from '../../components/common/AppTabs';
import TraderCard from '../../components/layout/TraderCard';
import { api } from '../../api/client';
import { EventItem, PageResponse, Ticket } from '../../types/api';
import { formatCategory, formatEventDate } from '../../utils/date';

export default function EventDetailScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const initialEvent: EventItem | undefined = route.params?.event;
  const eventId: string | undefined = route.params?.eventId ?? initialEvent?.id;

  const [event, setEvent] = useState<EventItem | null>(initialEvent ?? null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDetail = useCallback(
    async (isRefresh = false) => {
      if (!eventId) {
        setError('Evento no encontrado.');
        setLoading(false);
        return;
      }

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const [eventData, ticketsData] = await Promise.all([
          api<EventItem>(`/events/${eventId}`),
          api<PageResponse<Ticket> | Ticket[]>(
            `/events/${eventId}/tickets?page=0&size=50`,
          ),
        ]);

        if (eventData) {
          setEvent(eventData);
        }

        if (Array.isArray(ticketsData)) {
          setTickets(ticketsData);
        } else {
          setTickets(ticketsData?.content ?? []);
        }
      } catch (err: any) {
        setError(err?.message || 'No se pudo cargar el detalle del evento.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [eventId],
  );

  useEffect(() => {
    loadDetail(false);
  }, [loadDetail]);

  const lowestPrice = tickets.length > 0 ? tickets[0].listingPrice : null;

  const getSellerName = (ticket: Ticket) => {
    if (ticket.seller?.username) {
      return `@${ticket.seller.username}`;
    }
    if (ticket.seller?.fullName) {
      return ticket.seller.fullName;
    }
    return 'Vendedor';
  };

  const handleSelectTicket = (ticket: Ticket) => {
    Alert.alert(
      `${ticket.section} · ${ticket.rowSeat}`,
      `Vendedor: ${getSellerName(ticket)}\nCantidad: ${ticket.quantity}\nPrecio: S/. ${ticket.listingPrice}${
        ticket.originalPrice ? ` (Original: S/. ${ticket.originalPrice})` : ''
      }\nArchivo adjunto: ${ticket.hasFile ? 'Sí' : 'No'}`,
    );
  };

  const handleGoSell = () => {
    navigation.navigate('App', {
      screen: 'Main',
      params: {
        screen: 'Mis entradas',
        params: { prefillEventId: event?.id, prefillEventTitle: event?.title },
      },
    });
  };

  return (
    <SafeAreaView edges={['top']} style={theme.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadDetail(true)}
            tintColor={colors.secondary}
          />
        }
      >
        <BackButton />

        {loading && !event ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={colors.secondary} />
          </View>
        ) : !event ? (
          <View style={styles.centerBox}>
            <Text style={styles.errorText}>
              {error || 'No se pudo cargar el evento.'}
            </Text>
          </View>
        ) : (
          <View style={styles.container}>
            {event.imageUrl ? (
              <Image source={{ uri: event.imageUrl }} style={styles.image} />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Text style={styles.placeholderIcon}>🎟️</Text>
              </View>
            )}

            <Text style={[theme.title, styles.title]}>{event.title}</Text>
            <Text style={[theme.text, styles.subtitle]}>
              {formatEventDate(event.eventDate)} - {event.location}
            </Text>
            {event.category ? (
              <Text style={styles.categoryTag}>
                {formatCategory(event.category)}
              </Text>
            ) : null}
            {event.description ? (
              <Text style={styles.description}>{event.description}</Text>
            ) : null}

            <View style={styles.btnCtnr}>
              <AppButton
                label={
                  lowestPrice !== null
                    ? `COMPRAR | S/. ${lowestPrice}`
                    : 'SIN ENTRADAS'
                }
                type="green"
                disabled={tickets.length === 0}
                onPress={() => {
                  if (tickets[0]) {
                    handleSelectTicket(tickets[0]);
                  }
                }}
              />
              <AppButton
                label="VENDER"
                type="purple"
                onPress={handleGoSell}
              />
            </View>

            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity onPress={() => loadDetail(false)}>
                  <Text style={styles.retryLink}>Reintentar</Text>
                </TouchableOpacity>
              </View>
            ) : null}

            <AppTabs tabs={['TICKETS DISPONIBLES', 'COMPRADORES']}>
              <AppTab name="TICKETS DISPONIBLES">
                {loading ? (
                  <ActivityIndicator
                    color={colors.secondary}
                    style={styles.tabLoader}
                  />
                ) : tickets.length === 0 ? (
                  <Text style={styles.emptyText}>
                    Aún no hay entradas disponibles para este evento.
                  </Text>
                ) : (
                  tickets.map(ticket => (
                    <TraderCard
                      key={ticket.id}
                      name={getSellerName(ticket)}
                      tickets={ticket.quantity}
                      price={ticket.listingPrice}
                      originalPrice={ticket.originalPrice}
                      verified={ticket.seller?.verified}
                      rating={ticket.seller?.avgRating}
                      subtitle={`${ticket.quantity} entrada${
                        ticket.quantity > 1 ? 's' : ''
                      } · ${ticket.section}${
                        ticket.rowSeat ? ` (${ticket.rowSeat})` : ''
                      }`}
                      role="seller"
                      onPress={() => handleSelectTicket(ticket)}
                    />
                  ))
                )}
              </AppTab>

              <AppTab name="COMPRADORES">
                <Text style={styles.emptyText}>
                  Próximamente podrás ver solicitudes de compradores aquí.
                </Text>
              </AppTab>
            </AppTabs>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  image: {
    width: '100%',
    height: 240,
    borderRadius: 12,
    backgroundColor: '#12203A',
  },
  imagePlaceholder: {
    width: '100%',
    height: 240,
    borderRadius: 12,
    backgroundColor: '#12203A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderIcon: {
    fontSize: 48,
  },
  title: {
    color: colors.white,
    marginTop: 12,
  },
  subtitle: {
    marginTop: 8,
  },
  categoryTag: {
    color: colors.secondary,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 6,
  },
  description: {
    color: colors.lightGray,
    fontSize: 14,
    marginTop: 8,
    lineHeight: 20,
  },
  btnCtnr: {
    flexDirection: 'row',
    width: '100%',
    gap: 10,
    paddingVertical: 26,
    borderBottomColor: colors.white,
    borderBottomWidth: 1,
    marginBottom: 22,
  },
  centerBox: {
    marginTop: 60,
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  errorBox: {
    alignItems: 'center',
    marginBottom: 16,
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 14,
    textAlign: 'center',
  },
  retryLink: {
    color: colors.secondary,
    marginTop: 8,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  tabLoader: {
    marginVertical: 24,
  },
  emptyText: {
    color: colors.lightGray,
    fontSize: 14,
    textAlign: 'center',
    marginVertical: 20,
  },
});
