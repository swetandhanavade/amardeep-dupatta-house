import "./OrderTracking.css";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  Package,
  Truck,
  MapPin,
  Phone,
  Mail,
  CreditCard,
  RefreshCw,
  Copy,
  MessageCircle,
  XCircle,
  ChevronDown,
  Clock,
  ShoppingBag
} from "lucide-react";

import api, { imageUrl } from "../api";
import { useStore } from "../context/StoreContext";
import { formatINR } from "../utils/productHelpers";
import {
  buildTrackingTimeline,
  formatDateTime,
  formatShortDate,
  getStatusClassName,
  getStatusDisplayLabel,
  getStatusHeadline
} from "../utils/orderTrackingHelpers";

export default function OrderTracking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, showToast } = useStore();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [showAllLogs, setShowAllLogs] = useState(true);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  const fetchOrderDetails = useCallback(
    async (silent = false) => {
      const token = localStorage.getItem("amardeep_token");
      if (!token || !user) {
        navigate("/account", {
          replace: true,
          state: { from: `/orders/${id}` }
        });
        return;
      }

      if (!silent) setLoading(true);
      else setRefreshing(true);

      try {
        let fetchedOrder = null;

        try {
          const res = await api.get(`/orders/${id}`);
          fetchedOrder = res.data?.order || null;
        } catch (primaryErr) {
          // Graceful fallback to /orders/my if single-order endpoint isn't deployed yet
          if (primaryErr.response?.status === 404 || !primaryErr.response) {
            const listRes = await api.get("/orders/my");
            const allMy = listRes.data?.orders || [];
            fetchedOrder =
              allMy.find((item) => String(item._id) === String(id)) || null;
          } else {
            throw primaryErr;
          }
        }

        if (!fetchedOrder) {
          setError("Order could not be found in your account.");
          setOrder(null);
          return;
        }

        setOrder(fetchedOrder);
        setError("");
        setLastSyncedAt(new Date());
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load order tracking details."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [id, user, navigate]
  );

  useEffect(() => {
    fetchOrderDetails(false);
  }, [fetchOrderDetails]);

  // Auto-poll every 15s while visible so Admin status/detail changes appear automatically
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") {
        fetchOrderDetails(true);
      }
    }, 15000);
    return () => clearInterval(timer);
  }, [fetchOrderDetails]);

  const timeline = useMemo(() => buildTrackingTimeline(order), [order]);

  const copyTrackingId = async () => {
    if (!order?.trackingNumber) return;
    try {
      await navigator.clipboard.writeText(order.trackingNumber);
      showToast("Tracking ID copied to clipboard", "success");
    } catch {
      showToast("Could not copy tracking ID", "error");
    }
  };

  if (loading) {
    return (
      <main className="container track-page">
        <p className="notice">Loading your order details &amp; live tracking...</p>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="container track-page">
        <div className="empty-state">
          <Package size={44} />
          <h2>{error || "Order not found"}</h2>
          <p>
            Please check your order history in My Account or contact our store
            team for assistance.
          </p>
          <Link to="/account?tab=orders" className="btn btn-dark">
            Back to My Orders
          </Link>
        </div>
      </main>
    );
  }

  const shortOrderId = String(order._id || "").slice(-7).toUpperCase();
  const statusSlug = getStatusClassName(order.status);
  const whatsappText = encodeURIComponent(
    `Hello Amardeep Dupatta House, I need assistance regarding my Order #${shortOrderId}.`
  );

  return (
    <main className="container track-page">
      {/* TOP BAR */}
      <div className="track-topbar">
        <Link to="/account?tab=orders" className="track-back-link">
          <ArrowLeft size={16} />
          Back to My Orders
        </Link>

        <div className="track-refresh-wrap">
          {lastSyncedAt && (
            <span className="track-sync-time">
              Live status · Updated {formatDateTime(lastSyncedAt)}
            </span>
          )}
          <button
            type="button"
            className={`track-refresh-btn ${refreshing ? "spinning" : ""}`}
            onClick={() => fetchOrderDetails(true)}
            disabled={refreshing}
          >
            <RefreshCw size={14} />
            {refreshing ? "Refreshing..." : "Refresh Status"}
          </button>
        </div>
      </div>

      {/* ORDER HEADER SUMMARY */}
      <section className="track-card">
        <div className="track-order-head">
          <div>
            <span className="eyebrow">ORDER DETAILS &amp; LIVE TRACKING</span>
            <h1>Order #{shortOrderId}</h1>
            <div className="track-order-meta">
              <span>
                Placed on <strong>{formatDateTime(order.createdAt)}</strong>
              </span>
              <span>·</span>
              <span>
                <strong>{order.items?.length || 0}</strong>{" "}
                {order.items?.length === 1 ? "item" : "items"}
              </span>
              <span>·</span>
              <span>
                Total <strong>{formatINR(order.total)}</strong>
              </span>
            </div>
          </div>

          <div className="track-head-right">
            <span className={`track-status-badge ${statusSlug}`}>
              {getStatusDisplayLabel(order.status)}
            </span>

            {order.estimatedDelivery && order.status !== "Cancelled" && (
              <span className="track-est-badge">
                Estimated Delivery: {order.estimatedDelivery}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* FLIPKART-STYLE TRACKING STEPPER + UPDATES */}
      <section className="track-card">
        <div className="track-headline-row">
          <div>
            <h2 style={{ display: "flex", alignItems: "center", gap: 9 }}>
              <Truck size={20} style={{ color: "var(--maroon)", flexShrink: 0 }} />
              {getStatusHeadline(order)}
            </h2>
            <p>
              {order.trackingNote
                ? order.trackingNote
                : "Tracking updates automatically whenever our team updates your order status."}
            </p>
          </div>
        </div>

        {/* DESKTOP HORIZONTAL STEPPER */}
        <div
          className={`fk-stepper-desktop ${
            timeline.isCancelled ? "cancelled" : ""
          }`}
        >
          <div className="fk-track-line-bg">
            <div
              className="fk-track-line-fill"
              style={{ width: `${timeline.progressPercent}%` }}
            />
          </div>

          {timeline.steps.map((step) => (
            <div key={step.key} className={`fk-step ${step.state}`}>
              <div className="fk-step-dot">
                {step.state === "cancelled" ? (
                  <XCircle size={18} />
                ) : step.state === "completed" || step.state === "active" ? (
                  <Check size={17} strokeWidth={2.8} />
                ) : (
                  <Clock size={15} />
                )}
              </div>
              <span className="fk-step-title">{step.label}</span>
              {step.timestamp && (
                <span className="fk-step-date">
                  {formatShortDate(step.timestamp)}
                </span>
              )}
              <span className="fk-step-sub">{step.shortDesc}</span>
            </div>
          ))}
        </div>

        {/* MOBILE VERTICAL STEPPER */}
        <div className="fk-stepper-mobile">
          {timeline.steps.map((step) => (
            <div key={step.key} className={`fk-m-step ${step.state}`}>
              <div className="fk-m-rail">
                <div className="fk-step-dot">
                  {step.state === "cancelled" ? (
                    <XCircle size={17} />
                  ) : step.state === "completed" || step.state === "active" ? (
                    <Check size={16} strokeWidth={2.8} />
                  ) : (
                    <Clock size={14} />
                  )}
                </div>
                <div className="fk-m-line" />
              </div>

              <div className="fk-m-body">
                <strong>{step.label}</strong>
                {step.timestamp && (
                  <small>{formatDateTime(step.timestamp)}</small>
                )}
                <small>{step.note || step.shortDesc}</small>
              </div>
            </div>
          ))}
        </div>

        {/* COURIER / TRACKING INFO STRIP */}
        {(order.courierName ||
          order.trackingNumber ||
          order.estimatedDelivery) && (
          <div className="track-courier-strip">
            {order.courierName && (
              <div className="track-courier-field">
                <small>Courier Partner</small>
                <b>{order.courierName}</b>
              </div>
            )}

            {order.trackingNumber && (
              <div className="track-courier-field">
                <small>Tracking / AWB Number</small>
                <div className="track-awb-copy">
                  <b>{order.trackingNumber}</b>
                  <button
                    type="button"
                    className="track-copy-btn"
                    onClick={copyTrackingId}
                  >
                    <Copy size={12} />
                    Copy
                  </button>
                </div>
              </div>
            )}

            {order.estimatedDelivery && (
              <div className="track-courier-field">
                <small>Expected Delivery</small>
                <b>{order.estimatedDelivery}</b>
              </div>
            )}
          </div>
        )}

        {/* DETAILED TRACKING LOGS (FLIPKART ACTIVITY FEED) */}
        <div className="track-activity-list">
          <button
            type="button"
            className="track-activity-toggle"
            onClick={() => setShowAllLogs((v) => !v)}
          >
            <span>Shipment &amp; Status Updates ({timeline.logs.length})</span>
            <ChevronDown
              size={18}
              style={{
                transform: showAllLogs ? "rotate(180deg)" : "none",
                transition: "transform 0.2s ease"
              }}
            />
          </button>

          {showAllLogs && (
            <div className="track-logs-feed">
              {timeline.logs.map((log, index) => (
                <div
                  key={`${log.status}_${index}`}
                  className={`track-log-row ${
                    log.status === "Cancelled" ? "cancelled" : ""
                  }`}
                >
                  <div className="track-log-rail">
                    <span className="track-log-dot" />
                    <span className="track-log-line" />
                  </div>
                  <div className="track-log-content">
                    <strong>{getStatusDisplayLabel(log.status)}</strong>
                    <p>{log.note || `Status changed to ${log.status}`}</p>
                    <div className="track-log-meta">
                      {log.timestamp && (
                        <span>{formatDateTime(log.timestamp)}</span>
                      )}
                      {log.location && <span>Hub: {log.location}</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ORDERED PRODUCT DETAILS */}
      <section className="track-card">
        <h2 className="track-section-title">
          <ShoppingBag size={20} />
          Ordered Items ({order.items?.length || 0})
        </h2>

        <div className="track-items-list">
          {order.items?.map((item, idx) => {
            const productSlug =
              item.product && typeof item.product === "object"
                ? item.product.slug || item.product._id
                : item.product;
            const itemTotal = Number(item.price || 0) * Number(item.quantity || 1);

            return (
              <div className="track-item-row" key={`${item.name}_${idx}`}>
                <img
                  className="track-item-img"
                  src={imageUrl(item.image)}
                  alt={item.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "/images/red-embroidered-dupatta.jfif";
                  }}
                />

                <div className="track-item-info">
                  {productSlug ? (
                    <Link to={`/product/${productSlug}`}>
                      <h3>{item.name}</h3>
                    </Link>
                  ) : (
                    <h3>{item.name}</h3>
                  )}

                  <div className="track-item-attrs">
                    {item.color && (
                      <span className="track-attr-pill">
                        Colour: {item.color}
                      </span>
                    )}
                    {item.size && (
                      <span className="track-attr-pill">
                        Size: {item.size}
                      </span>
                    )}
                    {item.sku && (
                      <span className="track-attr-pill">SKU: {item.sku}</span>
                    )}
                    <span className="track-attr-pill">
                      Qty: {item.quantity}
                    </span>
                  </div>

                  <div className="track-item-unit">
                    Unit Price: {formatINR(item.price)}
                  </div>
                </div>

                <div className="track-item-total">{formatINR(itemTotal)}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* DELIVERY ADDRESS & PRICE BREAKDOWN */}
      <div className="track-bottom-grid">
        <section className="track-card" style={{ marginBottom: 0 }}>
          <h2 className="track-section-title">
            <MapPin size={20} />
            Delivery Details
          </h2>

          <div className="track-address-lines">
            <strong>{order.customerName}</strong>
            <div>{order.address}</div>
            <div>
              {order.city} – {order.pincode}
            </div>
            <span>
              <Phone size={14} />
              {order.phone}
            </span>
            <span>
              <Mail size={14} />
              {order.email}
            </span>
          </div>
        </section>

        <section className="track-card" style={{ marginBottom: 0 }}>
          <h2 className="track-section-title">
            <CreditCard size={20} />
            Price &amp; Payment Summary
          </h2>

          <div className="track-price-rows">
            <div className="track-price-line">
              <span>Items Subtotal</span>
              <strong>{formatINR(order.subtotal)}</strong>
            </div>

            {Number(order.discountAmount || 0) > 0 && (
              <div className="track-price-line discount">
                <span>
                  Coupon Discount
                  {order.couponCode ? ` (${order.couponCode})` : ""}
                </span>
                <strong>- {formatINR(order.discountAmount)}</strong>
              </div>
            )}

            <div className="track-price-line">
              <span>Shipping Charges</span>
              <strong>
                {Number(order.shippingFee || 0) > 0
                  ? formatINR(order.shippingFee)
                  : "FREE"}
              </strong>
            </div>

            <div className="track-price-line total">
              <span>Order Total</span>
              <span>{formatINR(order.total)}</span>
            </div>
          </div>

          <div className="track-payment-pill">
            <span>
              Payment Method:{" "}
              <strong>
                {order.paymentMethod === "Razorpay"
                  ? "Online (Razorpay)"
                  : "Cash on Delivery"}
              </strong>
            </span>
            <span>
              Status:{" "}
              <strong style={{ textTransform: "capitalize" }}>
                {order.paymentStatus || "pending"}
              </strong>
            </span>
          </div>

          <a
            href={`https://wa.me/918696386967?text=${whatsappText}`}
            target="_blank"
            rel="noreferrer"
            className="btn btn-outline-light track-help-btn"
          >
            <MessageCircle size={16} />
            Need Help with This Order?
          </a>
        </section>
      </div>
    </main>
  );
}
