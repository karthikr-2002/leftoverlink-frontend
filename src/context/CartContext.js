import React, { createContext, useContext, useState, useEffect } from 'react';
import { cartAPI } from '../services/api';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const loadCart = async () => {
    try {
      setLoading(true);
      const response = await cartAPI.getCart();
      setCartItems(response.cart_items || []);
      setCartCount(response.cart_items?.length || 0);
    } catch (error) {
      console.error('Error loading cart:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (foodId, quantity) => {
    try {
      await cartAPI.addToCart(foodId, quantity);
      await loadCart(); // Reload cart after adding
    } catch (error) {
      throw error;
    }
  };

  const removeFromCart = async (foodId, quantity) => {
    try {
      await cartAPI.removeFromCart(foodId, quantity);
      await loadCart(); // Reload cart after removing
    } catch (error) {
      throw error;
    }
  };

  const clearCart = async () => {
    try {
      await cartAPI.clearCart();
      setCartItems([]);
      setCartCount(0);
    } catch (error) {
      throw error;
    }
  };

  const value = {
    cartItems,
    cartCount,
    loading,
    loadCart,
    addToCart,
    removeFromCart,
    clearCart,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

