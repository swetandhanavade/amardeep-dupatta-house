import { Router } from "express";
import rateLimit from "express-rate-limit";

import ChatbotSettings from "../models/ChatbotSettings.js";
import { searchKnowledge } from "../services/ragService.js";
import { generateChatAnswer } from "../services/aiService.js";

const router = Router();

const chatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 40,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many chat requests. Please wait a moment and try again." }
});

async function getSettings() {
  let settings = await ChatbotSettings.findOne().lean();
  if (!settings) {
    settings = await ChatbotSettings.create({});
  }
  return settings;
}

router.get("/config", async (_req, res) => {
  try {
    const settings = await getSettings();
    return res.json({
      enabled: settings.enabled !== false,
      welcomeMessage: settings.welcomeMessage,
      suggestedQuestions: settings.suggestedQuestions || []
    });
  } catch (error) {
    console.error("CHAT CONFIG ERROR:", error);
    return res.status(500).json({ message: "Could not load chatbot configuration." });
  }
});

router.post("/message", chatLimiter, async (req, res) => {
  try {
    const settings = await getSettings();
    if (settings.enabled === false) {
      return res.status(503).json({
        message: "The website assistant is currently disabled by the administrator."
      });
    }

    const question = String(req.body?.message || "").trim();
    if (!question) {
      return res.status(400).json({ message: "Please enter a question." });
    }
    if (question.length > 1000) {
      return res.status(400).json({ message: "Question is too long (max 1000 characters)." });
    }

    const history = Array.isArray(req.body?.history) ? req.body.history : [];
    const contexts = await searchKnowledge({
      query: question,
      limit: settings.maxContextChunks || 6,
      settings
    });

    let aiResult;
    try {
      aiResult = await generateChatAnswer({
        question,
        history,
        contexts,
        settings
      });
    } catch (aiErr) {
      console.warn("AI FALLBACK (Gemini unavailable/timeout):", aiErr.message);
      if (contexts.length > 0) {
        const summary = contexts
          .slice(0, 3)
          .map((c) => `• ${c.title || "Info"}: ${c.content.slice(0, 220)}`)
          .join("\n\n");
        aiResult = {
          answer: `Here is what I found on Amardeep Dupatta House:\n\n${summary}`,
          aiConfigured: true,
          model: "knowledge-fallback"
        };
      } else {
        aiResult = {
          answer:
            "I could not find that information on the website. Please check our catalog or contact us at +91 86963 86967.",
          aiConfigured: true,
          model: "knowledge-fallback"
        };
      }
    }

    const uniqueSources = [];
    const seenUrls = new Set();
    for (const ctx of contexts) {
      if (!seenUrls.has(ctx.url)) {
        seenUrls.add(ctx.url);
        uniqueSources.push({ title: ctx.title || ctx.url, url: ctx.url });
      }
    }

    return res.json({
      answer: aiResult.answer,
      sources: uniqueSources.slice(0, 4),
      aiConfigured: aiResult.aiConfigured,
      model: aiResult.model
    });
  } catch (error) {
    console.error("CHAT MESSAGE ERROR:", error);
    return res.status(500).json({
      message: "Unable to process your question right now. Please try again."
    });
  }
});

export default router;
