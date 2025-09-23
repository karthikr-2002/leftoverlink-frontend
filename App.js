import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { Provider as PaperProvider } from 'react-native-paper';
import Toast from 'react-native-toast-message';

// Import screens
import LoginScreen from './src/screens/LoginScreen';
import CustomerTabs from './src/navigation/CustomerTabs';
import DeliveryTabs from './src/navigation/DeliveryTabs';

// Import context
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { CartProvider } from './src/context/CartContext';

// Import theme
import { theme } from './src/styles/theme';


const Stack = createStackNavigator();

function AppNavigator() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          user.user_type === 'customer' ? (
            <Stack.Screen name="CustomerTabs" component={CustomerTabs} />
          ) : (
            <Stack.Screen name="DeliveryTabs" component={DeliveryTabs} />
          )
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <PaperProvider theme={theme}>
      <AuthProvider>
        <CartProvider>
          <AppNavigator />
          <Toast />
          <StatusBar style="auto" />
        </CartProvider>
      </AuthProvider>
    </PaperProvider>
  );
}
