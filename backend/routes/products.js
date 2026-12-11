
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
    const size = String(variation.size || "").trim();

    // FABRIC IS NOT REQUIRED
    if (!color || !size) {
      throw new Error(
        `Variation ${index + 1}: Colour and size are required.`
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

// PREPARE PRODUCT DATA (EXPLICIT ALLOWLIST)
const prepareProductData = (body = {}, isUpdate = false) => {
  const data = {};

  if (body.name !== undefined) data.name = String(body.name).trim();
  if (body.category !== undefined) data.category = String(body.category).trim();
  if (body.collection !== undefined) data.collection = String(body.collection).trim();
  if (body.fabric !== undefined) data.fabric = String(body.fabric).trim();
  if (body.craft !== undefined) data.craft = String(body.craft).trim();
  if (body.occasion !== undefined) data.occasion = String(body.occasion).trim();
  if (body.description !== undefined) data.description = String(body.description);
  if (body.image !== undefined) data.image = String(body.image).trim();
  if (Array.isArray(body.images)) {
    data.images = body.images.map((img) => String(img || "").trim()).filter(Boolean);
  }
  if (body.price !== undefined) data.price = Number(body.price);
  if (body.compareAtPrice !== undefined) {
    data.compareAtPrice = Number(body.compareAtPrice || 0);
  }
  if (body.stock !== undefined) data.stock = Number(body.stock || 0);
  if (body.variations !== undefined) {
    data.variations = prepareVariations(body.variations);
  }
  if (body.featured !== undefined) data.featured = Boolean(body.featured);
  if (body.isActive !== undefined) data.isActive = Boolean(body.isActive);
  if (!isUpdate && data.isActive === undefined) {
    data.isActive = true;
  }

  return data;
};

// FORMAT PRODUCT
const formatCustomerProduct = (product) => product.toObject();

// GET ALL ACTIVE PRODUCTS (PUBLIC)
router.get("/", async (req, res) => {
  try {
    const filter = { isActive: { $ne: false } };

    if (req.query.category) {
      filter.category = String(req.query.category).trim();
    }

    if (req.query.collection) {
      filter.collection = String(req.query.collection).trim();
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
      slug: value,
      isActive: { $ne: false }
    });

    if (!product && mongoose.Types.ObjectId.isValid(value)) {
      product = await Product.findOne({
        _id: value,
        isActive: { $ne: false }
      });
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

    const product = await Product.findOne({
      _id: req.params.id,
      isActive: { $ne: false }
    });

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

    const existing = await Product.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        message: "Product not found."
      });
    }

    const body = prepareProductData(req.body, true);

    if ((!existing.slug || req.body.regenerateSlug) && (body.name || existing.name)) {
      body.slug = await generateUniqueSlug(
        body.name || existing.name,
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
