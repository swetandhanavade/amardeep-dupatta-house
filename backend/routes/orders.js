import { Router } from "express";
import mongoose from "mongoose";

import Order from "../models/Order.js";
import Coupon from "../models/Coupon.js";
import { protect, adminOnly } from "../middleware/auth.js";
import {
  verifyCartAndCalculate,
  reserveCouponUse,
  decrementStockAtomically,
  restoreStock
} from "../utils/orderHelper.js";

const router = Router();

const ALLOWED_STATUSES = [
  "Pending",
  "Confirmed",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled"
];

const DEFAULT_STATUS_NOTES = {
  Pending: "Order received by Amardeep Dupatta House.",
  Confirmed: "Your order has been accepted and confirmed by our boutique.",
  Packed: "Your handcrafted dupatta has passed quality check and is packed.",
  Shipped: "Your order has been dispatched with our courier partner.",
  "Out for Delivery": "Your package is out for delivery in your area.",
  Delivered: "Your order has been delivered.",
  Cancelled: "This order has been cancelled."
};

const getKnownEmails = (user) =>
  [
    user?.email?.toLowerCase(),
    ...(Array.isArray(user?.previousEmails)
      ? user.previousEmails.map((e) => String(e).toLowerCase())
      : [])
  ].filter(Boolean);

// --------------------------------------------------
// CREATE ORDER (CASH ON DELIVERY)
// POST /api/orders
// --------------------------------------------------
router.post("/", protect, async (req, res) => {
  let reservedCoupon = null;
  let createdOrder = null;
  let decrementedStock = [];

  try {
    const {
      customerName,
      email,
      phone,
      address,
      city,
      pincode,
      items,
      couponCode
    } = req.body;

    if (
      !customerName ||
      !email ||
      !phone ||
      !address ||
      !city ||
      !pincode
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all delivery details."
      });
    }

    const summary = await verifyCartAndCalculate(items, couponCode);
    reservedCoupon = await reserveCouponUse(summary.couponDoc);
    decrementedStock = await decrementStockAtomically(summary.stockAdjustments);

    createdOrder = await Order.create({
      customer: req.user._id,
      customerName: String(customerName).trim(),
      email: String(email).trim().toLowerCase(),
      phone: String(phone).trim(),
      address: String(address).trim(),
      city: String(city).trim(),
      pincode: String(pincode).trim(),
      items: summary.verifiedItems,
      subtotal: summary.subtotal,
      discountAmount: summary.discountAmount,
      couponCode: summary.appliedCouponCode,
      total: summary.total,
      paymentMethod: "COD",
      paymentStatus: "pending",
      status: "Pending",
      statusHistory: [
        {
          status: "Pending",
          note: DEFAULT_STATUS_NOTES.Pending,
          location: "Surat, Gujarat",
          timestamp: new Date()
        }
      ]
    });

    return res.status(201).json({
      success: true,
      message: "Order placed successfully.",
      order: createdOrder
    });
  } catch (error) {
    if (decrementedStock.length > 0 && !createdOrder) {
      await restoreStock(decrementedStock);
    }

    if (reservedCoupon && !createdOrder) {
      await Coupon.findByIdAndUpdate(reservedCoupon._id, {
        $inc: { usedCount: -1 }
      }).catch(() => {});
    }

    console.error("Create order error:", error);

    const status = error.statusCode || 500;
    return res.status(status).json({
      success: false,
      message: status < 500 ? error.message : "Unable to place order."
    });
  }
});

// --------------------------------------------------
// CUSTOMER ORDER HISTORY
// GET /api/orders/my
// --------------------------------------------------
router.get("/my", protect, async (req, res) => {
  try {
    const knownEmails = getKnownEmails(req.user);

    const orders = await Order.find({
      $or: [
        { customer: req.user._id },
        ...(knownEmails.length > 0 ? [{ email: { $in: knownEmails } }] : [])
      ]
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });
  } catch (error) {
    console.error("Customer orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your orders."
    });
  }
});

// --------------------------------------------------
// SINGLE ORDER DETAILS & LIVE TRACKING
// GET /api/orders/:id
// --------------------------------------------------
router.get("/:id", protect, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID."
      });
    }

    const order = await Order.findById(req.params.id).populate(
      "items.product",
      "slug category collection"
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found."
      });
    }

    const knownEmails = getKnownEmails(req.user);
    const isOwner =
      (order.customer &&
        String(order.customer) === String(req.user._id)) ||
      (order.email && knownEmails.includes(order.email.toLowerCase()));

    if (req.user.role !== "admin" && !isOwner) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this order."
      });
    }

    return res.status(200).json({
      success: true,
      order
    });
  } catch (error) {
    console.error("Single order fetch error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch order details."
    });
  }
});

// --------------------------------------------------
// ADMIN: GET ALL ORDERS
// GET /api/orders
// --------------------------------------------------
router.get("/", protect, adminOnly, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("customer", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });
  } catch (error) {
    console.error("Admin orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch orders."
    });
  }
});

// Helper to apply admin order updates & log statusHistory cleanly
const applyAdminOrderUpdate = async (orderId, payload = {}) => {
  const existing = await Order.findById(orderId);
  if (!existing) return null;

  const {
    status,
    courierName,
    trackingNumber,
    estimatedDelivery,
    trackingNote,
    location,
    customerName,
    phone,
    address,
    city,
    pincode,
    paymentStatus
  } = payload;

  if (status !== undefined) {
    if (!ALLOWED_STATUSES.includes(status)) {
      const err = new Error("Invalid order status.");
      err.statusCode = 400;
      throw err;
    }
    existing.status = status;

    if (status === "Delivered" && existing.paymentMethod === "COD") {
      existing.paymentStatus = "paid";
    }
  }

  if (paymentStatus !== undefined && ["pending", "paid", "failed", "refunded"].includes(paymentStatus)) {
    existing.paymentStatus = paymentStatus;
  }

  if (courierName !== undefined) existing.courierName = String(courierName).trim();
  if (trackingNumber !== undefined) existing.trackingNumber = String(trackingNumber).trim();
  if (estimatedDelivery !== undefined) existing.estimatedDelivery = String(estimatedDelivery).trim();
  if (trackingNote !== undefined) existing.trackingNote = String(trackingNote).trim();

  if (customerName !== undefined && String(customerName).trim()) {
    existing.customerName = String(customerName).trim();
  }
  if (phone !== undefined && String(phone).trim()) {
    existing.phone = String(phone).trim();
  }
  if (address !== undefined && String(address).trim()) {
    existing.address = String(address).trim();
  }
  if (city !== undefined && String(city).trim()) {
    existing.city = String(city).trim();
  }
  if (pincode !== undefined && String(pincode).trim()) {
    existing.pincode = String(pincode).trim();
  }

  // Ensure initial history exists if updating an older legacy order
  if (!Array.isArray(existing.statusHistory) || existing.statusHistory.length === 0) {
    existing.statusHistory = [
      {
        status: "Pending",
        note: DEFAULT_STATUS_NOTES.Pending,
        location: "Surat, Gujarat",
        timestamp: existing.createdAt || new Date()
      }
    ];
  }

  const nextStatus = status || existing.status;
  const noteText =
    trackingNote !== undefined && String(trackingNote).trim()
      ? String(trackingNote).trim()
      : DEFAULT_STATUS_NOTES[nextStatus] || `Order status updated to ${nextStatus}.`;
  const locText =
    location !== undefined && String(location).trim()
      ? String(location).trim()
      : nextStatus === "Delivered"
      ? `${existing.city || "Destination"}`
      : "Surat, Gujarat";

  const lastEntry = existing.statusHistory[existing.statusHistory.length - 1];
  const shouldLog =
    !lastEntry ||
    lastEntry.status !== nextStatus ||
    (trackingNote !== undefined && String(trackingNote).trim() && lastEntry.note !== noteText) ||
    (location !== undefined && String(location).trim() && lastEntry.location !== locText);

  if (shouldLog) {
    existing.statusHistory.push({
      status: nextStatus,
      note: noteText,
      location: locText,
      timestamp: new Date()
    });
  }

  await existing.save();
  return existing;
};

// --------------------------------------------------
// ADMIN: UPDATE ORDER STATUS (& OPTIONAL TRACKING)
// PATCH /api/orders/:id/status
// --------------------------------------------------
router.patch("/:id/status", protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID."
      });
    }

    if (!req.body?.status) {
      return res.status(400).json({
        success: false,
        message: "Order status is required."
      });
    }

    const order = await applyAdminOrderUpdate(req.params.id, req.body);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully.",
      order
    });
  } catch (error) {
    console.error("Update order status error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode ? error.message : "Unable to update order status."
    });
  }
});

// --------------------------------------------------
// ADMIN: UPDATE FULL ORDER DETAILS & TRACKING
// PATCH /api/orders/:id
// --------------------------------------------------
router.patch("/:id", protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID."
      });
    }

    const order = await applyAdminOrderUpdate(req.params.id, req.body);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order details updated successfully.",
      order
    });
  } catch (error) {
    console.error("Update order details error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode ? error.message : "Unable to update order details."
    });
  }
});

// --------------------------------------------------
// ADMIN: DELETE ORDER
// DELETE /api/orders/:id
// --------------------------------------------------
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID."
      });
    }

    const order = await Order.findByIdAndDelete(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order deleted successfully."
    });
  } catch (error) {
    console.error("Delete order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete order."
    });
  }
});

export default router;
