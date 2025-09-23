import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

// Base URL for your Django backend
// For React Native/Expo, use your computer's IP address instead of localhost
const BASE_URL = 'http://192.168.220.33:8000';

// Create axios instance
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await SecureStore.getItemAsync('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting auth token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token expiration
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      await SecureStore.deleteItemAsync('authToken');
      // You might want to redirect to login here
    }
    return Promise.reject(error);
  }
);


// Authentication API
export const authAPI = {
  login: async (username, password) => {
    try {
      console.log('Attempting login to:', BASE_URL + '/api/token/');
      const params = new URLSearchParams();
      params.append('username', username);
      params.append('password', password);
      
      const response = await api.post('/api/token/', params, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });
      console.log('Login successful:', response.data);
      return response.data;
    } catch (error) {
      console.error('Login error details:', error);
      throw error;
    }
  },

  refreshToken: async (refreshToken) => {
    const response = await api.post('/api/token/refresh/', {
      refresh: refreshToken,
    });
    return response.data;
  },
};

// Food API
export const foodAPI = {
  getFoods: async () => {
    try {
      console.log('Attempting to get foods from:', BASE_URL + '/foods/');
      const response = await api.get('/foods/');
      console.log('Foods API response:', response.data);
      return response.data;
    } catch (error) {
      console.error('Foods API error details:', error);
      throw error;
    }
  },

  getFoodById: async (id) => {
    try {
      console.log('Attempting to get food by ID from:', BASE_URL + `/foods/${id}/`);
      const response = await api.get(`/foods/${id}/`);
      console.log('Food by ID API response:', response.data);
      return response.data;
    } catch (error) {
      console.error('Food by ID API error details:', error);
      throw error;
    }
  },
};

// Cart API
export const cartAPI = {
  getCart: async () => {
    try {
      console.log('Attempting to get cart from:', BASE_URL + '/cart/');
      const response = await api.get('/cart/');
      console.log('Cart API response:', response.data);
      return response.data;
    } catch (error) {
      console.error('Cart API error details:', error);
      throw error;
    }
  },

  addToCart: async (foodId, quantity) => {
    const response = await api.post(`/food/${foodId}/add-to-cart/`, {
      quantity,
    });
    return response.data;
  },

  removeFromCart: async (foodId, quantity) => {
    const response = await api.delete(`/food/${foodId}/remove-from-cart/`, {
      data: { quantity },
    });
    return response.data;
  },

  clearCart: async () => {
    const response = await api.delete('/cart/clear/');
    return response.data;
  },
};

// Checkout API
export const checkoutAPI = {
  getCheckout: async (deliveryCharge = 0, deliveryType = 'delivery', latitude = null, longitude = null, platformFeePercentage = 5) => {
    const params = { 
      delivery_charge: deliveryCharge, 
      delivery_type: deliveryType,
      platform_fee_percentage: platformFeePercentage 
    };
    
    if (latitude && longitude) {
      params.latitude = latitude;
      params.longitude = longitude;
    }
    
    const response = await api.get('/checkout/', { params });
    return response.data;
  },

  processPayment: async (paymentData) => {
    const response = await api.post('/payment/process/', paymentData);
    return response.data;
  },
};

// Wallet API
export const walletAPI = {
  getWallet: async () => {
    const response = await api.get('/wallet/');
    return response.data;
  },

  addMoney: async (amount, description = 'Wallet top-up') => {
    const response = await api.post('/wallet/add-money/', {
      amount,
      description,
    });
    return response.data;
  },
};

// Orders API
export const ordersAPI = {
  getOrders: async () => {
    try {
      console.log('Attempting to get orders from:', BASE_URL + '/orders/');
      const response = await api.get('/orders/');
      console.log('Orders API response:', response.data);
      return response.data;
    } catch (error) {
      console.error('Orders API error details:', error);
      throw error;
    }
  },
};

// Delivery API
export const deliveryAPI = {
  getAvailableOrders: async () => {
    const response = await api.get('/delivery/available-orders/');
    return response.data;
  },

  getMyOrders: async () => {
    const response = await api.get('/delivery/my-orders/');
    return response.data;
  },

  assignOrder: async (orderId) => {
    const response = await api.post('/delivery/assign-order/', {
      order_id: orderId,
    });
    return response.data;
  },

  updateDeliveryStatus: async (orderId, status) => {
    const response = await api.post('/delivery/update-status/', {
      order_id: orderId,
      status,
    });
    return response.data;
  },

  collectCOD: async (orderId, amountCollected) => {
    const response = await api.post('/delivery/collect-cod/', {
      order_id: orderId,
      amount_collected: amountCollected,
    });
    return response.data;
  },

  getEarnings: async () => {
    const response = await api.get('/delivery/earnings/');
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get('/delivery/profile/');
    return response.data;
  },

  updateProfile: async (profileData) => {
    const response = await api.post('/delivery/profile/update/', profileData);
    return response.data;
  },

  submitCOD: async (orderId, amountSubmitted, submissionMethod = 'cash', notes = '') => {
    const response = await api.post('/delivery/submit-cod/', {
      order_id: orderId,
      amount_submitted: amountSubmitted,
      submission_method: submissionMethod,
      notes,
    });
    return response.data;
  },

  getMyCODSubmissions: async () => {
    const response = await api.get('/delivery/my-cod-submissions/');
    return response.data;
  },
};

export default api;
