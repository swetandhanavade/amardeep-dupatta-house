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
      status: "Pending"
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
    const knownEmails = [
      req.user.email?.toLowerCase(),
      ...(Array.isArray(req.user.previousEmails)
        ? req.user.previousEmails.map((e) => String(e).toLowerCase())
        : [])
    ].filter(Boolean);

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

// --------------------------------------------------
// ADMIN: UPDATE ORDER STATUS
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

    const { status } = req.body;

    const allowedStatuses = [
      "Pending",
      "Confirmed",
      "Shipped",
      "Delivered",
      "Cancelled"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status."
      });
    }

    const update = { status };
    if (status === "Delivered") {
      const existing = await Order.findById(req.params.id);
      if (existing && existing.paymentMethod === "COD") {
        update.paymentStatus = "paid";
      }
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      update,
      { new: true, runValidators: true }
    );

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

    return res.status(500).json({
      success: false,
      message: "Unable to update order status."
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
