import express from "express";
import multer from "multer";
import { uploadImage } from "../controllers/uploadController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) return cb(null, true);
    cb(new Error("Only image files are allowed"));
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

router.post("/", protect, receiveImage, uploadImage);

export default router;