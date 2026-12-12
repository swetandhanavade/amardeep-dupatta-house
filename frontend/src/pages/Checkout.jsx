
import "./Checkout.css";
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  MapPin,
  Tag,
  ShoppingBag,
  CheckCircle,
  CreditCard
} from "lucide-react";

import api, { imageUrl } from "../api";
import { useStore } from "../context/StoreContext";
import { useSiteConfig } from "../context/SiteConfigContext";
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

  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [razorpayEnabled, setRazorpayEnabled] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { businessInfo } = useSiteConfig();

  useEffect(() => {
    let active = true;
    api
      .get("/payments/config")
      .then((res) => {
        if (active && res.data?.razorpayEnabled) {
          setRazorpayEnabled(true);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const loadRazorpayScript = () =>
    new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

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

    const token = localStorage.getItem("amardeep_token");
    if (!token || !user) {
      navigate("/account", { state: { from: "/checkout" } });
      return;
    }

    if (!cart || cart.length === 0) {
      setError("Your shopping cart is empty.");
      return;
    }

    const orderItems = cart.map((product) => ({
      product: product._id,
      variationId: product.variationId || null,
      selectedColor: product.color || "",
      selectedSize: product.size || "",
      quantity: product.quantity
    }));

    setBusy(true);

    try {
      if (paymentMethod === "Razorpay" && razorpayEnabled) {
        const sdkOk = await loadRazorpayScript();
        if (!sdkOk) {
          throw new Error("Could not load payment gateway SDK.");
        }

        const rpOrderRes = await api.post("/payments/razorpay/order", {
          items: orderItems,
          couponCode
        });

        const { keyId, razorpayOrderId, amount, currency } = rpOrderRes.data;

        const rzp = new window.Razorpay({
          key: keyId,
          amount,
          currency,
          name: businessInfo.brandName || "Amardeep Dupatta House",
          description: "Dupatta Order Payment",
          order_id: razorpayOrderId,
          prefill: {
            name: form.customerName,
            email: form.email,
            contact: form.phone
          },
          handler: async (paymentResponse) => {
            try {
              const verifyRes = await api.post("/payments/razorpay/verify", {
                ...form,
                items: orderItems,
                couponCode,
                ...paymentResponse
              });
              const order = verifyRes.data.order;
              setCart([]);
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
            } catch (verifyErr) {
              setError(
                verifyErr.response?.data?.message ||
                  "Payment verification failed."
              );
              setBusy(false);
            }
          },
          modal: {
            ondismiss: () => {
              setBusy(false);
            }
          }
        });

        rzp.open();
        return;
      }

      const response = await api.post("/orders", {
        ...form,
        items: orderItems,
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
      if (paymentMethod !== "Razorpay") {
        setBusy(false);
      }
    }
  };

  // Empty cart
  if (!cart || cart.length === 0) {
    return (
      <main className="container section-pad">
        <div className="empty-state">
          <ShoppingBag size={45} />

          <h2>Your cart is empty.</h2>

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

            <label
              className="payment-option"
              style={{ cursor: "pointer" }}
              onClick={() => setPaymentMethod("COD")}
            >
              <CheckCircle
                size={19}
                style={{ opacity: paymentMethod === "COD" ? 1 : 0.35 }}
              />

              <div>
                <strong>Cash on Delivery</strong>

                <p>
                  Pay when your order is delivered.
                </p>
              </div>
            </label>

            {razorpayEnabled && (
              <label
                className="payment-option"
                style={{ cursor: "pointer", marginTop: 10 }}
                onClick={() => setPaymentMethod("Razorpay")}
              >
                <CreditCard
                  size={19}
                  style={{ opacity: paymentMethod === "Razorpay" ? 1 : 0.35 }}
                />

                <div>
                  <strong>Online Payment (UPI / Cards / NetBanking)</strong>

                  <p>
                    Pay securely via Razorpay gateway.
                  </p>
                </div>
              </label>
            )}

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
