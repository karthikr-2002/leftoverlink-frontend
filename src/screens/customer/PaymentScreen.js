import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { Card, Title, Paragraph, Button, TextInput, ActivityIndicator } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { checkoutAPI } from '../../services/api';
import Toast from 'react-native-toast-message';

const PaymentScreen = ({ route, navigation }) => {
  const { paymentData, checkoutData } = route.params;
  const [processing, setProcessing] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardholderName, setCardholderName] = useState('');

  // Auto-fill test data for easy testing
  useEffect(() => {
    if (paymentData.payment_method === 'online') {
      setCardNumber('4111111111111111');
      setExpiryDate('12/25');
      setCvv('123');
      setCardholderName('Test User');
    }
  }, [paymentData.payment_method]);

  const validateCardDetails = () => {
    if (!cardNumber || !expiryDate || !cvv || !cardholderName) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please fill in all card details',
      });
      return false;
    }

    // Basic validation
    if (cardNumber.length < 16) {
      Toast.show({
        type: 'error',
        text1: 'Invalid Card',
        text2: 'Please enter a valid 16-digit card number',
      });
      return false;
    }

    if (cvv.length < 3) {
      Toast.show({
        type: 'error',
        text1: 'Invalid CVV',
        text2: 'Please enter a valid 3-digit CVV',
      });
      return false;
    }

    return true;
  };

  const processPayment = async () => {
    // Only validate card details for online payments
    if (paymentData.payment_method === 'online' && !validateCardDetails()) {
      return;
    }

    setProcessing(true);
    try {
      let mockPaymentData = {};

      // Only simulate payment processing for online payments
      if (paymentData.payment_method === 'online') {
        // Simulate payment processing delay
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Mock payment data for online payments
        mockPaymentData = {
          card_number: cardNumber,
          expiry_date: expiryDate,
          cvv: cvv,
          cardholder_name: cardholderName,
          amount: checkoutData.cart_summary.total,
          payment_id: `PAY_${Date.now()}`,
          transaction_id: `TXN_${Date.now()}`,
        };
      }

      // Process payment with backend
      const response = await checkoutAPI.processPayment({
        ...paymentData,
        payment_data: mockPaymentData,
      });

      const successMessage = paymentData.payment_method === 'cod' 
        ? 'Order placed successfully! Pay cash on delivery.'
        : 'Payment Successful!';

      Toast.show({
        type: 'success',
        text1: paymentData.payment_method === 'cod' ? 'Order Placed!' : 'Payment Successful!',
        text2: successMessage,
      });

      // Navigate to orders screen after a short delay to show the success message
      setTimeout(() => {
        navigation.navigate('OrdersStack', { screen: 'Orders' });
      }, 1500);
    } catch (error) {
      console.error('Error processing payment:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.detail || 'Failed to process payment',
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleBack = () => {
    const alertTitle = paymentData.payment_method === 'cod' ? 'Cancel Order' : 'Cancel Payment';
    const alertMessage = paymentData.payment_method === 'cod' 
      ? 'Are you sure you want to cancel this order?' 
      : 'Are you sure you want to cancel this payment?';
    const continueText = paymentData.payment_method === 'cod' ? 'Continue Order' : 'Continue Payment';
    
    Alert.alert(
      alertTitle,
      alertMessage,
      [
        { text: continueText, style: 'cancel' },
        { text: 'Cancel', onPress: () => navigation.goBack() }
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Button
          mode="text"
          onPress={handleBack}
          icon="arrow-left"
          style={styles.backButton}
        >
          Back
        </Button>
        <Title style={styles.headerTitle}>
          {paymentData.payment_method === 'cod' ? 'Order Confirmation' : 'Payment'}
        </Title>
      </View>

      {/* Order Summary */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>Order Summary</Title>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal:</Text>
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
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total:</Text>
            <Text style={styles.totalValue}>${(checkoutData.cart_summary.total || 0).toFixed(2)}</Text>
          </View>
        </Card.Content>
      </Card>

      {/* Payment Method */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>Payment Method</Title>
          <View style={styles.paymentMethodInfo}>
            <Ionicons name="card-outline" size={24} color="#2E7D32" />
            <Text style={styles.paymentMethodText}>
              {paymentData.payment_method === 'online' ? 'Credit/Debit Card' : 
               paymentData.payment_method === 'wallet' ? 'Wallet Payment' : 'Cash on Delivery'}
            </Text>
          </View>
        </Card.Content>
      </Card>

      {/* Card Details (only for online payment) */}
      {paymentData.payment_method === 'online' && (
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Card Details</Title>
            <Text style={styles.testNote}>
              💡 Test Card: 4111 1111 1111 1111 | Exp: 12/25 | CVV: 123
            </Text>
            
            <TextInput
              label="Card Number"
              value={cardNumber}
              onChangeText={setCardNumber}
              mode="outlined"
              keyboardType="numeric"
              style={styles.input}
              placeholder="1234 5678 9012 3456"
              maxLength={16}
            />
            
            <View style={styles.row}>
              <TextInput
                label="Expiry Date"
                value={expiryDate}
                onChangeText={setExpiryDate}
                mode="outlined"
                style={[styles.input, styles.halfInput]}
                placeholder="MM/YY"
                maxLength={5}
              />
              <TextInput
                label="CVV"
                value={cvv}
                onChangeText={setCvv}
                mode="outlined"
                keyboardType="numeric"
                style={[styles.input, styles.halfInput]}
                placeholder="123"
                maxLength={3}
                secureTextEntry
              />
            </View>
            
            <TextInput
              label="Cardholder Name"
              value={cardholderName}
              onChangeText={setCardholderName}
              mode="outlined"
              style={styles.input}
              placeholder="John Doe"
            />
          </Card.Content>
        </Card>
      )}

      {/* Wallet Payment Info */}
      {paymentData.payment_method === 'wallet' && (
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Wallet Payment</Title>
            <View style={styles.walletInfo}>
              <Ionicons name="wallet-outline" size={24} color="#2E7D32" />
              <Text style={styles.walletText}>
                Payment will be deducted from your wallet balance
              </Text>
            </View>
            <Text style={styles.walletBalance}>
              Available Balance: ${(checkoutData.wallet_balance || 0).toFixed(2)}
            </Text>
          </Card.Content>
        </Card>
      )}

      {/* COD Info */}
      {paymentData.payment_method === 'cod' && (
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Cash on Delivery</Title>
            <View style={styles.codInfo}>
              <Ionicons name="cash-outline" size={24} color="#2E7D32" />
              <Text style={styles.codText}>
                Pay cash when your order is delivered
              </Text>
            </View>
            <Text style={styles.codAmount}>
              Amount to pay: ${(checkoutData.cart_summary.total || 0).toFixed(2)}
            </Text>
          </Card.Content>
        </Card>
      )}

      {/* Pay Button */}
      <Button
        mode="contained"
        onPress={processPayment}
        style={styles.payButton}
        loading={processing}
        disabled={processing}
        contentStyle={styles.payButtonContent}
        icon={paymentData.payment_method === 'cod' ? 'cash' : 'credit-card'}
      >
        {processing ? 'Processing...' : 
         paymentData.payment_method === 'cod' ? 'Place Order' : 
         `Pay $${(checkoutData.cart_summary.total || 0).toFixed(2)}`}
      </Button>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  card: {
    margin: 16,
    elevation: 2,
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
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingTop: 8,
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  paymentMethodInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentMethodText: {
    fontSize: 16,
    marginLeft: 8,
    color: '#333',
  },
  testNote: {
    fontSize: 14,
    color: '#FF9800',
    backgroundColor: '#FFF3E0',
    padding: 8,
    borderRadius: 4,
    marginBottom: 16,
    textAlign: 'center',
  },
  input: {
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    flex: 0.48,
  },
  walletInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  walletText: {
    fontSize: 16,
    marginLeft: 8,
    color: '#333',
  },
  walletBalance: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2E7D32',
    textAlign: 'center',
  },
  codInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  codText: {
    fontSize: 16,
    marginLeft: 8,
    color: '#333',
  },
  codAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2E7D32',
    textAlign: 'center',
  },
  payButton: {
    margin: 16,
    marginTop: 8,
  },
  payButtonContent: {
    paddingVertical: 8,
  },
});

export default PaymentScreen;
