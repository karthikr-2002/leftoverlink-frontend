import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Card, Title, Paragraph, Button, TextInput, ActivityIndicator, Divider } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { walletAPI } from '../../services/api';
import Toast from 'react-native-toast-message';

const DeliveryWalletScreen = ({ navigation }) => {
  const [walletData, setWalletData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [addingMoney, setAddingMoney] = useState(false);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    loadWalletData();
  }, []);

  const loadWalletData = async () => {
    try {
      setLoading(true);
      const response = await walletAPI.getWallet();
      setWalletData(response);
    } catch (error) {
      console.error('Error loading wallet data:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load wallet information',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddMoney = async () => {
    const amountValue = parseFloat(amount);
    
    if (!amount || isNaN(amountValue) || amountValue <= 0) {
      Toast.show({
        type: 'error',
        text1: 'Invalid Amount',
        text2: 'Please enter a valid amount',
      });
      return;
    }

    if (amountValue < 1) {
      Toast.show({
        type: 'error',
        text1: 'Minimum Amount',
        text2: 'Minimum amount is $1.00',
      });
      return;
    }

    Alert.alert(
      'Add Money to Wallet',
      `Are you sure you want to add $${(amountValue || 0).toFixed(2)} to your wallet?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Add Money', onPress: confirmAddMoney }
      ]
    );
  };

  const confirmAddMoney = async () => {
    setAddingMoney(true);
    try {
      const amountValue = parseFloat(amount);
      const response = await walletAPI.addMoney(
        amountValue,
        description.trim() || 'Wallet top-up'
      );

      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: `$${(amountValue || 0).toFixed(2)} added to wallet!`,
      });

      // Reset form
      setAmount('');
      setDescription('');
      
      // Reload wallet data
      await loadWalletData();
    } catch (error) {
      console.error('Error adding money:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.detail || 'Failed to add money',
      });
    } finally {
      setAddingMoney(false);
    }
  };

  const quickAddAmount = (quickAmount) => {
    setAmount(quickAmount.toString());
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2E7D32" />
        <Text style={styles.loadingText}>Loading wallet...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Wallet Balance Card */}
        <Card style={styles.balanceCard} elevation={4}>
          <Card.Content style={styles.balanceContent}>
            <View style={styles.balanceHeader}>
              <Ionicons name="wallet" size={32} color="#2E7D32" />
              <Text style={styles.balanceTitle}>Delivery Wallet</Text>
            </View>
            <Text style={styles.balanceAmount}>
              ${(walletData?.balance || 0).toFixed(2)}
            </Text>
            <Text style={styles.balanceSubtext}>
              Available for expenses and withdrawals
            </Text>
          </Card.Content>
        </Card>

        {/* Quick Add Money */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Quick Add Money</Title>
            <View style={styles.quickAmounts}>
              {[10, 25, 50, 100].map((quickAmount) => (
                <TouchableOpacity
                  key={quickAmount}
                  style={styles.quickAmountButton}
                  onPress={() => quickAddAmount(quickAmount)}
                >
                  <Text style={styles.quickAmountText}>${quickAmount}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Card.Content>
        </Card>

        {/* Add Money Form */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Add Money to Wallet</Title>
            
            <TextInput
              label="Amount"
              value={amount}
              onChangeText={setAmount}
              mode="outlined"
              keyboardType="numeric"
              style={styles.input}
              placeholder="Enter amount"
              left={<TextInput.Icon icon="currency-usd" />}
            />

            <TextInput
              label="Description (Optional)"
              value={description}
              onChangeText={setDescription}
              mode="outlined"
              style={styles.input}
              placeholder="e.g., Fuel expenses, maintenance"
              multiline
              numberOfLines={2}
            />

            <Button
              mode="contained"
              onPress={handleAddMoney}
              style={styles.addMoneyButton}
              loading={addingMoney}
              disabled={addingMoney || !amount}
              contentStyle={styles.buttonContent}
            >
              {addingMoney ? 'Adding...' : 'Add Money'}
            </Button>
          </Card.Content>
        </Card>

        {/* Delivery Wallet Information */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Delivery Wallet Features</Title>
            
            <View style={styles.infoRow}>
              <Ionicons name="bicycle-outline" size={20} color="#2E7D32" />
              <Text style={styles.infoText}>Track delivery expenses</Text>
            </View>
            
            <View style={styles.infoRow}>
              <Ionicons name="cash-outline" size={20} color="#2E7D32" />
              <Text style={styles.infoText}>Manage fuel and maintenance costs</Text>
            </View>
            
            <View style={styles.infoRow}>
              <Ionicons name="card-outline" size={20} color="#2E7D32" />
              <Text style={styles.infoText}>Easy expense tracking</Text>
            </View>
            
            <View style={styles.infoRow}>
              <Ionicons name="analytics-outline" size={20} color="#2E7D32" />
              <Text style={styles.infoText}>View spending analytics</Text>
            </View>
          </Card.Content>
        </Card>

        {/* Recent Transactions */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Recent Activity</Title>
            <Text style={styles.noTransactionsText}>
              Transaction history will appear here
            </Text>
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
  content: {
    padding: 16,
  },
  balanceCard: {
    marginBottom: 16,
    borderRadius: 12,
    backgroundColor: '#2E7D32',
  },
  balanceContent: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  balanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  balanceTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 8,
  },
  balanceAmount: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  balanceSubtext: {
    fontSize: 14,
    color: '#E8F5E8',
    textAlign: 'center',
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
  quickAmounts: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickAmountButton: {
    backgroundColor: '#f0f0f0',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2E7D32',
    minWidth: 70,
    alignItems: 'center',
  },
  quickAmountText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2E7D32',
  },
  input: {
    marginBottom: 16,
  },
  addMoneyButton: {
    backgroundColor: '#2E7D32',
    borderRadius: 8,
    marginTop: 8,
  },
  buttonContent: {
    paddingVertical: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 12,
  },
  noTransactionsText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    fontStyle: 'italic',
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
});

export default DeliveryWalletScreen;
