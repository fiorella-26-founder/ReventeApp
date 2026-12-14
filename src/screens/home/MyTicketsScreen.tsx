import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRoute } from '@react-navigation/native';
import { theme } from '../../theme/theme';
import { colors } from '../../theme/colors';
import TopBar from '../../components/layout/TopBar';
import AppButton from '../../components/common/AppButton';
import AppInput from '../../components/common/AppInput';
import { api } from '../../api/client';
import { EventItem, PageResponse, Ticket } from '../../types/api';

const STATUS_LABELS: Record<string, string> = {
  AVAILABLE: 'Disponible',
  PAUSED: 'Pausada',
  WITHDRAWN: 'Retirada',
  PENDING_PAYMENT: 'Pago pendiente',
  SOLD: 'Vendida',
  VALIDATED: 'Validada',
};

export default function MyTicketsScreen() {
  const route = useRoute<any>();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Create modal state
  const [createVisible, setCreateVisible] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [section, setSection] = useState('');
  const [rowSeat, setRowSeat] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [listingPrice, setListingPrice] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Edit modal state
  const [editingTicket, setEditingTicket] = useState<Ticket | null>(null);
  const [editPrice, setEditPrice] = useState('');
  const [editQuantity, setEditQuantity] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const loadMyTickets = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const list = await api<Ticket[]>('/tickets/mine');
      setTickets(Array.isArray(list) ? list : []);
    } catch (err: any) {
      setError(err?.message || 'No se pudieron cargar tus entradas.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const loadEventsForPicker = useCallback(async () => {
    try {
      const page = await api<PageResponse<EventItem>>('/events?page=0&size=20');
      const list = page?.content ?? [];
      setEvents(list);
      if (list.length > 0) {
        setSelectedEventId(prev => prev || list[0].id);
      }
    } catch {
      // ignore picker error until user submits
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadMyTickets(false);
    }, [loadMyTickets]),
  );

  useEffect(() => {
    const prefillEventId = route.params?.prefillEventId;
    if (prefillEventId) {
      setSelectedEventId(prefillEventId);
      loadEventsForPicker();
      setCreateVisible(true);
    }
  }, [route.params?.prefillEventId, loadEventsForPicker]);

  const openCreateModal = () => {
    setFormError(null);
    loadEventsForPicker();
    setCreateVisible(true);
  };

  const handleCreateTicket = async () => {
    const orig = Number(originalPrice);
    const listP = Number(listingPrice);
    const qty = parseInt(quantity, 10);

    if (!selectedEventId) {
      setFormError('Selecciona un evento.');
      return;
    }
    if (!section.trim() || !rowSeat.trim()) {
      setFormError('Completa la sección y la fila/asiento.');
      return;
    }
    if (!orig || orig <= 0 || !listP || listP <= 0) {
      setFormError('Ingresa precios válidos mayores a 0.');
      return;
    }
    if (!qty || qty < 1) {
      setFormError('La cantidad debe ser al menos 1.');
      return;
    }

    setFormError(null);
    setSubmitting(true);
    try {
      await api<Ticket>('/tickets', {
        method: 'POST',
        body: {
          eventId: selectedEventId,
          section: section.trim(),
          rowSeat: rowSeat.trim(),
          originalPrice: orig,
          listingPrice: listP,
          quantity: qty,
        },
      });
      setCreateVisible(false);
      setSection('');
      setRowSeat('');
      setOriginalPrice('');
      setListingPrice('');
      setQuantity('1');
      await loadMyTickets(true);
    } catch (err: any) {
      setFormError(err?.message || 'No se pudo publicar la entrada.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePause = async (ticket: Ticket) => {
    const nextStatus = ticket.status === 'AVAILABLE' ? 'PAUSED' : 'AVAILABLE';
    setBusyId(ticket.id);
    try {
      await api<Ticket>(`/tickets/${ticket.id}`, {
        method: 'PATCH',
        body: { status: nextStatus },
      });
      await loadMyTickets(true);
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'No se pudo actualizar el estado.');
    } finally {
      setBusyId(null);
    }
  };

  const openEditModal = (ticket: Ticket) => {
    setEditingTicket(ticket);
    setEditPrice(String(ticket.listingPrice));
    setEditQuantity(String(ticket.quantity));
    setEditError(null);
  };

  const handleSaveEdit = async () => {
    if (!editingTicket) {
      return;
    }
    const price = Number(editPrice);
    const qty = parseInt(editQuantity, 10);

    if (!price || price <= 0) {
      setEditError('Ingresa un precio válido mayor a 0.');
      return;
    }
    if (!qty || qty < 1) {
      setEditError('La cantidad debe ser al menos 1.');
      return;
    }

    setEditError(null);
    setSavingEdit(true);
    try {
      await api<Ticket>(`/tickets/${editingTicket.id}`, {
        method: 'PATCH',
        body: { listingPrice: price, quantity: qty },
      });
      setEditingTicket(null);
      await loadMyTickets(true);
    } catch (err: any) {
      setEditError(err?.message || 'No se pudo actualizar la entrada.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteTicket = (ticket: Ticket) => {
    Alert.alert(
      'Retirar entrada',
      `¿Seguro que deseas retirar tu entrada para "${ticket.eventTitle}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Retirar',
          style: 'destructive',
          onPress: async () => {
            setBusyId(ticket.id);
            try {
              await api(`/tickets/${ticket.id}`, { method: 'DELETE' });
              await loadMyTickets(true);
            } catch (err: any) {
              Alert.alert(
                'Error',
                err?.message || 'No se pudo retirar la entrada.',
              );
            } finally {
              setBusyId(null);
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView edges={['top']} style={theme.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadMyTickets(true)}
            tintColor={colors.secondary}
          />
        }
      >
        <TopBar />

        <View style={styles.headerRow}>
          <Text style={[theme.title, styles.title]}>Mis entradas</Text>
          <TouchableOpacity onPress={openCreateModal} style={styles.publishBtn}>
            <Text style={styles.publishBtnText}>+ Publicar</Text>
          </TouchableOpacity>
        </View>

        {loading && !refreshing ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={colors.secondary} />
          </View>
        ) : error ? (
          <View style={styles.centerBox}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity
              onPress={() => loadMyTickets(false)}
              style={styles.retryBtn}
            >
              <Text style={styles.retryText}>Reintentar</Text>
            </TouchableOpacity>
          </View>
        ) : tickets.length === 0 ? (
          <View style={styles.centerBox}>
            <Text style={styles.emptyText}>
              Todavía no tienes entradas publicadas.
            </Text>
            <View style={styles.emptyBtnWrap}>
              <AppButton
                label="PUBLICAR ENTRADA"
                type="purple"
                onPress={openCreateModal}
              />
            </View>
          </View>
        ) : (
          tickets.map(ticket => {
            const isEditable =
              ticket.status === 'AVAILABLE' || ticket.status === 'PAUSED';
            const isBusy = busyId === ticket.id;

            return (
              <View key={ticket.id} style={styles.ticketCard}>
                <View style={styles.ticketHeader}>
                  <Text style={styles.eventTitle} numberOfLines={2}>
                    {ticket.eventTitle}
                  </Text>
                  <View
                    style={[
                      styles.statusBadge,
                      ticket.status === 'AVAILABLE' && styles.statusAvailable,
                      ticket.status === 'PAUSED' && styles.statusPaused,
                    ]}
                  >
                    <Text style={styles.statusText}>
                      {STATUS_LABELS[ticket.status] ?? ticket.status}
                    </Text>
                  </View>
                </View>

                <Text style={styles.metaText}>
                  {ticket.section} · {ticket.rowSeat} · {ticket.quantity}{' '}
                  entrada{ticket.quantity > 1 ? 's' : ''}
                </Text>

                <View style={styles.priceRow}>
                  <Text style={styles.priceText}>
                    S/. {ticket.listingPrice}
                  </Text>
                  <Text style={styles.origPriceText}>
                    Original: S/. {ticket.originalPrice}
                  </Text>
                </View>

                {isEditable ? (
                  <View style={styles.cardActions}>
                    <TouchableOpacity
                      disabled={isBusy}
                      onPress={() => handleTogglePause(ticket)}
                      style={styles.smallBtn}
                    >
                      <Text style={styles.smallBtnText}>
                        {ticket.status === 'AVAILABLE' ? 'Pausar' : 'Activar'}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      disabled={isBusy}
                      onPress={() => openEditModal(ticket)}
                      style={styles.smallBtn}
                    >
                      <Text style={styles.smallBtnText}>Editar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      disabled={isBusy}
                      onPress={() => handleDeleteTicket(ticket)}
                      style={[styles.smallBtn, styles.deleteBtn]}
                    >
                      <Text style={styles.deleteBtnText}>Retirar</Text>
                    </TouchableOpacity>
                  </View>
                ) : null}
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Modal: Publicar entrada */}
      <Modal
        visible={createVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setCreateVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={[theme.title, styles.modalTitle]}>
                Publicar entrada
              </Text>

              <Text style={styles.fieldLabel}>Evento</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.eventChips}
              >
                {events.map(ev => {
                  const selected = selectedEventId === ev.id;
                  return (
                    <TouchableOpacity
                      key={ev.id}
                      onPress={() => setSelectedEventId(ev.id)}
                      style={[
                        styles.eventChip,
                        selected && styles.eventChipSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.eventChipText,
                          selected && styles.eventChipTextSelected,
                        ]}
                        numberOfLines={1}
                      >
                        {ev.title}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <View style={styles.inputGap}>
                <AppInput
                  placeholder="Sección (ej. Campo A)"
                  value={section}
                  onChangeText={setSection}
                  editable={!submitting}
                />
              </View>
              <View style={styles.inputGap}>
                <AppInput
                  placeholder="Fila / Asiento (ej. Fila 4 - 12)"
                  value={rowSeat}
                  onChangeText={setRowSeat}
                  editable={!submitting}
                />
              </View>
              <View style={styles.inputGap}>
                <AppInput
                  placeholder="Precio original (S/.)"
                  value={originalPrice}
                  onChangeText={setOriginalPrice}
                  keyboardType="decimal-pad"
                  editable={!submitting}
                />
              </View>
              <View style={styles.inputGap}>
                <AppInput
                  placeholder="Precio de venta (S/.)"
                  value={listingPrice}
                  onChangeText={setListingPrice}
                  keyboardType="decimal-pad"
                  editable={!submitting}
                />
              </View>
              <View style={styles.inputGap}>
                <AppInput
                  placeholder="Cantidad"
                  value={quantity}
                  onChangeText={text =>
                    setQuantity(text.replace(/[^0-9]/g, ''))
                  }
                  keyboardType="number-pad"
                  editable={!submitting}
                />
              </View>

              {formError ? (
                <Text style={styles.errorText}>{formError}</Text>
              ) : null}

              <View style={styles.modalActions}>
                <AppButton
                  label="CANCELAR"
                  type="purple"
                  onPress={() => setCreateVisible(false)}
                  disabled={submitting}
                />
                <AppButton
                  label="PUBLICAR"
                  type="green"
                  onPress={handleCreateTicket}
                  loading={submitting}
                />
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal: Editar entrada */}
      <Modal
        visible={!!editingTicket}
        animationType="slide"
        transparent
        onRequestClose={() => setEditingTicket(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={[theme.title, styles.modalTitle]}>
              Editar entrada
            </Text>
            <Text style={styles.metaText}>{editingTicket?.eventTitle}</Text>

            <View style={styles.inputGap}>
              <AppInput
                placeholder="Precio de venta (S/.)"
                value={editPrice}
                onChangeText={setEditPrice}
                keyboardType="decimal-pad"
                editable={!savingEdit}
              />
            </View>
            <View style={styles.inputGap}>
              <AppInput
                placeholder="Cantidad"
                value={editQuantity}
                onChangeText={text =>
                  setEditQuantity(text.replace(/[^0-9]/g, ''))
                }
                keyboardType="number-pad"
                editable={!savingEdit}
              />
            </View>

            {editError ? (
              <Text style={styles.errorText}>{editError}</Text>
            ) : null}

            <View style={styles.modalActions}>
              <AppButton
                label="CANCELAR"
                type="purple"
                onPress={() => setEditingTicket(null)}
                disabled={savingEdit}
              />
              <AppButton
                label="GUARDAR"
                type="green"
                onPress={handleSaveEdit}
                loading={savingEdit}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 32,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    color: colors.secondary,
  },
  publishBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
  },
  publishBtnText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 13,
  },
  centerBox: {
    marginTop: 50,
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  emptyText: {
    color: colors.lightGray,
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 20,
  },
  emptyBtnWrap: {
    width: '75%',
    height: 50,
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 10,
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
  ticketCard: {
    backgroundColor: '#0C1628',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.gray,
    padding: 14,
    marginBottom: 12,
  },
  ticketHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  eventTitle: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  statusBadge: {
    backgroundColor: '#25324A',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusAvailable: {
    backgroundColor: '#174A3A',
  },
  statusPaused: {
    backgroundColor: '#4A3B17',
  },
  statusText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: '600',
  },
  metaText: {
    color: colors.lightGray,
    fontSize: 13,
    marginTop: 6,
    marginBottom: 8,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
  },
  priceText: {
    color: colors.secondary,
    fontSize: 18,
    fontWeight: '700',
  },
  origPriceText: {
    color: colors.lightGray,
    fontSize: 12,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.gray,
  },
  smallBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.gray,
  },
  smallBtnText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '600',
  },
  deleteBtn: {
    borderColor: '#FF6B6B',
  },
  deleteBtnText: {
    color: '#FF6B6B',
    fontSize: 13,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  modalCard: {
    backgroundColor: colors.background,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.gray,
    padding: 18,
    maxHeight: '85%',
  },
  modalTitle: {
    color: colors.secondary,
    marginBottom: 12,
  },
  fieldLabel: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  eventChips: {
    gap: 8,
    marginBottom: 12,
  },
  eventChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.gray,
    maxWidth: 200,
  },
  eventChipSelected: {
    backgroundColor: colors.secondary,
    borderColor: colors.secondary,
  },
  eventChipText: {
    color: colors.white,
    fontSize: 13,
  },
  eventChipTextSelected: {
    fontWeight: '700',
  },
  inputGap: {
    marginBottom: 10,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
    height: 50,
  },
});
