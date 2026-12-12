import React, {
  createContext,
  useCallback,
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

  // Slide-out Cart Drawer state
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Quick-View Modal state
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  // Toast Notifications state
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, variant = "success", action = null) => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, variant, action }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const openQuickView = useCallback((product) => setQuickViewProduct(product), []);
  const closeQuickView = useCallback(() => setQuickViewProduct(null), []);

  // Save cart
  useEffect(() => {
    localStorage.setItem("amardeep_cart", JSON.stringify(cart));
  }, [cart]);

  // Save wishlist
  useEffect(() => {
    localStorage.setItem("amardeep_wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  // ADD TO CART (supports optional quantity and drawer control while staying backward-compatible)
  const addToCart = useCallback(
    (product, quantityToAdd = 1, options = { openDrawer: true }) => {
      if (!product?._id) {
        console.error("Product ID is missing.");
        return false;
      }

      const qty = Math.max(1, Number(quantityToAdd) || 1);
      const variation = product.selectedVariation || null;

      const variationId =
        product.variationId ||
        variation?._id ||
        null;

      const selectedColor = variation?.color || product.color || "";
      const selectedSize = variation?.size || product.size || "";

      const optionKey = [
        variationId || "default",
        selectedColor || "",
        selectedSize || ""
      ]
        .filter(Boolean)
        .join("_");

      const cartItemId = `${product._id}_${optionKey}`;

      const cartProduct = {
        ...product,
        cartItemId,
        variationId,
        selectedVariation: variation,

        price: Number(variation?.price ?? product.price),
        compareAtPrice:
          variation?.compareAtPrice ?? product.compareAtPrice ?? 0,

        image: variation?.image || product.image,

        color: selectedColor,
        fabric: variation?.fabric || product.fabric || "",
        size: selectedSize,
        sku: variation?.sku || product.sku || "",

        stock: Number(variation?.stock ?? product.stock ?? 0)
      };

      if (cartProduct.stock <= 0) {
        showToast("This piece is currently out of stock.", "error");
        return false;
      }

      let added = true;
      let hitLimit = false;

      setCart((oldCart) => {
        const existing = oldCart.find(
          (item) => getCartItemId(item) === cartItemId
        );

        if (existing) {
          const availableStock = Number(existing.stock ?? cartProduct.stock ?? 0);

          if (availableStock > 0 && existing.quantity >= availableStock) {
            added = false;
            hitLimit = true;
            return oldCart;
          }

          const nextQty =
            availableStock > 0
              ? Math.min(Number(existing.quantity || 0) + qty, availableStock)
              : Number(existing.quantity || 0) + qty;

          return oldCart.map((item) =>
            getCartItemId(item) === cartItemId
              ? { ...item, quantity: nextQty }
              : item
          );
        }

        const initialQty = Math.min(qty, cartProduct.stock);

        return [
          ...oldCart,
          {
            ...cartProduct,
            quantity: initialQty
          }
        ];
      });

      if (hitLimit) {
        showToast("Maximum available stock reached in your cart.", "error");
        return false;
      }

      if (added) {
        showToast(`Added "${product.name}" to your cart`, "success");
        if (options?.openDrawer !== false) {
          setIsCartOpen(true);
        }
      }

      return added;
    },
    [showToast]
  );

  // UPDATE QUANTITY
  const updateQuantity = useCallback((cartItemId, quantity) => {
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
  }, []);

  // REMOVE CART ITEM
  const removeFromCart = useCallback((cartItemId) => {
    setCart((oldCart) =>
      oldCart.filter(
        (item) => getCartItemId(item) !== cartItemId
      )
    );
  }, []);

  // CLEAR CART
  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  // WISHLIST
  const toggleWishlist = useCallback(
    (product) => {
      if (!product?._id) return;

      setWishlist((oldWishlist) => {
        const exists = oldWishlist.some(
          (item) => item._id === product._id
        );

        if (exists) {
          showToast(`Removed "${product.name}" from wishlist`, "info");
          return oldWishlist.filter((item) => item._id !== product._id);
        }

        showToast(`Saved "${product.name}" to wishlist`, "success");
        return [...oldWishlist, product];
      });
    },
    [showToast]
  );

  // LOGIN
  const login = useCallback((data) => {
    if (!data?.token || !data?.user) {
      console.error("Invalid login response.");
      return;
    }

    localStorage.setItem("amardeep_token", data.token);
    localStorage.setItem("amardeep_user", JSON.stringify(data.user));

    setUser(data.user);
  }, []);

  // LOGOUT
  const logout = useCallback(() => {
    localStorage.removeItem("amardeep_token");
    localStorage.removeItem("amardeep_user");

    setUser(null);
  }, []);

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

      isCartOpen,
      openCart,
      closeCart,

      quickViewProduct,
      openQuickView,
      closeQuickView,

      toasts,
      showToast,
      dismissToast,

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
    [
      cart,
      wishlist,
      user,
      cartCount,
      cartTotal,
      isCartOpen,
      openCart,
      closeCart,
      quickViewProduct,
      openQuickView,
      closeQuickView,
      toasts,
      showToast,
      dismissToast,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      login,
      logout
    ]
  );

  return (
    <StoreContext.Provider value={value}>
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);
