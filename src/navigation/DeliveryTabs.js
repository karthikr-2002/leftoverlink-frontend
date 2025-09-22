import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';

// Import screens
import AvailableOrdersScreen from '../screens/delivery/AvailableOrdersScreen';
import MyOrdersScreen from '../screens/delivery/MyOrdersScreen';
import EarningsScreen from '../screens/delivery/EarningsScreen';
import DeliveryWalletScreen from '../screens/delivery/DeliveryWalletScreen';
import DeliveryProfileScreen from '../screens/delivery/DeliveryProfileScreen';
import OrderDetailScreen from '../screens/delivery/OrderDetailScreen';
import CODSubmissionScreen from '../screens/delivery/CODSubmissionScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Available Orders Stack Navigator
function AvailableOrdersStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="AvailableOrders" 
        component={AvailableOrdersScreen}
        options={{ title: 'Available Orders' }}
      />
      <Stack.Screen 
        name="OrderDetail" 
        component={OrderDetailScreen}
        options={{ title: 'Order Details' }}
      />
    </Stack.Navigator>
  );
}

// My Orders Stack Navigator
function MyOrdersStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="MyOrders" 
        component={MyOrdersScreen}
        options={{ title: 'My Orders' }}
      />
      <Stack.Screen 
        name="OrderDetail" 
        component={OrderDetailScreen}
        options={{ title: 'Order Details' }}
      />
      <Stack.Screen 
        name="CODSubmission" 
        component={CODSubmissionScreen}
        options={{ title: 'Submit COD' }}
      />
    </Stack.Navigator>
  );
}

// Earnings Stack Navigator
function EarningsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="Earnings" 
        component={EarningsScreen}
        options={{ title: 'My Earnings' }}
      />
    </Stack.Navigator>
  );
}

// Wallet Stack Navigator
function WalletStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="Wallet" 
        component={DeliveryWalletScreen}
        options={{ title: 'My Wallet' }}
      />
    </Stack.Navigator>
  );
}

// Profile Stack Navigator
function ProfileStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="Profile" 
        component={DeliveryProfileScreen}
        options={{ title: 'My Profile' }}
      />
    </Stack.Navigator>
  );
}

export default function DeliveryTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'AvailableOrdersStack') {
            iconName = focused ? 'list' : 'list-outline';
          } else if (route.name === 'MyOrdersStack') {
            iconName = focused ? 'bicycle' : 'bicycle-outline';
          } else if (route.name === 'EarningsStack') {
            iconName = focused ? 'cash' : 'cash-outline';
          } else if (route.name === 'WalletStack') {
            iconName = focused ? 'wallet' : 'wallet-outline';
          } else if (route.name === 'ProfileStack') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#2E7D32',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopWidth: 1,
          borderTopColor: '#e0e0e0',
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
      })}
    >
      <Tab.Screen 
        name="AvailableOrdersStack" 
        component={AvailableOrdersStack}
        options={{ tabBarLabel: 'Available' }}
      />
      <Tab.Screen 
        name="MyOrdersStack" 
        component={MyOrdersStack}
        options={{ tabBarLabel: 'My Orders' }}
      />
      <Tab.Screen 
        name="EarningsStack" 
        component={EarningsStack}
        options={{ tabBarLabel: 'Earnings' }}
      />
      <Tab.Screen 
        name="WalletStack" 
        component={WalletStack}
        options={{ tabBarLabel: 'Wallet' }}
      />
      <Tab.Screen 
        name="ProfileStack" 
        component={ProfileStack}
        options={{ tabBarLabel: 'Profile' }}
      />
    </Tab.Navigator>
  );
}
