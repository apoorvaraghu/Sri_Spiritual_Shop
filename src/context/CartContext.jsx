import React, { createContext, useContext, useState, useEffect } from 'react';
import { getProductById } from '../data/products';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

// Saved carts can hold old prices, or items that can no longer be bought.
const refreshSaved = (items) =>
  items.flatMap((item) => {
    if (!item.type?.startsWith('crystal')) return [item];
    const product = getProductById(item.id);
    // Silver needs a Pendant/Ring choice, which an older plain entry lacks.
    if (!product?.canBuy || (product.options && item.type === 'crystal')) return [];
    return [{ ...item, priceRange: product.priceRange, image: product.image }];
  });

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    // Load cart from localStorage on init
    const savedCart = localStorage.getItem('spiritualShopCart');
    return savedCart ? refreshSaved(JSON.parse(savedCart)) : [];
  });

  const [isCartOpen, setIsCartOpen] = useState(false);

  // Save to localStorage whenever cart changes
  useEffect(() => {
    localStorage.setItem('spiritualShopCart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (item) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((i) => i.id === item.id && i.type === item.type);
      
      if (existingItem) {
        // Update quantity if item already in cart
        return prevItems.map((i) =>
          i.id === item.id && i.type === item.type
            ? { ...i, quantity: i.quantity + 1 }
            : i
        );
      } else {
        // Add new item with quantity 1
        return [...prevItems, { ...item, quantity: 1 }];
      }
    });
    setIsCartOpen(true); // Open cart when item is added
  };

  const removeFromCart = (itemId, itemType) => {
    setCartItems((prevItems) =>
      prevItems.filter((item) => !(item.id === itemId && item.type === itemType))
    );
  };

  const updateQuantity = (itemId, itemType, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId, itemType);
      return;
    }
    
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.id === itemId && item.type === itemType
          ? { ...item, quantity: newQuantity }
          : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem('spiritualShopCart');
  };

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => {
      // Extract min price from range (e.g., "₹499 - ₹1,299" -> 499)
      const priceMatch = item.priceRange?.match(/₹([\d,]+)/);
      const price = priceMatch ? parseInt(priceMatch[1].replace(/,/g, '')) : 0;
      return total + (price * item.quantity);
    }, 0);
  };

  const getCartCount = () => {
    return cartItems.reduce((count, item) => count + item.quantity, 0);
  };

  const value = {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getCartCount,
    isCartOpen,
    setIsCartOpen,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
