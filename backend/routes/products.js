
import { Router } from "express";
import mongoose from "mongoose";
import Product from "../models/Product.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

// CREATE SLUG
const slugify = (value = "") =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

// GENERATE UNIQUE SLUG
const generateUniqueSlug = async (name, excludeId = null) => {
  const baseSlug = slugify(name) || "product";

  let slug = baseSlug;
  let counter = 1;

  while (
    await Product.findOne({
      slug,
      ...(excludeId ? { _id: { $ne: excludeId } } : {})
    })
  ) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
};

// PREPARE PRODUCT VARIATIONS
const prepareVariations = (variations) => {
  if (variations === undefined) return undefined;

  if (!Array.isArray(variations)) {
    throw new Error("Variations must be an array.");
  }

  return variations.map((variation, index) => {
    const color = String(variation.color || "").trim();
    const fabric = String(variation.fabric || "").trim();
    const size = String(variation.size || "").trim();

    if (!color || !fabric || !size) {
      throw new Error(
        `Variation ${index + 1}: Colour, fabric and size are required.`
      );
    }

    if (
      variation.price === undefined ||
      variation.price === "" ||
      !Number.isFinite(Number(variation.price)) ||
      Number(variation.price) < 0
    ) {
      throw new Error(
        `Variation ${index + 1}: Enter a valid selling price.`
      );
    }

    const compareAtPrice = Number(variation.compareAtPrice || 0);
    const stock = Number(variation.stock || 0);

    if (
      !Number.isFinite(compareAtPrice) ||
      compareAtPrice < 0 ||
      !Number.isFinite(stock) ||
      stock < 0
    ) {
      throw new Error(
        `Variation ${index + 1}: Invalid original price or stock.`
      );
    }

    return {
      ...(variation._id ? { _id: variation._id } : {}),
      color,
      fabric,
      size,
      price: Number(variation.price),
      compareAtPrice,
      stock,
      image: String(variation.image || "").trim(),
      sku: String(variation.sku || "").trim(),
      isActive: variation.isActive !== false
    };
  });
};

// PREPARE PRODUCT DATA
const prepareProductData = (body, isUpdate = false) => {
  const data = { ...body };

  delete data._id;
  delete data.__v;
  delete data.createdAt;
  delete data.updatedAt;
  delete data.slug;

  if (data.price !== undefined) {
    data.price = Number(data.price);
  }

  if (data.compareAtPrice !== undefined) {
    data.compareAtPrice = Number(data.compareAtPrice || 0);
  }

  if (data.stock !== undefined) {
    data.stock = Number(data.stock || 0);
  }

  if (data.variations !== undefined) {
    data.variations = prepareVariations(data.variations);
  }

  if (data.name !== undefined) {
    data.name = String(data.name).trim();
  }

  if (!isUpdate && data.isActive === undefined) {
    data.isActive = true;
  }

  return data;
};

// FORMAT PRODUCT
const formatCustomerProduct = (product) => product.toObject();

// GET ALL PRODUCTS
router.get("/", async (req, res) => {
  try {
    const filter = {};

    if (req.query.category) {
      filter.category = req.query.category;
    }

    if (req.query.collection) {
      filter.collection = req.query.collection;
    }

    if (req.query.featured === "true") {
      filter.featured = true;
    }

    if (req.query.search) {
      const search = String(req.query.search).replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.name = {
        $regex: search,
        $options: "i"
      };
    }

    const products = await Product.find(filter).sort({
      createdAt: -1
    });

    res.json({
      count: products.length,
      products
    });
  } catch (error) {
    console.error("Product loading error:", error);

    res.status(500).json({
      message: "Could not load products."
    });
  }
});

// ADMIN: GET ALL PRODUCTS
router.get("/admin/all", protect, adminOnly, async (req, res) => {
  try {
    const products = await Product.find().sort({
      createdAt: -1
    });

    res.json({
      count: products.length,
      products
    });
  } catch (error) {
    console.error("Admin product loading error:", error);

    res.status(500).json({
      message: "Could not load admin products."
    });
  }
});

// GET PRODUCT BY SLUG OR OLD MONGODB ID
router.get("/slug/:slug", async (req, res) => {
  try {
    const value = req.params.slug;

    let product = await Product.findOne({
      slug: value
    });

    // Support old MongoDB ID URLs
    if (!product && mongoose.Types.ObjectId.isValid(value)) {
      product = await Product.findById(value);
    }

    if (!product) {
      return res.status(404).json({
        message: "Product not found."
      });
    }

    res.json({
      product: formatCustomerProduct(product)
    });
  } catch (error) {
    console.error("Product loading error:", error);

    res.status(500).json({
      message: "Could not load product."
    });
  }
});

// GET PRODUCT BY ID
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid product ID."
      });
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found."
      });
    }

    res.json({
      product: formatCustomerProduct(product)
    });
  } catch (error) {
    console.error("Single product loading error:", error);

    res.status(500).json({
      message: "Could not load product."
    });
  }
});

// CREATE PRODUCT
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const body = prepareProductData(req.body);

    if (
      !body.name ||
      !body.category ||
      body.price === undefined ||
      !Number.isFinite(body.price) ||
      body.price < 0 ||
      !body.image
    ) {
      return res.status(400).json({
        message: "Name, category, valid price and image are required."
      });
    }

    const slug = await generateUniqueSlug(body.name);

    const product = await Product.create({
      ...body,
      slug
    });

    res.status(201).json({
      product,
      message: "Product created successfully."
    });
  } catch (error) {
    console.error("Product creation error:", error);

    res.status(400).json({
      message: error.message || "Could not create product."
    });
  }
});

// UPDATE PRODUCT
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid product ID."
      });
    }

    const body = prepareProductData(req.body, true);

    if (body.name) {
      body.slug = await generateUniqueSlug(
        body.name,
        req.params.id
      );
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: body },
      {
        new: true,
        runValidators: true
      }
    );

    if (!product) {
      return res.status(404).json({
        message: "Product not found."
      });
    }

    res.json({
      product,
      message: "Product updated successfully."
    });
  } catch (error) {
    console.error("Product update error:", error);

    res.status(400).json({
      message: error.message || "Could not update product."
    });
  }
});

// DELETE PRODUCT
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid product ID."
      });
    }

    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found."
      });
    }

    res.json({
      message: "Product deleted successfully."
    });
  } catch (error) {
    console.error("Product deletion error:", error);

    res.status(500).json({
      message: "Could not delete product."
    });
  }
});

export default router;
