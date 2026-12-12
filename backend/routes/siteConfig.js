import { Router } from "express";
import { protect, adminOnly } from "../middleware/auth.js";
import {
  ensureSiteConfig,
  normalizeSnapshot
} from "../utils/ensureSiteDefaults.js";
import { DEFAULT_SITE_SNAPSHOT } from "../utils/defaultSiteConfig.js";

const router = Router();

// PUBLIC: PUBLISHED WEBSITE CONFIG (THEME, SETTINGS, NAVIGATION, HOMEPAGE SECTIONS)
router.get("/public", async (_req, res) => {
  try {
    const doc = await ensureSiteConfig();
    const published = normalizeSnapshot(doc.published);

    res.json({
      config: published,
      lastPublishedAt: doc.lastPublishedAt
    });
  } catch (error) {
    console.error("Load public site config error:", error);
    res.status(500).json({
      message: "Could not load storefront configuration."
    });
  }
});

// ADMIN: GET BOTH DRAFT AND PUBLISHED CONFIG
router.get("/admin", protect, adminOnly, async (_req, res) => {
  try {
    const doc = await ensureSiteConfig();

    res.json({
      draft: normalizeSnapshot(doc.draft),
      published: normalizeSnapshot(doc.published),
      lastDraftSavedAt: doc.lastDraftSavedAt,
      lastPublishedAt: doc.lastPublishedAt
    });
  } catch (error) {
    console.error("Load admin site config error:", error);
    res.status(500).json({
      message: "Could not load website customizer configuration."
    });
  }
});

// ADMIN: SAVE DRAFT (DOES NOT AFFECT LIVE WEBSITE)
router.put("/draft", protect, adminOnly, async (req, res) => {
  try {
    const doc = await ensureSiteConfig();
    const currentDraft = normalizeSnapshot(doc.draft);
    const incoming = req.body || {};

    const nextDraft = normalizeSnapshot({
      theme: incoming.theme
        ? { ...currentDraft.theme, ...incoming.theme }
        : currentDraft.theme,
      businessInfo: incoming.businessInfo
        ? {
            ...currentDraft.businessInfo,
            ...incoming.businessInfo,
            socialLinks: {
              ...currentDraft.businessInfo.socialLinks,
              ...(incoming.businessInfo.socialLinks || {})
            }
          }
        : currentDraft.businessInfo,
      navigation: incoming.navigation
        ? {
            ...currentDraft.navigation,
            ...incoming.navigation,
            announcementBar: {
              ...currentDraft.navigation.announcementBar,
              ...(incoming.navigation.announcementBar || {})
            }
          }
        : currentDraft.navigation,
      homepageSections: Array.isArray(incoming.homepageSections)
        ? incoming.homepageSections
        : currentDraft.homepageSections
    });

    doc.draft = nextDraft;
    doc.lastDraftSavedAt = new Date();
    doc.markModified("draft");
    await doc.save();

    res.json({
      message: "Draft saved successfully. Live website is unchanged until you publish.",
      draft: nextDraft,
      published: normalizeSnapshot(doc.published),
      lastDraftSavedAt: doc.lastDraftSavedAt,
      lastPublishedAt: doc.lastPublishedAt
    });
  } catch (error) {
    console.error("Save draft error:", error);
    res.status(400).json({
      message: "Could not save draft changes."
    });
  }
});

// ADMIN: PUBLISH DRAFT TO LIVE WEBSITE
router.post("/publish", protect, adminOnly, async (req, res) => {
  try {
    const doc = await ensureSiteConfig();

    const sourceSnapshot =
      req.body && Object.keys(req.body).length > 0
        ? normalizeSnapshot({
            ...normalizeSnapshot(doc.draft),
            ...req.body
          })
        : normalizeSnapshot(doc.draft);

    doc.draft = JSON.parse(JSON.stringify(sourceSnapshot));
    doc.published = JSON.parse(JSON.stringify(sourceSnapshot));
    doc.lastDraftSavedAt = new Date();
    doc.lastPublishedAt = new Date();
    doc.markModified("draft");
    doc.markModified("published");
    await doc.save();

    res.json({
      message: "Changes published to live website!",
      draft: doc.draft,
      published: doc.published,
      lastDraftSavedAt: doc.lastDraftSavedAt,
      lastPublishedAt: doc.lastPublishedAt
    });
  } catch (error) {
    console.error("Publish site config error:", error);
    res.status(500).json({
      message: "Could not publish website changes."
    });
  }
});

// ADMIN: RESTORE BUILT-IN WEBSITE DEFAULTS
router.post("/reset-defaults", protect, adminOnly, async (req, res) => {
  try {
    const doc = await ensureSiteConfig();
    const defaults = JSON.parse(JSON.stringify(DEFAULT_SITE_SNAPSHOT));
    const now = new Date();
    const publishNow = req.body?.publishNow === true;

    doc.draft = defaults;
    doc.lastDraftSavedAt = now;
    doc.markModified("draft");

    if (publishNow) {
      doc.published = JSON.parse(JSON.stringify(defaults));
      doc.lastPublishedAt = now;
      doc.markModified("published");
    }

    await doc.save();

    res.json({
      message: publishNow
        ? "Built-in website defaults published."
        : "Draft reset to built-in website defaults.",
      draft: normalizeSnapshot(doc.draft),
      published: normalizeSnapshot(doc.published),
      lastDraftSavedAt: doc.lastDraftSavedAt,
      lastPublishedAt: doc.lastPublishedAt
    });
  } catch (error) {
    console.error("Reset website defaults error:", error);
    res.status(500).json({
      message: "Could not reset website defaults."
    });
  }
});

// ADMIN: DISCARD DRAFT AND RESTORE FROM PUBLISHED
router.post("/reset-draft", protect, adminOnly, async (_req, res) => {
  try {
    const doc = await ensureSiteConfig();
    const published = normalizeSnapshot(doc.published);

    doc.draft = JSON.parse(JSON.stringify(published));
    doc.lastDraftSavedAt = new Date();
    doc.markModified("draft");
    await doc.save();

    res.json({
      message: "Draft reset to current live version.",
      draft: doc.draft,
      published,
      lastDraftSavedAt: doc.lastDraftSavedAt,
      lastPublishedAt: doc.lastPublishedAt
    });
  } catch (error) {
    console.error("Reset draft error:", error);
    res.status(500).json({
      message: "Could not reset draft."
    });
  }
});

export default router;
