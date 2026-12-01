
  import { Router } from "express";
  import mongoose from "mongoose";
  import Product from "../models/Product.js";
  import { protect, adminOnly } from "../middleware/auth.js";

  const router = Router();

<<<<<<< HEAD
// CREATE SLUG
const slugify = (value = "") =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

// PREPARE AND VALIDATE PRODUCT VARIATIONS
// Fabric is removed from individual variations.
const prepareVariations = (variations) => {
  if (variations === undefined) return undefined;

  if (!Array.isArray(variations)) {
    throw new Error("Variations must be an array.");
  }

  return variations.map((variation, index) => {
    const color = String(variation.color || "").trim();
    const size = String(variation.size || "").trim();

    if (!color || !size) {
      throw new Error(
        `Variation ${index + 1}: Colour and size are required.`
      );
=======
  const slugify = (value = "") =>
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

  // Convert and validate product variations
  const prepareVariations = (variations) => {
    if (variations === undefined) return undefined;

    if (!Array.isArray(variations)) {
      throw new Error("Variations must be an array.");
>>>>>>> b598df822086b4683a4743cac2a40a7d428bf9ba
    }

    return variations.map((variation, index) => {
      const color = String(variation.color || "").trim();
      const fabric = String(variation.fabric || "").trim();
      const size = String(variation.size || "").trim();

<<<<<<< HEAD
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

// PREPARE PRODUCT DATA
const prepareProductData = (body, isUpdate = false) => {
  const data = { ...body };

  // Remove database-managed fields
  delete data._id;
  delete data.__v;
  delete data.createdAt;
  delete data.updatedAt;

  // Convert product price
  if (data.price !== undefined) {
    data.price = Number(data.price);
  }

  if (data.compareAtPrice !== undefined) {
    data.compareAtPrice = Number(data.compareAtPrice || 0);
  }

  if (data.stock !== undefined) {
    data.stock = Number(data.stock || 0);
  }

  // Prepare variations without fabric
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

// GET ALL ACTIVE PRODUCTS
router.get("/", async (req, res) => {
  try {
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
        $regex: String(req.query.search).replace(
          /[.*+?^${}()|[\]\\]/g,
          "\\$&"
        ),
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
    console.error("Admin product loading error:", error);

    res.status(500).json({
      message: "Could not load admin products."
    });
  }
});

// GET SINGLE PRODUCT
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid product ID."
      });
    }

    const product = await Product.findById(req.params.id);

    if (!product || product.isActive === false) {
      return res.status(404).json({
        message: "Product not found."
      });
    }

    // Hide inactive variations from customers
    const customerProduct = product.toObject();

    customerProduct.variations = (
      customerProduct.variations || []
    ).filter(
      (variation) => variation.isActive !== false
    );

    res.json({
      product: customerProduct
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

    const slug = `${slugify(body.name)}-${Date.now()
      .toString()
      .slice(-6)}`;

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

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      {
        $set: body
      },
      {
        new: true,
        runValidators: true
=======
      if (!color || !fabric || !size) {
        throw new Error(
          `Variation ${index + 1}: Colour, fabric and size are required.`
        );
>>>>>>> b598df822086b4683a4743cac2a40a7d428bf9ba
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

  // Prepare product data
  const prepareProductData = (body, isUpdate = false) => {
    const data = { ...body };

    // Never accept a client-supplied slug on update.
    delete data._id;
    delete data.__v;
    delete data.createdAt;
    delete data.updatedAt;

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

  // GET ALL ACTIVE PRODUCTS
  router.get("/", async (req, res) => {
    try {
      const filter = {
  isActive: { $ne: false },
  active: { $ne: false }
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
          $regex: String(req.query.search).replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
          ),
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
      console.error("Admin product loading error:", error);

      res.status(500).json({
        message: "Could not load admin products."
      });
    }
  });


  // GET SINGLE PRODUCT BY SLUG
  router.get("/slug/:slug", async (req, res) => {
    try {
      const product = await Product.findOne({
        slug: req.params.slug
      });

      if (!product || product.isActive === false) {
        return res.status(404).json({
          message: "Product not found."
        });
      }

      const customerProduct = product.toObject();

      customerProduct.variations = (
        customerProduct.variations || []
      ).filter(
        variation => variation.isActive !== false
      );

      res.json({
        product: customerProduct
      });
    } catch (error) {
      console.error("Product slug loading error:", error);

      res.status(500).json({
        message: "Could not load product."
      });
    }
  });

  // GET SINGLE PRODUCT BY ID
  router.get("/:id", async (req, res) => {
    try {
      const product = await Product.findById(req.params.id);

      if (!product || product.isActive === false) {
        return res.status(404).json({
          message: "Product not found."
        });
      }

      const customerProduct = product.toObject();

      customerProduct.variations = (
        customerProduct.variations || []
      ).filter(
        variation => variation.isActive !== false
      );

      res.json({
        product: customerProduct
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

      const slug = `${slugify(body.name)}-${Date.now()
        .toString()
        .slice(-6)}`;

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

      const product = await Product.findByIdAndUpdate(
        req.params.id,
        {
          $set: body
        },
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
