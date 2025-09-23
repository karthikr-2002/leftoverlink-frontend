import React, { createContext, useContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import { authAPI } from '../services/api';

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [token, setToken] = useState(null);

  useEffect(() => {
    loadStoredAuth();
  }, []);

  const loadStoredAuth = async () => {
    try {
      const storedToken = await SecureStore.getItemAsync('authToken');
      const storedUser = await SecureStore.getItemAsync('userData');
      
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error('Error loading stored auth:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (username, password) => {
    try {
      setIsLoading(true);
      const response = await authAPI.login(username, password);
      console.log(response);
      
      if (response.access) {
        // Store token securely
        await SecureStore.setItemAsync('authToken', response.access);
        setToken(response.access);
        
        // For now, we'll create a basic user object
        // In a real app, you might want to fetch user details from a separate endpoint
        const userData = {
          username,
          user_type: 'customer', // This should come from your backend
          id: 1, // This should come from your backend
        };
        
        await SecureStore.setItemAsync('userData', JSON.stringify(userData));
        setUser(userData);
        
        
        return { success: true, user: userData };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { 
        success: false, 
        error: error.response?.data?.detail || 'Login failed' 
      };
    } finally {
      setIsLoading(false);
    }
  };

  const loginDelivery = async (username, password) => {
    try {
      setIsLoading(true);
      const response = await authAPI.login(username, password);
      
      if (response.access) {
        await SecureStore.setItemAsync('authToken', response.access);
        setToken(response.access);
        
        const userData = {
          username,
          user_type: 'delivery',
          id: 1,
        };
        
        await SecureStore.setItemAsync('userData', JSON.stringify(userData));
        setUser(userData);
        
        
        return { success: true, user: userData };
      }
    } catch (error) {
      console.error('Delivery login error:', error);
      return { 
        success: false, 
        error: error.response?.data?.detail || 'Login failed' 
      };
    } finally {
      setIsLoading(false);
    }
  };


  const logout = async () => {
    try {
      await SecureStore.deleteItemAsync('authToken');
      await SecureStore.deleteItemAsync('userData');
      setToken(null);
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const value = {
    user,
    token,
    isLoading,
    login,
    loginDelivery,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
