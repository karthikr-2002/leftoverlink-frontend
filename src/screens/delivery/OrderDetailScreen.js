import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Card, Title, Paragraph, Button, Chip, TextInput, ActivityIndicator } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { deliveryAPI } from '../../services/api';
import Toast from 'react-native-toast-message';

const OrderDetailScreen = ({ route, navigation }) => {
  const { order } = route.params;
  const [currentOrder, setCurrentOrder] = useState(order);
  const [loading, setLoading] = useState(false);
  const [codAmount, setCodAmount] = useState('');
  const [submittingCOD, setSubmittingCOD] = useState(false);

  const getStatusOptions = () => {
    if (currentOrder.delivery_type === 'takeaway') {
      return [
        { value: 'confirmed', label: 'Confirmed', icon: 'checkmark-circle-outline' },
        { value: 'preparing', label: 'Preparing', icon: 'restaurant-outline' },
        { value: 'ready_for_pickup', label: 'Ready for Pickup', icon: 'restaurant-outline' },
        { value: 'delivered', label: 'Picked Up', icon: 'checkmark-done-outline' },
      ];
    } else {
      return [
        { value: 'confirmed', label: 'Confirmed', icon: 'checkmark-circle-outline' },
        { value: 'preparing', label: 'Preparing', icon: 'restaurant-outline' },
        { value: 'out_for_delivery', label: 'Out for Delivery', icon: 'bicycle-outline' },
        { value: 'delivered', label: 'Delivered', icon: 'checkmark-done-outline' },
      ];
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return '#2196F3';
      case 'preparing':
        return '#9C27B0';
      case 'out_for_delivery':
        return '#FF5722';
      case 'ready_for_pickup':
        return '#FF9800';
      case 'delivered':
        return '#4CAF50';
      default:
        return '#666';
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const updateStatus = async (newStatus) => {
    setLoading(true);
    try {
      const response = await deliveryAPI.updateDeliveryStatus(currentOrder.id, newStatus);
      setCurrentOrder(response.order);
      
      Toast.show({
        type: 'success',
        text1: 'Status Updated',
        text2: `Order status updated to ${newStatus.replace('_', ' ')}`,
      });
    } catch (error) {
      console.error('Error updating status:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.detail || 'Failed to update status',
      });
    } finally {
      setLoading(false);
    }
  };

  const collectCOD = async () => {
    const amount = parseFloat(codAmount);
    const expectedAmount = currentOrder.total_amount + currentOrder.delivery_charge + currentOrder.platform_fee;
    
    if (!codAmount || isNaN(amount) || amount <= 0) {
      Toast.show({
        type: 'error',
        text1: 'Invalid Amount',
        text2: 'Please enter a valid amount',
      });
      return;
    }

    if (amount !== expectedAmount) {
      Toast.show({
        type: 'error',
        text1: 'Amount Mismatch',
        text2: `Expected: ₹${(expectedAmount || 0).toFixed(2)}, Entered: ₹${(amount || 0).toFixed(2)}`,
      });
      return;
    }

    confirmCollectCOD(amount);
  };

  const confirmCollectCOD = async (amount) => {
    setSubmittingCOD(true);
    try {
      const response = await deliveryAPI.collectCOD(currentOrder.id, amount);
      setCurrentOrder(response.order);
      
      Toast.show({
        type: 'success',
        text1: 'COD Collected!',
        text2: `₹${(amount || 0).toFixed(2)} collected successfully`,
      });
      
      setCodAmount('');
    } catch (error) {
      console.error('Error collecting COD:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.detail || 'Failed to collect COD',
      });
    } finally {
      setSubmittingCOD(false);
    }
  };

  const submitCOD = async () => {
    if (currentOrder.payment_method === 'cod' && currentOrder.cod_amount_collected > 0) {
      try {
        setSubmittingCOD(true);
        const response = await deliveryAPI.submitCOD(
          currentOrder.id, 
          currentOrder.cod_amount_collected,
          'cash', // default submission method
          'COD submitted via mobile app' // default notes
        );
        
        // Update the order with submission status
        setCurrentOrder(prev => ({
          ...prev,
          cod_submission_status: 'submitted'
        }));
        
        Toast.show({
          type: 'success',
          text1: 'COD Submitted!',
          text2: `₹${(currentOrder.cod_amount_collected || 0).toFixed(2)} submitted successfully`,
        });
      } catch (error) {
        console.error('Error submitting COD:', error);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: error.response?.data?.detail || 'Failed to submit COD',
        });
      } finally {
        setSubmittingCOD(false);
      }
    } else {
      Toast.show({
        type: 'error',
        text1: 'No COD to Submit',
        text2: 'COD amount must be collected first',
      });
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Order Header */}
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.orderHeader}>
              <Title style={styles.orderId}>#{currentOrder.order_id}</Title>
              <Chip
                mode="outlined"
                style={[styles.statusChip, { borderColor: getStatusColor(currentOrder.delivery_status) }]}
                textStyle={{ color: getStatusColor(currentOrder.delivery_status) }}
              >
                {(currentOrder.delivery_status || 'pending').replace('_', ' ').toUpperCase()}
              </Chip>
            </View>
            <Text style={styles.orderDate}>{formatDate(currentOrder.ordered_at)}</Text>
          </Card.Content>
        </Card>

        {/* Customer Information */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>
              {currentOrder.delivery_type === 'takeaway' ? 'Customer & Pickup Information' : 'Customer Information'}
            </Title>
            <View style={styles.infoRow}>
              <Ionicons name="person-outline" size={20} color="#666" />
              <Text style={styles.infoText}>{currentOrder.customer_name}</Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="call-outline" size={20} color="#666" />
              <Text style={styles.infoText}>{currentOrder.customer_phone}</Text>
            </View>
            {currentOrder.delivery_type === 'takeaway' ? (
              <View style={styles.infoRow}>
                <Ionicons name="restaurant-outline" size={20} color="#666" />
                <Text style={styles.infoText}>Customer will pick up from restaurant</Text>
              </View>
            ) : (
              <View style={styles.infoRow}>
                <Ionicons name="location-outline" size={20} color="#666" />
                <Text style={styles.infoText}>{currentOrder.address}</Text>
              </View>
            )}
          </Card.Content>
        </Card>

        {/* Order Details */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Order Details</Title>
            <View style={styles.infoRow}>
              <Ionicons name="restaurant-outline" size={20} color="#666" />
              <Text style={styles.infoText}>{currentOrder.food_name}</Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="basket-outline" size={20} color="#666" />
              <Text style={styles.infoText}>Quantity: {currentOrder.quantity}</Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="card-outline" size={20} color="#666" />
              <Text style={styles.infoText}>
                Payment: {(currentOrder.payment_method || 'cod').toUpperCase()} • {(currentOrder.payment_status || 'pending').toUpperCase()}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons 
                name={currentOrder.delivery_type === 'takeaway' ? 'restaurant-outline' : 'bicycle-outline'} 
                size={20} 
                color="#666" 
              />
              <Text style={styles.infoText}>
                Type: {(currentOrder.delivery_type || 'delivery').replace('_', ' ').toUpperCase()}
              </Text>
            </View>
          </Card.Content>
        </Card>

        {/* Amount Details */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Amount Details</Title>
            <View style={styles.amountRow}>
              <Text style={styles.amountLabel}>Order Total:</Text>
              <Text style={styles.amountValue}>₹{(currentOrder.total_amount || 0).toFixed(2)}</Text>
            </View>
            {currentOrder.delivery_charge > 0 && (
              <View style={styles.amountRow}>
                <Text style={styles.amountLabel}>Delivery Charge:</Text>
                <Text style={styles.amountValue}>₹{(currentOrder.delivery_charge || 0).toFixed(2)}</Text>
              </View>
            )}
            {currentOrder.platform_fee > 0 && (
              <View style={styles.amountRow}>
                <Text style={styles.amountLabel}>Platform Fee:</Text>
                <Text style={styles.amountValue}>₹{(currentOrder.platform_fee || 0).toFixed(2)}</Text>
              </View>
            )}
            <View style={styles.divider} />
            <View style={styles.amountRow}>
              <Text style={styles.totalLabel}>Total Amount:</Text>
              <Text style={styles.totalValue}>
                ₹{((currentOrder.total_amount || 0) + (currentOrder.delivery_charge || 0) + (currentOrder.platform_fee || 0)).toFixed(2)}
              </Text>
            </View>
          </Card.Content>
        </Card>

        {/* Status Updates and COD Collection */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Update Status</Title>
            {getStatusOptions().map((status) => (
              <TouchableOpacity
                key={status.value}
                style={[
                  styles.statusButton,
                  currentOrder.delivery_status === status.value && styles.statusButtonActive
                ]}
                onPress={() => updateStatus(status.value)}
                disabled={loading}
              >
                <Ionicons
                  name={status.icon}
                  size={20}
                  color={currentOrder.delivery_status === status.value ? '#fff' : '#2E7D32'}
                />
                <Text style={[
                  styles.statusButtonText,
                  currentOrder.delivery_status === status.value && styles.statusButtonTextActive
                ]}>
                  {status.label}
                </Text>
              </TouchableOpacity>
            ))}

            {/* COD Collection Section */}
            {currentOrder.payment_method === 'cod' && (
              <View style={styles.codSection}>
                <View style={styles.divider} />
                <Title style={styles.codSectionTitle}>COD Collection</Title>
                
                {currentOrder.cod_amount_collected > 0 ? (
                  <View>
                    <View style={styles.codCollected}>
                      <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
                      <Text style={styles.codCollectedText}>
                        COD Collected: ₹{(currentOrder.cod_amount_collected || 0).toFixed(2)}
                      </Text>
                    </View>
                    
                    {currentOrder.cod_submission_status ? (
                      <View style={styles.submissionStatusCard}>
                        <View style={styles.submissionStatusInfo}>
                          <Ionicons 
                            name={currentOrder.cod_submission_status === 'verified' ? 'checkmark-circle' : 
                                  currentOrder.cod_submission_status === 'rejected' ? 'close-circle' : 
                                  'time-outline'} 
                            size={24} 
                            color={currentOrder.cod_submission_status === 'verified' ? '#4CAF50' : 
                                   currentOrder.cod_submission_status === 'rejected' ? '#F44336' : 
                                   '#FF9800'} 
                          />
                          <Text style={styles.submissionStatusInfoText}>
                            Submission Status: {currentOrder.cod_submission_status.toUpperCase()}
                          </Text>
                        </View>
                        {currentOrder.cod_submission_status === 'submitted' && (
                          <Text style={styles.submissionNote}>
                            Your COD submission is pending admin verification
                          </Text>
                        )}
                      </View>
                    ) : (
                      <View style={styles.submitSection}>
                        <Text style={styles.submitSectionTitle}>Submit to Company</Text>
                        <Text style={styles.submitSectionDescription}>
                          Submit the collected amount to the company
                        </Text>
                        <Button
                          mode="contained"
                          onPress={submitCOD}
                          style={styles.submitButton}
                          contentStyle={styles.buttonContent}
                          loading={submittingCOD}
                          disabled={submittingCOD}
                          icon="bank-transfer"
                        >
                          {submittingCOD ? 'Submitting...' : `Submit ₹${(currentOrder.cod_amount_collected || 0).toFixed(2)}`}
                        </Button>
                      </View>
                    )}
                  </View>
                ) : currentOrder.delivery_status === 'delivered' ? (
                  <View style={styles.codForm}>
                    <TextInput
                      label="Amount Collected"
                      value={codAmount}
                      onChangeText={setCodAmount}
                      mode="outlined"
                      keyboardType="numeric"
                      style={styles.codInput}
                      placeholder="Enter amount collected"
                      left={<TextInput.Icon icon="currency-usd" />}
                    />
                    <Button
                      mode="contained"
                      onPress={collectCOD}
                      style={styles.collectButton}
                      loading={submittingCOD}
                      disabled={submittingCOD || !codAmount}
                    >
                      Collect COD
                    </Button>
                  </View>
                ) : (
                  <View style={styles.codNotAvailable}>
                    <Ionicons name="information-circle-outline" size={24} color="#FF9800" />
                    <Text style={styles.codNotAvailableText}>
                      COD collection available only after delivery
                    </Text>
                  </View>
                )}
              </View>
            )}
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
  card: {
    marginBottom: 16,
    elevation: 2,
    borderRadius: 8,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  orderId: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  orderDate: {
    fontSize: 14,
    color: '#666',
  },
  statusChip: {
    height: 32,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 16,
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
    flex: 1,
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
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
  divider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 12,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  codCollected: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E8',
    padding: 12,
    borderRadius: 8,
  },
  codCollectedText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4CAF50',
    marginLeft: 8,
  },
  codForm: {
    marginTop: 8,
  },
  codInput: {
    marginBottom: 16,
  },
  collectButton: {
    backgroundColor: '#FF9800',
  },
  statusButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2E7D32',
    marginBottom: 8,
    backgroundColor: '#fff',
  },
  statusButtonActive: {
    backgroundColor: '#2E7D32',
  },
  statusButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2E7D32',
    marginLeft: 12,
  },
  statusButtonTextActive: {
    color: '#fff',
  },
  submitButton: {
    backgroundColor: '#2E7D32',
    borderRadius: 8,
    marginTop: 8,
  },
  buttonContent: {
    paddingVertical: 8,
  },
  codNotAvailable: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    padding: 12,
    borderRadius: 8,
  },
  codNotAvailableText: {
    fontSize: 14,
    color: '#FF9800',
    marginLeft: 8,
    flex: 1,
  },
  submissionStatus: {
    marginTop: 8,
    padding: 8,
    backgroundColor: '#E3F2FD',
    borderRadius: 4,
  },
  submissionStatusText: {
    fontSize: 12,
    color: '#1976D2',
    fontWeight: '600',
  },
  submissionStatusCard: {
    marginTop: 8,
  },
  submissionStatusInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  submissionStatusInfoText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 8,
  },
  submissionNote: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  codSection: {
    marginTop: 16,
  },
  codSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 12,
  },
  submitSection: {
    marginTop: 16,
    padding: 16,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  submitSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 4,
  },
  submitSectionDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
});

export default OrderDetailScreen;
