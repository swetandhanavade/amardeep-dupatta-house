import { Router } from "express";
import ContentPage from "../models/ContentPage.js";
import { protect, adminOnly } from "../middleware/auth.js";
import { ensureDefaultPages } from "../utils/ensureSiteDefaults.js";

const router = Router();

// ADMIN: LIST ALL CONTENT PAGES
router.get("/", protect, adminOnly, async (_req, res) => {
  try {
    await ensureDefaultPages();
    const pages = await ContentPage.find().sort({ slug: 1 }).lean();
    res.json({ count: pages.length, pages });
  } catch (error) {
    console.error("List pages error:", error);
    res.status(500).json({ message: "Could not load content pages." });
  }
});

// PUBLIC: GET PUBLISHED PAGE BY SLUG
router.get("/:slug", async (req, res) => {
  try {
    await ensureDefaultPages();
    const slug = String(req.params.slug || "").trim().toLowerCase();
    const page = await ContentPage.findOne({ slug, isPublished: true }).lean();

    if (!page) {
      return res.status(404).json({ message: "Page not found." });
    }

    res.json({ page });
  } catch (error) {
    console.error("Load page error:", error);
    res.status(500).json({ message: "Could not load page." });
  }
});

// ADMIN: CREATE OR UPDATE CONTENT PAGE
router.put("/:slug", protect, adminOnly, async (req, res) => {
  try {
    await ensureDefaultPages();
    const slug = String(req.params.slug || "").trim().toLowerCase();
    if (!slug) {
      return res.status(400).json({ message: "Page slug is required." });
    }

    const title = String(req.body.title || "").trim();
    if (!title) {
      return res.status(400).json({ message: "Page title is required." });
    }

    const sections = Array.isArray(req.body.sections)
      ? req.body.sections
          .filter((s) => s && (s.heading || s.body))
          .map((s) => ({
            heading: String(s.heading || "").trim() || "Section",
            body: String(s.body || "").trim()
          }))
      : undefined;

    const highlights = Array.isArray(req.body.highlights)
      ? req.body.highlights
          .filter((h) => h && (h.title || h.description))
          .map((h) => ({
            icon: String(h.icon || "Award").trim(),
            title: String(h.title || "").trim(),
            description: String(h.description || "").trim()
          }))
      : undefined;

    const update = {
      slug,
      title,
      eyebrow: String(req.body.eyebrow || "").trim(),
      subtitle: String(req.body.subtitle || "").trim(),
      heroImage: String(req.body.heroImage || "").trim(),
      content: String(req.body.content || ""),
      isPublished: req.body.isPublished !== false
    };

    if (sections !== undefined) update.sections = sections;
    if (highlights !== undefined) update.highlights = highlights;

    const page = await ContentPage.findOneAndUpdate(
      { slug },
      { $set: update },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({
      message: "Page content saved successfully.",
      page
    });
  } catch (error) {
    console.error("Save page error:", error);
    res.status(400).json({ message: "Could not save page content." });
  }
});

export default router;
