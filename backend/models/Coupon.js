import mongoose from "mongoose";

const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true
  },

  discountType: {
    type: String,
    enum: ["percentage", "fixed"],
    required: true
  },

  discountValue: {
    type: Number,
    required: true,
    min: 1
  },

  minimumOrder: {
    type: Number,
    default: 0,
    min: 0
  },

  maximumDiscount: {
    type: Number,
    default: null,
    min: 0
  },

  startDate: {
    type: Date,
    default: null
  },

  expiryDate: {
    type: Date,
    default: null
  },

  usageLimit: {
    type: Number,
    default: null,
    min: 1
  },

  usedCount: {
    type: Number,
    default: 0,
    min: 0
  },

  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

couponSchema.pre("validate", function () {
  if (
    this.discountType === "percentage" &&
    this.discountValue > 100
  ) {
    this.invalidate(
      "discountValue",
      "Percentage discount cannot exceed 100."
    );
  }

  if (
    this.startDate &&
    this.expiryDate &&
    this.expiryDate < this.startDate
  ) {
    this.invalidate(
      "expiryDate",
      "Expiry date must be after start date."
    );
  }
});

export default mongoose.model("Coupon", couponSchema);