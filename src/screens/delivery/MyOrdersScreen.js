import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Card, Title, Paragraph, Chip, ActivityIndicator } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { deliveryAPI } from '../../services/api';
import Toast from 'react-native-toast-message';

const MyOrdersScreen = ({ navigation }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadMyOrders();
  }, []);

  const loadMyOrders = async () => {
    try {
      setLoading(true);
      const response = await deliveryAPI.getMyOrders();
      setOrders(response.assigned_orders || []);
    } catch (error) {
      console.error('Error loading my orders:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load your orders',
      });
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadMyOrders();
    setRefreshing(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return '#2196F3';
      case 'preparing':
        return '#9C27B0';
      case 'out_for_delivery':
        return '#FF5722';
      case 'delivered':
        return '#4CAF50';
      case 'cancelled':
        return '#F44336';
      default:
        return '#666';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmed':
        return 'checkmark-circle-outline';
      case 'preparing':
        return 'restaurant-outline';
      case 'out_for_delivery':
        return 'bicycle-outline';
      case 'delivered':
        return 'checkmark-done-outline';
      case 'cancelled':
        return 'close-circle-outline';
      default:
        return 'help-circle-outline';
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderOrderItem = ({ item }) => (
    <Card style={styles.orderCard} elevation={2}>
      <Card.Content>
        <View style={styles.orderHeader}>
          <View style={styles.orderInfo}>
            <Title style={styles.orderId}>#{item.order_id}</Title>
            <Text style={styles.orderDate}>{formatDate(item.ordered_at)}</Text>
          </View>
          <Chip
            mode="outlined"
            style={[styles.statusChip, { borderColor: getStatusColor(item.delivery_status) }]}
            textStyle={{ color: getStatusColor(item.delivery_status) }}
            icon={() => (
              <Ionicons
                name={getStatusIcon(item.delivery_status)}
                size={16}
                color={getStatusColor(item.delivery_status)}
              />
            )}
          >
            {(item.delivery_status || 'unknown').replace('_', ' ').toUpperCase()}
          </Chip>
        </View>

        <View style={styles.customerInfo}>
          <Ionicons name="person-outline" size={16} color="#666" />
          <Text style={styles.customerName}>{item.customer_name}</Text>
        </View>

        <View style={styles.foodInfo}>
          <Ionicons name="restaurant-outline" size={16} color="#666" />
          <Text style={styles.foodName}>{item.food_name}</Text>
          <Text style={styles.foodQuantity}>Qty: {item.quantity}</Text>
        </View>

        <View style={styles.amountInfo}>
          <View style={styles.amountRow}>
            <Text style={styles.amountLabel}>Order Total:</Text>
            <Text style={styles.amountValue}>${(item.total_amount || 0).toFixed(2)}</Text>
          </View>
          {item.delivery_charge > 0 && (
            <View style={styles.amountRow}>
              <Text style={styles.amountLabel}>Delivery Charge:</Text>
              <Text style={styles.amountValue}>${(item.delivery_charge || 0).toFixed(2)}</Text>
            </View>
          )}
        </View>

        {item.payment_method === 'cod' && (
          <View style={styles.codInfo}>
            <Ionicons name="cash-outline" size={16} color="#FF9800" />
            <Text style={styles.codText}>
              COD: ${((item.total_amount || 0) + (item.delivery_charge || 0) + (item.platform_fee || 0)).toFixed(2)}
            </Text>
            {item.cod_amount_collected > 0 && (
              <Text style={styles.collectedText}>
                Collected: ${(item.cod_amount_collected || 0).toFixed(2)}
              </Text>
            )}
          </View>
        )}

        <View style={styles.contactInfo}>
          <Ionicons name="call-outline" size={16} color="#666" />
          <Text style={styles.contactText}>{item.customer_phone}</Text>
        </View>

        <View style={styles.addressInfo}>
          <Ionicons name="location-outline" size={16} color="#666" />
          <Text style={styles.addressText}>{item.address}</Text>
        </View>

        <TouchableOpacity
          style={styles.viewDetailsButton}
          onPress={() => navigation.navigate('OrderDetail', { order: item })}
        >
          <Text style={styles.viewDetailsText}>View Details & Update Status</Text>
          <Ionicons name="chevron-forward" size={20} color="#2E7D32" />
        </TouchableOpacity>
      </Card.Content>
    </Card>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2E7D32" />
        <Text style={styles.loadingText}>Loading your orders...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {orders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="bicycle-outline" size={80} color="#ccc" />
          <Text style={styles.emptyTitle}>No assigned orders</Text>
          <Text style={styles.emptySubtitle}>
            Take some orders from the Available tab to get started
          </Text>
          <TouchableOpacity
            style={styles.browseButton}
            onPress={() => navigation.navigate('AvailableOrdersStack')}
          >
            <Text style={styles.browseButtonText}>Browse Available Orders</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={orders}
          renderItem={renderOrderItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  listContainer: {
    padding: 16,
  },
  orderCard: {
    marginBottom: 16,
    borderRadius: 8,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  orderInfo: {
    flex: 1,
  },
  orderId: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 4,
  },
  orderDate: {
    fontSize: 12,
    color: '#666',
  },
  statusChip: {
    height: 32,
  },
  customerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  customerName: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
    fontWeight: '500',
  },
  foodInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  foodName: {
    fontSize: 14,
    color: '#333',
    marginLeft: 4,
    flex: 1,
  },
  foodQuantity: {
    fontSize: 12,
    color: '#666',
    marginLeft: 8,
  },
  amountInfo: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 6,
    marginBottom: 8,
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  amountLabel: {
    fontSize: 14,
    color: '#666',
  },
  amountValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  codInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    padding: 8,
    borderRadius: 6,
    marginBottom: 8,
  },
  codText: {
    fontSize: 14,
    color: '#FF9800',
    fontWeight: '600',
    marginLeft: 4,
  },
  collectedText: {
    fontSize: 12,
    color: '#4CAF50',
    marginLeft: 8,
  },
  contactInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  contactText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  addressInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  addressText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
    flex: 1,
    lineHeight: 20,
  },
  viewDetailsButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f0f8f0',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2E7D32',
  },
  viewDetailsText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2E7D32',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#666',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginBottom: 24,
  },
  browseButton: {
    backgroundColor: '#2E7D32',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  browseButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default MyOrdersScreen;
