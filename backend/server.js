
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

const app = express();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ==========================================
// CORS CONFIGURATION
// ==========================================

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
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

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);

// Cloudinary image upload
app.use("/api/upload", uploadRoutes);

app.use("/api/coupons", couponRoutes);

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

  res.status(err.status || 500).json({
    message: err.message || "Something went wrong."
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
