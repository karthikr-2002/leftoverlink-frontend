import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { Card, Title, Paragraph, Button, Chip, ActivityIndicator } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { deliveryAPI } from '../../services/api';
import Toast from 'react-native-toast-message';

const AvailableOrdersScreen = ({ navigation }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [assigning, setAssigning] = useState(null);

  useEffect(() => {
    loadAvailableOrders();
  }, []);

  const loadAvailableOrders = async () => {
    try {
      setLoading(true);
      const response = await deliveryAPI.getAvailableOrders();
      setOrders(response.available_orders || []);
    } catch (error) {
      console.error('Error loading available orders:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load available orders',
      });
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAvailableOrders();
    setRefreshing(false);
  };

  const handleTakeOrder = async (orderId) => {
    Alert.alert(
      'Take Order',
      'Are you sure you want to take this order?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Take Order', onPress: () => assignOrder(orderId) }
      ]
    );
  };

  const assignOrder = async (orderId) => {
    setAssigning(orderId);
    try {
      const response = await deliveryAPI.assignOrder(orderId);
      
      Toast.show({
        type: 'success',
        text1: 'Order Taken!',
        text2: `Order ${response.order?.order_id} assigned successfully`,
      });

      // Remove the assigned order from the list
      setOrders(orders.filter(order => order.id !== orderId));
      
      // Navigate to order details
      navigation.navigate('OrderDetail', { order: response.order });
    } catch (error) {
      console.error('Error assigning order:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.detail || 'Failed to take order',
      });
    } finally {
      setAssigning(null);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getPaymentMethodColor = (method) => {
    switch (method) {
      case 'cod':
        return '#FF9800';
      case 'wallet':
        return '#4CAF50';
      case 'online':
        return '#2196F3';
      default:
        return '#666';
    }
  };

  const renderOrderItem = ({ item }) => (
    <Card style={styles.orderCard} elevation={3}>
      <Card.Content>
        <View style={styles.orderHeader}>
          <View style={styles.orderInfo}>
            <Title style={styles.orderId}>#{item.order_id}</Title>
            <Text style={styles.orderDate}>{formatDate(item.ordered_at)}</Text>
          </View>
          <Chip
            mode="outlined"
            style={[styles.paymentChip, { borderColor: getPaymentMethodColor(item.payment_method) }]}
            textStyle={{ color: getPaymentMethodColor(item.payment_method) }}
          >
            {(item.payment_method || 'unknown').toUpperCase()}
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
            <Text style={styles.amountValue}>₹{(item.total_amount || 0).toFixed(2)}</Text>
          </View>
          {item.delivery_charge > 0 && (
            <View style={styles.amountRow}>
              <Text style={styles.amountLabel}>Delivery Charge:</Text>
              <Text style={styles.amountValue}>₹{(item.delivery_charge || 0).toFixed(2)}</Text>
            </View>
          )}
          {item.platform_fee > 0 && (
            <View style={styles.amountRow}>
              <Text style={styles.amountLabel}>Platform Fee:</Text>
              <Text style={styles.amountValue}>₹{(item.platform_fee || 0).toFixed(2)}</Text>
            </View>
          )}
        </View>

        <View style={styles.addressInfo}>
          <Ionicons name="location-outline" size={16} color="#666" />
          <Text style={styles.addressText}>{item.address}</Text>
        </View>

        <View style={styles.buttonContainer}>
          <Button
            mode="outlined"
            onPress={() => navigation.navigate('OrderDetail', { order: item })}
            style={styles.viewButton}
            contentStyle={styles.buttonContent}
          >
            View Details
          </Button>
          
          <Button
            mode="contained"
            onPress={() => handleTakeOrder(item.id)}
            style={styles.takeButton}
            loading={assigning === item.id}
            disabled={assigning === item.id}
            contentStyle={styles.buttonContent}
          >
            {assigning === item.id ? 'Taking...' : 'Take Order'}
          </Button>
        </View>
      </Card.Content>
    </Card>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2E7D32" />
        <Text style={styles.loadingText}>Loading available orders...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {orders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="list-outline" size={80} color="#ccc" />
          <Text style={styles.emptyTitle}>No orders available</Text>
          <Text style={styles.emptySubtitle}>
            Check back later for new delivery opportunities
          </Text>
          <Button
            mode="contained"
            onPress={loadAvailableOrders}
            style={styles.refreshButton}
          >
            Refresh
          </Button>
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
  paymentChip: {
    height: 28,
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
    marginBottom: 12,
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
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  viewButton: {
    flex: 1,
    marginRight: 8,
    borderColor: '#2E7D32',
  },
  takeButton: {
    flex: 1,
    marginLeft: 8,
    backgroundColor: '#2E7D32',
  },
  buttonContent: {
    paddingVertical: 4,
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
  refreshButton: {
    backgroundColor: '#2E7D32',
    borderRadius: 8,
  },
});

export default AvailableOrdersScreen;
