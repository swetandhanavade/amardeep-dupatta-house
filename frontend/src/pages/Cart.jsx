import "./Cart.css";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Minus,
  Plus,
  Trash2,
  Tag,
  X,
  ShoppingBag,
  Truck,
  Sparkles
} from "lucide-react";

import api, { imageUrl } from "../api";
import { useStore } from "../context/StoreContext";
import { useSiteConfig } from "../context/SiteConfigContext";
import { formatINR } from "../utils/productHelpers";

export default function Cart() {
  const {
    cart,
    cartTotal,
    updateQuantity,
    removeFromCart,
    user
  } = useStore();
  const { businessInfo } = useSiteConfig();

  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponMessage, setCouponMessage] = useState("");
  const [couponError, setCouponError] = useState("");

  const shippingThreshold = Number(businessInfo.freeShippingThreshold ?? 999);
  const subtotal = Number(cartTotal) || 0;
  const discount = Number(appliedCoupon?.discountAmount) || 0;
  const finalTotal = Math.max(0, subtotal - discount);
  const progress = Math.min(100, Math.round((subtotal / shippingThreshold) * 100));
  const remaining = Math.max(0, shippingThreshold - subtotal);
  const freeShippingUnlocked = subtotal >= shippingThreshold;

  const getCartItemId = (product) =>
    product.cartItemId || `${product._id}_default`;

  const applyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();

    setCouponMessage("");
    setCouponError("");

    if (!code) {
      setCouponError("Please enter a coupon code.");
      return;
    }

    if (subtotal <= 0) {
      setCouponError("Your cart is empty.");
      return;
    }

    setCouponLoading(true);

    try {
      const response = await api.post("/coupons/validate", {
        code: code,
        subtotal: subtotal
      });

      setAppliedCoupon({
        code: response.data.code,
        discountAmount: Number(response.data.discountAmount)
      });

      setCouponInput(response.data.code);
      setCouponMessage(
        response.data.message || "Coupon applied successfully!"
      );
    } catch (error) {
      setAppliedCoupon(null);
      setCouponError(
        error.response?.data?.message ||
          "Unable to apply coupon. Please try again."
      );
    } finally {
      setCouponLoading(false);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponMessage("");
    setCouponError("");
  };

  const increaseQuantity = (product) => {
    const itemId = getCartItemId(product);
    updateQuantity(itemId, product.quantity + 1);
  };

  const decreaseQuantity = (product) => {
    if (product.quantity <= 1) return;
    const itemId = getCartItemId(product);
    updateQuantity(itemId, product.quantity - 1);
  };

  const handleRemove = (product) => {
    removeFromCart(getCartItemId(product));
  };

  const handleCheckout = () => {
    const token = localStorage.getItem("amardeep_token");

    if (!token || !user) {
      navigate("/account", {
        state: { from: "/checkout" }
      });
      return;
    }

    navigate("/checkout", {
      state: {
        couponCode: appliedCoupon?.code || null,
        discountAmount: discount
      }
    });
  };

  if (!cart || cart.length === 0) {
    return (
      <main className="container section-pad">
        <div className="empty-state">
          <ShoppingBag size={45} />
          <h2>Your shopping cart is empty</h2>
          <p>Discover handcrafted Banarasi, Bandhani, and Bridal dupattas for your collection.</p>
          <Link to="/products" className="btn btn-dark">
            Shop Collection
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container section-pad cart-page">
      <span className="eyebrow">YOUR CURATED CART</span>
      <h1>Shopping Cart</h1>

      {/* Free Shipping Progress */}
      <div className="cart-shipping-banner">
        <div className="shipping-progress-text">
          {freeShippingUnlocked ? <Sparkles size={17} /> : <Truck size={17} />}
          {freeShippingUnlocked ? (
            <span>Congratulations! Your order qualifies for FREE Pan-India Shipping.</span>
          ) : (
            <span>
              Add <strong>{formatINR(remaining)}</strong> more to unlock FREE Pan-India Shipping
            </span>
          )}
        </div>
        <div className="shipping-progress-track">
          <div
            className={`shipping-progress-fill ${freeShippingUnlocked ? "unlocked" : ""}`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="cart-layout">
        {/* CART PRODUCTS */}
        <section className="cart-items">
          {cart.map((product) => {
            const itemId = getCartItemId(product);
            const quantity = Number(product.quantity) || 1;
            const price = Number(product.price) || 0;

            return (
              <article className="cart-item" key={itemId}>
                <Link to={`/product/${product.slug || product._id}`}>
                  <img
                    className="cart-item-image"
                    src={imageUrl(product.image)}
                    alt={product.name}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "/images/red-embroidered-dupatta.jfif";
                    }}
                  />
                </Link>

                <div className="cart-item-info">
                  <Link to={`/product/${product.slug || product._id}`}>
                    <h3>{product.name}</h3>
                  </Link>

                  {product.color && <p>Colour: {product.color}</p>}
                  {product.fabric && <p>Fabric: {product.fabric}</p>}
                  {product.size && <p>Size: {product.size}</p>}

                  <strong>{formatINR(price)}</strong>

                  <div className="cart-quantity">
                    <button
                      type="button"
                      onClick={() => decreaseQuantity(product)}
                      disabled={quantity <= 1}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={15} />
                    </button>

                    <span>{quantity}</span>

                    <button
                      type="button"
                      onClick={() => increaseQuantity(product)}
                      aria-label="Increase quantity"
                    >
                      <Plus size={15} />
                    </button>
                  </div>

                  <p className="cart-item-total">
                    Item total: {formatINR(price * quantity)}
                  </p>
                </div>

                <button
                  type="button"
                  className="cart-remove"
                  onClick={() => handleRemove(product)}
                >
                  <Trash2 size={16} />
                  Remove
                </button>
              </article>
            );
          })}
        </section>

        {/* ORDER SUMMARY */}
        <aside className="cart-summary">
          <h2>Order Summary</h2>

          <div className="summary-line">
            <span>Subtotal</span>
            <strong>{formatINR(subtotal)}</strong>
          </div>

          <div className="coupon-box">
            <div className="coupon-heading">
              <Tag size={17} />
              <strong>Apply discount coupon</strong>
            </div>

            <div className="coupon-input-row">
              <input
                type="text"
                placeholder="Enter coupon code"
                value={couponInput}
                onChange={(e) => {
                  setCouponInput(e.target.value.toUpperCase());
                  setCouponError("");
                  setCouponMessage("");
                }}
                disabled={couponLoading || Boolean(appliedCoupon)}
              />

              {appliedCoupon ? (
                <button
                  type="button"
                  className="coupon-remove-btn"
                  onClick={removeCoupon}
                >
                  <X size={15} />
                  REMOVE
                </button>
              ) : (
                <button
                  type="button"
                  className="coupon-apply-btn"
                  onClick={applyCoupon}
                  disabled={couponLoading}
                >
                  {couponLoading ? "CHECKING..." : "APPLY"}
                </button>
              )}
            </div>

            {couponMessage && <p className="coupon-success">{couponMessage}</p>}
            {couponError && <p className="coupon-error">{couponError}</p>}
          </div>

          {appliedCoupon && (
            <div className="summary-line discount-line">
              <span>Discount ({appliedCoupon.code})</span>
              <strong>- {formatINR(discount)}</strong>
            </div>
          )}

          <div className="summary-line">
            <span>Shipping</span>
            <strong>{freeShippingUnlocked ? "FREE" : "Calculated at checkout"}</strong>
          </div>

          <hr />

          <div className="summary-line summary-total">
            <strong>Total</strong>
            <strong>{formatINR(finalTotal)}</strong>
          </div>

          <button
            type="button"
            className="btn btn-dark full-btn cart-checkout-btn"
            onClick={handleCheckout}
          >
            Proceed to Checkout
          </button>

          <Link to="/products" className="continue-shopping">
            Continue shopping
          </Link>
        </aside>
      </div>
    </main>
  );
}
