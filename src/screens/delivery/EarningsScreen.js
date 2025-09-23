import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { Card, Title, Paragraph, ActivityIndicator, Chip } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { deliveryAPI } from '../../services/api';
import Toast from 'react-native-toast-message';

const EarningsScreen = ({ navigation }) => {
  const [earningsData, setEarningsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadEarnings();
  }, []);

  const loadEarnings = async () => {
    try {
      setLoading(true);
      const response = await deliveryAPI.getEarnings();
      setEarningsData(response);
    } catch (error) {
      console.error('Error loading earnings:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load earnings data',
      });
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadEarnings();
    setRefreshing(false);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getEarningTypeColor = (type) => {
    switch (type) {
      case 'delivery_charge':
        return '#4CAF50';
      case 'cod_collection':
        return '#FF9800';
      case 'bonus':
        return '#9C27B0';
      default:
        return '#666';
    }
  };

  const getEarningTypeIcon = (type) => {
    switch (type) {
      case 'delivery_charge':
        return 'bicycle-outline';
      case 'cod_collection':
        return 'cash-outline';
      case 'bonus':
        return 'gift-outline';
      default:
        return 'help-circle-outline';
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2E7D32" />
        <Text style={styles.loadingText}>Loading earnings...</Text>
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.content}>
        {/* Earnings Summary */}
        <Card style={styles.summaryCard} elevation={4}>
          <Card.Content style={styles.summaryContent}>
            <View style={styles.summaryHeader}>
              <Ionicons name="cash" size={32} color="#2E7D32" />
              <Text style={styles.summaryTitle}>Total Earnings</Text>
            </View>
            <Text style={styles.totalEarnings}>
              ₹{earningsData?.total_earnings?.toFixed(2) || '0.00'}
            </Text>
            
            <View style={styles.summaryStats}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>₹{earningsData?.paid_earnings?.toFixed(2) || '0.00'}</Text>
                <Text style={styles.statLabel}>Paid</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>₹{earningsData?.pending_earnings?.toFixed(2) || '0.00'}</Text>
                <Text style={styles.statLabel}>Pending</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{earningsData?.total_deliveries || 0}</Text>
                <Text style={styles.statLabel}>Deliveries</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Earnings Breakdown */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Earnings Breakdown</Title>
            
            {earningsData?.earnings_breakdown?.length > 0 ? (
              earningsData.earnings_breakdown.map((earning, index) => (
                <View key={index} style={styles.earningItem}>
                  <View style={styles.earningHeader}>
                    <View style={styles.earningInfo}>
                      <Text style={styles.orderId}>#{earning.order_id}</Text>
                      <Text style={styles.earningDate}>{formatDate(earning.date)}</Text>
                    </View>
                    <View style={styles.earningAmount}>
                      <Text style={styles.amount}>₹{(earning.amount || 0).toFixed(2)}</Text>
                      <Chip
                        mode="outlined"
                        style={[
                          styles.typeChip,
                          { borderColor: getEarningTypeColor(earning.type) }
                        ]}
                        textStyle={{ color: getEarningTypeColor(earning.type) }}
                        icon={() => (
                          <Ionicons
                            name={getEarningTypeIcon(earning.type)}
                            size={16}
                            color={getEarningTypeColor(earning.type)}
                          />
                        )}
                      >
                        {(earning.type || 'unknown').replace('_', ' ').toUpperCase()}
                      </Chip>
                    </View>
                  </View>
                  
                  <Text style={styles.description}>{earning.description}</Text>
                  
                  <View style={styles.earningFooter}>
                    <View style={styles.statusContainer}>
                      {earning.is_paid ? (
                        <Chip
                          mode="outlined"
                          style={[styles.statusChip, { borderColor: '#4CAF50' }]}
                          textStyle={{ color: '#4CAF50' }}
                          icon={() => <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />}
                        >
                          PAID
                        </Chip>
                      ) : (
                        <Chip
                          mode="outlined"
                          style={[styles.statusChip, { borderColor: '#FF9800' }]}
                          textStyle={{ color: '#FF9800' }}
                          icon={() => <Ionicons name="time-outline" size={16} color="#FF9800" />}
                        >
                          PENDING
                        </Chip>
                      )}
                    </View>
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.emptyContainer}>
                <Ionicons name="cash-outline" size={48} color="#ccc" />
                <Text style={styles.emptyText}>No earnings yet</Text>
                <Text style={styles.emptySubtext}>
                  Complete deliveries to start earning
                </Text>
              </View>
            )}
          </Card.Content>
        </Card>

        {/* Payment Information */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Payment Information</Title>
            <View style={styles.paymentInfo}>
              <Ionicons name="information-circle-outline" size={20} color="#2196F3" />
              <Text style={styles.paymentText}>
                Payments are processed weekly on Fridays
              </Text>
            </View>
            <View style={styles.paymentInfo}>
              <Ionicons name="time-outline" size={20} color="#2196F3" />
              <Text style={styles.paymentText}>
                Pending earnings will be paid within 1-2 business days
              </Text>
            </View>
            <View style={styles.paymentInfo}>
              <Ionicons name="card-outline" size={20} color="#2196F3" />
              <Text style={styles.paymentText}>
                Payments are made to your registered bank account
              </Text>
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
  content: {
    padding: 16,
  },
  summaryCard: {
    marginBottom: 16,
    borderRadius: 12,
    backgroundColor: '#2E7D32',
  },
  summaryContent: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 8,
  },
  totalEarnings: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
  },
  summaryStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#E8F5E8',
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
  earningItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  earningHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  earningInfo: {
    flex: 1,
  },
  orderId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 2,
  },
  earningDate: {
    fontSize: 12,
    color: '#666',
  },
  earningAmount: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  typeChip: {
    height: 24,
  },
  description: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  earningFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  statusContainer: {
    alignItems: 'flex-end',
  },
  statusChip: {
    height: 28,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginTop: 12,
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  paymentInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  paymentText: {
    fontSize: 14,
    color: '#1976D2',
    marginLeft: 12,
    flex: 1,
    lineHeight: 20,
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

export default EarningsScreen;
