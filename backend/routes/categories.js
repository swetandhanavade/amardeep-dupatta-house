import { Router } from "express";
import mongoose from "mongoose";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import { protect, adminOnly } from "../middleware/auth.js";
import { ensureDefaultCategories } from "../utils/ensureSiteDefaults.js";

const router = Router();

const slugify = (value = "") =>
  String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const generateUniqueCategorySlug = async (name, excludeId = null) => {
  const baseSlug = slugify(name) || "category";
  let slug = baseSlug;
  let counter = 1;

  while (
    await Category.findOne({
      slug,
      ...(excludeId ? { _id: { $ne: excludeId } } : {})
    })
  ) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
};

// PUBLIC: GET ACTIVE CATEGORIES
router.get("/", async (_req, res) => {
  try {
    await ensureDefaultCategories();

    const categories = await Category.find({ isActive: { $ne: false } })
      .sort({ displayOrder: 1, name: 1 })
      .lean();

    res.json({
      count: categories.length,
      categories
    });
  } catch (error) {
    console.error("Load public categories error:", error);
    res.status(500).json({ message: "Could not load categories." });
  }
});

// ADMIN: GET ALL CATEGORIES WITH PRODUCT COUNTS
router.get("/admin", protect, adminOnly, async (_req, res) => {
  try {
    await ensureDefaultCategories();

    const [categories, productCounts] = await Promise.all([
      Category.find().sort({ displayOrder: 1, name: 1 }).lean(),
      Product.aggregate([
        { $group: { _id: "$category", count: { $sum: 1 } } }
      ])
    ]);

    const countMap = new Map(
      productCounts.map((entry) => [
        String(entry._id || "").trim().toLowerCase(),
        entry.count
      ])
    );

    const enriched = categories.map((cat) => ({
      ...cat,
      productCount: countMap.get(cat.name.trim().toLowerCase()) || 0
    }));

    res.json({
      count: enriched.length,
      categories: enriched
    });
  } catch (error) {
    console.error("Load admin categories error:", error);
    res.status(500).json({ message: "Could not load categories." });
  }
});

// ADMIN: CREATE CATEGORY
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    if (!name) {
      return res.status(400).json({ message: "Category name is required." });
    }

    const existingName = await Category.findOne({
      name: { $regex: `^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" }
    });

    if (existingName) {
      return res.status(409).json({
        message: "A category with this name already exists."
      });
    }

    const slug = await generateUniqueCategorySlug(req.body.slug || name);
    const maxOrderDoc = await Category.findOne().sort({ displayOrder: -1 }).lean();
    const nextOrder =
      req.body.displayOrder !== undefined && req.body.displayOrder !== ""
        ? Number(req.body.displayOrder)
        : (maxOrderDoc?.displayOrder ?? 0) + 1;

    const category = await Category.create({
      name,
      slug,
      description: String(req.body.description || "").trim(),
      tagline: String(req.body.tagline || "").trim(),
      image: String(req.body.image || "").trim(),
      displayOrder: Number.isFinite(nextOrder) ? nextOrder : 0,
      isActive: req.body.isActive !== false,
      showInHeader: req.body.showInHeader !== false
    });

    res.status(201).json({
      message: "Category created successfully.",
      category
    });
  } catch (error) {
    console.error("Create category error:", error);
    res.status(400).json({
      message: error.code === 11000 ? "Category already exists." : "Could not create category."
    });
  }
});

// ADMIN: REORDER CATEGORIES
router.patch("/reorder", protect, adminOnly, async (req, res) => {
  try {
    const items = Array.isArray(req.body.items) ? req.body.items : [];
    const ops = items
      .filter((item) => mongoose.isValidObjectId(item.id))
      .map((item, idx) => ({
        updateOne: {
          filter: { _id: item.id },
          update: {
            $set: {
              displayOrder: Number.isFinite(Number(item.displayOrder))
                ? Number(item.displayOrder)
                : idx + 1
            }
          }
        }
      }));

    if (ops.length > 0) {
      await Category.bulkWrite(ops);
    }

    const categories = await Category.find()
      .sort({ displayOrder: 1, name: 1 })
      .lean();

    res.json({
      message: "Category order updated.",
      categories
    });
  } catch (error) {
    console.error("Reorder categories error:", error);
    res.status(500).json({ message: "Could not reorder categories." });
  }
});

// ADMIN: UPDATE CATEGORY
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid category ID." });
    }

    const existing = await Category.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: "Category not found." });
    }

    const nextName = String(req.body.name || existing.name).trim();
    if (!nextName) {
      return res.status(400).json({ message: "Category name is required." });
    }

    const duplicate = await Category.findOne({
      _id: { $ne: existing._id },
      name: { $regex: `^${nextName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" }
    });

    if (duplicate) {
      return res.status(409).json({
        message: "Another category with this name already exists."
      });
    }

    const oldName = existing.name;

    existing.name = nextName;
    if (req.body.slug !== undefined && String(req.body.slug).trim()) {
      existing.slug = await generateUniqueCategorySlug(req.body.slug, existing._id);
    }
    if (req.body.description !== undefined) {
      existing.description = String(req.body.description).trim();
    }
    if (req.body.tagline !== undefined) {
      existing.tagline = String(req.body.tagline).trim();
    }
    if (req.body.image !== undefined) {
      existing.image = String(req.body.image).trim();
    }
    if (req.body.displayOrder !== undefined && Number.isFinite(Number(req.body.displayOrder))) {
      existing.displayOrder = Number(req.body.displayOrder);
    }
    if (req.body.isActive !== undefined) {
      existing.isActive = Boolean(req.body.isActive);
    }
    if (req.body.showInHeader !== undefined) {
      existing.showInHeader = Boolean(req.body.showInHeader);
    }

    await existing.save();

    if (oldName !== nextName) {
      await Product.updateMany(
        { category: oldName },
        { $set: { category: nextName } }
      );
    }

    res.json({
      message: "Category updated successfully.",
      category: existing
    });
  } catch (error) {
    console.error("Update category error:", error);
    res.status(400).json({ message: "Could not update category." });
  }
});

// ADMIN: DELETE CATEGORY SAFELY
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid category ID." });
    }

    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: "Category not found." });
    }

    const linkedProducts = await Product.countDocuments({
      category: {
        $regex: `^${category.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        $options: "i"
      }
    });

    if (linkedProducts > 0 && req.query.force !== "true") {
      return res.status(409).json({
        message: `Cannot delete "${category.name}" because ${linkedProducts} product(s) are assigned to it. Reassign those products first.`
      });
    }

    await Category.findByIdAndDelete(req.params.id);

    res.json({
      message: "Category deleted successfully."
    });
  } catch (error) {
    console.error("Delete category error:", error);
    res.status(500).json({ message: "Could not delete category." });
  }
});

export default router;
