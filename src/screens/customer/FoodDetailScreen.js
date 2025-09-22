import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Card, Title, Paragraph, Button, TextInput, ActivityIndicator } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { cartAPI } from '../../services/api';
import { useCart } from '../../context/CartContext';
import Toast from 'react-native-toast-message';

const FoodDetailScreen = ({ route, navigation }) => {
  const { food } = route.params;
  const { addToCart, loadCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [cartItem, setCartItem] = useState(null);

  useEffect(() => {
    checkCartItem();
  }, []);

  const checkCartItem = async () => {
    try {
      const cartResponse = await cartAPI.getCart();
      const existingItem = cartResponse.cart_items.find(item => item.food === food.id);
      if (existingItem) {
        setCartItem(existingItem);
        setQuantity(existingItem.quantity);
      }
    } catch (error) {
      console.error('Error checking cart:', error);
    }
  };

  const handleAddToCart = async () => {
    if (quantity > food.quantity) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: `Only ${food.quantity} items available`,
      });
      return;
    }

    setLoading(true);
    try {
      if (cartItem) {
        // Update existing cart item
        if (quantity > cartItem.quantity) {
          const addQuantity = quantity - cartItem.quantity;
          await addToCart(food.id, addQuantity);
        } else if (quantity < cartItem.quantity) {
          const removeQuantity = cartItem.quantity - quantity;
          await cartAPI.removeFromCart(food.id, removeQuantity);
          await loadCart(); // Reload cart after removing
        }
      } else {
        // Add new item to cart
        await addToCart(food.id, quantity);
      }

      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Item added to cart!',
      });
      
      navigation.goBack();
    } catch (error) {
      console.error('Error adding to cart:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.detail || 'Failed to add to cart',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFromCart = async () => {
    Alert.alert(
      'Remove from Cart',
      'Are you sure you want to remove this item from your cart?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              await cartAPI.removeFromCart(food.id);
              Toast.show({
                type: 'success',
                text1: 'Removed',
                text2: 'Item removed from cart',
              });
              navigation.goBack();
            } catch (error) {
              Toast.show({
                type: 'error',
                text1: 'Error',
                text2: 'Failed to remove from cart',
              });
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const incrementQuantity = () => {
    if (quantity < food.quantity) {
      setQuantity(quantity + 1);
    }
  };

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Image source={{ uri: food.image }} style={styles.foodImage} />
      
      <View style={styles.content}>
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.foodName}>{food.name}</Title>
            <Paragraph style={styles.description}>{food.description}</Paragraph>
            
            <View style={styles.priceContainer}>
              <Text style={styles.price}>${parseFloat(food.price).toFixed(2)}</Text>
              <View style={styles.availabilityContainer}>
                <Ionicons name="restaurant-outline" size={16} color="#2E7D32" />
                <Text style={styles.availability}>
                  {food.quantity} {food.quantity === 1 ? 'item' : 'items'} available
                </Text>
              </View>
            </View>

            <View style={styles.quantitySection}>
              <Text style={styles.quantityLabel}>Quantity:</Text>
              <View style={styles.quantityControls}>
                <TouchableOpacity
                  style={[styles.quantityButton, quantity <= 1 && styles.quantityButtonDisabled]}
                  onPress={decrementQuantity}
                  disabled={quantity <= 1}
                >
                  <Ionicons name="remove" size={20} color={quantity <= 1 ? '#ccc' : '#2E7D32'} />
                </TouchableOpacity>
                
                <TextInput
                  value={quantity.toString()}
                  onChangeText={(text) => {
                    const num = parseInt(text) || 1;
                    if (num >= 1 && num <= food.quantity) {
                      setQuantity(num);
                    }
                  }}
                  style={styles.quantityInput}
                  keyboardType="numeric"
                  selectTextOnFocus
                />
                
                <TouchableOpacity
                  style={[styles.quantityButton, quantity >= food.quantity && styles.quantityButtonDisabled]}
                  onPress={incrementQuantity}
                  disabled={quantity >= food.quantity}
                >
                  <Ionicons name="add" size={20} color={quantity >= food.quantity ? '#ccc' : '#2E7D32'} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.totalContainer}>
              <Text style={styles.totalLabel}>Total:</Text>
              <Text style={styles.totalAmount}>${(parseFloat(food.price) * quantity).toFixed(2)}</Text>
            </View>

            <View style={styles.buttonContainer}>
              {cartItem ? (
                <View style={styles.cartButtons}>
                  <Button
                    mode="outlined"
                    onPress={handleRemoveFromCart}
                    style={[styles.button, styles.removeButton]}
                    loading={loading}
                    disabled={loading}
                  >
                    Remove from Cart
                  </Button>
                  <Button
                    mode="contained"
                    onPress={handleAddToCart}
                    style={[styles.button, styles.addButton]}
                    loading={loading}
                    disabled={loading}
                  >
                    Update Cart
                  </Button>
                </View>
              ) : (
                <Button
                  mode="contained"
                  onPress={handleAddToCart}
                  style={styles.addToCartButton}
                  loading={loading}
                  disabled={loading || food.quantity === 0}
                  contentStyle={styles.buttonContent}
                >
                  {food.quantity === 0 ? 'Out of Stock' : 'Add to Cart'}
                </Button>
              )}
            </View>
          </Card.Content>
        </Card>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  foodImage: {
    width: '100%',
    height: 250,
    resizeMode: 'cover',
  },
  content: {
    padding: 16,
  },
  card: {
    elevation: 4,
    borderRadius: 12,
  },
  foodName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 16,
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  price: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  availabilityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  availability: {
    fontSize: 14,
    color: '#2E7D32',
    marginLeft: 4,
  },
  quantitySection: {
    marginBottom: 24,
  },
  quantityLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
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
  quantityInput: {
    width: 60,
    height: 40,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '600',
    marginHorizontal: 16,
    borderWidth: 1,
    borderColor: '#2E7D32',
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  totalLabel: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  totalAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  buttonContainer: {
    marginTop: 8,
  },
  cartButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    flex: 1,
    marginHorizontal: 4,
  },
  removeButton: {
    borderColor: '#d32f2f',
  },
  addButton: {
    backgroundColor: '#2E7D32',
  },
  addToCartButton: {
    backgroundColor: '#2E7D32',
    borderRadius: 8,
  },
  buttonContent: {
    paddingVertical: 8,
  },
});

export default FoodDetailScreen;
