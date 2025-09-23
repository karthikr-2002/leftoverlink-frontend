import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { Card, Title, Paragraph, Button, TextInput, RadioButton } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { deliveryAPI } from '../../services/api';
import Toast from 'react-native-toast-message';

const CODSubmissionScreen = ({ route, navigation }) => {
  const { order } = route.params;
  const [submissionMethod, setSubmissionMethod] = useState('cash');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submissionMethods = [
    { value: 'cash', label: 'Cash', icon: 'cash-outline' },
    { value: 'bank_transfer', label: 'Bank Transfer', icon: 'card-outline' },
    { value: 'upi', label: 'UPI', icon: 'phone-portrait-outline' },
  ];

  const handleSubmitCOD = () => {
    Alert.alert(
      'Submit COD Payment',
      `Are you sure you want to submit ₹${(order.cod_amount_collected || 0).toFixed(2)} via ${submissionMethod}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Submit', onPress: confirmSubmitCOD }
      ]
    );
  };

  const confirmSubmitCOD = async () => {
    setSubmitting(true);
    try {
      const response = await deliveryAPI.submitCOD(
        order.id,
        order.cod_amount_collected,
        submissionMethod,
        notes.trim()
      );

      Toast.show({
        type: 'success',
        text1: 'COD Submitted!',
        text2: `₹${(order.cod_amount_collected || 0).toFixed(2)} submitted successfully`,
      });

      // Navigate back to orders
      navigation.navigate('MyOrdersStack');
    } catch (error) {
      console.error('Error submitting COD:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.detail || 'Failed to submit COD',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Order Summary */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Order Summary</Title>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Order ID:</Text>
              <Text style={styles.summaryValue}>#{order.order_id}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Customer:</Text>
              <Text style={styles.summaryValue}>{order.customer_name}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>COD Amount:</Text>
              <Text style={styles.summaryValue}>₹{(order.cod_amount_collected || 0).toFixed(2)}</Text>
            </View>
          </Card.Content>
        </Card>

        {/* Submission Method */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Submission Method</Title>
            {submissionMethods.map((method) => (
              <View key={method.value} style={styles.methodOption}>
                <RadioButton
                  value={method.value}
                  status={submissionMethod === method.value ? 'checked' : 'unchecked'}
                  onPress={() => setSubmissionMethod(method.value)}
                  color="#2E7D32"
                />
                <View style={styles.methodInfo}>
                  <Text style={styles.methodLabel}>{method.label}</Text>
                </View>
                <Ionicons name={method.icon} size={24} color="#2E7D32" />
              </View>
            ))}
          </Card.Content>
        </Card>

        {/* Notes */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Additional Notes</Title>
            <TextInput
              label="Notes (Optional)"
              value={notes}
              onChangeText={setNotes}
              mode="outlined"
              multiline
              numberOfLines={4}
              style={styles.notesInput}
              placeholder="Add any additional information about the submission..."
            />
          </Card.Content>
        </Card>

        {/* Important Information */}
        <Card style={styles.infoCard}>
          <Card.Content>
            <Title style={styles.infoTitle}>Important Information</Title>
            <View style={styles.infoRow}>
              <Ionicons name="information-circle-outline" size={20} color="#2196F3" />
              <Text style={styles.infoText}>
                COD submissions are subject to verification by admin
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="time-outline" size={20} color="#2196F3" />
              <Text style={styles.infoText}>
                Verification typically takes 1-2 business days
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="shield-checkmark-outline" size={20} color="#2196F3" />
              <Text style={styles.infoText}>
                All submissions are tracked and recorded
              </Text>
            </View>
          </Card.Content>
        </Card>

        {/* Submit Button */}
        <Button
          mode="contained"
          onPress={handleSubmitCOD}
          style={styles.submitButton}
          loading={submitting}
          disabled={submitting}
          contentStyle={styles.buttonContent}
        >
          {submitting ? 'Submitting...' : `Submit ₹${(order.cod_amount_collected || 0).toFixed(2)}`}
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
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  methodOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  methodInfo: {
    flex: 1,
    marginLeft: 12,
  },
  methodLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  notesInput: {
    marginTop: 8,
  },
  infoCard: {
    marginBottom: 16,
    elevation: 2,
    borderRadius: 8,
    backgroundColor: '#E3F2FD',
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#1976D2',
    marginLeft: 12,
    flex: 1,
    lineHeight: 20,
  },
  submitButton: {
    backgroundColor: '#2E7D32',
    borderRadius: 8,
    marginTop: 8,
  },
  buttonContent: {
    paddingVertical: 12,
  },
});

export default CODSubmissionScreen;
