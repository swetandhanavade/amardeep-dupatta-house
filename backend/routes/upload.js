import { Router } from "express";
import multer from "multer";
import cloudinary from "../config/cloudinary.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

const storage = multer.memoryStorage();

const allowedTypes = [
  "image/jpeg",
  "image/pjpeg",
  "image/jfif",
  "image/png",
  "image/webp",
  "image/svg+xml",
  "image/x-icon",
  "image/vnd.microsoft.icon"
];

const ALLOWED_FOLDERS = new Set([
  "products",
  "categories",
  "branding",
  "sections",
  "pages"
]);

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (_req, file, cb) => {
    if (!allowedTypes.includes(file.mimetype)) {
      return cb(
        new Error("Please select a JPG, JPEG, JFIF, PNG, WEBP, SVG or ICO image.")
      );
    }

    cb(null, true);
  }
});

const uploadToCloudinary = (fileBuffer, folderName = "products", isVectorOrIcon = false) => {
  return new Promise((resolve, reject) => {
    const options = {
      folder: `amardeep-dupatta-house/${folderName}`,
      resource_type: "image"
    };

    if (!isVectorOrIcon) {
      options.transformation = [
        {
          quality: "auto",
          fetch_format: "auto"
        }
      ];
    }

    const stream = cloudinary.uploader.upload_stream(
      options,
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

      const requestedFolder = String(
        req.query.folder || req.body?.folder || "products"
      )
        .trim()
        .toLowerCase();
      const folder = ALLOWED_FOLDERS.has(requestedFolder)
        ? requestedFolder
        : "products";

      const isVectorOrIcon =
        req.file.mimetype === "image/svg+xml" ||
        req.file.mimetype === "image/x-icon" ||
        req.file.mimetype === "image/vnd.microsoft.icon";

      const result = await uploadToCloudinary(
        req.file.buffer,
        folder,
        isVectorOrIcon
      );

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

router.use((error, _req, res, _next) => {
  console.error("Upload middleware error:", error);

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
