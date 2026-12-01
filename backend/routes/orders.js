
import { Router } from "express";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

// ================= PLACE ORDER =================

router.post("/", async (req, res) => {
  try {
    const {
      customerName,
      email,
      phone,
      address,
      city,
      pincode,
      items
    } = req.body;

    if (
      !customerName ||
      !email ||
      !phone ||
      !address ||
      !city ||
      !pincode ||
      !Array.isArray(items) ||
      !items.length
    ) {
      return res.status(400).json({
        message: "Please complete all delivery details and add products."
      });
    }

    const verifiedItems = [];

    for (const item of items) {
      const product = await Product.findById(item.product);

      if (!product || !product.isActive) {
        return res.status(400).json({
          message: "A selected product is no longer available."
        });
      }

      const quantity = Math.max(
        1,
        Math.min(20, Number(item.quantity || 1))
      );

      if (product.stock < quantity) {
        return res.status(400).json({
          message: `${product.name} does not have enough stock.`
        });
      }

      verifiedItems.push({
        product: product._id,
        name: product.name,
        image: product.image,
        price: product.price,
        quantity
      });
    }

    const total = verifiedItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const order = await Order.create({
      customerName,
      email,
      phone,
      address,
      city,
      pincode,
      items: verifiedItems,
      total
    });

    for (const item of verifiedItems) {
      await Product.findByIdAndUpdate(
        item.product,
        {
          $inc: { stock: -item.quantity }
        }
      );
    }

    return res.status(201).json({
      order,
      message: "Your order has been placed successfully."
    });

  } catch (error) {
    console.error("PLACE ORDER ERROR:", error);

    return res.status(500).json({
      message: "Could not place your order."
    });
  }
});

// ================= CUSTOMER ORDERS =================

router.get("/my", protect, async (req, res) => {
  try {
    const User = (await import("../models/User.js")).default;

    const account = await User.findById(req.user._id)
      .select("email previousEmails");

    const emails = [
      req.user.email,
      ...(account?.previousEmails || [])
    ];

    const orders = await Order.find({
      email: { $in: emails }
    }).sort({ createdAt: -1 });

    return res.json({ orders });

  } catch (error) {
    console.error("MY ORDERS ERROR:", error);

    return res.status(500).json({
      message: "Could not load your orders."
    });
  }
});

// ================= GET ALL ORDERS (ADMIN) =================

router.get("/", protect, adminOnly, async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 });

    return res.json({ orders });

  } catch (error) {
    console.error("ALL ORDERS ERROR:", error);

    return res.status(500).json({
      message: "Could not load orders."
    });
  }
});

// ================= UPDATE ORDER STATUS (ADMIN) =================

router.patch("/:id/status", protect, adminOnly, async (req, res) => {
  try {
    const allowed = [
      "Pending",
      "Confirmed",
      "Shipped",
      "Delivered",
      "Cancelled"
    ];

    if (!allowed.includes(req.body.status)) {
      return res.status(400).json({
        message: "Invalid order status."
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid order ID."
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      {
        new: true,
        runValidators: true
      }
    );

    if (!order) {
      return res.status(404).json({
        message: "Order not found."
      });
    }

    return res.json({
      order,
      message: "Order status updated successfully."
    });

  } catch (error) {
    console.error("UPDATE ORDER STATUS ERROR:", error);

    return res.status(500).json({
      message: "Could not update order status."
    });
  }
});

// ================= DELETE ORDER (ADMIN) =================

router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid order ID."
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        message: "Order not found."
      });
    }

    await Order.findByIdAndDelete(req.params.id);

    return res.json({
      success: true,
      message: "Order deleted successfully."
    });

  } catch (error) {
    console.error("DELETE ORDER ERROR:", error);

    return res.status(500).json({
      message: "Could not delete order."
    });
  }
});

export default router;
