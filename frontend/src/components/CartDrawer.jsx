import "./CartDrawer.css";
import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  X,
  ShoppingBag,
  Trash2,
  Minus,
  Plus,
  Truck,
  Sparkles
} from "lucide-react";

import { imageUrl } from "../api";
import { useStore } from "../context/StoreContext";
import { useSiteConfig } from "../context/SiteConfigContext";
import { formatINR } from "../utils/productHelpers";

export default function CartDrawer() {
  const {
    cart,
    cartCount,
    cartTotal,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    user
  } = useStore();
  const { businessInfo } = useSiteConfig();

  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && isCartOpen) closeCart();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  const threshold = Number(businessInfo.freeShippingThreshold ?? 999);
  const progress = Math.min(100, Math.round((cartTotal / threshold) * 100));
  const remaining = Math.max(0, threshold - cartTotal);
  const unlocked = cartTotal >= threshold;

  const getCartItemId = (item) => item.cartItemId || `${item._id}_default`;

  const handleCheckout = () => {
    closeCart();
    const token = localStorage.getItem("amardeep_token");
    if (!token || !user) {
      navigate("/account", { state: { from: "/checkout" } });
      return;
    }
    navigate("/checkout");
  };

  return (
    <div className="cart-drawer-overlay" onClick={closeCart}>
      <aside
        className="cart-drawer"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Shopping Cart"
      >
        <div className="cart-drawer-head">
          <h2>
            <ShoppingBag size={20} />
            Your Cart ({cartCount})
          </h2>
          <button
            type="button"
            className="cart-drawer-close"
            onClick={closeCart}
            aria-label="Close cart"
          >
            <X size={18} />
          </button>
        </div>

        {/* Free Shipping Progress Bar */}
        <div className="shipping-progress-banner">
          <div className="shipping-progress-text">
            {unlocked ? <Sparkles size={16} /> : <Truck size={16} />}
            {unlocked ? (
              <span>You've unlocked FREE Pan-India Shipping!</span>
            ) : (
              <span>
                Add <strong>{formatINR(remaining)}</strong> more for FREE Pan-India Shipping
              </span>
            )}
          </div>
          <div className="shipping-progress-track">
            <div
              className={`shipping-progress-fill ${unlocked ? "unlocked" : ""}`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="cart-drawer-body">
          {cart.length === 0 ? (
            <div className="drawer-empty">
              <ShoppingBag size={42} />
              <h3>Your cart is empty</h3>
              <p>Explore our handcrafted Banarasi, Bandhani, and Bridal dupattas.</p>
              <Link
                to="/products"
                className="btn btn-dark"
                onClick={closeCart}
              >
                Explore Collections
              </Link>
            </div>
          ) : (
            cart.map((item) => {
              const itemId = getCartItemId(item);
              const qty = Number(item.quantity) || 1;
              const lineTotal = Number(item.price || 0) * qty;

              return (
                <div className="drawer-item" key={itemId}>
                  <Link
                    to={`/product/${item.slug || item._id}`}
                    onClick={closeCart}
                  >
                    <img src={imageUrl(item.image)} alt={item.name} />
                  </Link>

                  <div className="drawer-item-details">
                    <div className="drawer-item-top">
                      <Link
                        to={`/product/${item.slug || item._id}`}
                        className="drawer-item-title"
                        onClick={closeCart}
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        className="drawer-item-remove"
                        onClick={() => removeFromCart(itemId)}
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    {(item.color || item.size) && (
                      <div className="drawer-item-meta">
                        {[item.color, item.size].filter(Boolean).join(" · ")}
                      </div>
                    )}

                    <div className="drawer-item-bottom">
                      <div className="drawer-qty-control">
                        <button
                          type="button"
                          onClick={() =>
                            qty > 1
                              ? updateQuantity(itemId, qty - 1)
                              : removeFromCart(itemId)
                          }
                          aria-label="Decrease quantity"
                        >
                          <Minus size={13} />
                        </button>
                        <span>{qty}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(itemId, qty + 1)}
                          aria-label="Increase quantity"
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      <span className="drawer-item-price">
                        {formatINR(lineTotal)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {cart.length > 0 && (
          <div className="cart-drawer-foot">
            <div className="drawer-subtotal-row">
              <span>Subtotal</span>
              <strong>{formatINR(cartTotal)}</strong>
            </div>
            <p className="drawer-shipping-note">
              {unlocked
                ? "Free shipping applied · Cash on Delivery available"
                : "Apply discount coupons in full cart view · COD available"}
            </p>
            <button
              type="button"
              className="btn btn-dark full-btn"
              onClick={handleCheckout}
            >
              Proceed to Checkout
            </button>
            <Link
              to="/cart"
              className="drawer-view-bag"
              onClick={closeCart}
            >
              View Full Cart & Apply Coupon
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
