import { v2 as cloudinary } from "cloudinary";

const uploadBuffer = (buffer) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "projectpulse", resource_type: "image" },
      (error, result) => (error ? reject(error) : resolve(result))
    );
    stream.end(buffer);
  });

export const uploadImage = async (req, res, next) => {
  try {
    const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
      return res.status(503).json({ message: "Image uploads are not configured on the server" });
    }
    if (!req.file) return res.status(400).json({ message: "Choose an image to upload" });

    // Configured here because .env is loaded after imports run
    cloudinary.config({
      cloud_name: CLOUDINARY_CLOUD_NAME,
      api_key: CLOUDINARY_API_KEY,
      api_secret: CLOUDINARY_API_SECRET,
    });

    const result = await uploadBuffer(req.file.buffer);
    res.json({ url: result.secure_url });
  } catch (error) {
    next(error);
  }
};