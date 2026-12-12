import { Router } from "express";
import crypto from "crypto";
import Order from "../models/Order.js";
import Coupon from "../models/Coupon.js";
import { protect } from "../middleware/auth.js";
import {
  verifyCartAndCalculate,
  reserveCouponUse,
  decrementStockAtomically,
  restoreStock
} from "../utils/orderHelper.js";

const router = Router();

const isRazorpayConfigured = () =>
  Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);

// PUBLIC: CHECK WHICH PAYMENT GATEWAYS ARE CONFIGURED
router.get("/config", (_req, res) => {
  const configured = isRazorpayConfigured();
  res.json({
    codEnabled: true,
    razorpayEnabled: configured,
    razorpayKeyId: configured ? process.env.RAZORPAY_KEY_ID : null
  });
});

// PROTECTED: CREATE RAZORPAY ORDER (ONLY WHEN CREDENTIALS ARE CONFIGURED)
router.post("/razorpay/order", protect, async (req, res) => {
  try {
    if (!isRazorpayConfigured()) {
      return res.status(503).json({
        success: false,
        message: "Online payment gateway is not configured yet. Please use Cash on Delivery."
      });
    }

    const { items, couponCode } = req.body;
    const summary = await verifyCartAndCalculate(items, couponCode);
    const amountInPaise = Math.round(summary.total * 100);

    if (amountInPaise < 100) {
      return res.status(400).json({
        success: false,
        message: "Order amount must be at least ₹1 for online payment."
      });
    }

    const authHeader = Buffer.from(
      `${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`
    ).toString("base64");

    const rpResponse = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        amount: amountInPaise,
        currency: "INR",
        receipt: `adh_${Date.now()}`
      })
    });

    const rpData = await rpResponse.json();
    if (!rpResponse.ok || !rpData.id) {
      return res.status(502).json({
        success: false,
        message: rpData?.error?.description || "Unable to initiate online payment."
      });
    }

    return res.json({
      success: true,
      keyId: process.env.RAZORPAY_KEY_ID,
      razorpayOrderId: rpData.id,
      amount: rpData.amount,
      currency: rpData.currency,
      total: summary.total
    });
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({
      success: false,
      message: error.message || "Unable to initiate payment."
    });
  }
});

// PROTECTED: VERIFY RAZORPAY PAYMENT SIGNATURE & CREATE PAID ORDER
router.post("/razorpay/verify", protect, async (req, res) => {
  let reservedCoupon = null;
  let decrementedStock = [];

  try {
    if (!isRazorpayConfigured()) {
      return res.status(503).json({
        success: false,
        message: "Online payment gateway is not configured."
      });
    }

    const {
      customerName,
      email,
      phone,
      address,
      city,
      pincode,
      items,
      couponCode,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    } = req.body;

    if (
      !customerName ||
      !email ||
      !phone ||
      !address ||
      !city ||
      !pincode ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: "Incomplete delivery or payment verification details."
      });
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const sigBuf = Buffer.from(String(razorpay_signature));
    const expectedBuf = Buffer.from(expectedSignature);

    if (
      sigBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expectedBuf)
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment verification failed. Signature mismatch."
      });
    }

    const summary = await verifyCartAndCalculate(items, couponCode);
    reservedCoupon = await reserveCouponUse(summary.couponDoc);
    decrementedStock = await decrementStockAtomically(summary.stockAdjustments);

    const order = await Order.create({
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
      paymentMethod: "Razorpay",
      paymentStatus: "paid",
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
      status: "Confirmed",
      statusHistory: [
        {
          status: "Pending",
          note: "Order initiated by customer.",
          location: "Surat, Gujarat",
          timestamp: new Date()
        },
        {
          status: "Confirmed",
          note: "Online payment verified via Razorpay. Order accepted.",
          location: "Surat, Gujarat",
          timestamp: new Date()
        }
      ]
    });

    return res.status(201).json({
      success: true,
      message: "Payment verified and order placed successfully.",
      order
    });
  } catch (error) {
    if (decrementedStock.length > 0) {
      await restoreStock(decrementedStock);
    }
    if (reservedCoupon) {
      await Coupon.findByIdAndUpdate(reservedCoupon._id, {
        $inc: { usedCount: -1 }
      }).catch(() => {});
    }

    console.error("Razorpay verify error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Unable to verify payment."
    });
  }
});

export default router;
