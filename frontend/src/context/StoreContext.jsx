import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

const StoreContext = createContext(null);
export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem("amardeep_cart") || "[]"));
  const [wishlist, setWishlist] = useState(() => JSON.parse(localStorage.getItem("amardeep_wishlist") || "[]"));
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("amardeep_user") || "null"));
  useEffect(() => localStorage.setItem("amardeep_cart", JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem("amardeep_wishlist", JSON.stringify(wishlist)), [wishlist]);
  const addToCart = product => setCart(old => {
    const found = old.find(x => x._id === product._id);
    return found ? old.map(x => x._id === product._id ? { ...x, quantity: x.quantity + 1 } : x) : [...old, { ...product, quantity: 1 }];
  });
  const updateQuantity = (id, quantity) => setCart(old => old.map(x => x._id === id ? { ...x, quantity: Math.max(1, quantity) } : x));
  const removeFromCart = id => setCart(old => old.filter(x => x._id !== id));
  const toggleWishlist = product => setWishlist(old => old.some(x => x._id === product._id) ? old.filter(x => x._id !== product._id) : [...old, product]);
  const login = data => {
    localStorage.setItem("amardeep_token", data.token);
    localStorage.setItem("amardeep_user", JSON.stringify(data.user));
    setUser(data.user);
  };
  const logout = () => {
    localStorage.removeItem("amardeep_token"); localStorage.removeItem("amardeep_user"); setUser(null);
  };
  const cartCount = cart.reduce((sum, x) => sum + x.quantity, 0);
  const cartTotal = cart.reduce((sum, x) => sum + x.price * x.quantity, 0);
  const value = useMemo(() => ({ cart, wishlist, user, cartCount, cartTotal, addToCart, updateQuantity, removeFromCart, toggleWishlist, login, logout, setCart }), [cart, wishlist, user, cartCount, cartTotal]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
export const useStore = () => useContext(StoreContext);
