import express from "express";
import rateLimit from "express-rate-limit";
import multer from "multer";
import { uploadImage } from "../controllers/uploadController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();
const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 30,
  keyGenerator: (req) => String(req.user._id),
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many uploads. Please try again later." },
});
const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (allowedImageTypes.has(file.mimetype)) return cb(null, true);
    cb(new Error("Only JPEG, PNG, or WebP images are allowed"));
  },
});

const receiveImage = (req, res, next) => {
  upload.single("image")(req, res, (err) => {
    if (err) {
      const message =
        err.code === "LIMIT_FILE_SIZE" ? "Image must be under 5 MB" : err.message;
      return res.status(400).json({ message });
    }
    next();
  });
};

router.post("/", protect, uploadLimiter, receiveImage, uploadImage);

export default router;