
import { Router } from "express";
import multer from "multer";
import cloudinary from "../config/cloudinary.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

// Store uploaded image temporarily in memory
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // Maximum 5 MB
  },
  fileFilter: (_req, file, cb) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(file.mimetype)) {
      return cb(
        new Error("Only JPG, PNG and WEBP images are allowed.")
      );
    }

    cb(null, true);
  }
});

// Upload image to Cloudinary
const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "amardeep-dupatta-house/products",
        resource_type: "image",
        transformation: [
          {
            quality: "auto",
            fetch_format: "auto"
          }
        ]
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve(result);
      }
    );

    stream.end(fileBuffer);
  });
};

// POST /api/upload
router.post(
  "/",
  protect,
  adminOnly,
  upload.single("image"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: "Please choose an image."
        });
      }

      const result = await uploadToCloudinary(req.file.buffer);

      return res.status(201).json({
        message: "Image uploaded successfully.",
        url: result.secure_url,
        publicId: result.public_id
      });

    } catch (error) {
      console.error("Cloudinary upload error:", error);

      return res.status(500).json({
        message: "Image upload failed. Please try again."
      });
    }
  }
);

// Handle Multer errors
router.use((error, _req, res, _next) => {
  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      message:
        error.code === "LIMIT_FILE_SIZE"
          ? "Image size must be less than 5 MB."
          : error.message
    });
  }

  if (error) {
    return res.status(400).json({
      message: error.message || "Image upload failed."
    });
  }
});

export default router;
