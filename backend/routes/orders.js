import { Router } from "express";
import mongoose from "mongoose";

import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Coupon from "../models/Coupon.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

const calculateDiscount = (coupon, subtotal) => {
  let discount = 0;

  if (coupon.discountType === "percentage") {
    discount = (subtotal * coupon.discountValue) / 100;
  } else {
    discount = coupon.discountValue;
  }

  if (coupon.maximumDiscount > 0) {
    discount = Math.min(discount, coupon.maximumDiscount);
  }

  return Math.min(Math.max(discount, 0), subtotal);
};

// --------------------------------------------------
// CREATE ORDER
// POST /api/orders
// --------------------------------------------------
router.post("/", protect, async (req, res) => {
  let reservedCoupon = null;
  let createdOrder = null;
  const stockChanges = [];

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

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty."
      });
    }

    let subtotal = 0;
    const verifiedItems = [];

    // Verify products and prices from database
    for (const item of items) {
      if (!mongoose.Types.ObjectId.isValid(item.product)) {
        return res.status(400).json({
          success: false,
          message: "Invalid product in cart."
        });
      }

      const product = await Product.findById(item.product);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "A product in your cart was not found."
        });
      }

      if (product.isActive === false) {
        return res.status(400).json({
          success: false,
          message: `${product.name} is currently unavailable.`
        });
      }

      const quantity = Number(item.quantity);

      if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({
          success: false,
          message: "Invalid product quantity."
        });
      }

      if (
        typeof product.stock === "number" &&
        product.stock < quantity
      ) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}.`
        });
      }

      const price = Number(product.price);

      if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({
          success: false,
          message: `Invalid price for ${product.name}.`
        });
      }

      subtotal += price * quantity;

      verifiedItems.push({
        product: product._id,
        name: product.name,
        image: product.image || "",
        price,
        quantity
      });

      stockChanges.push({
        product,
        quantity
      });
    }

    // Validate and calculate coupon discount
    let discountAmount = 0;
    let appliedCouponCode = null;

    if (couponCode && String(couponCode).trim()) {
      const normalizedCode = String(couponCode).trim().toUpperCase();

      const coupon = await Coupon.findOne({
        code: normalizedCode
      });

      if (!coupon || coupon.isActive === false) {
        return res.status(400).json({
          success: false,
          message: "Invalid or inactive coupon."
        });
      }

      const now = new Date();

      if (coupon.startDate && now < new Date(coupon.startDate)) {
        return res.status(400).json({
          success: false,
          message: "This coupon is not active yet."
        });
      }

      if (coupon.expiryDate && now > new Date(coupon.expiryDate)) {
        return res.status(400).json({
          success: false,
          message: "This coupon has expired."
        });
      }

      if (subtotal < Number(coupon.minimumOrder || 0)) {
        return res.status(400).json({
          success: false,
          message: `Minimum order amount is ₹${coupon.minimumOrder}.`
        });
      }

      if (
        Number(coupon.usageLimit) > 0 &&
        Number(coupon.usedCount || 0) >= Number(coupon.usageLimit)
      ) {
        return res.status(400).json({
          success: false,
          message: "This coupon usage limit has been reached."
        });
      }

      discountAmount = calculateDiscount(coupon, subtotal);
      appliedCouponCode = coupon.code;

      // Reserve one coupon use before creating the order
      const updatedCoupon = await Coupon.findOneAndUpdate(
        {
          _id: coupon._id,
          isActive: true,
          $or: [
            { usageLimit: { $exists: false } },
            { usageLimit: 0 },
            { $expr: { $lt: ["$usedCount", "$usageLimit"] } }
          ]
        },
        { $inc: { usedCount: 1 } },
        { new: true }
      );

      if (!updatedCoupon) {
        return res.status(400).json({
          success: false,
          message: "This coupon is no longer available."
        });
      }

      reservedCoupon = updatedCoupon;
    }

    const total = Math.max(0, subtotal - discountAmount);

    // Create order
    createdOrder = await Order.create({
      customer: req.user._id,
      customerName: customerName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim(),
      pincode: String(pincode).trim(),
      items: verifiedItems,
      subtotal,
      discountAmount,
      couponCode: appliedCouponCode,
      total,
      paymentMethod: "COD",
      status: "Pending"
    });

    // Reduce product stock after order creation
    for (const change of stockChanges) {
      if (typeof change.product.stock === "number") {
        change.product.stock -= change.quantity;
        await change.product.save();
      }
    }

    return res.status(201).json({
      success: true,
      message: "Order placed successfully.",
      order: createdOrder
    });
  } catch (error) {
    // Restore coupon usage if order creation failed
    if (reservedCoupon && !createdOrder) {
      await Coupon.findByIdAndUpdate(reservedCoupon._id, {
        $inc: { usedCount: -1 }
      }).catch(() => {});
    }

    // Restore stock if it was reduced before an error occurred
    if (createdOrder) {
      for (const change of stockChanges) {
        if (typeof change.product.stock === "number") {
          await Product.findByIdAndUpdate(change.product._id, {
            $inc: { stock: change.quantity }
          }).catch(() => {});
        }
      }

      await Order.findByIdAndDelete(createdOrder._id).catch(() => {});

      if (reservedCoupon) {
        await Coupon.findByIdAndUpdate(reservedCoupon._id, {
          $inc: { usedCount: -1 }
        }).catch(() => {});
      }
    }

    console.error("Create order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to place order.",
      error: error.message
    });
  }
});

// --------------------------------------------------
// CUSTOMER ORDER HISTORY
// GET /api/orders/my
// --------------------------------------------------
router.get("/my", protect, async (req, res) => {
  try {
    const orders = await Order.find({
      $or: [
        { customer: req.user._id },
        { email: req.user.email?.toLowerCase() }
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

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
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