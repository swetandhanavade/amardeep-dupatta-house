
import { Router } from "express";
import mongoose from "mongoose";

import Coupon from "../models/Coupon.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

// CALCULATE DISCOUNT
const calculateDiscount = (coupon, subtotal) => {
  let discount = 0;

  if (coupon.discountType === "percentage") {
    discount = (subtotal * coupon.discountValue) / 100;

    if (coupon.maximumDiscount !== null &&
        coupon.maximumDiscount !== undefined) {
      discount = Math.min(discount, coupon.maximumDiscount);
    }
  } else {
    discount = coupon.discountValue;
  }

  discount = Math.min(discount, subtotal);

  return Math.round(discount * 100) / 100;
};

// CHECK COUPON VALIDITY
const validateCoupon = (coupon, subtotal) => {
  const now = new Date();

  if (!coupon) {
    return "Invalid coupon code.";
  }

  if (!coupon.isActive) {
    return "This coupon is inactive.";
  }

  if (coupon.startDate && now < new Date(coupon.startDate)) {
    return "This coupon is not active yet.";
  }

  if (coupon.expiryDate && now > new Date(coupon.expiryDate)) {
    return "This coupon has expired.";
  }

  if (subtotal < Number(coupon.minimumOrder || 0)) {
    return `Minimum order amount is ₹${coupon.minimumOrder}.`;
  }

  if (
    coupon.usageLimit !== null &&
    coupon.usageLimit !== undefined &&
    coupon.usedCount >= coupon.usageLimit
  ) {
    return "Coupon usage limit has been reached.";
  }

  return null;
};

// ======================================
// CUSTOMER: VALIDATE COUPON
// POST /api/coupons/validate
// ======================================
router.post("/validate", async (req, res) => {
  try {
    const code = String(req.body.code || "")
      .trim()
      .toUpperCase();

    const subtotal = Number(req.body.subtotal);

    console.log("Coupon received:", code);
    console.log("Subtotal received:", subtotal);

    if (
      !code ||
      !Number.isFinite(subtotal) ||
      subtotal <= 0
    ) {
      return res.status(400).json({
        message: "Enter a valid coupon code and order amount."
      });
    }

    const coupon = await Coupon.findOne({ code });

    const validationError = validateCoupon(coupon, subtotal);

    if (validationError) {
      return res.status(400).json({
        message: validationError
      });
    }

    const discountAmount = calculateDiscount(coupon, subtotal);

    const total = Math.max(
      0,
      Math.round((subtotal - discountAmount) * 100) / 100
    );

    return res.json({
      success: true,
      message: "Coupon applied successfully!",
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      subtotal,
      discountAmount,
      total
    });

  } catch (error) {
    console.error("Coupon validation error:", error);

    return res.status(500).json({
      message: "Unable to validate coupon."
    });
  }
});

// ======================================
// ADMIN: GET ALL COUPONS
// GET /api/coupons
// ======================================
router.get("/", protect, adminOnly, async (req, res) => {
  try {
    const coupons = await Coupon.find().sort({
      createdAt: -1
    });

    res.json(coupons);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Unable to fetch coupons."
    });
  }
});

const pickCouponPayload = (body = {}) => {
  const payload = {};
  if (body.code !== undefined) {
    payload.code = String(body.code || "").trim().toUpperCase();
  }
  if (body.discountType !== undefined) payload.discountType = body.discountType;
  if (body.discountValue !== undefined) payload.discountValue = Number(body.discountValue);
  if (body.minimumOrder !== undefined) payload.minimumOrder = Number(body.minimumOrder || 0);
  if (body.maximumDiscount !== undefined) {
    payload.maximumDiscount =
      body.maximumDiscount === null || body.maximumDiscount === ""
        ? null
        : Number(body.maximumDiscount);
  }
  if (body.startDate !== undefined) payload.startDate = body.startDate || null;
  if (body.expiryDate !== undefined) payload.expiryDate = body.expiryDate || null;
  if (body.usageLimit !== undefined) {
    payload.usageLimit =
      body.usageLimit === null || body.usageLimit === ""
        ? null
        : Number(body.usageLimit);
  }
  if (body.isActive !== undefined) payload.isActive = Boolean(body.isActive);
  return payload;
};

// ======================================
// ADMIN: CREATE COUPON
// POST /api/coupons
// ======================================
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const payload = pickCouponPayload(req.body);

    const coupon = await Coupon.create(payload);

    res.status(201).json({
      message: "Coupon created successfully.",
      coupon
    });

  } catch (error) {
    console.error(error);

    res.status(400).json({
      message: error.code === 11000
        ? "Coupon code already exists."
        : error.message
    });
  }
});

// ======================================
// ADMIN: UPDATE COUPON
// PUT /api/coupons/:id
// ======================================
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid coupon ID."
      });
    }

    const payload = pickCouponPayload(req.body);

    const coupon = await Coupon.findByIdAndUpdate(
      req.params.id,
      payload,
      {
        new: true,
        runValidators: true
      }
    );

    if (!coupon) {
      return res.status(404).json({
        message: "Coupon not found."
      });
    }

    res.json({
      message: "Coupon updated successfully.",
      coupon
    });

  } catch (error) {
    console.error(error);

    res.status(400).json({
      message: error.code === 11000
        ? "Coupon code already exists."
        : error.message
    });
  }
});

// ======================================
// ADMIN: ACTIVATE / DEACTIVATE
// PATCH /api/coupons/:id
// ======================================
router.patch("/:id", protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid coupon ID."
      });
    }

    const coupon = await Coupon.findByIdAndUpdate(
      req.params.id,
      {
        isActive: req.body.isActive === true
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!coupon) {
      return res.status(404).json({
        message: "Coupon not found."
      });
    }

    res.json({
      message: "Coupon status updated.",
      coupon
    });

  } catch (error) {
    console.error(error);

    res.status(400).json({
      message: error.message
    });
  }
});

// ======================================
// ADMIN: DELETE COUPON
// DELETE /api/coupons/:id
// ======================================
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid coupon ID."
      });
    }

    const coupon = await Coupon.findByIdAndDelete(req.params.id);

    if (!coupon) {
      return res.status(404).json({
        message: "Coupon not found."
      });
    }

    res.json({
      message: "Coupon deleted successfully."
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Unable to delete coupon."
    });
  }
});

export default router;
