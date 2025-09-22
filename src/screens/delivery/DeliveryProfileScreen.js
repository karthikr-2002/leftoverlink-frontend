import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Card, Title, Paragraph, Button, TextInput, Switch, ActivityIndicator } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { deliveryAPI } from '../../services/api';
import Toast from 'react-native-toast-message';

const DeliveryProfileScreen = ({ navigation }) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [isAvailable, setIsAvailable] = useState(true);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [vehicleType, setVehicleType] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const response = await deliveryAPI.getProfile();
      setProfile(response);
      setIsAvailable(response.is_available);
      setPhoneNumber(response.phone_number || '');
      setVehicleType(response.vehicle_type || '');
      setLicenseNumber(response.license_number || '');
    } catch (error) {
      console.error('Error loading profile:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load profile information',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    setUpdating(true);
    try {
      const profileData = {
        is_available: isAvailable,
        phone_number: phoneNumber.trim(),
        vehicle_type: vehicleType.trim(),
        license_number: licenseNumber.trim(),
      };

      const response = await deliveryAPI.updateProfile(profileData);
      setProfile(response.profile);
      
      Toast.show({
        type: 'success',
        text1: 'Profile Updated',
        text2: 'Your profile has been updated successfully',
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.detail || 'Failed to update profile',
      });
    } finally {
      setUpdating(false);
    }
  };

  const vehicleTypes = [
    'Bicycle',
    'Motorcycle',
    'Scooter',
    'Car',
    'Van',
    'Truck',
  ];

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2E7D32" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Profile Header */}
        <Card style={styles.profileCard} elevation={4}>
          <Card.Content style={styles.profileContent}>
            <View style={styles.avatarContainer}>
              <Ionicons name="person-circle" size={80} color="#2E7D32" />
            </View>
            <Title style={styles.userName}>Delivery Agent</Title>
            <View style={styles.availabilityContainer}>
              <Ionicons 
                name={isAvailable ? "checkmark-circle" : "close-circle"} 
                size={20} 
                color={isAvailable ? "#4CAF50" : "#F44336"} 
              />
              <Text style={[
                styles.availabilityText,
                { color: isAvailable ? "#4CAF50" : "#F44336" }
              ]}>
                {isAvailable ? "Available for deliveries" : "Currently unavailable"}
              </Text>
            </View>
          </Card.Content>
        </Card>

        {/* Profile Statistics */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Delivery Statistics</Title>
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>${(profile?.total_earnings || 0).toFixed(2)}</Text>
                <Text style={styles.statLabel}>Total Earnings</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{profile?.total_deliveries || 0}</Text>
                <Text style={styles.statLabel}>Total Deliveries</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{(profile?.rating || 0).toFixed(1)}</Text>
                <Text style={styles.statLabel}>Rating</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Profile Settings */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Profile Settings</Title>
            
            {/* Availability Toggle */}
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>Availability</Text>
                <Text style={styles.settingDescription}>
                  Toggle your availability for new deliveries
                </Text>
              </View>
              <Switch
                value={isAvailable}
                onValueChange={setIsAvailable}
                color="#2E7D32"
              />
            </View>

            {/* Phone Number */}
            <TextInput
              label="Phone Number"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              mode="outlined"
              style={styles.input}
              placeholder="Enter your phone number"
              keyboardType="phone-pad"
              left={<TextInput.Icon icon="phone" />}
            />

            {/* Vehicle Type */}
            <View style={styles.vehicleTypeContainer}>
              <Text style={styles.inputLabel}>Vehicle Type</Text>
              <View style={styles.vehicleTypeGrid}>
                {vehicleTypes.map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.vehicleTypeButton,
                      vehicleType === type && styles.vehicleTypeButtonActive
                    ]}
                    onPress={() => setVehicleType(type)}
                  >
                    <Text style={[
                      styles.vehicleTypeText,
                      vehicleType === type && styles.vehicleTypeTextActive
                    ]}>
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* License Number */}
            <TextInput
              label="License Number"
              value={licenseNumber}
              onChangeText={setLicenseNumber}
              mode="outlined"
              style={styles.input}
              placeholder="Enter your license number"
              left={<TextInput.Icon icon="card-account-details" />}
            />

            <Button
              mode="contained"
              onPress={handleUpdateProfile}
              style={styles.updateButton}
              loading={updating}
              disabled={updating}
              contentStyle={styles.buttonContent}
            >
              {updating ? 'Updating...' : 'Update Profile'}
            </Button>
          </Card.Content>
        </Card>

        {/* Quick Actions */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Quick Actions</Title>
            
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate('EarningsStack')}
            >
              <Ionicons name="cash-outline" size={24} color="#2E7D32" />
              <Text style={styles.actionText}>View Earnings</Text>
              <Ionicons name="chevron-forward" size={20} color="#ccc" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate('WalletStack')}
            >
              <Ionicons name="wallet-outline" size={24} color="#2E7D32" />
              <Text style={styles.actionText}>Manage Wallet</Text>
              <Ionicons name="chevron-forward" size={20} color="#ccc" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate('MyOrdersStack')}
            >
              <Ionicons name="list-outline" size={24} color="#2E7D32" />
              <Text style={styles.actionText}>My Orders</Text>
              <Ionicons name="chevron-forward" size={20} color="#ccc" />
            </TouchableOpacity>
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
  profileCard: {
    marginBottom: 16,
    borderRadius: 12,
  },
  profileContent: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  avatarContainer: {
    marginBottom: 16,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 8,
  },
  availabilityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  availabilityText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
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
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingVertical: 8,
  },
  settingInfo: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 12,
    color: '#666',
  },
  input: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  vehicleTypeContainer: {
    marginBottom: 16,
  },
  vehicleTypeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  vehicleTypeButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#2E7D32',
    backgroundColor: '#fff',
  },
  vehicleTypeButtonActive: {
    backgroundColor: '#2E7D32',
  },
  vehicleTypeText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2E7D32',
  },
  vehicleTypeTextActive: {
    color: '#fff',
  },
  updateButton: {
    backgroundColor: '#2E7D32',
    borderRadius: 8,
    marginTop: 8,
  },
  buttonContent: {
    paddingVertical: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#f8f9fa',
    marginBottom: 8,
  },
  actionText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginLeft: 12,
    flex: 1,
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

export default DeliveryProfileScreen;
