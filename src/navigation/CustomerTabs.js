import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';

// Import screens
import FoodListScreen from '../screens/customer/FoodListScreen';
import CartScreen from '../screens/customer/CartScreen';
import OrdersScreen from '../screens/customer/OrdersScreen';
import WalletScreen from '../screens/customer/WalletScreen';
import ProfileScreen from '../screens/customer/ProfileScreen';
import CheckoutScreen from '../screens/customer/CheckoutScreen';
import FoodDetailScreen from '../screens/customer/FoodDetailScreen';
import PaymentScreen from '../screens/customer/PaymentScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Food Stack Navigator
function FoodStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="FoodList" 
        component={FoodListScreen}
        options={{ title: 'Food Menu' }}
      />
      <Stack.Screen 
        name="FoodDetail" 
        component={FoodDetailScreen}
        options={{ title: 'Food Details' }}
      />
    </Stack.Navigator>
  );
}

// Cart Stack Navigator
function CartStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="Cart" 
        component={CartScreen}
        options={{ title: 'My Cart' }}
      />
      <Stack.Screen 
        name="Checkout" 
        component={CheckoutScreen}
        options={{ title: 'Checkout' }}
      />
      <Stack.Screen 
        name="Payment" 
        component={PaymentScreen}
        options={{ title: 'Payment' }}
      />
    </Stack.Navigator>
  );
}

// Orders Stack Navigator
function OrdersStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="Orders" 
        component={OrdersScreen}
        options={{ title: 'My Orders' }}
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
        component={WalletScreen}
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
        component={ProfileScreen}
        options={{ title: 'Profile' }}
      />
    </Stack.Navigator>
  );
}

export default function CustomerTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'FoodStack') {
            iconName = focused ? 'restaurant' : 'restaurant-outline';
          } else if (route.name === 'CartStack') {
            iconName = focused ? 'cart' : 'cart-outline';
          } else if (route.name === 'OrdersStack') {
            iconName = focused ? 'receipt' : 'receipt-outline';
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
        name="FoodStack" 
        component={FoodStack}
        options={{ tabBarLabel: 'Menu' }}
      />
      <Tab.Screen 
        name="CartStack" 
        component={CartStack}
        options={{ tabBarLabel: 'Cart' }}
      />
      <Tab.Screen 
        name="OrdersStack" 
        component={OrdersStack}
        options={{ tabBarLabel: 'Orders' }}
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
