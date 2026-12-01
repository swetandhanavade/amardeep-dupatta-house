
import mongoose from "mongoose";

// PRODUCT VARIATION SCHEMA
// Fabric removed from individual variations
const variationSchema = new mongoose.Schema({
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
}, { timestamps: true });

// MAIN PRODUCT SCHEMA
const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  slug: {
    type: String,
    required: true,
    unique: true
  },
  category: {
    type: String,
    required: true
  },
  collection: {
    type: String,
    default: "New Arrivals"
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
    default: 0
  },
  image: {
    type: String,
    required: true
  },
  images: [{ type: String }],

  // Main product fabric remains available
  fabric: {
    type: String,
    default: ""
  },

  stock: {
    type: Number,
    default: 0,
    min: 0
  },

  // PRODUCT VARIATIONS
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
}, { timestamps: true });

export default mongoose.model("Product", productSchema);
