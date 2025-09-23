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
import * as Location from 'expo-location';
import { checkoutAPI, walletAPI } from '../../services/api';
import { predefinedLocations, calculateApproximateDistance, RESTAURANT_COORDINATES } from '../../data/locations';
import Toast from 'react-native-toast-message';

const CheckoutScreen = ({ navigation }) => {
  const [checkoutData, setCheckoutData] = useState(null);
  const [walletBalance, setWalletBalance] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [deliveryType, setDeliveryType] = useState('delivery');
  const [deliveryCharge, setDeliveryCharge] = useState(0.00);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [manualLocation, setManualLocation] = useState({ lat: '', lon: '' });
  const [useCurrentLocation, setUseCurrentLocation] = useState(true);
  const [selectedPredefinedLocation, setSelectedPredefinedLocation] = useState(null);
  const [locationSearchText, setLocationSearchText] = useState('');
  const [showLocationOptions, setShowLocationOptions] = useState(false);

  useEffect(() => {
    loadWalletBalance();
    if (deliveryType === 'delivery') {
      getCurrentLocation();
    } else {
      loadCheckoutData();
    }
  }, [deliveryType]);

  useEffect(() => {
    if (userLocation || (!useCurrentLocation && manualLocation.lat && manualLocation.lon)) {
      loadCheckoutData();
    }
  }, [userLocation, manualLocation, useCurrentLocation]);

  const getCurrentLocation = async () => {
    try {
      setLocationLoading(true);
      
      // Request location permission
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Toast.show({
          type: 'error',
          text1: 'Location Permission Denied',
          text2: 'Please enable location access to calculate delivery charges',
        });
        setUseCurrentLocation(false);
        return;
      }

      // Get current location
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setUserLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
    } catch (error) {
      console.error('Error getting location:', error);
      Toast.show({
        type: 'error',
        text1: 'Location Error',
        text2: 'Failed to get your current location',
      });
      setUseCurrentLocation(false);
    } finally {
      setLocationLoading(false);
    }
  };

  const loadCheckoutData = async () => {
    try {
      setLoading(true);
      
      let lat, lon;
      if (deliveryType === 'delivery') {
        if (useCurrentLocation && userLocation) {
          lat = userLocation.latitude;
          lon = userLocation.longitude;
        } else if (!useCurrentLocation && manualLocation.lat && manualLocation.lon) {
          lat = parseFloat(manualLocation.lat);
          lon = parseFloat(manualLocation.lon);
        }
      }

      const response = await checkoutAPI.getCheckout(
        deliveryCharge,
        deliveryType,
        lat,
        lon
      );
      setCheckoutData(response);
      setDeliveryCharge(response.delivery_charge || 0);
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

  const handleDeliveryTypeChange = (type) => {
    setDeliveryType(type);
    // Reset location when switching delivery types
    if (type === 'takeaway') {
      setDeliveryCharge(0.00);
      setUserLocation(null);
      setManualLocation({ lat: '', lon: '' });
      setSelectedPredefinedLocation(null);
    } else {
      setDeliveryCharge(0.00); // No default charge
      getCurrentLocation();
    }
  };

  const filteredLocations = predefinedLocations.filter(location =>
    location.name.toLowerCase().includes(locationSearchText.toLowerCase()) ||
    location.area.toLowerCase().includes(locationSearchText.toLowerCase())
  );

  const handlePredefinedLocationSelect = (location) => {
    setSelectedPredefinedLocation(location);
    setUseCurrentLocation(false);
    setManualLocation({ lat: '', lon: '' });
    setUserLocation(null);
    setShowLocationOptions(false);
    setLocationSearchText('');
    
    // Calculate delivery charge for selected location
    loadCheckoutDataWithLocation(location.latitude, location.longitude);
  };

  const loadCheckoutDataWithLocation = async (lat, lon) => {
    try {
      setLoading(true);
      const response = await checkoutAPI.getCheckout(
        deliveryCharge,
        deliveryType,
        lat,
        lon
      );
      setCheckoutData(response);
      setDeliveryCharge(response.delivery_charge || 0);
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

  const processPayment = async () => {
    if (!checkoutData) return;

    const paymentData = {
      payment_method: paymentMethod,
      delivery_type: deliveryType,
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
      `Are you sure you want to place this order for ₹${(checkoutData?.cart_summary?.total || 0).toFixed(2)}?`,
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
              <Text style={styles.summaryValue}>₹{(checkoutData.cart_summary.subtotal || 0).toFixed(2)}</Text>
            </View>
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery Charge:</Text>
              <Text style={styles.summaryValue}>₹{(checkoutData.cart_summary.delivery_charge || 0).toFixed(2)}</Text>
            </View>
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Platform Fee:</Text>
              <Text style={styles.summaryValue}>₹{(checkoutData.cart_summary.platform_fee || 0).toFixed(2)}</Text>
            </View>
            
            <View style={styles.divider} />
            
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total:</Text>
              <Text style={styles.totalValue}>₹{(checkoutData.cart_summary.total || 0).toFixed(2)}</Text>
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
                  Balance: ₹{(walletBalance || 0).toFixed(2)}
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

        {/* Delivery Type Selection */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Delivery Type</Title>
            
            <View style={styles.deliveryOption}>
              <RadioButton
                value="delivery"
                status={deliveryType === 'delivery' ? 'checked' : 'unchecked'}
                onPress={() => handleDeliveryTypeChange('delivery')}
                color="#2E7D32"
              />
              <View style={styles.deliveryOptionInfo}>
                <Text style={styles.deliveryLabel}>Home Delivery</Text>
                <Text style={styles.deliveryDescription}>
                  Get your order delivered to your address
                </Text>
              </View>
              <Ionicons name="bicycle-outline" size={24} color="#2E7D32" />
            </View>

            <View style={styles.deliveryOption}>
              <RadioButton
                value="takeaway"
                status={deliveryType === 'takeaway' ? 'checked' : 'unchecked'}
                onPress={() => handleDeliveryTypeChange('takeaway')}
                color="#2E7D32"
              />
              <View style={styles.deliveryOptionInfo}>
                <Text style={styles.deliveryLabel}>Take Away</Text>
                <Text style={styles.deliveryDescription}>
                  Pick up your order directly from the restaurant
                </Text>
              </View>
              <Ionicons name="restaurant-outline" size={24} color="#2E7D32" />
            </View>
          </Card.Content>
        </Card>

        {/* Location Selection for Delivery */}
        {deliveryType === 'delivery' && (
          <Card style={styles.card}>
            <Card.Content>
              <Title style={styles.cardTitle}>Delivery Location</Title>
              
              <View style={styles.locationOption}>
                <RadioButton
                  value="current"
                  status={useCurrentLocation ? 'checked' : 'unchecked'}
                  onPress={() => {
                    setUseCurrentLocation(true);
                    setManualLocation({ lat: '', lon: '' });
                    getCurrentLocation();
                  }}
                  color="#2E7D32"
                />
                <View style={styles.locationInfo}>
                  <Text style={styles.locationLabel}>Use Current Location</Text>
                  <Text style={styles.locationDescription}>
                    Automatically detect your location for accurate delivery charges
                  </Text>
                  {locationLoading && (
                    <ActivityIndicator size="small" color="#2E7D32" style={styles.locationLoader} />
                  )}
                  {userLocation && !locationLoading && (
                    <Text style={styles.locationCoords}>
                      📍 {userLocation.latitude.toFixed(6)}, {userLocation.longitude.toFixed(6)}
                    </Text>
                  )}
                </View>
                <Ionicons name="location-outline" size={24} color="#2E7D32" />
              </View>

              <View style={styles.locationOption}>
                <RadioButton
                  value="predefined"
                  status={selectedPredefinedLocation ? 'checked' : 'unchecked'}
                  onPress={() => setShowLocationOptions(true)}
                  color="#2E7D32"
                />
                <View style={styles.locationInfo}>
                  <Text style={styles.locationLabel}>Select from Popular Locations</Text>
                  <Text style={styles.locationDescription}>
                    Choose from nearby areas like Chalakudi, Angamaly, etc.
                  </Text>
                  {selectedPredefinedLocation && (
                    <Text style={styles.selectedLocationText}>
                      📍 {selectedPredefinedLocation.name}, {selectedPredefinedLocation.area}
                    </Text>
                  )}
                </View>
                <Ionicons name="list-outline" size={24} color="#2E7D32" />
              </View>

              <View style={styles.locationOption}>
                <RadioButton
                  value="manual"
                  status={!useCurrentLocation && !selectedPredefinedLocation ? 'checked' : 'unchecked'}
                  onPress={() => {
                    setUseCurrentLocation(false);
                    setSelectedPredefinedLocation(null);
                    setShowLocationOptions(false);
                  }}
                  color="#2E7D32"
                />
                <View style={styles.locationInfo}>
                  <Text style={styles.locationLabel}>Enter Coordinates Manually</Text>
                  <Text style={styles.locationDescription}>
                    Enter latitude and longitude manually
                  </Text>
                </View>
                <Ionicons name="create-outline" size={24} color="#2E7D32" />
              </View>

              {/* Location Selection Modal */}
              {showLocationOptions && (
                <View style={styles.locationSelectionModal}>
                  <View style={styles.locationModalHeader}>
                    <Title style={styles.modalTitle}>Select Location</Title>
                    <TouchableOpacity
                      onPress={() => setShowLocationOptions(false)}
                      style={styles.closeButton}
                    >
                      <Ionicons name="close" size={24} color="#666" />
                    </TouchableOpacity>
                  </View>
                  
                  <TextInput
                    label="Search locations..."
                    value={locationSearchText}
                    onChangeText={setLocationSearchText}
                    style={styles.searchInput}
                    left={<TextInput.Icon icon="magnify" />}
                  />
                  
                  <ScrollView style={styles.locationList} showsVerticalScrollIndicator={false}>
                    {filteredLocations.map((location) => (
                      <TouchableOpacity
                        key={location.id}
                        style={styles.locationItem}
                        onPress={() => handlePredefinedLocationSelect(location)}
                      >
                        <View style={styles.locationItemContent}>
                          <Text style={styles.locationItemName}>{location.name}</Text>
                          <Text style={styles.locationItemArea}>{location.area}</Text>
                          <Text style={styles.locationItemDistance}>{location.distance}</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#666" />
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}

              {!useCurrentLocation && !selectedPredefinedLocation && (
                <View style={styles.manualLocationInputs}>
                  <View style={styles.coordinateInput}>
                    <TextInput
                      label="Latitude"
                      value={manualLocation.lat}
                      onChangeText={(text) => setManualLocation(prev => ({ ...prev, lat: text }))}
                      keyboardType="numeric"
                      style={styles.coordinateField}
                    />
                    <TextInput
                      label="Longitude"
                      value={manualLocation.lon}
                      onChangeText={(text) => setManualLocation(prev => ({ ...prev, lon: text }))}
                      keyboardType="numeric"
                      style={styles.coordinateField}
                    />
                  </View>
                  <Button
                    mode="outlined"
                    onPress={() => {
                      if (manualLocation.lat && manualLocation.lon) {
                        loadCheckoutData();
                      } else {
                        Toast.show({
                          type: 'error',
                          text1: 'Invalid Coordinates',
                          text2: 'Please enter both latitude and longitude',
                        });
                      }
                    }}
                    style={styles.calculateButton}
                    disabled={!manualLocation.lat || !manualLocation.lon}
                  >
                    Calculate Delivery Charge
                  </Button>
                </View>
              )}
            </Card.Content>
          </Card>
        )}

        {/* Delivery Information */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>
              {deliveryType === 'takeaway' ? 'Pickup Information' : 'Delivery Information'}
            </Title>
            
            {deliveryType === 'delivery' ? (
              <>
                <View style={styles.deliveryInfo}>
                  <Ionicons name="location-outline" size={20} color="#666" />
                  <Text style={styles.deliveryText}>
                    Delivery charge: ₹{(deliveryCharge || 0).toFixed(0)} (₹5 per km)
                  </Text>
                </View>
                
                <View style={styles.deliveryInfo}>
                  <Ionicons name="time-outline" size={20} color="#666" />
                  <Text style={styles.deliveryText}>
                    Estimated delivery: 30-45 minutes
                  </Text>
                </View>
              </>
            ) : (
              <>
                <View style={styles.deliveryInfo}>
                  <Ionicons name="restaurant-outline" size={20} color="#666" />
                  <Text style={styles.deliveryText}>
                    No delivery charge for pickup
                  </Text>
                </View>
                
                <View style={styles.deliveryInfo}>
                  <Ionicons name="time-outline" size={20} color="#666" />
                  <Text style={styles.deliveryText}>
                    Estimated pickup time: 15-30 minutes
                  </Text>
                </View>
              </>
            )}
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
          {processing ? 'Processing...' : `Proceed to Payment - ₹${(checkoutData.cart_summary.total || 0).toFixed(2)}`}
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
  deliveryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  deliveryOptionInfo: {
    flex: 1,
    marginLeft: 12,
  },
  deliveryLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  deliveryDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  deliveryText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  locationOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  locationInfo: {
    flex: 1,
    marginLeft: 12,
  },
  locationLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  locationDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  locationLoader: {
    marginTop: 4,
  },
  locationCoords: {
    fontSize: 12,
    color: '#2E7D32',
    marginTop: 4,
    fontFamily: 'monospace',
  },
  manualLocationInputs: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  coordinateInput: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  coordinateField: {
    flex: 1,
    marginHorizontal: 4,
  },
  calculateButton: {
    borderColor: '#2E7D32',
  },
  selectedLocationText: {
    fontSize: 12,
    color: '#2E7D32',
    marginTop: 4,
    fontWeight: '600',
  },
  locationSelectionModal: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    maxHeight: 300,
  },
  locationModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  closeButton: {
    padding: 4,
  },
  searchInput: {
    marginBottom: 16,
  },
  locationList: {
    maxHeight: 200,
  },
  locationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  locationItemContent: {
    flex: 1,
  },
  locationItemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  locationItemArea: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  locationItemDistance: {
    fontSize: 12,
    color: '#2E7D32',
    marginTop: 2,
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
