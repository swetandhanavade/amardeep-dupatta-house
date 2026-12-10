
import "./Checkout.css";
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  MapPin,
  Tag,
  ShoppingBag,
  CheckCircle
} from "lucide-react";

import api, { imageUrl } from "../api";
import { useStore } from "../context/StoreContext";
import { FREE_SHIPPING_THRESHOLD } from "../utils/productHelpers";

export default function Checkout() {
  const {
    cart,
    cartTotal,
    setCart,
    user
  } = useStore();

  const navigate = useNavigate();
  const location = useLocation();

  // Coupon information received from Cart page
  const couponCode = location.state?.couponCode || null;

  const subtotal = Number(cartTotal) || 0;

  // Discount received from Cart page
  const discountAmount = Math.min(
    Math.max(0, Number(location.state?.discountAmount) || 0),
    subtotal
  );

  // Estimated total
  const estimatedTotal = Math.max(
    0,
    Math.round((subtotal - discountAmount) * 100) / 100
  );

  const [form, setForm] = useState({
    customerName: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    address: "",
    city: "",
    pincode: ""
  });

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Handle input changes
  const change = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Place order
  const submit = async (e) => {
    e.preventDefault();

    setError("");

    if (!cart || cart.length === 0) {
      setError("Your shopping bag is empty.");
      return;
    }

    setBusy(true);

    try {
      const response = await api.post("/orders", {
        ...form,

        items: cart.map((product) => ({
          product: product._id,
          quantity: product.quantity
        })),

        // Backend verifies this coupon again
        couponCode
      });

      const order = response.data.order;

      if (!order?._id) {
        throw new Error("Order confirmation was not received.");
      }

      // Clear cart after successful order
      setCart([]);

      // Navigate to success page
      navigate("/order-success", {
        state: {
          orderId: order._id,
          subtotal: order.subtotal,
          discountAmount: order.discountAmount,
          couponCode: order.couponCode,
          total: order.total,
          paymentMethod: order.paymentMethod
        }
      });

    } catch (err) {
      console.error("Checkout error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to place order. Please try again."
      );

    } finally {
      setBusy(false);
    }
  };

  // Empty cart
  if (!cart || cart.length === 0) {
    return (
      <main className="container section-pad">
        <div className="empty-state">
          <ShoppingBag size={45} />

          <h2>Your bag is empty.</h2>

          <p>
            Discover something beautiful for your collection.
          </p>

          <button
            type="button"
            className="btn btn-dark"
            onClick={() => navigate("/products")}
          >
            SHOP COLLECTION
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="container section-pad checkout-page">

      <span className="eyebrow">ALMOST YOURS</span>

      <h1>Delivery details</h1>

      <div className="checkout-layout">

        {/* DELIVERY FORM */}
        <form
          className="checkout-form"
          onSubmit={submit}
        >

          <div className="checkout-heading">
            <MapPin size={21} />

            <h3>Where should we send your order?</h3>
          </div>

          <label>
            Full name

            <input
              type="text"
              name="customerName"
              placeholder="Enter your full name"
              value={form.customerName}
              onChange={change}
              required
            />
          </label>

          <label>
            Email address

            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={change}
              required
            />
          </label>

          <label>
            Phone number

            <input
              type="tel"
              name="phone"
              placeholder="Enter your phone number"
              value={form.phone}
              onChange={change}
              required
            />
          </label>

          <label>
            Full delivery address

            <textarea
              name="address"
              placeholder="House number, street, area..."
              value={form.address}
              onChange={change}
              rows={3}
              required
            />
          </label>

          <div className="checkout-form-row">

            <label>
              City

              <input
                type="text"
                name="city"
                placeholder="Enter city"
                value={form.city}
                onChange={change}
                required
              />
            </label>

            <label>
              PIN code

              <input
                type="text"
                name="pincode"
                placeholder="Enter PIN code"
                value={form.pincode}
                onChange={change}
                required
              />
            </label>

          </div>

          {/* PAYMENT METHOD */}
          <div className="payment-choice">

            <h3>Payment method</h3>

            <div className="payment-option">
              <CheckCircle size={19} />

              <div>
                <strong>Cash on Delivery</strong>

                <p>
                  Pay when your order is delivered.
                </p>
              </div>
            </div>

          </div>

          {/* ERROR */}
          {error && (
            <div className="checkout-error">
              {error}
            </div>
          )}

          {/* PLACE ORDER */}
          <button
            type="submit"
            disabled={busy}
            className="btn btn-dark full-btn checkout-submit-btn"
          >
            {busy
              ? "PLACING YOUR ORDER..."
              : `PLACE ORDER · ₹${estimatedTotal.toLocaleString("en-IN")}`
            }
          </button>

          <p className="checkout-secure-note">
            Your order total will be verified securely before confirmation.
          </p>

        </form>

        {/* ORDER SUMMARY */}
        <aside className="cart-summary checkout-summary">

          <h3>Your order</h3>

          {/* PRODUCTS */}
          <div className="checkout-products">

            {cart.map((product) => {
              const price = Number(product.price) || 0;
              const quantity = Number(product.quantity) || 1;

              return (
                <div
                  className="checkout-product-row"
                  key={product.cartItemId || product._id}
                >
                  <div className="checkout-product-left">
                    <img
                      src={imageUrl(product.image)}
                      alt={product.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "/images/red-embroidered-dupatta.jfif";
                      }}
                    />
                    <div className="checkout-product-info">
                      <span>{product.name}</span>
                      <small>
                        Qty: {quantity}
                        {product.color ? ` · ${product.color}` : ""}
                        {product.size ? ` · ${product.size}` : ""}
                      </small>
                    </div>
                  </div>

                  <strong>
                    ₹{(price * quantity).toLocaleString("en-IN")}
                  </strong>
                </div>
              );
            })}

          </div>

          <hr />

          {/* SUBTOTAL */}
          <div className="summary-line">
            <span>Subtotal</span>

            <strong>
              ₹{subtotal.toLocaleString("en-IN")}
            </strong>
          </div>

          {/* COUPON */}
          {couponCode && (
            <div className="checkout-applied-coupon">

              <div className="checkout-coupon-title">
                <Tag size={17} />

                <span>
                  Coupon applied
                </span>
              </div>

              <strong>{couponCode}</strong>

            </div>
          )}

          {/* DISCOUNT */}
          {discountAmount > 0 && (
            <div className="summary-line checkout-discount-line">

              <span>Coupon discount</span>

              <strong>
                - ₹{discountAmount.toLocaleString("en-IN")}
              </strong>

            </div>
          )}

          {/* SHIPPING */}
          <div className="summary-line">
            <span>Shipping</span>

            <strong>
              {subtotal >= FREE_SHIPPING_THRESHOLD
                ? "FREE"
                : "Standard Pan-India"}
            </strong>
          </div>

          <hr />

          {/* FINAL TOTAL */}
          <div className="summary-line summary-total">

            <strong>Final total</strong>

            <strong className="checkout-final-price">
              ₹{estimatedTotal.toLocaleString("en-IN")}
            </strong>

          </div>

          {discountAmount > 0 && (
            <div className="checkout-savings">
              <CheckCircle size={16} />

              You saved ₹{discountAmount.toLocaleString("en-IN")}!
            </div>
          )}

        </aside>

      </div>

    </main>
  );
}
