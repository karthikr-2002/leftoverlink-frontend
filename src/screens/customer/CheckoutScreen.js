import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Card, Title, Paragraph, Button, RadioButton, TextInput, ActivityIndicator } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { checkoutAPI, walletAPI } from '../../services/api';
import Toast from 'react-native-toast-message';

const CheckoutScreen = ({ navigation }) => {
  const [checkoutData, setCheckoutData] = useState(null);
  const [walletBalance, setWalletBalance] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [deliveryCharge, setDeliveryCharge] = useState(5.00);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    loadCheckoutData();
    loadWalletBalance();
  }, []);

  const loadCheckoutData = async () => {
    try {
      setLoading(true);
      const response = await checkoutAPI.getCheckout(deliveryCharge);
      setCheckoutData(response);
    } catch (error) {
      console.error('Error loading checkout data:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load checkout information',
      });
    } finally {
      setLoading(false);
    }
  };

  const loadWalletBalance = async () => {
    try {
      const response = await walletAPI.getWallet();
      setWalletBalance(response.balance);
    } catch (error) {
      console.error('Error loading wallet balance:', error);
    }
  };

  const handlePaymentMethodChange = (method) => {
    setPaymentMethod(method);
  };

  const processPayment = async () => {
    if (!checkoutData) return;

    const paymentData = {
      payment_method: paymentMethod,
      delivery_charge: deliveryCharge,
      platform_fee_percentage: 5,
    };

    // Navigate to payment screen
    navigation.navigate('Payment', {
      paymentData,
      checkoutData,
    });
  };

  const confirmOrder = () => {
    if (paymentMethod === 'wallet' && walletBalance < checkoutData?.cart_summary?.total) {
      Alert.alert(
        'Insufficient Balance',
        'Your wallet balance is insufficient. Please add money to your wallet or choose a different payment method.',
        [
          { text: 'OK' },
          { text: 'Add Money', onPress: () => navigation.navigate('WalletStack') }
        ]
      );
      return;
    }

    Alert.alert(
      'Confirm Order',
      `Are you sure you want to place this order for $${(checkoutData?.cart_summary?.total || 0).toFixed(2)}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Confirm', onPress: processPayment }
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2E7D32" />
        <Text style={styles.loadingText}>Loading checkout...</Text>
      </View>
    );
  }

  if (!checkoutData || checkoutData.cart_summary.item_count === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="cart-outline" size={80} color="#ccc" />
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Text style={styles.emptySubtitle}>
          Add items to your cart before checkout
        </Text>
        <Button
          mode="contained"
          onPress={() => navigation.goBack()}
          style={styles.browseButton}
        >
          Back to Cart
        </Button>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Order Summary */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Order Summary</Title>
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Items ({checkoutData.cart_summary.item_count}):</Text>
              <Text style={styles.summaryValue}>${(checkoutData.cart_summary.subtotal || 0).toFixed(2)}</Text>
            </View>
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery Charge:</Text>
              <Text style={styles.summaryValue}>${(checkoutData.cart_summary.delivery_charge || 0).toFixed(2)}</Text>
            </View>
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Platform Fee:</Text>
              <Text style={styles.summaryValue}>${(checkoutData.cart_summary.platform_fee || 0).toFixed(2)}</Text>
            </View>
            
            <View style={styles.divider} />
            
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total:</Text>
              <Text style={styles.totalValue}>${(checkoutData.cart_summary.total || 0).toFixed(2)}</Text>
            </View>
          </Card.Content>
        </Card>

        {/* Payment Methods */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Payment Method</Title>
            
            <View style={styles.paymentOption}>
              <RadioButton
                value="cod"
                status={paymentMethod === 'cod' ? 'checked' : 'unchecked'}
                onPress={() => handlePaymentMethodChange('cod')}
                color="#2E7D32"
              />
              <View style={styles.paymentInfo}>
                <Text style={styles.paymentLabel}>Cash on Delivery</Text>
                <Text style={styles.paymentDescription}>Pay when your order arrives</Text>
              </View>
              <Ionicons name="cash-outline" size={24} color="#2E7D32" />
            </View>

            <View style={styles.paymentOption}>
              <RadioButton
                value="wallet"
                status={paymentMethod === 'wallet' ? 'checked' : 'unchecked'}
                onPress={() => handlePaymentMethodChange('wallet')}
                color="#2E7D32"
              />
              <View style={styles.paymentInfo}>
                <Text style={styles.paymentLabel}>Wallet</Text>
                <Text style={styles.paymentDescription}>
                  Balance: ${(walletBalance || 0).toFixed(2)}
                  {walletBalance < checkoutData.cart_summary.total && (
                    <Text style={styles.insufficientBalance}> (Insufficient)</Text>
                  )}
                </Text>
              </View>
              <Ionicons name="wallet-outline" size={24} color="#2E7D32" />
            </View>

            <View style={styles.paymentOption}>
              <RadioButton
                value="online"
                status={paymentMethod === 'online' ? 'checked' : 'unchecked'}
                onPress={() => handlePaymentMethodChange('online')}
                color="#2E7D32"
              />
              <View style={styles.paymentInfo}>
                <Text style={styles.paymentLabel}>Online Payment</Text>
                <Text style={styles.paymentDescription}>Credit/Debit card or UPI</Text>
              </View>
              <Ionicons name="card-outline" size={24} color="#2E7D32" />
            </View>
          </Card.Content>
        </Card>

        {/* Delivery Information */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Delivery Information</Title>
            
            <View style={styles.deliveryInfo}>
              <Ionicons name="location-outline" size={20} color="#666" />
              <Text style={styles.deliveryText}>
                Delivery charge: ${(deliveryCharge || 0).toFixed(2)}
              </Text>
            </View>
            
            <View style={styles.deliveryInfo}>
              <Ionicons name="time-outline" size={20} color="#666" />
              <Text style={styles.deliveryText}>
                Estimated delivery: 30-45 minutes
              </Text>
            </View>
          </Card.Content>
        </Card>

        {/* Place Order Button */}
        <Button
          mode="contained"
          onPress={confirmOrder}
          style={styles.placeOrderButton}
          loading={processing}
          disabled={processing}
          contentStyle={styles.placeOrderButtonContent}
        >
          {processing ? 'Processing...' : `Proceed to Payment - $${(checkoutData.cart_summary.total || 0).toFixed(2)}`}
        </Button>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 16,
  },
  card: {
    marginBottom: 16,
    elevation: 2,
    borderRadius: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 16,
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
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 12,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  totalValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  paymentInfo: {
    flex: 1,
    marginLeft: 12,
  },
  paymentLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  paymentDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  insufficientBalance: {
    color: '#d32f2f',
    fontWeight: '600',
  },
  deliveryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  deliveryText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  placeOrderButton: {
    backgroundColor: '#2E7D32',
    borderRadius: 8,
    marginTop: 16,
  },
  placeOrderButtonContent: {
    paddingVertical: 12,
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

export default CheckoutScreen;
