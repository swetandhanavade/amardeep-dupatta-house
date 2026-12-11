
import mongoose from "mongoose";

// PRODUCT VARIATION SCHEMA
const variationSchema = new mongoose.Schema(
  {
    color: {
      type: String,
      required: true,
      trim: true
    },

    size: {
      type: String,
      required: true,
      trim: true
    },

    price: {
      type: Number,
      required: true,
      min: 0
    },

    compareAtPrice: {
      type: Number,
      default: 0,
      min: 0
    },

    stock: {
      type: Number,
      default: 0,
      min: 0
    },

    image: {
      type: String,
      default: ""
    },

    sku: {
      type: String,
      trim: true,
      default: ""
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// MAIN PRODUCT SCHEMA
const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    category: {
      type: String,
      required: true,
      trim: true
    },

    // COLLECTIONS
    collection: {
      type: String,
      default: "New Arrivals",
      trim: true
    },

    fabric: {
      type: String,
      default: "",
      trim: true
    },

    craft: {
      type: String,
      default: "",
      trim: true
    },

    occasion: {
      type: String,
      default: "",
      trim: true
    },

    description: {
      type: String,
      default: ""
    },

    price: {
      type: Number,
      required: true,
      min: 0
    },

    compareAtPrice: {
      type: Number,
      default: 0,
      min: 0
    },

    image: {
      type: String,
      required: true
    },

    images: {
      type: [String],
      default: []
    },

    stock: {
      type: Number,
      default: 0,
      min: 0
    },

    variations: {
      type: [variationSchema],
      default: []
    },

    featured: {
      type: Boolean,
      default: false
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// EXPORT PRODUCT MODEL
const Product = mongoose.model("Product", productSchema);

export default Product;
