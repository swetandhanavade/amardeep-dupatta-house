
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";

const StoreContext = createContext(null);

// Safely read data from localStorage
const readStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() =>
    readStorage("amardeep_cart", [])
  );

  const [wishlist, setWishlist] = useState(() =>
    readStorage("amardeep_wishlist", [])
  );

  const [user, setUser] = useState(() =>
    readStorage("amardeep_user", null)
  );

  // Save cart and wishlist
  useEffect(() => {
    localStorage.setItem("amardeep_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("amardeep_wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  // Add product or selected variation to cart
  const addToCart = (product) => {
    if (!product?._id) {
      console.error("Cannot add product: product ID is missing.");
      return;
    }

    const variation = product.selectedVariation || null;

    const variationId =
      product.variationId ||
      variation?._id ||
      null;

    // A different variation must have a different cart item ID.
    const cartItemId = `${product._id}_${variationId || "default"}`;

    const cartProduct = {
      ...product,

      cartItemId,
      variationId,

      selectedVariation: variation,

      // Use variation-specific values when selected
      price: variation?.price ?? product.price,
      compareAtPrice:
        variation?.compareAtPrice ?? product.compareAtPrice ?? 0,
      image: variation?.image || product.image,

      color: variation?.color || product.color || "",
      fabric: variation?.fabric || product.fabric || "",
      size: variation?.size || product.size || "",
      sku: variation?.sku || "",

      stock: variation?.stock ?? product.stock ?? 0
    };

    setCart((oldCart) => {
      const existing = oldCart.find(
        (item) =>
          item.cartItemId === cartItemId ||
          (
            !item.cartItemId &&
            item._id === product._id &&
            !variationId
          )
      );

      if (existing) {
        const availableStock = Number(existing.stock ?? 0);

        if (existing.quantity >= availableStock) {
          return oldCart;
        }

        return oldCart.map((item) =>
          item.cartItemId === cartItemId ||
          (!item.cartItemId && item._id === product._id && !variationId)
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      if (Number(cartProduct.stock) <= 0) {
        return oldCart;
      }

      return [
        ...oldCart,
        {
          ...cartProduct,
          quantity: 1
        }
      ];
    });
  };

  // Update quantity using cartItemId
  const updateQuantity = (cartItemId, quantity) => {
    const newQuantity = Math.max(1, Number(quantity) || 1);

    setCart((oldCart) =>
      oldCart.map((item) => {
        const itemId = item.cartItemId || `${item._id}_default`;

        if (itemId !== cartItemId && item._id !== cartItemId) {
          return item;
        }

        const availableStock = Number(item.stock ?? 0);

        return {
          ...item,
          quantity:
            availableStock > 0
              ? Math.min(newQuantity, availableStock)
              : newQuantity
        };
      })
    );
  };

  // Remove a particular cart item
  const removeFromCart = (cartItemId) => {
    setCart((oldCart) =>
      oldCart.filter((item) => {
        const itemId = item.cartItemId || `${item._id}_default`;

        return itemId !== cartItemId;
      })
    );
  };

  // Clear entire cart
  const clearCart = () => {
    setCart([]);
  };

  // Wishlist
  const toggleWishlist = (product) => {
    if (!product?._id) return;

    setWishlist((oldWishlist) => {
      const exists = oldWishlist.some(
        (item) => item._id === product._id
      );

      return exists
        ? oldWishlist.filter((item) => item._id !== product._id)
        : [...oldWishlist, product];
    });
  };

  // Login
  const login = (data) => {
    if (!data?.token || !data?.user) {
      console.error("Invalid login response.");
      return;
    }

    localStorage.setItem("amardeep_token", data.token);
    localStorage.setItem("amardeep_user", JSON.stringify(data.user));

    setUser(data.user);
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("amardeep_token");
    localStorage.removeItem("amardeep_user");

    setUser(null);
  };

  // Cart calculations
  const cartCount = cart.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  const cartTotal = cart.reduce(
    (total, item) =>
      total + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  const value = useMemo(
    () => ({
      cart,
      wishlist,
      user,
      cartCount,
      cartTotal,

      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,

      toggleWishlist,

      login,
      logout,

      setCart,
      setWishlist,
      setUser
    }),
    [cart, wishlist, user, cartCount, cartTotal]
  );

  return (
    <StoreContext.Provider value={value}>
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);
