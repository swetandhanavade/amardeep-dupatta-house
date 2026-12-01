
import { Router } from "express";
import Product from "../models/Product.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

const slugify = (value) =>
  value.toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

// GET ALL ACTIVE PRODUCTS
router.get("/", async (req, res) => {
  try {
    // Products with missing isActive field are also treated as active
    const filter = {
      $or: [
        { isActive: true },
        { isActive: { $exists: false } }
      ]
    };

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
      filter.name = {
        $regex: req.query.search,
        $options: "i"
      };
    }

    const products = await Product.find(filter)
      .sort({ createdAt: -1 });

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
    const products = await Product.find()
      .sort({ createdAt: -1 });

    res.json({
      count: products.length,
      products
    });

  } catch (error) {
    res.status(500).json({
      message: "Could not load admin products."
    });
  }
});

// GET SINGLE PRODUCT
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product || product.isActive === false) {
      return res.status(404).json({
        message: "Product not found."
      });
    }

    res.json({ product });

  } catch (error) {
    res.status(500).json({
      message: "Could not load product."
    });
  }
});

// CREATE PRODUCT
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const body = req.body;

    if (
      !body.name ||
      !body.category ||
      body.price === undefined ||
      !body.image
    ) {
      return res.status(400).json({
        message: "Name, category, price and image are required."
      });
    }

    const slug = `${slugify(body.name)}-${Date.now()
      .toString().slice(-6)}`;

    const product = await Product.create({
      ...body,
      slug,
      isActive: body.isActive !== false,
      price: Number(body.price),
      compareAtPrice: Number(body.compareAtPrice || 0),
      stock: Number(body.stock || 0)
    });

    res.status(201).json({
      product,
      message: "Product created."
    });

  } catch (error) {
    console.error(error);
    res.status(400).json({
      message: "Could not create product."
    });
  }
});

// UPDATE PRODUCT
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const body = { ...req.body };

    ["price", "compareAtPrice", "stock"].forEach((key) => {
      if (body[key] !== undefined) {
        body[key] = Number(body[key]);
      }
    });

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      body,
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({
        message: "Product not found."
      });
    }

    res.json({
      product,
      message: "Product updated."
    });

  } catch (error) {
    res.status(400).json({
      message: "Could not update product."
    });
  }
});

// DELETE PRODUCT
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found."
      });
    }

    res.json({
      message: "Product deleted."
    });

  } catch (error) {
    res.status(500).json({
      message: "Could not delete product."
    });
  }
});

export default router;
