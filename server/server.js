import express from "express";
import { createServer } from "node:http";
import cors from "cors";
import morgan from "morgan";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import sanitize from "./middleware/sanitize.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import savedRoutes from "./routes/savedRoutes.js";
import joinRoutes from "./routes/joinRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import inviteRoutes from "./routes/inviteRoutes.js";
import updateRoutes from "./routes/updateRoutes.js";
import suggestionRoutes from "./routes/suggestionRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import githubRoutes from "./routes/githubRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import { initializeSocket } from "./services/socket.js";

dotenv.config();

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing in .env");
  process.exit(1);
}

if (!process.env.CLIENT_URL) {
  console.error("CLIENT_URL is missing in .env");
  process.exit(1);
}
try {
  const clientUrl = new URL(process.env.CLIENT_URL);
  if (clientUrl.origin !== process.env.CLIENT_URL) {
    throw new Error("CLIENT_URL must be an origin without a trailing slash or path");
  }
} catch (error) {
  console.error("CLIENT_URL must be a valid origin without a trailing slash or path");
  process.exit(1);
}

const app = express();
const server = createServer(app);
initializeSocket(server);
const isProd = process.env.NODE_ENV === "production";

// Needed behind a host's proxy (Render, Railway) so rate limits see the real IP
if (isProd) app.set("trust proxy", 1);

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(morgan(isProd ? "combined" : "dev"));
app.use(sanitize);

const tooMany = { message: "Too many requests, please try again later" };

app.use(
  "/api",
  rateLimit({ windowMs: 15 * 60 * 1000, limit: 600, standardHeaders: true, legacyHeaders: false, message: tooMany })
);

// Stricter limit on login and register to slow down password guessing
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: tooMany,
});
const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many password reset attempts. Please try again later." },
});
app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);
app.use("/api/auth/forgot-password", passwordResetLimiter);
app.use("/api/auth/reset-password", passwordResetLimiter);

app.get("/api/health", (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({
    status: connected ? "ok" : "degraded",
    app: "ProjectPulse API",
    database: connected ? "connected" : "disconnected",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api", commentRoutes);
app.use("/api", savedRoutes);
app.use("/api", joinRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api", inviteRoutes);
app.use("/api", updateRoutes);
app.use("/api", suggestionRoutes);
app.use("/api", analyticsRoutes);
app.use("/api", githubRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/chat", chatRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Global error handler
app.use((err, req, res, next) => {
  const status = err.statusCode || 500;
  console.error(`Request failed with status ${status}`);
  res.status(status).json({
    message: status === 500 && isProd ? "Server error" : err.message || "Server error",
  });
});

const portValue = Number(process.env.PORT);

const PORT =
  Number.isInteger(portValue) &&
  portValue > 0 &&
  portValue < 65536
    ? portValue
    : 5000;
let shuttingDown = false;

const startServer = async () => {
  await connectDB();
  server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
};

const shutdown = async () => {
  if (shuttingDown) return;
  shuttingDown = true;
  const forceExit = setTimeout(() => process.exit(1), 10000);
  forceExit.unref();

  try {
    if (server.listening) {
      await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    }
    await mongoose.disconnect();
    clearTimeout(forceExit);
    process.exit(0);
  } catch {
    console.error("Graceful shutdown failed");
    process.exit(1);
  }
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
startServer().catch((error) => {
  console.error("Server startup failed:", error);
  console.error(error.stack);
  process.exit(1);
});