
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";

const StoreContext = createContext(null);

const readStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

// Get unique cart item ID
const getCartItemId = (item) => {
  return item.cartItemId || `${item._id}_default`;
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

  // Save cart
  useEffect(() => {
    localStorage.setItem("amardeep_cart", JSON.stringify(cart));
  }, [cart]);

  // Save wishlist
  useEffect(() => {
    localStorage.setItem("amardeep_wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  // ADD TO CART
  const addToCart = (product) => {
    if (!product?._id) {
      console.error("Product ID is missing.");
      return;
    }

    const variation = product.selectedVariation || null;

    const variationId =
      product.variationId ||
      variation?._id ||
      null;

    const cartItemId = `${product._id}_${variationId || "default"}`;

    const cartProduct = {
      ...product,
      cartItemId,
      variationId,
      selectedVariation: variation,

      price: Number(variation?.price ?? product.price),
      compareAtPrice:
        variation?.compareAtPrice ?? product.compareAtPrice ?? 0,

      image: variation?.image || product.image,

      color: variation?.color || product.color || "",
      fabric: variation?.fabric || product.fabric || "",
      size: variation?.size || product.size || "",
      sku: variation?.sku || "",

      stock: Number(variation?.stock ?? product.stock ?? 0)
    };

    setCart((oldCart) => {
      const existing = oldCart.find(
        (item) => getCartItemId(item) === cartItemId
      );

      if (existing) {
        const availableStock = Number(existing.stock ?? 0);

        if (existing.quantity >= availableStock) {
          return oldCart;
        }

        return oldCart.map((item) =>
          getCartItemId(item) === cartItemId
            ? {
                ...item,
                quantity: Number(item.quantity || 0) + 1
              }
            : item
        );
      }

      if (cartProduct.stock <= 0) {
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

  // UPDATE QUANTITY
  const updateQuantity = (cartItemId, quantity) => {
    const newQuantity = Math.max(1, Number(quantity) || 1);

    setCart((oldCart) =>
      oldCart.map((item) => {
        if (getCartItemId(item) !== cartItemId) {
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

  // REMOVE CART ITEM
  const removeFromCart = (cartItemId) => {
    setCart((oldCart) =>
      oldCart.filter(
        (item) => getCartItemId(item) !== cartItemId
      )
    );
  };

  // CLEAR CART
  const clearCart = () => {
    setCart([]);
  };

  // WISHLIST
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

  // LOGIN
  const login = (data) => {
    if (!data?.token || !data?.user) {
      console.error("Invalid login response.");
      return;
    }

    localStorage.setItem("amardeep_token", data.token);
    localStorage.setItem("amardeep_user", JSON.stringify(data.user));

    setUser(data.user);
  };

  // LOGOUT
  const logout = () => {
    localStorage.removeItem("amardeep_token");
    localStorage.removeItem("amardeep_user");

    setUser(null);
  };

  // CART COUNT
  const cartCount = cart.reduce(
    (total, item) =>
      total + Number(item.quantity || 0),
    0
  );

  // CART TOTAL
  const cartTotal = cart.reduce(
    (total, item) =>
      total +
      Number(item.price || 0) *
      Number(item.quantity || 0),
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
