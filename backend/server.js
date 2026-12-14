
import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import path from "path";
import { fileURLToPath } from "url";

import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import productRoutes from "./routes/products.js";
import orderRoutes from "./routes/orders.js";
import uploadRoutes from "./routes/upload.js";
import couponRoutes from "./routes/coupons.js";
import categoryRoutes from "./routes/categories.js";
import siteConfigRoutes from "./routes/siteConfig.js";
import pageRoutes from "./routes/pages.js";
import newsletterRoutes from "./routes/newsletter.js";
import paymentRoutes from "./routes/payments.js";
import chatRoutes from "./routes/chat.js";
import websiteRoutes from "./routes/website.js";

if (!process.env.JWT_SECRET) {
  console.error("FATAL: JWT_SECRET environment variable is not set.");
  process.exit(1);
}

const app = express();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ==========================================
// CORS CONFIGURATION
// ==========================================

const allowedOrigins = [
  "http://localhost:5173",
  
  ...(process.env.CLIENT_URL
    ? process.env.CLIENT_URL.split(",").map((url) => url.trim())
    : [])
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(
        new Error(`CORS blocked for origin: ${origin}`)
      );
    },
    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS"
    ],
    allowedHeaders: [
      "Content-Type",
      "Authorization"
    ],
    credentials: true
  })
);

// ==========================================
// BODY PARSING
// ==========================================

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// ==========================================
// LOGGER
// ==========================================

app.use(morgan("dev"));

// ==========================================
// LEGACY STATIC UPLOADS
// Keep this for previously uploaded images.
// New images are stored on Cloudinary.
// ==========================================

app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);

// ==========================================
// RATE LIMIT
// ==========================================

app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: "draft-8",
    legacyHeaders: false
  })
);

// ==========================================
// HEALTH CHECK
// ==========================================

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "Amardeep API",
    message: "Backend is running successfully."
  });
});

// ==========================================
// API ROUTES
// ==========================================

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 40,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many authentication attempts. Please try again shortly." }
});

app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);

// Cloudinary image upload
app.use("/api/upload", uploadRoutes);

app.use("/api/coupons", couponRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/site", siteConfigRoutes);
app.use("/api/pages", pageRoutes);
app.use("/api/newsletter", newsletterRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/website", websiteRoutes);

// ==========================================
// 404 HANDLER
// ==========================================

app.use("/api/*path", (_req, res) => {
  res.status(404).json({
    message: "API route not found."
  });
});

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================

app.use((err, _req, res, _next) => {
  console.error("Server Error:", err);

  const status = err.status || 500;
  res.status(status).json({
    message: status < 500 ? err.message : "Something went wrong."
  });
});

// ==========================================
// START SERVER
// ==========================================

const port = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`API running on port ${port}`);
      console.log("Allowed frontend origins:", allowedOrigins);
    });
  })
  .catch((err) => {
    console.error(
      "Database connection failed:",
      err.message
    );

    process.exit(1);
  });
