import { Router } from "express";
import { protect, adminOnly } from "../middleware/auth.js";
import ChatbotSettings from "../models/ChatbotSettings.js";
import KnowledgeChunk from "../models/KnowledgeChunk.js";
import WebsiteScan from "../models/WebsiteScan.js";
import { getAiStatus } from "../services/aiService.js";
import { runWebsiteAnalysis, validatePublicUrl } from "../services/crawlerService.js";

const router = Router();

async function getSettings() {
  let settings = await ChatbotSettings.findOne();
  if (!settings) {
    settings = await ChatbotSettings.create({});
  }
  return settings;
}

router.use(protect, adminOnly);

router.get("/status", async (_req, res) => {
  try {
    const [latestScan, totalChunks, settings] = await Promise.all([
      WebsiteScan.findOne().sort({ createdAt: -1 }).lean(),
      KnowledgeChunk.countDocuments(),
      getSettings()
    ]);

    return res.json({
      scan: latestScan || null,
      totalChunksIndexed: totalChunks,
      settings,
      aiStatus: getAiStatus(settings)
    });
  } catch (error) {
    console.error("WEBSITE STATUS ERROR:", error);
    return res.status(500).json({ message: "Could not load website analysis status." });
  }
});

router.get("/pages", async (_req, res) => {
  try {
    const latestScan = await WebsiteScan.findOne().sort({ createdAt: -1 }).lean();
    return res.json({
      pages: latestScan?.pages || [],
      failedPages: latestScan?.failedPages || []
    });
  } catch (error) {
    console.error("WEBSITE PAGES ERROR:", error);
    return res.status(500).json({ message: "Could not load scanned pages." });
  }
});

router.post("/analyze", async (req, res) => {
  try {
    const settings = await getSettings();
    const targetUrl = String(req.body?.targetUrl || "").trim();

    if (targetUrl) {
      await validatePublicUrl(targetUrl, settings.allowedDomains);
    }

    const scan = await runWebsiteAnalysis({ targetUrl, settings });
    return res.json({
      message: "Website analysis completed.",
      scan
    });
  } catch (error) {
    console.error("WEBSITE ANALYZE ERROR:", error);
    return res.status(400).json({
      message: error.message || "Website analysis failed."
    });
  }
});

router.post("/rescan", async (req, res) => {
  try {
    const settings = await getSettings();
    const latestScan = await WebsiteScan.findOne().sort({ createdAt: -1 }).lean();
    const targetUrl = String(
      req.body?.targetUrl || latestScan?.targetUrl || ""
    ).trim();

    if (targetUrl && /^https?:\/\//i.test(targetUrl)) {
      await validatePublicUrl(targetUrl, settings.allowedDomains);
    }

    const scan = await runWebsiteAnalysis({
      targetUrl: /^https?:\/\//i.test(targetUrl) ? targetUrl : "",
      settings
    });

    return res.json({
      message: "Website re-scan completed.",
      scan
    });
  } catch (error) {
    console.error("WEBSITE RESCAN ERROR:", error);
    return res.status(400).json({
      message: error.message || "Website re-scan failed."
    });
  }
});

router.delete("/knowledge", async (_req, res) => {
  try {
    await KnowledgeChunk.deleteMany({});
    await WebsiteScan.deleteMany({});
    return res.json({ message: "Indexed knowledge base deleted." });
  } catch (error) {
    console.error("DELETE KNOWLEDGE ERROR:", error);
    return res.status(500).json({ message: "Could not delete knowledge base." });
  }
});

router.put("/settings", async (req, res) => {
  try {
    const settings = await getSettings();
    const {
      enabled,
      provider,
      model,
      welcomeMessage,
      suggestedQuestions,
      allowedDomains
    } = req.body || {};

    if (typeof enabled === "boolean") settings.enabled = enabled;
    if (provider === "gemini" || provider === "openai") settings.provider = provider;
    if (typeof model === "string" && model.trim()) settings.model = model.trim();
    if (typeof welcomeMessage === "string" && welcomeMessage.trim()) {
      settings.welcomeMessage = welcomeMessage.trim();
    }
    if (Array.isArray(suggestedQuestions)) {
      settings.suggestedQuestions = suggestedQuestions
        .map((q) => String(q || "").trim())
        .filter(Boolean)
        .slice(0, 6);
    }
    if (Array.isArray(allowedDomains)) {
      settings.allowedDomains = allowedDomains
        .map((d) => String(d || "").trim())
        .filter(Boolean);
    }

    await settings.save();
    return res.json({
      message: "Chatbot settings updated.",
      settings,
      aiStatus: getAiStatus(settings)
    });
  } catch (error) {
    console.error("UPDATE SETTINGS ERROR:", error);
    return res.status(500).json({ message: "Could not update chatbot settings." });
  }
});

export default router;
