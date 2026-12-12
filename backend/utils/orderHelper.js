import mongoose from "mongoose";
import Product from "../models/Product.js";
import Coupon from "../models/Coupon.js";

export const calculateDiscount = (coupon, subtotal) => {
  let discount = 0;

  if (coupon.discountType === "percentage") {
    discount = (subtotal * coupon.discountValue) / 100;

    if (
      coupon.maximumDiscount !== null &&
      coupon.maximumDiscount !== undefined &&
      Number(coupon.maximumDiscount) > 0
    ) {
      discount = Math.min(discount, Number(coupon.maximumDiscount));
    }
  } else {
    discount = coupon.discountValue;
  }

  discount = Math.min(Math.max(discount, 0), subtotal);
  return Math.round(discount * 100) / 100;
};

export const verifyCartAndCalculate = async (items, couponCode = null) => {
  if (!Array.isArray(items) || items.length === 0) {
    const err = new Error("Your cart is empty.");
    err.statusCode = 400;
    throw err;
  }

  let subtotal = 0;
  const verifiedItems = [];
  const stockAdjustments = [];

  for (const item of items) {
    if (!mongoose.Types.ObjectId.isValid(item.product)) {
      const err = new Error("Invalid product in cart.");
      err.statusCode = 400;
      throw err;
    }

    const product = await Product.findById(item.product);
    if (!product) {
      const err = new Error("A product in your cart was not found.");
      err.statusCode = 404;
      throw err;
    }

    if (product.isActive === false) {
      const err = new Error(`${product.name} is currently unavailable.`);
      err.statusCode = 400;
      throw err;
    }

    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) {
      const err = new Error("Invalid product quantity.");
      err.statusCode = 400;
      throw err;
    }

    let unitPrice = Number(product.price);
    let itemImage = product.image || "";
    let variationId = null;
    let color = "";
    let size = "";
    let sku = "";

    if (item.variationId) {
      const variation = product.variations?.id(item.variationId);
      if (!variation || variation.isActive === false) {
        const err = new Error(`Selected option for ${product.name} is unavailable.`);
        err.statusCode = 400;
        throw err;
      }

      if (typeof variation.stock === "number" && variation.stock < quantity) {
        const err = new Error(
          `Insufficient stock for ${product.name} (${variation.color} / ${variation.size}).`
        );
        err.statusCode = 400;
        throw err;
      }

      unitPrice = Number(variation.price);
      itemImage = variation.image || product.image || "";
      variationId = String(variation._id);
      color = String(item.selectedColor || variation.color || "").trim();
      size = String(item.selectedSize || variation.size || "").trim();
      sku = variation.sku || "";
    } else if (typeof product.stock === "number" && product.stock < quantity) {
      const err = new Error(`Insufficient stock for ${product.name}.`);
      err.statusCode = 400;
      throw err;
    }

    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      const err = new Error(`Invalid price for ${product.name}.`);
      err.statusCode = 400;
      throw err;
    }

    subtotal += unitPrice * quantity;

    verifiedItems.push({
      product: product._id,
      name: product.name,
      image: itemImage,
      price: unitPrice,
      quantity,
      variationId,
      color,
      size,
      sku
    });

    stockAdjustments.push({
      productId: product._id,
      variationId,
      quantity,
      productName: product.name
    });
  }

  let discountAmount = 0;
  let appliedCouponCode = null;
  let couponDoc = null;

  if (couponCode && String(couponCode).trim()) {
    const normalizedCode = String(couponCode).trim().toUpperCase();
    const coupon = await Coupon.findOne({ code: normalizedCode });

    if (!coupon || coupon.isActive === false) {
      const err = new Error("Invalid or inactive coupon.");
      err.statusCode = 400;
      throw err;
    }

    const now = new Date();
    if (coupon.startDate && now < new Date(coupon.startDate)) {
      const err = new Error("This coupon is not active yet.");
      err.statusCode = 400;
      throw err;
    }
    if (coupon.expiryDate && now > new Date(coupon.expiryDate)) {
      const err = new Error("This coupon has expired.");
      err.statusCode = 400;
      throw err;
    }
    if (subtotal < Number(coupon.minimumOrder || 0)) {
      const err = new Error(`Minimum order amount is ₹${coupon.minimumOrder}.`);
      err.statusCode = 400;
      throw err;
    }
    if (
      coupon.usageLimit !== null &&
      coupon.usageLimit !== undefined &&
      Number(coupon.usageLimit) > 0 &&
      Number(coupon.usedCount || 0) >= Number(coupon.usageLimit)
    ) {
      const err = new Error("This coupon usage limit has been reached.");
      err.statusCode = 400;
      throw err;
    }

    discountAmount = calculateDiscount(coupon, subtotal);
    appliedCouponCode = coupon.code;
    couponDoc = coupon;
  }

  const total = Math.max(0, Math.round((subtotal - discountAmount) * 100) / 100);

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    discountAmount,
    appliedCouponCode,
    couponDoc,
    total,
    verifiedItems,
    stockAdjustments
  };
};

export const reserveCouponUse = async (couponDoc) => {
  if (!couponDoc) return null;

  const reserved = await Coupon.findOneAndUpdate(
    {
      _id: couponDoc._id,
      isActive: true,
      $or: [
        { usageLimit: null },
        { usageLimit: { $exists: false } },
        { usageLimit: 0 },
        { $expr: { $lt: ["$usedCount", "$usageLimit"] } }
      ]
    },
    { $inc: { usedCount: 1 } },
    { new: true }
  );

  if (!reserved) {
    const err = new Error("This coupon is no longer available.");
    err.statusCode = 400;
    throw err;
  }

  return reserved;
};

export const decrementStockAtomically = async (stockAdjustments) => {
  const applied = [];

  try {
    for (const adj of stockAdjustments) {
      let updated = null;

      if (adj.variationId) {
        updated = await Product.findOneAndUpdate(
          {
            _id: adj.productId,
            "variations._id": adj.variationId,
            "variations.stock": { $gte: adj.quantity }
          },
          { $inc: { "variations.$.stock": -adj.quantity } },
          { new: true }
        );
      } else {
        updated = await Product.findOneAndUpdate(
          {
            _id: adj.productId,
            stock: { $gte: adj.quantity }
          },
          { $inc: { stock: -adj.quantity } },
          { new: true }
        );
      }

      if (!updated) {
        const err = new Error(`Insufficient stock for ${adj.productName}.`);
        err.statusCode = 400;
        throw err;
      }

      applied.push(adj);
    }
    return applied;
  } catch (error) {
    await restoreStock(applied);
    throw error;
  }
};

export const restoreStock = async (appliedAdjustments) => {
  for (const adj of appliedAdjustments) {
    if (adj.variationId) {
      await Product.findOneAndUpdate(
        { _id: adj.productId, "variations._id": adj.variationId },
        { $inc: { "variations.$.stock": adj.quantity } }
      ).catch(() => {});
    } else {
      await Product.findByIdAndUpdate(adj.productId, {
        $inc: { stock: adj.quantity }
      }).catch(() => {});
    }
  }
};
