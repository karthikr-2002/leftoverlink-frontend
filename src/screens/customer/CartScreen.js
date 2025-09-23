import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { Card, Title, Paragraph, Button, ActivityIndicator, Divider } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { cartAPI } from '../../services/api';
import { useCart } from '../../context/CartContext';
import Toast from 'react-native-toast-message';

const CartScreen = ({ navigation }) => {
  const { cartItems, loadCart } = useCart();
  const [totalValue, setTotalValue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    loadCartData();
  }, []);

  // Reload cart when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      console.log('CartScreen focused - reloading cart...');
      loadCartData();
    }, [])
  );

  const loadCartData = async () => {
    try {
      setLoading(true);
      console.log('Loading cart data...');
      await loadCart(); // Use context loadCart
      const response = await cartAPI.getCart();
      console.log('Cart response:', response);
      setTotalValue(response.total_value || 0);
    } catch (error) {
      console.error('Error loading cart:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load cart items',
      });
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCartData();
    setRefreshing(false);
  };

  const updateQuantity = async (foodId, newQuantity) => {
    if (newQuantity <= 0) {
      removeItem(foodId);
      return;
    }

    setUpdating(true);
    try {
      const currentItem = cartItems.find(item => item.food === foodId);
      if (!currentItem) return;

      if (newQuantity > currentItem.quantity) {
        const addQuantity = newQuantity - currentItem.quantity;
        await cartAPI.addToCart(foodId, addQuantity);
      } else if (newQuantity < currentItem.quantity) {
        const removeQuantity = currentItem.quantity - newQuantity;
        await cartAPI.removeFromCart(foodId, removeQuantity);
      }

      await loadCart();
      Toast.show({
        type: 'success',
        text1: 'Updated',
        text2: 'Cart updated successfully',
      });
    } catch (error) {
      console.error('Error updating quantity:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to update quantity',
      });
    } finally {
      setUpdating(false);
    }
  };

  const removeItem = async (foodId) => {
    Alert.alert(
      'Remove Item',
      'Are you sure you want to remove this item from your cart?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            setUpdating(true);
            try {
              await cartAPI.removeFromCart(foodId);
              await loadCart();
              Toast.show({
                type: 'success',
                text1: 'Removed',
                text2: 'Item removed from cart',
              });
            } catch (error) {
              Toast.show({
                type: 'error',
                text1: 'Error',
                text2: 'Failed to remove item',
              });
            } finally {
              setUpdating(false);
            }
          },
        },
      ]
    );
  };

  const clearCart = async () => {
    Alert.alert(
      'Clear Cart',
      'Are you sure you want to remove all items from your cart?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            setUpdating(true);
            try {
              await cartAPI.clearCart();
              await loadCart();
              Toast.show({
                type: 'success',
                text1: 'Cleared',
                text2: 'Cart cleared successfully',
              });
            } catch (error) {
              Toast.show({
                type: 'error',
                text1: 'Error',
                text2: 'Failed to clear cart',
              });
            } finally {
              setUpdating(false);
            }
          },
        },
      ]
    );
  };

  const proceedToCheckout = () => {
    if (cartItems.length === 0) {
      Toast.show({
        type: 'error',
        text1: 'Empty Cart',
        text2: 'Add items to cart before checkout',
      });
      return;
    }
    navigation.navigate('Checkout');
  };

  const renderCartItem = ({ item }) => (
    <Card style={styles.cartItem} elevation={2}>
      <Card.Content>
        <View style={styles.itemHeader}>
          <View style={styles.itemInfo}>
            <Title style={styles.itemName}>{item.food_name}</Title>
            <Paragraph style={styles.itemPrice}>₹{(item.food_price || 0).toFixed(2)} each</Paragraph>
          </View>
          <TouchableOpacity
            onPress={() => removeItem(item.food)}
            style={styles.removeButton}
          >
            <Ionicons name="close-circle" size={24} color="#d32f2f" />
          </TouchableOpacity>
        </View>

        <View style={styles.quantitySection}>
          <Text style={styles.quantityLabel}>Quantity:</Text>
          <View style={styles.quantityControls}>
            <TouchableOpacity
              style={[styles.quantityButton, item.quantity <= 1 && styles.quantityButtonDisabled]}
              onPress={() => updateQuantity(item.food, item.quantity - 1)}
              disabled={updating || item.quantity <= 1}
            >
              <Ionicons name="remove" size={16} color={item.quantity <= 1 ? '#ccc' : '#2E7D32'} />
            </TouchableOpacity>
            
            <Text style={styles.quantityText}>{item.quantity}</Text>
            
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={() => updateQuantity(item.food, item.quantity + 1)}
              disabled={updating}
            >
              <Ionicons name="add" size={16} color="#2E7D32" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.itemTotal}>
          <Text style={styles.totalLabel}>Item Total:</Text>
          <Text style={styles.totalAmount}>₹{(item.total_price || 0).toFixed(2)}</Text>
        </View>
      </Card.Content>
    </Card>
  );

  const renderFooter = () => (
    <View style={styles.footer}>
      <Card style={styles.summaryCard} elevation={4}>
        <Card.Content>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Items ({cartItems.length}):</Text>
            <Text style={styles.summaryValue}>₹{(totalValue || 0).toFixed(2)}</Text>
          </View>
          
          <Divider style={styles.divider} />
          
          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>Total:</Text>
            <Text style={styles.totalValue}>₹{(totalValue || 0).toFixed(2)}</Text>
          </View>

          <View style={styles.buttonContainer}>
            {cartItems.length > 0 && (
              <Button
                mode="outlined"
                onPress={clearCart}
                style={styles.clearButton}
                disabled={updating}
              >
                Clear Cart
              </Button>
            )}
            
            <Button
              mode="contained"
              onPress={proceedToCheckout}
              style={styles.checkoutButton}
              disabled={cartItems.length === 0 || updating}
              contentStyle={styles.checkoutButtonContent}
            >
              Proceed to Checkout
            </Button>
          </View>
        </Card.Content>
      </Card>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2E7D32" />
        <Text style={styles.loadingText}>Loading cart...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {cartItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="cart-outline" size={80} color="#ccc" />
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySubtitle}>
            Add some delicious food items to get started!
          </Text>
          <Button
            mode="contained"
            onPress={() => navigation.navigate('FoodStack')}
            style={styles.browseButton}
          >
            Browse Menu
          </Button>
        </View>
      ) : (
        <>
          <FlatList
            data={cartItems}
            renderItem={renderCartItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.listContainer}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            showsVerticalScrollIndicator={false}
          />
          {renderFooter()}
        </>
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
  cartItem: {
    marginBottom: 12,
    borderRadius: 8,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 14,
    color: '#666',
  },
  removeButton: {
    padding: 4,
  },
  quantitySection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  quantityLabel: {
    fontSize: 16,
    color: '#333',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2E7D32',
  },
  quantityButtonDisabled: {
    backgroundColor: '#f5f5f5',
    borderColor: '#e0e0e0',
  },
  quantityText: {
    fontSize: 16,
    fontWeight: '600',
    marginHorizontal: 16,
    minWidth: 30,
    textAlign: 'center',
  },
  itemTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  footer: {
    padding: 16,
    paddingTop: 0,
  },
  summaryCard: {
    borderRadius: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 16,
    color: '#666',
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  divider: {
    marginVertical: 12,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  buttonContainer: {
    flexDirection: 'row',
    marginTop: 16,
  },
  clearButton: {
    flex: 1,
    marginRight: 8,
    borderColor: '#d32f2f',
  },
  checkoutButton: {
    flex: 2,
    marginLeft: 8,
    backgroundColor: '#2E7D32',
  },
  checkoutButtonContent: {
    paddingVertical: 8,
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
    borderRadius: 8,
  },
});

export default CartScreen;
