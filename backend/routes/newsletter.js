import { Router } from "express";
import NewsletterSubscriber from "../models/NewsletterSubscriber.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// PUBLIC: SUBSCRIBE TO NEWSLETTER
router.post("/subscribe", async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();

    if (!EMAIL_RE.test(email)) {
      return res.status(400).json({
        message: "Please enter a valid email address."
      });
    }

    const existing = await NewsletterSubscriber.findOne({ email });
    if (existing) {
      if (!existing.isActive) {
        existing.isActive = true;
        await existing.save();
      }
      return res.status(200).json({
        message: "You are already subscribed to our Royal Edit updates!"
      });
    }

    await NewsletterSubscriber.create({ email });

    res.status(201).json({
      message: "Thank you for subscribing to Amardeep Dupatta House!"
    });
  } catch (error) {
    console.error("Newsletter subscribe error:", error);
    res.status(500).json({
      message: "Unable to subscribe right now. Please try again."
    });
  }
});

// ADMIN: LIST SUBSCRIBERS
router.get("/", protect, adminOnly, async (_req, res) => {
  try {
    const subscribers = await NewsletterSubscriber.find()
      .sort({ createdAt: -1 })
      .lean();
    res.json({
      count: subscribers.length,
      subscribers
    });
  } catch (error) {
    console.error("Newsletter list error:", error);
    res.status(500).json({ message: "Unable to load subscribers." });
  }
});

export default router;
